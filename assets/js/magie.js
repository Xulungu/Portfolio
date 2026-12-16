/* ==========================================================================
   magie.js — fond animé : particules de mana, traînée du curseur,
   et explosions de mana au clic.
   Tout est dessiné dans un seul <canvas id="mana">.
   ========================================================================== */
(function () {
  "use strict";

  const canvas = document.getElementById("mana");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // Deuxième couche, au-dessus du contenu : quelques particules flottent devant les panneaux
  const avant = document.createElement("canvas");
  avant.id = "mana-avant";
  avant.setAttribute("aria-hidden", "true");
  document.body.append(avant);
  const ctxAvant = avant.getContext("2d");

  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointeurFin = window.matchMedia("(pointer: fine)").matches;

  const COULEURS = {
    cyan: [79, 216, 255],
    bleu: [60, 130, 255],
    violet: [150, 100, 255],
    blanc: [220, 240, 255],
    // couleurs des easter eggs
    violetFonce: [110, 50, 220],
    lavande: [205, 180, 255],
    flamme: [255, 150, 40],
    braise: [255, 70, 20],
    etincelle: [255, 225, 120],
    or: [255, 214, 120],
    sang: [220, 20, 40],
    // thèmes des paramètres
    emeraude: [60, 220, 140], vertFonce: [20, 150, 90], menthe: [190, 255, 220],
    rose: [255, 110, 190], roseFonce: [210, 50, 140], roseClair: [255, 205, 232],
    ambre: [255, 180, 60], ambreFonce: [230, 120, 20], ambreClair: [255, 232, 175],
  };
  // Thèmes des easter eggs : les lueurs bleues changent de couleur
  const TEINTES = {
    monarque: { cyan: "violet", bleu: "violetFonce", blanc: "lavande" },
    enfer: { cyan: "braise", bleu: "sang", blanc: "flamme", violet: "sang" },
    emeraude: { cyan: "emeraude", bleu: "vertFonce", blanc: "menthe", violet: "vertFonce" },
    rose: { cyan: "rose", bleu: "roseFonce", blanc: "roseClair", violet: "roseFonce" },
    ambre: { cyan: "ambre", bleu: "ambreFonce", blanc: "ambreClair", violet: "ambreFonce" },
    noel: { cyan: "blanc", bleu: "sang", blanc: "blanc", violet: "emeraude" },
    halloween: { cyan: "flamme", bleu: "violetFonce", blanc: "etincelle", violet: "violetFonce" },
    paques: { cyan: "roseClair", bleu: "menthe", blanc: "ambreClair", violet: "rose" },
  };
  let teinte = null;

  // Sprites lumineux pré-dessinés (beaucoup plus rapide que shadowBlur à chaque image)
  const sprites = {};
  for (const nom in COULEURS) {
    const [r, g, b] = COULEURS[nom];
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d");
    const grad = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.12, `rgba(${r},${g},${b},1)`);
    grad.addColorStop(0.3, `rgba(${r},${g},${b},0.55)`);
    grad.addColorStop(0.6, `rgba(${r},${g},${b},0.15)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = grad;
    x.fillRect(0, 0, 64, 64);
    sprites[nom] = c;
  }

  let largeur = 0, hauteur = 0, ratio = 1;
  // Mode « animations léger » (assets/js/performance.js) : moins de particules, 30 images/s, pas de calque avant
  let leger = Boolean(window.Perf && window.Perf.legere());
  const souris = { x: -9999, y: -9999, active: false };
  let motes = [];      // particules de mana du fond
  let etincelles = []; // traînée du curseur, explosions, courants
  let anneaux = [];    // ondes de choc au clic

  function aleatoire(min, max) { return min + Math.random() * (max - min); }
  function choisir(liste) { return liste[(Math.random() * liste.length) | 0]; }

  function creerMote(partout) {
    return {
      x: Math.random() * largeur,
      y: partout ? Math.random() * hauteur : hauteur + 20,
      taille: aleatoire(10, 40),
      vy: aleatoire(-0.2, -0.75),
      phase: Math.random() * Math.PI * 2,
      amplitude: aleatoire(0.3, 1),
      couleur: choisir(["cyan", "cyan", "cyan", "bleu", "bleu", "blanc", "violet"]),
      scintille: aleatoire(0.002, 0.006),
      devant: Math.random() < 0.18,
    };
  }

  // Grandes nappes de mana, très douces, qui dérivent lentement
  let nappes = [];
  function creerNappe() {
    return {
      x: Math.random() * largeur, y: Math.random() * hauteur,
      taille: aleatoire(180, 420),
      vx: aleatoire(-0.15, 0.15), vy: aleatoire(-0.12, -0.03),
      phase: Math.random() * Math.PI * 2,
      couleur: choisir(["bleu", "cyan", "bleu"]),
    };
  }

  // Courant de mana : quelques particules qui montent ensemble depuis le bas de l'écran
  function courant() {
    const x = Math.random() * largeur;
    for (let i = 0; i < 10; i++) {
      etincelles.push({
        x: x + aleatoire(-25, 25), y: hauteur + aleatoire(0, 60),
        vx: aleatoire(-0.15, 0.15), vy: aleatoire(-1.2, -2.4),
        vie: 1, usure: aleatoire(0.004, 0.008),
        taille: aleatoire(10, 26), couleur: choisir(["cyan", "bleu", "blanc"]), gravite: 0,
      });
    }
  }

  function redimensionner() {
    // Des lueurs floues n'ont pas besoin de la haute résolution : 1 pixel de canvas = 1 pixel CSS
    // (sur un écran « retina », c'est 4 fois moins de pixels à dessiner)
    ratio = 1;
    largeur = window.innerWidth;
    hauteur = window.innerHeight;
    for (const [c, x] of [[canvas, ctx], [avant, ctxAvant]]) {
      c.width = largeur * ratio;
      c.height = hauteur * ratio;
      x.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    const nombre = leger ? Math.min(60, Math.round((largeur * hauteur) / 22000)) : Math.min(150, Math.round((largeur * hauteur) / 11000));
    const nombreNappes = leger ? 0 : largeur < 700 ? 4 : 6;
    avant.style.display = leger ? "none" : "";
    while (nappes.length < nombreNappes) nappes.push(creerNappe());
    nappes.length = nombreNappes;
    while (motes.length < nombre) motes.push(creerMote(true));
    motes.length = nombre;
  }

  function dessinerLumiere(nom, x, y, taille, alpha, cible = ctx) {
    cible.globalAlpha = alpha;
    if (teinte && teinte[nom]) nom = teinte[nom];
    cible.drawImage(sprites[nom], x - taille / 2, y - taille / 2, taille, taille);
  }

  // ------------------------------------------------------------------ effets publics
  function explosion(x, y, nombre, couleurs, vitesse) {
    for (let i = 0; i < nombre; i++) {
      const angle = (Math.PI * 2 * i) / nombre + aleatoire(-0.2, 0.2);
      const v = aleatoire(vitesse * 0.4, vitesse);
      etincelles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        vie: 1, usure: aleatoire(0.015, 0.03),
        taille: aleatoire(10, 26),
        couleur: choisir(couleurs),
        gravite: -0.02,
      });
    }
  }

  function onde(x, y, couleur) {
    anneaux.push({ x, y, r: 4, vie: 1, couleur: COULEURS[couleur] });
  }


  // Des ombres s'élèvent du bas de l'écran (easter egg « arise »)
  function ombres() {
    let vagues = 0;
    const id = setInterval(() => {
      for (let i = 0; i < 26; i++) {
        etincelles.push({
          x: Math.random() * largeur, y: hauteur + 10,
          vx: aleatoire(-0.4, 0.4), vy: aleatoire(-3, -7),
          vie: 1, usure: aleatoire(0.006, 0.012),
          taille: aleatoire(14, 40), couleur: choisir(["violet", "violetFonce", "lavande"]), gravite: 0,
        });
      }
      if (++vagues > 22) clearInterval(id);
    }, 90);
  }

  function theme(nom) { teinte = TEINTES[nom] || null; }

  // Charge de mana : des particules convergent depuis les bords vers un point (code Konami)
  function charge(x, y, duree) {
    const fin = performance.now() + duree;
    const id = setInterval(() => {
      if (performance.now() > fin) { clearInterval(id); return; }
      for (let i = 0; i < 10; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.max(largeur, hauteur) * aleatoire(0.45, 0.7);
        const sx = x + Math.cos(angle) * dist, sy = y + Math.sin(angle) * dist;
        const v = aleatoire(9, 15);
        etincelles.push({
          x: sx, y: sy,
          vx: ((x - sx) / dist) * v, vy: ((y - sy) / dist) * v,
          vie: 1, usure: v / dist * 0.95, // disparaît en arrivant au centre
          taille: aleatoire(10, 24), couleur: choisir(["cyan", "bleu", "blanc"]), gravite: 0, sansFrein: true,
        });
      }
    }, 40);
  }

  // geler(true) fige les particules à l'écran (easter egg « glacies »)
  let fige = false;
  function geler(etat) { fige = !!etat; }

  window.Magie = { explosion, onde, ombres, theme, charge, geler };

  // ------------------------------------------------------------------ entrées
  if (pointeurFin && !reduit) {
    let dernier = 0;
    window.addEventListener("pointermove", (e) => {
      souris.x = e.clientX; souris.y = e.clientY; souris.active = true;
      const maintenant = performance.now();
      if (maintenant - dernier < (leger ? 50 : 20)) return;
      dernier = maintenant;
      for (let i = 0; i < (leger ? 1 : 2); i++) {
        etincelles.push({
          x: e.clientX + aleatoire(-3, 3), y: e.clientY + aleatoire(-3, 3),
          vx: aleatoire(-0.4, 0.4), vy: aleatoire(-0.8, 0.1),
          vie: 1, usure: aleatoire(0.025, 0.045),
          taille: aleatoire(8, 16), couleur: choisir(["cyan", "violet", "blanc"]), gravite: -0.01,
        });
      }
    }, { passive: true });
    document.addEventListener("pointerleave", () => { souris.active = false; souris.x = souris.y = -9999; });
  }

  if (!reduit) {
    window.addEventListener("pointerdown", (e) => {
      explosion(e.clientX, e.clientY, 16, ["cyan", "bleu", "blanc"], 4);
      onde(e.clientX, e.clientY, "cyan");
    }, { passive: true });
  }

  // ------------------------------------------------------------------ boucle
  let tempsPrecedent = performance.now();
  let boucleActive = false;

  // Mesure de fluidité : si le site rame vraiment (moins de ~35 images/s pendant 2 mesures),
  // on passe tout seul en animations légères (sauf si le visiteur a choisi lui-même).
  const mesure = { debut: performance.now() + 1500, images: 0, lentes: 0 };
  function surveiller(t) {
    if (leger || t < mesure.debut || !window.Perf || window.Perf.choixManuel()) return;
    mesure.images++;
    const duree = t - mesure.debut;
    if (duree < 2500) return;
    const ips = (mesure.images / duree) * 1000;
    mesure.debut = t; mesure.images = 0;
    if (ips < 35) mesure.lentes++; else mesure.lentes = 0;
    if (mesure.lentes >= 2 && window.Perf.basculerAuto() && window.notifier) {
      window.notifier("Animations allégées pour fluidifier le site (réglable en bas de page).");
    }
  }

  function image(t) {
    if (document.hidden) { boucleActive = false; return; }
    requestAnimationFrame(image);
    if (fige) { tempsPrecedent = t; return; } // l'image reste telle quelle
    // mode léger : 30 images par seconde suffisent pour des particules qui flottent
    if (leger && t - tempsPrecedent < 30) return;
    const dt = Math.min((t - tempsPrecedent) / 16.67, 3);
    tempsPrecedent = t;
    surveiller(t);

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, largeur, hauteur);
    ctx.globalCompositeOperation = "lighter";
    if (!leger) {
      ctxAvant.globalCompositeOperation = "source-over";
      ctxAvant.globalAlpha = 1;
      ctxAvant.clearRect(0, 0, largeur, hauteur);
      ctxAvant.globalCompositeOperation = "lighter";
    }

    // nappes de mana (lueurs diffuses)
    for (const n of nappes) {
      n.phase += 0.004 * dt;
      n.x += n.vx * dt; n.y += n.vy * dt;
      if (n.y < -n.taille) { n.y = hauteur + n.taille / 2; n.x = Math.random() * largeur; }
      if (n.x < -n.taille) n.x = largeur + n.taille / 2; else if (n.x > largeur + n.taille) n.x = -n.taille / 2;
      dessinerLumiere(n.couleur, n.x, n.y, n.taille, 0.12 + 0.05 * Math.sin(n.phase));
    }

    // un courant de mana de temps en temps
    if (!leger && Math.random() < 0.012 * dt) courant();

    // particules de mana : montent doucement, ondulent, fuient un peu le curseur
    for (const m of motes) {
      m.phase += 0.01 * dt;
      m.y += m.vy * dt;
      m.x += Math.sin(m.phase) * m.amplitude * 0.5 * dt;
      if (souris.active) {
        const dx = m.x - souris.x, dy = m.y - souris.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 14000) {
          const f = (1 - d2 / 14000) * 2.2 * dt;
          const d = Math.sqrt(d2) || 1;
          m.x += (dx / d) * f; m.y += (dy / d) * f;
        }
      }
      if (m.y < -30) Object.assign(m, creerMote(false));
      if (m.x < -30) m.x = largeur + 20; else if (m.x > largeur + 30) m.x = -20;
      const alpha = 0.35 + 0.35 * Math.sin(t * m.scintille + m.phase);
      const a = Math.max(0.15, alpha + 0.15) * (m.devant ? 0.75 : 1);
      const cible = m.devant && !leger ? ctxAvant : ctx;
      dessinerLumiere(m.couleur, m.x, m.y, m.taille, a, cible);
      // petite traînée sous la particule : elle a l'air de s'élever (pas en mode léger)
      if (!leger) dessinerLumiere(m.couleur, m.x - Math.sin(m.phase) * 2, m.y + m.taille * 0.45, m.taille * 0.6, a * 0.45, cible);
    }

    // étincelles
    for (let i = etincelles.length - 1; i >= 0; i--) {
      const s = etincelles[i];
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (!s.sansFrein) { s.vx *= 0.97; s.vy = s.vy * 0.97 + s.gravite * dt; }
      s.vie -= s.usure * dt;
      if (s.vie <= 0) { etincelles.splice(i, 1); continue; }
      dessinerLumiere(s.couleur, s.x, s.y, s.taille * (0.4 + s.vie * 0.6), s.vie);
    }
    const maxEtincelles = leger ? 300 : 900;
    if (etincelles.length > maxEtincelles) etincelles.splice(0, etincelles.length - maxEtincelles);

    // ondes de choc
    for (let i = anneaux.length - 1; i >= 0; i--) {
      const a = anneaux[i];
      a.r += 3.2 * dt; a.vie -= 0.035 * dt;
      if (a.vie <= 0) { anneaux.splice(i, 1); continue; }
      ctx.globalAlpha = a.vie;
      ctx.strokeStyle = `rgb(${a.couleur.join(",")})`;
      ctx.lineWidth = 2 * a.vie;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  function demarrer() {
    if (boucleActive) return;
    boucleActive = true;
    tempsPrecedent = performance.now();
    requestAnimationFrame(image);
  }

  redimensionner();
  window.addEventListener("resize", redimensionner);

  if (reduit) {
    // Fond fixe, sans animation
    ctx.globalCompositeOperation = "lighter";
    for (const m of motes) dessinerLumiere(m.couleur, m.x, m.y, m.taille, 0.4);
  } else {
    demarrer();
    // la boucle s'arrête quand l'onglet est caché, et reprend à son retour
    document.addEventListener("visibilitychange", () => { if (!document.hidden) demarrer(); });
    // changement de mode (bouton du pied de page ou bascule automatique)
    document.addEventListener("mode-animations", (e) => {
      leger = e.detail === "legeres";
      ctxAvant.clearRect(0, 0, largeur, hauteur);
      redimensionner();
    });
  }
})();
