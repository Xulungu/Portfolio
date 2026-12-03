/* ==========================================================================
   ailleurs.js — sorts « venus d'ailleurs » : clins d'œil à Undertale et Deltarune.
   Les effets et les textes sont originaux (aucun personnage, image ou réplique
   des jeux n'est reproduit). Ils sont répartis entre les deux grimoires (listes SORTS et DEMONS de sorts.js).
     gaster         -> le site « plante » : glitchs, écran noir, symboles, redémarrage
     determination  -> l'âme se brise (GAME OVER), se reforme, et le portfolio est sauvegardé
     sans           -> tout le site passe en Comic Sans
     toby           -> un petit chien blanc traverse la page et vole le titre
     spamton        -> des publicités [[Incroyables]] envahissent l'écran
     chara          -> dans le noir, des entailles fissurent l'écran, il éclate, puis un sourire « =) »
     temmie         -> tout le texte du site est « temmifié » (reste jusqu'à ce qu'on retape le mot)
     papyrus        -> tout le site passe en police Papyrus
     jevil          -> le chaos : la page tourne, des cartes volent
     mettaton       -> show télévisé : projecteurs, confettis, audience
     noelle         -> neige et guirlandes ; un clic lance un éclat de glace
     ralsei         -> soins pour toute la page, et un gâteau
     berdly         -> notes pédantes, QI qui grimpe, plumes bleues
     susie          -> Rude Buster : une vague d'énergie violette frappe la page
   Sorts sombres, réservés au grimoire maudit :
     omega, knight, roaring, genocide, kris
   ========================================================================== */
(function () {
  "use strict";
  if (!window.Sorts) return;
  const { toile, boucle, unique, trembler, souris, leger, alea, lisse, elementsVisibles, prendre, rendre, notifier } = window.Sorts.outils;
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const racine = document.documentElement;

  // police pixel, chargée seulement au premier sort
  let policeChargee = false;
  function policePixel() {
    if (policeChargee) return;
    policeChargee = true;
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=VT323&display=swap";
    document.head.append(l);
  }

  // Boîte de dialogue façon RPG (texte tapé lettre par lettre)
  function dialogue(texte, { duree = 3000, haut = false } = {}) {
    policePixel();
    const b = document.createElement("div");
    b.className = "rpg-dialogue" + (haut ? " haut" : "");
    b.setAttribute("role", "status");
    const p = document.createElement("p");
    b.append(p);
    document.body.append(b);
    let i = 0;
    const id = setInterval(() => { p.textContent = texte.slice(0, ++i); if (i >= texte.length) clearInterval(id); }, reduit ? 1 : 32);
    setTimeout(() => { clearInterval(id); b.classList.add("sortie"); setTimeout(() => b.remove(), 300); }, duree);
    return b;
  }

  // Âme : un cœur en pixels (motif 11 × 10)
  const COEUR = [
    "01100001100",
    "11110011110",
    "11111111111",
    "11111111111",
    "11111111111",
    "01111111110",
    "00111111100",
    "00011111000",
    "00001110000",
    "00000100000",
  ];
  function dessinerCoeur(ctx, x, y, taille, couleur) {
    const p = taille / 11;
    ctx.fillStyle = couleur;
    COEUR.forEach((ligne, j) => [...ligne].forEach((v, i) => { if (v === "1") ctx.fillRect(Math.round(x - taille / 2 + i * p), Math.round(y - taille / 2 + j * p), Math.ceil(p), Math.ceil(p)); }));
  }

  // ==================================================================
  // GASTER : le site plante
  // ==================================================================
  const SYMBOLES = ["☜", "☞", "☝", "☟", "✋", "☼", "☹", "☺", "✌", "✍", "✞", "✡", "❄", "☠", "⚐", "✈", "☯", "♏", "♋", "♍"];
  const gaster = unique("gaster", (fini) => {
    if (reduit) { notifier("☜☼☟✋ ☞☹☝ ✌☺❄ — l'anomalie est passée."); fini(); return; }
    const DUREE = 9;
    racine.classList.add("plante");
    if (window.Magie && window.Magie.geler) window.Magie.geler(true);
    const [cv, ctx] = toile("sort-gaster");
    const L = cv.width, H = cv.height;
    // fausse fenêtre « ne répond pas »
    const fenetre = document.createElement("div");
    fenetre.className = "plante-fenetre";
    fenetre.innerHTML = `<p class="plante-titre">portfolio.exe <span>(Ne répond pas)</span></p><p>Le programme ne répond pas.</p><div class="plante-barre"><span></span></div>`;
    setTimeout(() => document.body.append(fenetre), 700);
    const ligne = Array.from({ length: 26 }, () => SYMBOLES[(Math.random() * SYMBOLES.length) | 0]);
    let texteEcrit = 0;
    boucle((t) => {
      ctx.clearRect(0, 0, L, H);
      if (t < 2.2) {
        // glitchs : bandes décalées et blocs de couleur
        racine.style.setProperty("--plante-x", `${((Math.random() - 0.5) * 30 * Math.min(1, t)).toFixed(0)}px`);
        for (let i = 0; i < 6 + t * 10; i++) {
          const y = Math.random() * H, h = alea(2, 30);
          ctx.fillStyle = Math.random() < 0.5 ? `rgba(0,0,0,${alea(0.3, 0.9)})` : `hsla(${(Math.random() * 360) | 0}, 90%, 55%, ${alea(0.1, 0.35)})`;
          ctx.fillRect(0, y, L, h);
        }
        if (t > 1.6) { ctx.fillStyle = `rgba(0,0,0,${(t - 1.6) / 0.6})`; ctx.fillRect(0, 0, L, H); }
      } else if (t < 6.6) {
        if (fenetre.isConnected) fenetre.remove();
        racine.style.setProperty("--plante-x", "0px");
        // écran noir, bruit léger, symboles qui s'écrivent
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, L, H);
        for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`; ctx.fillRect(Math.random() * L, Math.random() * H, 2, 2); }
        texteEcrit = Math.min(ligne.length, Math.floor((t - 2.6) * 7));
        ctx.font = "34px serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = `rgba(255,255,255,${0.85 + Math.random() * 0.15})`;
        const moitie = 13;
        ctx.fillText(ligne.slice(0, Math.min(texteEcrit, moitie)).join(" "), L / 2 + (Math.random() - 0.5) * 2, H / 2 - 26);
        if (texteEcrit > moitie) ctx.fillText(ligne.slice(moitie, texteEcrit).join(" "), L / 2 + (Math.random() - 0.5) * 2, H / 2 + 26);
        // une silhouette qui apparaît à peine, puis disparaît
        const s = Math.max(0, Math.sin(((t - 3) / 3) * Math.PI)) * 0.12;
        if (s > 0) {
          ctx.fillStyle = `rgba(255,255,255,${s})`;
          ctx.beginPath(); ctx.ellipse(L / 2, H / 2 - 150, 34, 44, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillRect(L / 2 - 30, H / 2 - 105, 60, 40);
        }
      } else {
        // redémarrage, puis la page revient en fondu
        if (t < 8.2) {
          ctx.fillStyle = "#000"; ctx.fillRect(0, 0, L, H);
          const k = (t - 6.6) / 1.4;
          ctx.font = "22px 'VT323', monospace";
          ctx.textAlign = "left"; ctx.textBaseline = "top";
          ctx.fillStyle = "#c8c8c8";
          const lignes = ["Redémarrage du portfolio…", "Chargement des projets ........ OK", "Chargement du mana ............ OK", "Recherche de l'anomalie ........ introuvable"];
          lignes.slice(0, Math.ceil(k * 4)).forEach((l, i) => ctx.fillText(l, 40, 40 + i * 30));
        } else {
          ctx.fillStyle = `rgba(0,0,0,${Math.max(0, 1 - (t - 8.2) / 0.8)})`; ctx.fillRect(0, 0, L, H);
        }
      }
    }, DUREE, () => {
      cv.remove();
      fenetre.remove();
      racine.classList.remove("plante");
      racine.style.removeProperty("--plante-x");
      if (window.Magie && window.Magie.geler) window.Magie.geler(false);
      // un symbole reste un instant dans un coin
      const s = document.createElement("div");
      s.className = "plante-reste";
      s.textContent = "☜";
      s.setAttribute("aria-hidden", "true");
      document.body.append(s);
      setTimeout(() => s.remove(), 1800);
      fini();
    });
  });

  // ==================================================================
  // DETERMINATION : l'âme se brise… puis se reforme, et on sauvegarde
  // ==================================================================
  function menuSauvegarde() {
    const m = document.createElement("div");
    m.className = "rpg-sauvegarde";
    m.setAttribute("role", "status");
    const s = Math.floor(performance.now() / 1000);
    const temps = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    const lieu = (document.querySelector("main h1")?.innerText || "Portfolio").split("\n").pop().trim();
    m.innerHTML = `<div class="rpg-ligne"><span>EVAN</span><span>NV 2</span><span>${temps}</span></div><p></p><div class="rpg-choix"><span class="actif">Sauvegarder</span><span>Retour</span></div>`;
    m.querySelector("p").textContent = `Portfolio — ${lieu}`;
    document.body.append(m);
    return m;
  }
  const determination = unique("determination", (fini) => {
    policePixel();
    const DUREE = reduit ? 4 : 10.5;
    const [cv, ctx] = toile("sort-determination");
    const L = cv.width, H = cv.height, cx = L / 2, cy = H / 2 - 40;
    const eclats = Array.from({ length: 8 }, () => ({ vx: alea(-180, 180), vy: alea(-300, -90), r: 0, vr: alea(-9, 9) }));
    const pos = (e, dt) => ({ x: cx + e.vx * dt, y: cy + e.vy * dt + 260 * dt * dt });
    let menu = null;
    setTimeout(() => dialogue("* Ce n'est pas encore fini…  Gardez votre DÉTERMINATION !", { duree: 2900 }), reduit ? 0 : 3700);
    setTimeout(() => { menu = menuSauvegarde(); }, reduit ? 800 : 7300);
    setTimeout(() => { if (menu) { menu.classList.add("faite"); menu.querySelector("p").textContent = "Fichier sauvegardé."; } }, reduit ? 1800 : 8700);
    boucle((t) => {
      ctx.clearRect(0, 0, L, H);
      const voile = lisse(t / 0.5) * (1 - lisse((t - (DUREE - 0.6)) / 0.6));
      ctx.fillStyle = `rgba(0,0,0,${0.95 * voile})`;
      ctx.fillRect(0, 0, L, H);
      ctx.globalAlpha = voile;
      if (reduit || t > 7) {
        // l'âme reformée brille, avec le point de sauvegarde
        const b = 1 + Math.max(0, Math.sin(t * 6)) * 0.08;
        ctx.shadowColor = "#ff2020"; ctx.shadowBlur = 25;
        dessinerCoeur(ctx, cx, cy, 52 * b, "#ff1a1a");
        ctx.shadowBlur = 0;
        const sx = cx + 120, sc = 0.8 + 0.3 * Math.sin(t * 8);
        ctx.fillStyle = "#ffec5a";
        ctx.beginPath();
        for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 * sc : 18 * sc, a = (i / 8) * Math.PI * 2 - Math.PI / 2; ctx.lineTo(sx + Math.cos(a) * r, cy + Math.sin(a) * r); }
        ctx.fill();
      } else if (t < 1.3) {
        dessinerCoeur(ctx, cx, cy, 52 * (1 + Math.max(0, Math.sin(t * 6)) * 0.06), "#ff1a1a");
      } else if (t < 2.1) {
        // l'âme se fend, puis les deux moitiés s'écartent
        const ecart = t > 1.8 ? (t - 1.8) * 30 : 0;
        const tr = t < 1.8 ? (Math.random() - 0.5) * 3 : 0;
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.beginPath(); ctx.rect(s < 0 ? 0 : cx, 0, cx, H); ctx.clip();
          dessinerCoeur(ctx, cx + s * ecart + tr, cy, 52, "#ff1a1a");
          ctx.restore();
        }
        ctx.strokeStyle = "#000"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx, cy - 26); ctx.lineTo(cx - 6, cy - 12); ctx.lineTo(cx + 5, cy - 2); ctx.lineTo(cx - 4, cy + 10); ctx.lineTo(cx, cy + 24); ctx.stroke();
      } else {
        // éclats qui tombent, puis qui reviennent en arrière
        const retour = lisse((t - 6.2) / 0.8);
        for (const e of eclats) {
          const p = pos(e, Math.min(t, 3.6) - 2.1);
          const x = p.x + (cx - p.x) * retour, y = p.y + (cy - p.y) * retour;
          ctx.save(); ctx.translate(x, y); ctx.rotate(e.vr * Math.min(t, 3.6) * (1 - retour));
          ctx.fillStyle = "#ff1a1a";
          ctx.fillRect(-5, -5, 6, 6); ctx.fillRect(1, -1, 4, 4); ctx.fillRect(-3, 1, 4, 4);
          ctx.restore();
        }
        // GAME OVER
        const go = lisse((t - 2.7) / 0.9) * (1 - lisse((t - 5.8) / 0.5));
        if (go > 0) {
          ctx.fillStyle = `rgba(255,255,255,${go})`;
          ctx.font = `${Math.round(Math.min(L / 7, 130))}px 'VT323', monospace`;
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("GAME", cx, H * 0.3);
          ctx.fillText("OVER", cx, H * 0.3 + Math.min(L / 7, 130) * 0.85);
        }
      }
      ctx.globalAlpha = 1;
    }, DUREE, () => { cv.remove(); if (menu) menu.remove(); fini(); });
  });

  // ==================================================================
  // SANS : tout le site passe en Comic Sans
  // ==================================================================
  // mode qui reste jusqu'à ce qu'on retape « sans » (ou chronos)
  window.Sorts.enregistrerMode("sans", {
    exclut: ["papyrus"],
    activer() { racine.classList.add("comic"); },
    desactiver() { racine.classList.remove("comic"); },
  });
  function sans() {
    if (window.Sorts.basculerMode("sans")) {
      dialogue("* heh. tout le site est en comic sans maintenant. c'est plus… détendu.", { duree: 3400 });
      notifier("heh heh. (retapez « sans » pour revenir à la police normale)");
    } else notifier("La police normale est de retour. heh.");
  }

  // ==================================================================
  // TOBY : le petit chien qui vole le titre
  // ==================================================================
  const toby = unique("toby", (fini) => {
    const cible = [...document.querySelectorAll("main h1, .projet-hero h1, main h2")].find((el) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 60 && r.top < window.innerHeight - 40 && r.width > 40;
    }) || document.querySelector(".entete .logo");
    if (!cible || reduit) { notifier("Wouf ! (un petit chien est passé par là)"); fini(); return; }
    const chien = document.createElement("div");
    chien.className = "toby";
    chien.setAttribute("aria-hidden", "true");
    chien.textContent = "🐕";
    document.body.append(chien);
    const r = cible.getBoundingClientRect();
    const cx = r.left + r.width / 2, sol = Math.min(window.innerHeight - 50, r.bottom + 6);
    const L = window.innerWidth;
    const avant = cible.style.cssText;
    cible.style.transition = "none";
    const wouf = (x, y) => { const w = document.createElement("span"); w.className = "toby-wouf"; w.textContent = "Wouf !"; w.style.left = `${x}px`; w.style.top = `${y - 50}px`; document.body.append(w); setTimeout(() => w.remove(), 900); };
    let aboye = 0;
    boucle((t) => {
      let x, sens = 1, porte = false;
      if (t < 1.4) x = -60 + (cx + 60) * lisse(t / 1.4);
      else if (t < 1.8) { x = cx; if (!aboye) { aboye = 1; wouf(cx, sol); } }
      else if (t < 3.1) { x = cx + (L + 120 - cx) * lisse((t - 1.8) / 1.3); porte = true; }
      else if (t < 4.1) { x = L + 120; porte = true; if (aboye === 1) { aboye = 2; notifier("Un petit chien a volé le titre !"); } }
      else if (t < 5.6) { x = L + 120 - (L + 120 - cx) * lisse((t - 4.1) / 1.5); sens = -1; porte = true; }
      else { x = cx - (cx + 80) * lisse((t - 5.6) / 1.2); sens = -1; }
      const saut = Math.abs(Math.sin(t * 14)) * 6;
      chien.style.transform = `translate(${x - 24}px, ${sol - 44 - saut}px) scaleX(${-sens})`;
      cible.style.transform = porte ? `translate(${(x - cx).toFixed(1)}px, ${(-saut).toFixed(1)}px) rotate(${(Math.sin(t * 14) * 4).toFixed(1)}deg)` : "";
    }, 6.9, () => { chien.remove(); cible.style.cssText = avant; fini(); });
  });

  // ==================================================================
  // SPAMTON : les publicités [[Incroyables]]
  // ==================================================================
  const PUBS = [
    ["[[OFFRE SPÉCIALE]]", "DEVENEZ UN [[Gros Bonnet]] DÈS AUJOURD'HUI !!"],
    ["FÉLICITATIONS", "VOUS ÊTES LE [[1 997e]] VISITEUR !! CLIQUEZ POUR [[Rien Gagner]]"],
    ["[[Hyperlien Bloqué]]", "CE PORTFOLIO VAUT [[Des Millions]] DE KROMER !!"],
    ["NE PAS FERMER", "UNE [[Affaire en Or]] VOUS ATTEND JUSTE [[Ici]]"],
    ["[[Promo Exclusive]]", "ACHETEZ 1 PROJET, OBTENEZ 1 PROJET [[Gratuit]] !!"],
    ["[[Message Important]]", "VOTRE CURSEUR EST [[Éligible]] À UNE MISE À JOUR !!"],
    ["SATISFAIT OU [[Remboursé]]", "C'EST LE MOMENT DE DEVENIR UN [[Visiteur Fidèle]] !!"],
  ];
  const spamton = unique("spamton", (fini) => {
    if (reduit) { notifier("[[OFFRE SPÉCIALE]] : ce message vaut [[Des Millions]] !"); fini(); return; }
    const DUREE = 9000, MAX = 14;
    const fenetres = new Set();
    let n = 0;
    function pub() {
      if (fenetres.size >= MAX || n > 30) return;
      const [titre, texte] = PUBS[n++ % PUBS.length];
      const f = document.createElement("div");
      f.className = "spam";
      f.style.left = `${alea(10, Math.max(10, window.innerWidth - 320))}px`;
      f.style.top = `${alea(70, Math.max(80, window.innerHeight - 190))}px`;
      f.style.setProperty("--teinte", `${(Math.random() * 360) | 0}deg`);
      f.innerHTML = `<div class="spam-titre"><span></span><button type="button" aria-label="Fermer la publicité">✕</button></div><p></p><button type="button" class="spam-bouton">[[CLIQUEZ ICI]]</button>`;
      f.querySelector(".spam-titre span").textContent = titre;
      f.querySelector("p").textContent = texte;
      // fermer une publicité… en ouvre deux autres
      f.querySelector(".spam-titre button").addEventListener("click", () => { f.remove(); fenetres.delete(f); pub(); pub(); });
      f.querySelector(".spam-bouton").addEventListener("click", () => { f.querySelector("p").textContent = "MERCI POUR VOTRE [[Confiance Aveugle]] !!"; pub(); });
      document.body.append(f);
      fenetres.add(f);
    }
    for (let i = 0; i < 5; i++) setTimeout(pub, 250 + i * 450);
    const id = setInterval(pub, 900);
    setTimeout(() => {
      clearInterval(id);
      fenetres.forEach((f) => f.classList.add("sortie"));
      setTimeout(() => { fenetres.forEach((f) => f.remove()); fini(); }, 450);
      dialogue("* [[MERCI]] DE VOTRE VISITE, [[Gros Bonnet]] !", { duree: 2200 });
    }, DUREE);
  });

  // ==================================================================
  // CHARA : quelqu'un d'autre prend le contrôle (grimoire maudit)
  // ==================================================================
  function fissure(L, H, cx, cy, a) {
    // une fissure en zigzag le long de l'entaille, avec des branches
    const d = Math.hypot(L, H);
    const pts = [];
    for (let s = -d / 2; s <= d / 2; s += 26) {
      const j = alea(-9, 9);
      pts.push([cx + Math.cos(a) * s - Math.sin(a) * j, cy + Math.sin(a) * s + Math.cos(a) * j]);
    }
    const branches = [];
    for (let i = 2; i < pts.length - 2; i += 3) {
      if (Math.random() < 0.45) continue;
      const b = [pts[i]];
      let ang = a + (Math.random() < 0.5 ? 1 : -1) * alea(0.5, 1.2);
      let [x, y] = pts[i];
      for (let k = 0; k < 4; k++) { x += Math.cos(ang) * alea(18, 40); y += Math.sin(ang) * alea(18, 40); ang += alea(-0.4, 0.4); b.push([x, y]); }
      branches.push(b);
    }
    return { pts, branches };
  }
  function trait(ctx, pts) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  // découpe l'écran en éclats (grille rayonnante autour du point d'impact), comme glacies
  function eclatsEcran(L, H, cx, cy) {
    const n = 12, loin = Math.hypot(L, H);
    const anneaux = [0, 70, 170, 310, 500, 760, loin];
    const pts = Array.from({ length: n }, (_, i) => {
      const a0 = (i / n) * Math.PI * 2 + alea(-0.15, 0.15);
      return anneaux.map((r, k) => {
        const rr = k === 0 ? 0 : r * alea(0.85, 1.15), aa = a0 + (k === 0 ? 0 : alea(-0.08, 0.08));
        return { x: cx + Math.cos(aa) * rr, y: cy + Math.sin(aa) * rr };
      });
    });
    const eclats = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      for (let k = 0; k < anneaux.length - 1; k++) {
        const poly = k === 0 ? [pts[i][0], pts[i][1], pts[j][1]] : [pts[i][k], pts[i][k + 1], pts[j][k + 1], pts[j][k]];
        const gx = poly.reduce((s, p) => s + p.x, 0) / poly.length, gy = poly.reduce((s, p) => s + p.y, 0) / poly.length;
        const dir = Math.atan2(gy - cy, gx - cx), force = 1 / (1 + k * 0.35);
        eclats.push({ poly, gx, gy, ox: gx, oy: gy, vx: Math.cos(dir) * alea(80, 260) * force, vy: Math.sin(dir) * alea(80, 260) * force - alea(40, 160), rot: 0, vrot: alea(-2.5, 2.5) * force, retard: k * 0.05 + Math.random() * 0.08 });
      }
    }
    return eclats;
  }
  const chara = unique("chara", (fini) => {
    if (reduit) { notifier("* Salut. =)"); fini(); return; }
    policePixel();
    const [cv, ctx] = toile("sort-chara");
    const L = cv.width, H = cv.height;
    const lignes = [[0.8, "* Salut."], [2.0, "* Tu croyais vraiment contrôler ce portfolio ?"], [3.7, "* Laisse-moi faire."]];
    // les entailles s'enchaînent de plus en plus vite
    const coupes = [];
    let tc = 5.0;
    for (let i = 0; i < (leger() ? 9 : 14); i++) {
      const cx = alea(L * 0.15, L * 0.85), cy = alea(H * 0.15, H * 0.85), a = alea(-1.2, 1.2) + (i % 2 ? Math.PI / 2 : 0);
      coupes.push({ t: tc, cx, cy, a, f: fissure(L, H, cx, cy, a) });
      tc += Math.max(0.09, 0.32 - i * 0.025);
    }
    const BRIS = tc + 0.45; // l'écran éclate
    const SOURIRE = BRIS + 1.5;
    const DUREE = SOURIRE + 3.4;
    const ix = L / 2, iy = H / 2;
    let verre = null, eclats = null;
    const poudre = [];
    // le verre fissuré : un voile pourpre, les fissures de chaque entaille, un reflet
    function figer() {
      verre = document.createElement("canvas");
      verre.width = L; verre.height = H;
      const g = verre.getContext("2d");
      const fond = g.createRadialGradient(ix, iy, 0, ix, iy, Math.hypot(L, H) / 2);
      fond.addColorStop(0, "rgba(70, 6, 16, 0.96)"); fond.addColorStop(1, "rgba(28, 2, 6, 0.96)");
      g.fillStyle = fond; g.fillRect(0, 0, L, H);
      g.strokeStyle = "rgba(255, 225, 230, 0.85)"; g.lineWidth = 2;
      for (const c of coupes) { trait(g, c.f.pts); g.lineWidth = 1.2; c.f.branches.forEach((b) => trait(g, b)); g.lineWidth = 2; }
      eclats = eclatsEcran(L, H, ix, iy);
      for (let i = 0; i < (leger() ? 120 : 260); i++) {
        const a = Math.random() * Math.PI * 2, v = alea(100, 700);
        poudre.push({ x: ix, y: iy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, vie: alea(0.5, 1.3), s: alea(1.5, 4), c: Math.random() < 0.5 ? "#ff2a3d" : "#ffd9de" });
      }
      trembler(700);
      if (window.Magie) window.Magie.onde(ix, iy, "sang");
    }
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const sortie = 1 - lisse((t - (DUREE - 0.9)) / 0.9);
      if (t < BRIS) {
        // fond sombre ; un peu moins pendant les entailles pour voir la page se fissurer
        let fond = lisse(t / 0.8) * 0.93;
        if (t > 4.8) fond = 0.93 - 0.15 * lisse((t - 4.8) / 0.3);
        ctx.fillStyle = `rgba(${t > 4.8 ? 30 : 6}, 0, ${t > 4.8 ? 5 : 1}, ${fond})`;
        ctx.fillRect(0, 0, L, H);
      } else {
        if (!verre) figer();
        ctx.fillStyle = `rgba(0, 0, 0, ${sortie})`;
        ctx.fillRect(0, 0, L, H);
      }
      // texte tapé lentement, rouge et tremblant
      const texte = 1 - lisse((t - 4.4) / 0.5);
      if (texte > 0) {
        ctx.font = `${Math.round(Math.min(L / 22, 44))}px 'VT323', monospace`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        let y = H / 2 - 60;
        for (const [t0, l] of lignes) {
          if (t < t0) continue;
          const n = Math.min(l.length, Math.floor((t - t0) * 18));
          ctx.fillStyle = `rgba(255, 40, 60, ${texte})`;
          ctx.fillText(l.slice(0, n), L / 2 + (Math.random() - 0.5) * 1.5, y + (Math.random() - 0.5) * 1.5);
          y += 56;
        }
      }
      if (t < BRIS) {
        // entailles rouges, puis l'écran se fissure le long de chacune
        for (const c of coupes) {
          const e = t - c.t;
          if (e < 0) continue;
          if (!c.faite && e >= 0.12) { c.faite = true; trembler(220); }
          if (e < 0.5) {
            const k = Math.min(1, e / 0.12), a = 1 - Math.max(0, (e - 0.12) / 0.38);
            const d = Math.hypot(L, H) / 2;
            ctx.save();
            ctx.translate(c.cx, c.cy); ctx.rotate(c.a);
            ctx.strokeStyle = `rgba(255, 25, 45, ${a})`;
            ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 22;
            ctx.lineCap = "round";
            ctx.lineWidth = 12 * a + 2;
            ctx.beginPath(); ctx.moveTo(-d, 0); ctx.lineTo(-d + 2 * d * k, 0); ctx.stroke();
            ctx.restore();
          }
          if (e > 0.1) {
            ctx.save();
            ctx.strokeStyle = "rgba(255, 235, 238, 0.9)";
            ctx.shadowColor = "rgba(255, 60, 80, 0.8)"; ctx.shadowBlur = 6;
            ctx.lineWidth = 2;
            trait(ctx, c.f.pts);
            ctx.lineWidth = 1.2;
            c.f.branches.forEach((b) => trait(ctx, b));
            ctx.restore();
          }
        }
      } else {
        // l'écran éclate : chaque morceau emporte son bout de verre fissuré et tombe en tournant
        const k = (t - BRIS) / 1.8;
        for (const c of eclats) {
          if (t - BRIS > c.retard) { c.vy += 900 * dt; c.gx += c.vx * dt; c.gy += c.vy * dt; c.rot += c.vrot * dt; }
          const al = Math.max(0, 1 - Math.max(0, k - 0.35) / 0.65);
          if (al <= 0) continue;
          ctx.save();
          ctx.globalAlpha = al;
          ctx.translate(c.gx, c.gy); ctx.rotate(c.rot); ctx.translate(-c.ox, -c.oy);
          ctx.beginPath();
          c.poly.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
          ctx.closePath();
          ctx.save(); ctx.clip(); ctx.drawImage(verre, 0, 0); ctx.restore();
          ctx.strokeStyle = "rgba(255, 200, 210, 0.8)"; ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }
        for (const p of poudre) {
          p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vie -= dt;
          if (p.vie <= 0) continue;
          ctx.globalAlpha = p.vie; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s);
        }
        ctx.globalAlpha = 1;
      }
      // dans le noir : le sourire
      const s = lisse((t - SOURIRE) / 0.9) * sortie;
      if (s > 0) {
        const taille = Math.min(L, H) * (0.3 + 0.04 * lisse((t - SOURIRE) / 3));
        const vacille = Math.random() < 0.06 ? 0.55 : 1;
        ctx.save();
        ctx.translate(L / 2 + (Math.random() - 0.5) * 2, H / 2 + (Math.random() - 0.5) * 2);
        ctx.font = `${Math.round(taille)}px 'VT323', monospace`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = `rgba(230, 10, 30, ${s * vacille})`;
        ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 40;
        ctx.fillText("=)", 0, 0);
        ctx.shadowBlur = 0;
        ctx.restore();
      }
    }, DUREE, () => { cv.remove(); fini(); });
  });

  // petits projectiles blancs (utilisés par omega)
  function grain(ctx, x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // ==================================================================
  // TEMMIE : les titres sont « temmifiés »
  // ==================================================================
  function temmifier(texte) {
    return [...texte].map((c, i) => {
      if (!/[a-zà-ÿ]/i.test(c)) return c;
      let x = Math.random() < 0.5 ? c.toUpperCase() : c.toLowerCase();
      if (/[aeiouy]/i.test(c) && Math.random() < 0.2) x += x;
      return x;
    }).join("");
  }
  // Tout le texte du site (pas seulement les titres) ; les titres tremblent et changent sans arrêt.
  const IGNORE_TEM = "script, style, noscript, textarea, input, select, code, pre, svg, canvas, .grimoire, .notifications, .rpg-dialogue, .sort-canvas, .visionneuse";
  let temTextes = null, temTitres = null, temMinuteur = null;
  function temmifierPage() {
    temTextes = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (!n.nodeValue.trim() || !n.parentElement || n.parentElement.closest(IGNORE_TEM) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let n = w.nextNode(); n; n = w.nextNode()) temTextes.push({ n, original: n.nodeValue });
    temTextes.forEach((c) => { c.n.nodeValue = temmifier(c.original); });
    temTitres = temTextes.filter((c) => c.n.parentElement.closest("h1, h2, h3, .bouton, .entete .logo, .entete nav a"));
    temTitres.forEach((c) => c.n.parentElement.classList.add("tem-tremble"));
    if (!reduit) temMinuteur = setInterval(() => temTitres.forEach((c) => { if (c.n.isConnected) c.n.nodeValue = temmifier(c.original); }), 700);
  }
  function detemmifierPage() {
    clearInterval(temMinuteur);
    if (!temTextes) return;
    temTextes.forEach((c) => { if (c.n.isConnected) c.n.nodeValue = c.original; });
    temTitres.forEach((c) => c.n.parentElement && c.n.parentElement.classList.remove("tem-tremble"));
    temTextes = temTitres = null;
  }
  window.Sorts.enregistrerMode("temmie", { activer() { policePixel(); temmifierPage(); }, desactiver: detemmifierPage });
  function temmie() {
    if (window.Sorts.basculerMode("temmie")) {
      dialogue("* hOI !! bIEnvENuuE oO pOrTfOLIo d'EvAN !! tEm a bESoIN d'aRgEnT pOuR l'ÉcOOLe !!", { duree: 3600 });
      notifier("tOuT eSt tEmmIFié !! (retapez « temmie » pour revenir)");
    } else notifier("Le texte redevient normal… bOi.");
  }

  // ==================================================================
  // PAPYRUS : la police… particulière (reste jusqu'à ce qu'on retape « papyrus »)
  // ==================================================================
  window.Sorts.enregistrerMode("papyrus", {
    exclut: ["sans"],
    activer() { racine.classList.add("papyrus"); },
    desactiver() { racine.classList.remove("papyrus"); },
  });
  function papyrus() {
    if (!window.Sorts.basculerMode("papyrus")) { notifier("Le site retrouve une police… ordinaire. Dommage."); return; }
    const titre = document.createElement("div");
    titre.className = "papyrus-cri";
    titre.setAttribute("aria-hidden", "true");
    titre.innerHTML = "NYEH HEH HEH !<span>🍝</span>";
    document.body.append(titre);
    notifier("Le site entier est maintenant écrit en Papyrus. Quelle élégance. (retapez « papyrus » pour revenir)");
    setTimeout(() => titre.remove(), reduit ? 2500 : 4000);
  }

  // ==================================================================
  // JEVIL : le chaos
  // ==================================================================
  const jevil = unique("jevil", (fini) => {
    if (reduit) { notifier("* CHAOS, CHAOS !"); fini(); return; }
    const DUREE = 7.5;
    const [cv, ctx] = toile("sort-jevil");
    const L = cv.width, H = cv.height, cx = L / 2, cy = H / 2;
    const els = prendre(leger() ? 150 : 400).map((e) => Object.assign(e, { v: alea(180, 540) * (Math.random() < 0.5 ? -1 : 1) }));
    const couleurs = { "♠": "#2b2b2b", "♣": "#2b2b2b", "♥": "#e0213a", "♦": "#e0213a" };
    const cartes = Array.from({ length: leger() ? 24 : 48 }, (_, i) => ({ s: "♠♥♣♦"[i % 4], a: (i / 48) * Math.PI * 2, r: alea(80, Math.min(L, H) * 0.5), v: alea(0.8, 2) * (i % 2 ? 1 : -1), rot: 0 }));
    dialogue("* CHAOS, CHAOS !", { duree: 2000, haut: true });
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const force = lisse(t / 0.8) * (1 - lisse((t - (DUREE - 1.2)) / 1));
      ctx.fillStyle = `rgba(30, 0, 50, ${0.35 * force})`;
      ctx.fillRect(0, 0, L, H);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (const c of cartes) {
        c.a += c.v * dt * force; c.rot += dt * 4;
        const x = cx + Math.cos(c.a) * c.r, y = cy + Math.sin(c.a) * c.r * 0.7;
        ctx.save(); ctx.translate(x, y); ctx.rotate(c.rot); ctx.globalAlpha = force;
        ctx.fillStyle = "#fff"; ctx.fillRect(-14, -19, 28, 38);
        ctx.strokeStyle = "#9b4dff"; ctx.lineWidth = 2; ctx.strokeRect(-14, -19, 28, 38);
        ctx.fillStyle = couleurs[c.s]; ctx.font = "22px serif"; ctx.fillText(c.s, 0, 1);
        ctx.restore();
      }
      for (const e of els) e.el.style.transform = `rotate(${(e.v * t * force).toFixed(1)}deg)`;
    }, DUREE, () => { rendre(els); cv.remove(); fini(); });
  });

  // ==================================================================
  // NOELLE : la neige et les guirlandes (un clic lance un éclat de glace)
  // ==================================================================
  const noelle = unique("noelle", (fini) => {
    const DUREE = reduit ? 4 : 10;
    const [cv, ctx] = toile("sort-noelle");
    const L = cv.width, H = cv.height;
    const flocons = Array.from({ length: leger() ? 90 : 220 }, () => ({ x: alea(0, L), y: alea(-H, 0), v: alea(30, 110), r: alea(1, 4), ph: alea(0, 6) }));
    const ampoules = Array.from({ length: Math.round(L / 46) }, (_, i) => ({ i, c: ["#ff4d4d", "#ffd84d", "#4dff88", "#4dc3ff", "#ff7af5"][i % 5] }));
    dialogue("* Oh ! Euh… il neige ? C'est… c'est plutôt joli, non ?", { duree: 3000 });
    const glace = (e) => { if (window.Magie) window.Magie.explosion(e.clientX, e.clientY, 22, ["cyan", "blanc"], 6); };
    window.addEventListener("pointerdown", glace);
    setTimeout(() => notifier("Cliquez n'importe où : un éclat de glace !"), 1200);
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const vis = lisse(t / 0.8) * (1 - lisse((t - (DUREE - 1)) / 1));
      // guirlande lumineuse sous l'en-tête
      const y0 = 88;
      ctx.globalAlpha = vis;
      ctx.strokeStyle = "#2b4a2b"; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= L; x += 8) { const k = (x % 230) / 230; ctx.lineTo(x, y0 + Math.sin(k * Math.PI) * 26); }
      ctx.stroke();
      for (const a of ampoules) {
        const x = a.i * 46 + 23, k = (x % 230) / 230, y = y0 + Math.sin(k * Math.PI) * 26 + 6;
        const on = Math.sin(t * 4 + a.i * 1.7) > -0.3;
        ctx.fillStyle = on ? a.c : "#333";
        ctx.shadowColor = a.c; ctx.shadowBlur = on ? 14 : 0;
        ctx.beginPath(); ctx.ellipse(x, y, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      // neige
      ctx.fillStyle = "#fff";
      for (const f of flocons) {
        f.y += f.v * dt; f.x += Math.sin(t + f.ph) * 15 * dt;
        if (f.y > H + 5) { f.y = -5; f.x = alea(0, L); }
        ctx.globalAlpha = vis * 0.85;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }, DUREE, () => { window.removeEventListener("pointerdown", glace); cv.remove(); fini(); });
  });

  // ==================================================================
  // RALSEI : soins et gâteau
  // ==================================================================
  const ralsei = unique("ralsei", (fini) => {
    const DUREE = reduit ? 4 : 7.5;
    const [cv, ctx] = toile("sort-ralsei");
    const L = cv.width, H = cv.height;
    const blocs = elementsVisibles(60, true);
    const soins = [];
    const croix = [];
    blocs.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      soins.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, t: 0.6 + (i / blocs.length) * 3, n: (alea(20, 99)) | 0 });
    });
    racine.classList.add("soigne");
    dialogue("* Tout le monde a récupéré des PV ! … Quelqu'un veut une part de gâteau ?", { duree: 3600 });
    const gateau = { y: -60 };
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const vis = lisse(t / 0.6) * (1 - lisse((t - (DUREE - 0.8)) / 0.8));
      ctx.fillStyle = `rgba(120, 255, 170, ${0.08 * vis})`;
      ctx.fillRect(0, 0, L, H);
      // anneau de soin autour du curseur
      const k = (t * 0.9) % 1;
      ctx.strokeStyle = `rgba(120, 255, 170, ${(1 - k) * 0.8 * vis})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(souris.x, souris.y, 20 + k * 70, 0, Math.PI * 2); ctx.stroke();
      if (Math.random() < 0.5) croix.push({ x: alea(0, L), y: H + 10, v: alea(40, 110), vie: 1 });
      ctx.fillStyle = "rgba(140, 255, 180, 0.8)";
      for (const c of croix) { c.y -= c.v * dt; c.vie -= dt * 0.25; ctx.globalAlpha = Math.max(0, c.vie) * vis; ctx.fillRect(c.x - 6, c.y - 2, 12, 4); ctx.fillRect(c.x - 2, c.y - 6, 4, 12); }
      ctx.globalAlpha = 1;
      // nombres de soin au-dessus des éléments
      ctx.font = "700 22px 'VT323', monospace"; ctx.textAlign = "center";
      for (const s of soins) {
        const a = t - s.t;
        if (a < 0 || a > 1.4) continue;
        ctx.globalAlpha = Math.min(1, (1.4 - a) * 2) * vis;
        ctx.fillStyle = "#000"; ctx.fillText(`+${s.n} PV`, s.x + 2, s.y - a * 40 + 2);
        ctx.fillStyle = "#5dff8f"; ctx.fillText(`+${s.n} PV`, s.x, s.y - a * 40);
      }
      ctx.globalAlpha = 1;
      // un gâteau tombe doucement
      if (t > 3.6) {
        gateau.y = Math.min(H / 2 - 40, gateau.y + 260 * dt);
        ctx.globalAlpha = vis;
        ctx.font = "72px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("🎂", L / 2, gateau.y);
        ctx.globalAlpha = 1;
      }
    }, DUREE, () => { racine.classList.remove("soigne"); cv.remove(); fini(); });
  });

  // ==================================================================
  // BERDLY : le plus intelligent (selon lui)
  // ==================================================================
  const NOTES_BERDLY = [
    "Ce titre manque cruellement d'intelligence.",
    "Erreur : pas assez de génie détecté.",
    "J'aurais fait mieux. Évidemment.",
    "Remarque pertinente : ceci est un bouton.",
    "À relire avec un QI supérieur.",
    "Approuvé… presque.",
    "Techniquement, c'est discutable.",
    "Intéressant. Pour un débutant.",
  ];
  const berdly = unique("berdly", (fini) => {
    const DUREE = reduit ? 4000 : 9000;
    const cibles = elementsVisibles(80, true).filter((el) => el.textContent.trim().length > 2).sort(() => Math.random() - 0.5).slice(0, leger() ? 4 : 7);
    const notes = [];
    racine.classList.add("pedant");
    dialogue("* Techniquement, je suis le plus intelligent ici. C'est un fait scientifique.", { duree: 3400 });
    cibles.forEach((el, i) => setTimeout(() => {
      const r = el.getBoundingClientRect();
      const n = document.createElement("div");
      n.className = "berdly-note";
      n.setAttribute("aria-hidden", "true");
      n.textContent = NOTES_BERDLY[i % NOTES_BERDLY.length];
      n.style.left = `${Math.min(window.innerWidth - 230, Math.max(10, r.left + r.width * 0.6))}px`;
      n.style.top = `${Math.max(80, r.top - 20)}px`;
      n.style.rotate = `${alea(-6, 6).toFixed(1)}deg`;
      document.body.append(n);
      notes.push(n);
    }, 900 + i * 650));
    const qi = document.createElement("div");
    qi.className = "berdly-qi";
    qi.setAttribute("aria-hidden", "true");
    document.body.append(qi);
    const t0 = performance.now();
    const id = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 5000); qi.textContent = `QI : ${Math.round(100 + k * k * 100)}${k >= 1 ? "+" : ""}`; }, 60);
    // des plumes bleues tombent
    const [cv, ctx] = toile("sort-berdly");
    const plumes = Array.from({ length: 14 }, () => ({ x: alea(0, cv.width), y: alea(-cv.height, 0), v: alea(40, 90), ph: alea(0, 6) }));
    boucle((t, dt) => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const p of plumes) {
        p.y += p.v * dt;
        if (p.y > cv.height + 20) p.y = -20;
        ctx.save(); ctx.translate(p.x + Math.sin(t * 2 + p.ph) * 30, p.y); ctx.rotate(Math.sin(t * 2 + p.ph) * 0.6);
        ctx.fillStyle = "#4da3ff";
        ctx.beginPath(); ctx.ellipse(0, 0, 4, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#1f5fa8"; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 16); ctx.stroke();
        ctx.restore();
      }
    }, DUREE / 1000, () => cv.remove());
    setTimeout(() => {
      clearInterval(id);
      notes.forEach((n) => n.remove());
      qi.remove();
      racine.classList.remove("pedant");
      fini();
    }, DUREE);
  });

  // ==================================================================
  // SUSIE : Rude Buster
  // ==================================================================
  const susie = unique("susie", (fini) => {
    if (reduit) { notifier("* Rude Buster !"); fini(); return; }
    const DUREE = 5.5;
    const [cv, ctx] = toile("sort-susie");
    const L = cv.width, H = cv.height;
    const els = prendre(leger() ? 150 : 400).map((e) => { const r = e.el.getBoundingClientRect(); return Object.assign(e, { x: r.left + r.width / 2, y: r.top + r.height / 2, touche: false }); });
    const y = Math.min(H * 0.75, Math.max(H * 0.25, souris.y));
    const degats = [];
    const traine = [];
    dialogue("* Pousse-toi, je m'en occupe !", { duree: 1500, haut: true });
    let lance = false;
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      if (t > 1.3 && !lance) { lance = true; trembler(400); }
      const k = (t - 1.3) / 1.1;
      if (k > 0 && k < 1.3) {
        const x = -200 + (L + 400) * k;
        // le croissant d'énergie (en forme de hache)
        traine.push({ x, vie: 0.5 });
        for (const tr of traine) {
          tr.vie -= dt;
          ctx.fillStyle = `rgba(200, 80, 255, ${Math.max(0, tr.vie) * 0.35})`;
          ctx.beginPath(); ctx.ellipse(tr.x - 30, y, 40, 130, 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
        }
        ctx.save();
        ctx.translate(x, y);
        const g = ctx.createLinearGradient(-60, 0, 80, 0);
        g.addColorStop(0, "rgba(120, 30, 200, 0)"); g.addColorStop(0.5, "#c04dff"); g.addColorStop(1, "#ffd0ff");
        ctx.fillStyle = g;
        ctx.shadowColor = "#d36bff"; ctx.shadowBlur = 30;
        ctx.beginPath();
        ctx.moveTo(-40, -150); ctx.quadraticCurveTo(110, 0, -40, 150); ctx.quadraticCurveTo(40, 0, -40, -150);
        ctx.fill();
        ctx.restore();
        // les éléments touchés encaissent
        for (const e of els) {
          if (e.touche || Math.abs(e.x - x) > 40 || Math.abs(e.y - y) > 220) continue;
          e.touche = true;
          e.el.classList.add("choc");
          degats.push({ x: e.x, y: e.y, n: (alea(80, 240)) | 0, t });
        }
      }
      // nombres de dégâts
      ctx.font = "700 30px 'VT323', monospace"; ctx.textAlign = "center";
      for (const d of degats) {
        const a = t - d.t;
        if (a > 1.6) continue;
        ctx.globalAlpha = Math.min(1, (1.6 - a) * 2);
        const yy = d.y - 20 - Math.sin(Math.min(a, 0.5) * Math.PI) * 30;
        ctx.fillStyle = "#000"; ctx.fillText(String(d.n), d.x + 2, yy + 2);
        ctx.fillStyle = "#fff"; ctx.fillText(String(d.n), d.x, yy);
      }
      ctx.globalAlpha = 1;
    }, DUREE, () => { els.forEach((e) => e.el.classList.remove("choc")); rendre(els); cv.remove(); fini(); });
    setTimeout(() => { const b = document.createElement("div"); b.className = "banniere-demon susie-banniere"; b.textContent = "RUDE BUSTER"; document.body.append(b); setTimeout(() => b.remove(), 2200); }, 900);
  });

  // ==================================================================
  // METTATON : le show télévisé
  // ==================================================================
  const mettaton = unique("mettaton", (fini) => {
    if (reduit) { notifier("Audience record pour ce portfolio !"); fini(); return; }
    const DUREE = 8;
    const [cv, ctx] = toile("sort-mettaton");
    const L = cv.width, H = cv.height;
    const confettis = [];
    const bandeau = document.createElement("div");
    bandeau.className = "show-bandeau";
    bandeau.setAttribute("aria-hidden", "true");
    bandeau.innerHTML = `<span class="show-direct">● EN DIRECT</span><span class="show-titre">LE GRAND SHOW DU PORTFOLIO</span><span class="show-audience">Audience : <b>0</b></span>`;
    document.body.append(bandeau);
    const audience = bandeau.querySelector("b");
    dialogue("* MESDAMES ET MESSIEURS… bienvenue dans le show le plus glamour du web !", { duree: 3200 });
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const vis = lisse(t / 0.6) * (1 - lisse((t - (DUREE - 0.7)) / 0.7));
      ctx.fillStyle = `rgba(0, 0, 0, ${0.5 * vis})`;
      ctx.fillRect(0, 0, L, H);
      // projecteurs
      ctx.globalCompositeOperation = "lighter";
      [[0.2, 1.3, "255,120,200"], [0.8, -1.1, "120,200,255"], [0.5, 0.7, "255,230,140"]].forEach(([px, v, col]) => {
        const a = Math.sin(t * v) * 0.5;
        const x0 = L * px, x1 = x0 + Math.sin(a) * H;
        const g = ctx.createLinearGradient(x0, 0, x1, H);
        g.addColorStop(0, `rgba(${col}, ${0.45 * vis})`); g.addColorStop(1, `rgba(${col}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x0 - 10, 0); ctx.lineTo(x0 + 10, 0); ctx.lineTo(x1 + 160, H); ctx.lineTo(x1 - 160, H); ctx.closePath(); ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over";
      // confettis
      if (t < DUREE - 1.5) for (let i = 0; i < (leger() ? 2 : 5); i++) confettis.push({ x: alea(0, L), y: -10, vx: alea(-40, 40), vy: alea(120, 260), rot: alea(0, 6), vr: alea(-8, 8), c: `hsl(${(Math.random() * 360) | 0}, 90%, 60%)` });
      for (const c of confettis) {
        c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.globalAlpha = vis; ctx.fillStyle = c.c; ctx.fillRect(-4, -2, 8, 4); ctx.restore();
      }
      for (let i = confettis.length - 1; i >= 0; i--) if (confettis[i].y > H + 20) confettis.splice(i, 1);
      audience.textContent = Math.floor(Math.min(1, t / 5) ** 2 * 99999).toLocaleString("fr-FR");
    }, DUREE, () => { cv.remove(); bandeau.remove(); notifier("Audience record : 99 999 spectateurs !"); fini(); });
  });

  // ==================================================================
  // Sorts sombres (grimoire maudit uniquement)
  // ==================================================================

  // OMEGA : la forme ultime de la fleur — tuyaux, yeux, télé, mâchoires
  const omega = unique("omega", (fini) => {
    if (reduit) { notifier("* Ta sauvegarde ? Elle est à moi maintenant."); fini(); return; }
    policePixel();
    const DUREE = 11;
    const [cv, ctx] = toile("sort-omega");
    const L = cv.width, H = cv.height, cx = L / 2, cy = H / 2 - 20;
    const TW = Math.min(300, L * 0.42), TH = TW * 0.72;
    const bruit = document.createElement("canvas");
    bruit.width = 120; bruit.height = 90;
    const bctx = bruit.getContext("2d");
    const img = bctx.createImageData(120, 90);
    // tuyaux organiques : du bord vers la télé
    const tuyaux = Array.from({ length: leger() ? 8 : 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2 + alea(-0.15, 0.15);
      const d = Math.hypot(L, H) / 2 + 40;
      return { x0: cx + Math.cos(a) * d, y0: cy + Math.sin(a) * d, cx1: cx + Math.cos(a + alea(-0.6, 0.6)) * d * 0.55, cy1: cy + Math.sin(a + alea(-0.6, 0.6)) * d * 0.55, x1: cx + Math.cos(a) * TW * 0.45, y1: cy + Math.sin(a) * TH * 0.45, ep: alea(18, 34), depart: alea(0.6, 1.8) };
    });
    const point = (p, k) => [(1 - k) ** 2 * p.x0 + 2 * (1 - k) * k * p.cx1 + k * k * p.x1, (1 - k) ** 2 * p.y0 + 2 * (1 - k) * k * p.cy1 + k * k * p.y1];
    // des yeux posés sur les tuyaux
    const yeux = tuyaux.flatMap((p, i) => (i % 2 ? [] : [{ p, k: alea(0.25, 0.6), r: alea(12, 24), ph: alea(0, 6) }]));
    const graines = [];
    const textes = ["HI HI HI", "=)", "TU NE PEUX PAS GAGNER", "SAUVEGARDE : À MOI"];
    let prochaineGraine = 3;
    setTimeout(() => dialogue("* Ta sauvegarde ? Elle est à moi maintenant.", { duree: 2900, haut: true }), 700);
    const etiquette = document.createElement("div");
    etiquette.className = "omega-sauvegarde";
    etiquette.setAttribute("aria-hidden", "true");
    setTimeout(() => { etiquette.textContent = "★ FICHIER SAUVEGARDÉ"; document.body.append(etiquette); }, 4200);
    setTimeout(() => { etiquette.textContent = "F̷I̸C̵H̶I̷E̴R̷ ̸É̵C̶R̷A̴S̷É̸"; etiquette.classList.add("corrompue"); trembler(600); }, 5600);
    setTimeout(() => etiquette.remove(), 8000);
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const vis = lisse(t / 0.8) * (1 - lisse((t - (DUREE - 1)) / 1));
      ctx.fillStyle = `rgba(4, 12, 4, ${0.9 * vis})`;
      ctx.fillRect(0, 0, L, H);
      ctx.globalAlpha = vis;
      // tuyaux (anneaux réguliers, comme des tuyaux de chair et de métal)
      for (const p of tuyaux) {
        const lg = lisse((t - p.depart) / 1.6);
        if (lg <= 0) continue;
        const n = Math.floor(lg * 40);
        for (let i = 0; i <= n; i++) {
          const [x, y] = point(p, i / 40);
          ctx.fillStyle = i % 4 === 0 ? "#2f3a2c" : "#6f7d63";
          ctx.beginPath(); ctx.arc(x, y, p.ep / 2, 0, Math.PI * 2); ctx.fill();
        }
      }
      // yeux qui suivent le curseur et clignent
      for (const e of yeux) {
        if (t < e.p.depart + 1.4) continue;
        const [x, y] = point(e.p, e.k);
        const cl = Math.max(0.08, Math.abs(Math.sin(t * 0.9 + e.ph * 3)) > 0.97 ? 0.1 : 1);
        ctx.fillStyle = "#f4f1e8";
        ctx.beginPath(); ctx.ellipse(x, y, e.r, e.r * cl, 0, 0, Math.PI * 2); ctx.fill();
        const a = Math.atan2(souris.y - y, souris.x - x);
        ctx.fillStyle = "#111";
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * e.r * 0.4, y + Math.sin(a) * e.r * 0.4 * cl, e.r * 0.42 * cl, 0, Math.PI * 2); ctx.fill();
      }
      // mâchoires de plante carnivore dans les coins du bas
      for (const s of [-1, 1]) {
        const mx = s < 0 ? 90 : L - 90, my = H - 90, ouv = 0.25 + 0.35 * Math.abs(Math.sin(t * 2.4 + (s > 0 ? 1 : 0)));
        for (const m of [-1, 1]) {
          ctx.save(); ctx.translate(mx, my); ctx.scale(-s, 1); ctx.rotate(m * ouv);
          ctx.fillStyle = "#4f8f3f";
          ctx.beginPath(); ctx.arc(0, 0, 70, m < 0 ? Math.PI : 0, m < 0 ? Math.PI * 2 : Math.PI); ctx.fill();
          ctx.fillStyle = "#f4f1e8";
          for (let d = -60; d <= 60; d += 15) { ctx.beginPath(); ctx.moveTo(d - 6, 0); ctx.lineTo(d + 6, 0); ctx.lineTo(d, -m * 16); ctx.fill(); }
          ctx.restore();
        }
      }
      // la télévision au centre : parasites et messages
      const tv = lisse((t - 1.2) / 0.8);
      if (tv > 0) {
        for (let i = 0; i < img.data.length; i += 4) { const v = (Math.random() * 255) | 0; img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255; }
        bctx.putImageData(img, 0, 0);
        ctx.save();
        ctx.translate(cx, cy); ctx.scale(tv, tv);
        ctx.fillStyle = "#8a948a"; ctx.fillRect(-TW / 2 - 18, -TH / 2 - 18, TW + 36, TH + 36);
        ctx.fillStyle = "#3a403a"; ctx.fillRect(-TW / 2 - 6, -TH / 2 - 6, TW + 12, TH + 12);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(bruit, -TW / 2, -TH / 2, TW, TH);
        const msg = textes[Math.floor(t * 1.3) % textes.length];
        if (Math.sin(t * 7) > -0.2) {
          ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(-TW / 2, -24, TW, 48);
          ctx.fillStyle = "#ff2a3d"; ctx.font = `${Math.round(TW / 9)}px 'VT323', monospace`;
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(msg, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3);
        }
        ctx.restore();
      }
      // graines tirées depuis la télé vers le curseur
      if (t > prochaineGraine && t < DUREE - 1.5) {
        prochaineGraine = t + 0.18;
        const a = Math.atan2(souris.y - cy, souris.x - cx) + alea(-0.3, 0.3);
        graines.push({ x: cx, y: cy, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520 });
      }
      for (const g of graines) { g.x += g.vx * dt; g.y += g.vy * dt; grain(ctx, g.x, g.y, Math.atan2(g.vy, g.vx)); }
      ctx.globalAlpha = 1;
    }, DUREE, () => { cv.remove(); etiquette.remove(); fini(); });
  });

  // KNIGHT : l'épée du Chevalier ouvre une fontaine de ténèbres qui avale l'écran,
  // puis une lame fend l'écran en deux et brise la fontaine.
  function epee(ctx, x, y, ang, lg, alpha) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    ctx.globalAlpha = alpha;
    ctx.shadowColor = "#fff"; ctx.shadowBlur = 12;
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.moveTo(lg, 0); ctx.lineTo(lg * 0.82, -lg * 0.05); ctx.lineTo(0, -lg * 0.05); ctx.lineTo(0, lg * 0.05); ctx.lineTo(lg * 0.82, lg * 0.05); ctx.closePath(); ctx.fill();
    ctx.fillRect(-lg * 0.03, -lg * 0.16, lg * 0.05, lg * 0.32);
    ctx.fillRect(-lg * 0.25, -lg * 0.03, lg * 0.22, lg * 0.06);
    ctx.restore();
  }
  // colonne de ténèbres : noire au centre, bords blancs lumineux
  function colonne(ctx, cx, larg, haut, bas, alpha) {
    if (larg <= 0) return;
    const g = ctx.createLinearGradient(cx - larg, 0, cx + larg, 0);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.1, "rgba(255,255,255,0.55)"); g.addColorStop(0.2, "#000");
    g.addColorStop(0.8, "#000"); g.addColorStop(0.9, "rgba(255,255,255,0.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(cx - larg, haut, larg * 2, bas - haut);
    ctx.globalAlpha = 1;
  }
  const knight = unique("knight", (fini) => {
    if (reduit) { notifier("* Le Chevalier ouvre une fontaine de ténèbres…"); fini(); return; }
    policePixel();
    const [cv, ctx] = toile("sort-knight");
    const L = cv.width, H = cv.height, cx = L / 2, sol = H * 0.66;
    const CHUTE = 0.9, OUVRE = 1.5, NOIR = 6.2, COUPE = 7.4, DUREE = 10.6;
    const volutes = [];
    const pluie = Array.from({ length: 70 }, () => ({ x: alea(0, L), y: alea(-H, 0), v: alea(500, 900) }));
    // la coupe finale (comme lamina) : une diagonale qui passe par le centre
    const sens = Math.random() < 0.5 ? 1 : -1;
    const A = { x: sens > 0 ? -60 : L + 60, y: alea(-60, H * 0.2) };
    const B = { x: sens > 0 ? L + 60 : -60, y: alea(H * 0.8, H + 60) };
    const ang = Math.atan2(B.y - A.y, B.x - A.x), nx = -Math.sin(ang), ny = Math.cos(ang);
    const etincelles = [], eclats = [];
    let impact = false, coupe = false;
    setTimeout(() => dialogue("* Le Chevalier plante son épée. Les ténèbres jaillissent.", { duree: 2600, haut: true }), 300);
    // les deux moitiés de l'écran noir, de part et d'autre de la coupe
    const loin = Math.hypot(L, H) * 2;
    const moitie = (s) => [
      [A.x - Math.cos(ang) * loin, A.y - Math.sin(ang) * loin],
      [B.x + Math.cos(ang) * loin, B.y + Math.sin(ang) * loin],
      [B.x + Math.cos(ang) * loin + nx * loin * s, B.y + Math.sin(ang) * loin + ny * loin * s],
      [A.x - Math.cos(ang) * loin + nx * loin * s, A.y - Math.sin(ang) * loin + ny * loin * s],
    ];
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      // la nuit tombe doucement avant même l'ouverture
      const voile = Math.min(0.55, t * 0.35);
      if (t < COUPE) { ctx.fillStyle = `rgba(0,0,0,${voile})`; ctx.fillRect(0, 0, L, H); }

      // 1. l'épée géante tombe du ciel et se plante
      if (t >= CHUTE * 0.3 && t < OUVRE + 0.6) {
        const k = lisse((t - CHUTE * 0.3) / (CHUTE * 0.7));
        const y = -H * 0.6 + (sol + H * 0.6) * k;
        epee(ctx, cx, y, Math.PI / 2, H * 0.55, t < OUVRE ? 1 : 1 - (t - OUVRE) / 0.6);
        if (k >= 1 && !impact) {
          impact = true; trembler(700);
          if (window.Magie) window.Magie.onde(cx, sol, "blanc");
        }
      }
      // 2. la fontaine s'ouvre, s'élargit et finit par recouvrir tout l'écran
      if (t >= OUVRE && t < COUPE) {
        const k = (t - OUVRE) / (NOIR - OUVRE);
        const larg = 40 + Math.pow(Math.min(1, k), 2.2) * (L * 0.75);
        colonne(ctx, cx, larg, 0, H, 1);
        // le noir monte aussi depuis le sol
        const flaque = Math.min(1, k * 1.3);
        const gb = ctx.createLinearGradient(0, H, 0, H - H * flaque);
        gb.addColorStop(0, "#000"); gb.addColorStop(0.8, "rgba(0,0,0,0.9)"); gb.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gb; ctx.fillRect(0, H - H * flaque, L, H * flaque);
        if (k >= 1) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, L, H); }
        if (Math.random() < 0.9) for (let i = 0; i < 3; i++) volutes.push({ x: cx + alea(-larg, larg) * 0.9, y: H, v: alea(220, 520), r: alea(1.5, 4.5), ph: alea(0, 6) });
        if (k > 0.35 && Math.random() < 0.05) trembler(200);
      }
      // particules blanches qui remontent
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (const v of volutes) { v.y -= v.v * dt; v.x += Math.sin(v.y * 0.02 + v.ph) * 0.8; if (t < COUPE) { ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2); ctx.fill(); } }
      for (let i = volutes.length - 1; i >= 0; i--) if (volutes[i].y < -10) volutes.splice(i, 1);
      // dans le noir complet : une pluie d'épées blanches avant la coupe
      if (t >= NOIR - 0.3 && t < COUPE) {
        for (const p of pluie) { p.y += p.v * dt; if (p.y > H + 80) p.y = alea(-200, -60); epee(ctx, p.x, p.y, Math.PI / 2, 60, 0.75); }
      }

      // 3. la coupe : une lame traverse l'écran et le fend en deux
      if (t >= COUPE) {
        const passe = lisse((t - COUPE) / 0.22);
        const ouvre = lisse((t - COUPE - 0.45) / 1.4); // les moitiés s'écartent
        const fond = 1 - lisse((t - COUPE - 1.1) / 1.6);
        for (const s of [1, -1]) {
          const poly = moitie(s);
          ctx.save();
          ctx.translate(nx * s * ouvre * L * 0.7, ny * s * ouvre * L * 0.7);
          ctx.rotate(s * ouvre * 0.08);
          ctx.globalAlpha = fond;
          ctx.fillStyle = "#000";
          ctx.beginPath(); poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
          // bord de la coupe, lumineux
          ctx.strokeStyle = "rgba(255, 60, 80, 0.9)"; ctx.lineWidth = 3; ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 20;
          ctx.beginPath(); ctx.moveTo(poly[0][0], poly[0][1]); ctx.lineTo(poly[1][0], poly[1][1]); ctx.stroke();
          ctx.restore();
        }
        // la lame qui passe (même forme que lamina)
        if (passe < 1 || t < COUPE + 0.35) {
          const px = A.x + (B.x - A.x) * passe, py = A.y + (B.y - A.y) * passe;
          ctx.save();
          ctx.translate(px, py); ctx.rotate(ang);
          ctx.fillStyle = "#050505"; ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 30;
          ctx.beginPath(); ctx.moveTo(-300, -12); ctx.lineTo(140, -18); ctx.lineTo(230, 0); ctx.lineTo(140, 18); ctx.lineTo(-300, 12); ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0; ctx.strokeStyle = "rgba(255, 70, 90, 0.9)"; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.restore();
          // trait rouge de la coupe qui suit la lame
          ctx.strokeStyle = "rgba(255, 40, 60, 0.95)"; ctx.lineWidth = 3; ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 18;
          ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(px, py); ctx.stroke(); ctx.shadowBlur = 0;
        }
        if (t > COUPE + 0.25 && !coupe) {
          coupe = true;
          racine.classList.add("tranche");
          racine.style.setProperty("--tranche-x", `${(nx * 14).toFixed(1)}px`);
          racine.style.setProperty("--tranche-y", `${(ny * 14).toFixed(1)}px`);
          trembler(800);
          if (window.Magie) window.Magie.onde(cx, H / 2, "blanc");
          for (let i = 0; i < (leger() ? 80 : 200); i++) {
            const k = Math.random();
            etincelles.push({ x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k, vx: nx * alea(-420, 420) + alea(-60, 60), vy: ny * alea(-420, 420) + alea(-60, 60), vie: alea(0.5, 1.2) });
          }
          // la fontaine se brise : des éclats de ténèbres volent
          for (let i = 0; i < (leger() ? 30 : 70); i++) eclats.push({ x: cx + alea(-L * 0.4, L * 0.4), y: alea(0, H), vx: alea(-300, 300), vy: alea(-500, -100), r: alea(0, 6), vr: alea(-6, 6), s: alea(8, 26), vie: alea(1, 2) });
          setTimeout(() => racine.classList.remove("tranche"), 1900);
        }
      }
      ctx.fillStyle = "#ff8a6a";
      for (const e of etincelles) { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 300 * dt; e.vie -= dt; ctx.globalAlpha = Math.max(0, e.vie); ctx.fillRect(e.x, e.y, 2.5, 2.5); }
      for (const e of eclats) {
        e.vy += 700 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.r += e.vr * dt; e.vie -= dt;
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, e.vie)); ctx.translate(e.x, e.y); ctx.rotate(e.r);
        ctx.fillStyle = "#000"; ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-e.s, -e.s * 0.3); ctx.lineTo(e.s * 0.6, -e.s * 0.6); ctx.lineTo(e.s, e.s * 0.4); ctx.lineTo(-e.s * 0.3, e.s * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }, DUREE, () => { racine.classList.remove("tranche"); cv.remove(); fini(); });
  });

  // ROARING : la fin du monde — des fontaines de ténèbres jaillissent devant
  // des titans gigantesques qui se lèvent au loin et rugissent.
  const TITAN = [[-0.2, 0], [-0.16, 0.3], [-0.34, 0.4], [-0.58, 0.22], [-0.66, 0.36], [-0.5, 0.5], [-0.3, 0.62], [-0.16, 0.7], [-0.13, 0.78], [-0.26, 0.86], [-0.42, 1.1], [-0.2, 0.96], [-0.08, 1.02], [0, 0.98], [0.08, 1.02], [0.2, 0.96], [0.42, 1.1], [0.26, 0.86], [0.13, 0.78], [0.16, 0.7], [0.3, 0.62], [0.5, 0.5], [0.66, 0.36], [0.58, 0.22], [0.34, 0.4], [0.16, 0.3], [0.2, 0]];
  const roaring = unique("roaring", (fini) => {
    if (reduit) { notifier("* Les ténèbres rugissent… les titans s'éveillent."); fini(); return; }
    policePixel();
    const DUREE = 13;
    const [cv, ctx] = toile("sort-roaring");
    const L = cv.width, H = cv.height;
    const nT = L < 700 ? 2 : 3;
    // les titans, au loin : immenses, ils se lèvent lentement derrière les fontaines
    const titans = Array.from({ length: nT }, (_, i) => ({
      x: L * ((i + 0.5) / nT) + alea(-40, 40), h: H * alea(1.0, 1.12), t: 1.4 + i * 0.6, ph: alea(0, 6), cligne: alea(3, 6),
    }));
    // les fontaines jaillissent entre les titans, à des hauteurs différentes
    const nF = L < 700 ? 2 : 4;
    const fontaines = Array.from({ length: nF }, (_, i) => ({ x: L * (i / (nF - 1 || 1)) * 0.84 + L * 0.08 + alea(-40, 40), t: 0.5 + i * 0.3 + alea(0, 0.3), larg: alea(22, 42), haut: alea(0.55, 1.05) }));
    const volutes = [];
    const etoiles = Array.from({ length: 110 }, () => ({ x: alea(0, L), y: alea(0, H), v: alea(10, 50), s: alea(1, 2.5) }));
    const rugissements = [6.2, 9.4];
    const ondes = [];
    setTimeout(() => dialogue("* Les ténèbres rugissent… les titans s'éveillent.", { duree: 3000, haut: true }), 4300);
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const nuit = lisse(t / 1.2) * (1 - lisse((t - (DUREE - 1.2)) / 1.2));
      ctx.fillStyle = `rgba(2, 2, 12, ${0.93 * nuit})`;
      ctx.fillRect(0, 0, L, H);
      ctx.fillStyle = `rgba(255,255,255,${0.7 * nuit})`;
      for (const e of etoiles) { const y = (e.y - t * e.v + H) % H; ctx.fillRect(e.x, y, e.s, e.s); }
      // rugissement : tout tremble, les yeux s'embrasent
      let flamme = 0;
      for (const r of rugissements) {
        const e = t - r;
        if (e >= 0 && e < 0.05 && !ondes.some((o) => o.t === r)) { ondes.push({ t: r }); trembler(1100); }
        if (e > 0 && e < 1.6) flamme = Math.max(flamme, Math.sin(Math.min(1, e / 1.6) * Math.PI));
      }
      // brume rouge au ras du sol
      const brume = ctx.createLinearGradient(0, H, 0, H * 0.45);
      brume.addColorStop(0, `rgba(80, 0, 15, ${0.55 * nuit * (0.6 + 0.4 * flamme)})`); brume.addColorStop(1, "rgba(80,0,15,0)");
      ctx.fillStyle = brume; ctx.fillRect(0, H * 0.45, L, H * 0.55);

      // 1. les titans (au fond)
      for (const ti of titans) {
        const leve = lisse((t - ti.t) / 4); // ils se lèvent lentement
        if (leve <= 0) continue;
        const w = ti.h * 0.5, respire = 1 + Math.sin(t * 0.7 + ti.ph) * 0.012;
        const approche = 1 + 0.08 * lisse((t - ti.t - 3) / 6); // et s'approchent
        ctx.save();
        ctx.translate(ti.x + Math.sin(t * 0.4 + ti.ph) * 6, H + ti.h * (1 - leve) * 0.75);
        ctx.scale(approche * respire, approche);
        ctx.globalAlpha = nuit * 0.95;
        ctx.beginPath();
        TITAN.forEach(([u, v], i) => (i ? ctx.lineTo(u * w, -v * ti.h * 0.85) : ctx.moveTo(u * w, -v * ti.h * 0.85)));
        ctx.closePath();
        const corps = ctx.createLinearGradient(0, -ti.h * 0.85, 0, 0);
        corps.addColorStop(0, "#07070c"); corps.addColorStop(1, "#000");
        ctx.fillStyle = corps;
        ctx.shadowColor = `rgba(255, 255, 255, ${0.25 + 0.3 * flamme})`; ctx.shadowBlur = 40;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.3 * flamme})`; ctx.lineWidth = 1.5; ctx.stroke();
        // les yeux : fentes blanches cerclées de rouge, qui clignent lentement
        const ouvert = lisse((t - ti.t - 2.2) / 0.8) * (((t + ti.ph) % ti.cligne) < 0.18 ? 0.1 : 1);
        if (ouvert > 0) {
          const yeuxY = -ti.h * 0.85 * 0.84;
          for (const s of [-1, 1]) {
            ctx.save();
            ctx.translate(s * w * 0.075, yeuxY); ctx.rotate(s * 0.32);
            ctx.fillStyle = `rgba(255, 30, 50, ${0.5 + 0.5 * flamme})`; ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 30 + 30 * flamme;
            ctx.beginPath(); ctx.ellipse(0, 0, w * 0.06, (w * 0.02 + 2) * ouvert * (1 + flamme * 0.6), 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#fff"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 14;
            ctx.beginPath(); ctx.ellipse(0, 0, w * 0.045, (w * 0.011 + 1) * ouvert * (1 + flamme * 0.6), 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
          // un rictus de crocs blancs, qui s'ouvre quand il rugit
          const bouche = yeuxY + w * 0.11, lb = w * 0.12, ouv = 2 + w * 0.05 * flamme;
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.35 + 0.6 * flamme})`; ctx.lineWidth = 2; ctx.shadowColor = "#fff"; ctx.shadowBlur = 10 + 20 * flamme;
          ctx.fillStyle = `rgba(255, 30, 50, ${0.6 * flamme})`;
          ctx.beginPath(); ctx.ellipse(0, bouche, lb, ouv, 0, 0, Math.PI * 2); ctx.fill();
          for (const sens of [-1, 1]) {
            ctx.beginPath();
            for (let i = 0; i <= 8; i++) { const x = -lb + (2 * lb * i) / 8; const y = bouche + sens * (i % 2 ? -ouv * 0.2 : ouv); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.stroke();
          }
          ctx.shadowBlur = 0;
        }
        ctx.restore();
      }
      // ondes de choc des rugissements
      for (const o of ondes) {
        const k = (t - o.t) / 1.4;
        if (k < 0 || k > 1) continue;
        ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - k)})`; ctx.lineWidth = 6 * (1 - k) + 1;
        ctx.beginPath(); ctx.ellipse(L / 2, H * 0.3, k * L, k * L * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
      }
      // 2. les fontaines de ténèbres (devant)
      for (const f of fontaines) {
        const k = lisse((t - f.t) / 1.2);
        if (k <= 0) continue;
        const larg = f.larg * (1 + 0.15 * Math.sin(t * 3 + f.x));
        colonne(ctx, f.x, larg, H - H * k * f.haut, H, nuit * 0.92);
        if (Math.random() < 0.5) volutes.push({ x: f.x + alea(-larg, larg) * 0.6, y: H, v: alea(200, 480), r: alea(1.5, 4), ph: alea(0, 6) });
      }
      ctx.globalAlpha = nuit;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (const v of volutes) { v.y -= v.v * dt; v.x += Math.sin(v.y * 0.02 + v.ph) * 0.8; ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2); ctx.fill(); }
      for (let i = volutes.length - 1; i >= 0; i--) if (volutes[i].y < -10) volutes.splice(i, 1);
      ctx.globalAlpha = 1;
    }, DUREE, () => { cv.remove(); fini(); });
  });

  // GENOCIDE : chaque élément reçoit une entaille rouge, puis tombe en poussière grise
  const genocide = unique("genocide", (fini) => {
    policePixel();
    // toute la page : d'abord ce qui est à l'écran (une entaille à la fois), puis le reste, plus vite
    const H0 = window.innerHeight;
    const dansEcran = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < H0; };
    const tous = elementsVisibles().filter((el) => { const r = el.getBoundingClientRect(); return r.width > 8 && r.height > 8; });
    const vus = tous.filter(dansEcran).slice(0, leger() ? 24 : 40);
    const liste = [...vus, ...tous.filter((el) => !vus.includes(el))];
    const compteur = document.createElement("div");
    compteur.className = "genocide-compteur";
    compteur.setAttribute("aria-hidden", "true");
    document.body.append(compteur);
    let restants = liste.length;
    const maj = () => { compteur.textContent = `* Restants : ${restants}`; };
    maj();
    racine.classList.add("genocide");
    const [cv, ctx] = toile("sort-genocide");
    const L = cv.width, H = cv.height;
    const entailles = [];
    const poudre = [];
    const pas = reduit ? 0.05 : Math.min(0.32, 9 / Math.max(1, vus.length));
    const pasHors = reduit ? 0.02 : 0.045;
    const debut = 0.9;
    liste.forEach((el, i) => { el.dataset.genocide = String(debut + Math.min(i, vus.length) * pas + Math.max(0, i - vus.length) * pasHors); });
    const fin = debut + vus.length * pas + Math.max(0, liste.length - vus.length) * pasHors + 2.8;
    let annonce = false;
    function poudrer(r) {
      const pasP = Math.max(5, Math.sqrt((r.width * r.height) / (leger() ? 160 : 380)));
      for (let x = r.left; x < r.right; x += pasP) for (let y = Math.max(r.top, -10); y < Math.min(r.bottom, H + 10); y += pasP) {
        const g = (150 + Math.random() * 80) | 0;
        poudre.push({ x, y, vx: alea(30, 90), vy: alea(-50, 0), retard: ((x - r.left) / r.width) * 0.6, vie: alea(0.9, 1.6), c: `rgb(${g},${g},${g})`, s: alea(1.5, 3) });
      }
    }
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      for (const el of liste) {
        const t0 = Number(el.dataset.genocide);
        if (t < t0 || el.dataset.genocideFait) continue;
        el.dataset.genocideFait = "1";
        const r = el.getBoundingClientRect();
        entailles.push({ r, t: t0, angle: Math.atan2(r.height, r.width) * (Math.random() < 0.5 ? 1 : -1) + alea(-0.25, 0.25) });
        // l'élément se change en poussière juste après l'entaille
        setTimeout(() => {
          el.classList.add("poussiere");
          if (r.bottom > 0 && r.top < H) poudrer(r);
          restants--; maj();
          if (restants === 0 && !annonce) { annonce = true; dialogue("* Il ne reste personne.", { duree: 2300 }); }
        }, reduit ? 0 : 260);
      }
      // entailles rouges : un coup de lame droit qui traverse l'élément
      for (const e of entailles) {
        const ec = t - e.t;
        if (ec < 0 || ec > 0.5) continue;
        const { r } = e;
        const k = Math.min(1, ec / 0.1), a = 1 - Math.max(0, (ec - 0.1) / 0.4);
        const d = Math.hypot(r.width, r.height) / 2 + 40;
        ctx.save();
        ctx.translate(r.left + r.width / 2, r.top + r.height / 2);
        ctx.rotate(e.angle);
        ctx.strokeStyle = `rgba(255, 25, 45, ${a})`;
        ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 22;
        ctx.lineCap = "round";
        ctx.lineWidth = Math.min(12, Math.max(5, r.height * 0.1)) * a + 2;
        ctx.beginPath(); ctx.moveTo(-d, 0); ctx.lineTo(-d + 2 * d * k, 0); ctx.stroke();
        // reflet blanc au cœur de la lame
        ctx.strokeStyle = `rgba(255, 235, 238, ${a * 0.9})`;
        ctx.shadowBlur = 0; ctx.lineWidth = 1.5 * a;
        ctx.beginPath(); ctx.moveTo(-d, 0); ctx.lineTo(-d + 2 * d * k, 0); ctx.stroke();
        ctx.restore();
      }
      // poussière qui s'envole
      for (const p of poudre) {
        if (p.retard > 0) { p.retard -= dt; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s); continue; }
        p.vy -= 20 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vie -= dt;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vie));
        ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s);
      }
      ctx.globalAlpha = 1;
      for (let i = poudre.length - 1; i >= 0; i--) if (poudre[i].vie <= 0) poudre.splice(i, 1);
    }, fin, () => {
      liste.forEach((el) => { el.classList.remove("poussiere"); delete el.dataset.genocide; delete el.dataset.genocideFait; });
      racine.classList.remove("genocide");
      compteur.remove();
      cv.remove();
      notifier("Tout est revenu… pour cette fois.");
      fini();
    });
  });

  // KRIS : l'âme arrachée, le curseur perdu
  const kris = unique("kris", (fini) => {
    if (reduit) { notifier("* Vous n'avez plus le contrôle."); fini(); return; }
    policePixel();
    const DUREE = 8;
    const [cv, ctx] = toile("sort-kris");
    const L = cv.width, H = cv.height;
    racine.classList.add("sans-controle");
    const cage = { x: L - 120, y: 130 };
    const ame = { x: L / 2, y: H / 2 };
    setTimeout(() => dialogue("* Vous n'avez plus le contrôle.", { duree: 2600 }), 3300);
    boucle((t) => {
      ctx.clearRect(0, 0, L, H);
      const vis = lisse(t / 0.7) * (1 - lisse((t - (DUREE - 0.8)) / 0.8));
      ctx.fillStyle = `rgba(0, 0, 0, ${0.85 * vis})`;
      ctx.fillRect(0, 0, L, H);
      // l'âme tremble, est arrachée, puis jetée dans la cage
      let x = L / 2, y = H / 2;
      if (t > 0.8 && t < 2.2) { const f = (t - 0.8) * 6; x += (Math.random() - 0.5) * f; y += (Math.random() - 0.5) * f; }
      else if (t >= 2.2) {
        const k = lisse((t - 2.2) / 0.7);
        x = L / 2 + (cage.x - L / 2) * k;
        y = H / 2 + (cage.y + 30 - H / 2) * k - Math.sin(k * Math.PI) * 120;
      }
      if (t > 2.15 && t < 2.3) trembler(250);
      ame.x = x; ame.y = y;
      ctx.globalAlpha = vis;
      dessinerCoeur(ctx, ame.x, ame.y, 34, "#ff1a1a");
      // la cage
      const c = lisse((t - 1.8) / 0.5);
      if (c > 0) {
        ctx.strokeStyle = `rgba(220,220,230,${c})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cage.x, cage.y, 36, Math.PI, 0); ctx.stroke();
        for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cage.x + i * 11, cage.y - (i === 0 ? 36 : Math.sqrt(36 * 36 - (i * 11) ** 2))); ctx.lineTo(cage.x + i * 11, cage.y + 60); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(cage.x - 40, cage.y + 60); ctx.lineTo(cage.x + 40, cage.y + 60); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cage.x, cage.y - 36); ctx.lineTo(cage.x, cage.y - 60); ctx.stroke();
        ctx.beginPath(); ctx.arc(cage.x, cage.y - 66, 6, 0, Math.PI * 2); ctx.stroke();
        // la porte se referme
        const p = lisse((t - 2.9) / 0.3);
        if (p > 0) { ctx.strokeStyle = `rgba(255,255,255,${p})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cage.x - 33, cage.y + 60 - 40 * p); ctx.lineTo(cage.x + 33, cage.y + 60 - 40 * p); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    }, DUREE, () => { racine.classList.remove("sans-controle"); cv.remove(); fini(); });
  });

  window.Sorts.enregistrerDemons({ omega, knight, roaring, genocide, kris, chara, gaster });

  window.Sorts.enregistrerAilleurs({ determination, sans, toby, spamton, temmie, papyrus, jevil, mettaton, noelle, ralsei, berdly, susie });
})();
