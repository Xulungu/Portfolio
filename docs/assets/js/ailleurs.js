/* ==========================================================================
   ailleurs.js — sorts « venus d'ailleurs » : clins d'œil à Undertale et Deltarune.
   Les effets et les textes sont originaux (aucun personnage, image ou réplique
   des jeux n'est reproduit). Ils répondent avec les deux grimoires.
     gaster         -> le site « plante » : glitchs, écran noir, symboles, redémarrage
     determination  -> l'âme se brise (GAME OVER), se reforme, et le portfolio est sauvegardé
     sans           -> tout le site passe en Comic Sans
     toby           -> un petit chien blanc traverse la page et vole le titre
     spamton        -> des publicités [[Incroyables]] envahissent l'écran
     chara          -> l'écran rougit, quelqu'un prend la parole, puis tranche la page
     flowey         -> combat des « grains d'amitié » contre une fleur
     temmie         -> les titres sont « temmifiés »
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
  const sans = unique("sans", (fini) => {
    racine.classList.add("comic");
    dialogue("* heh. tout le site est en comic sans maintenant. c'est plus… détendu.", { duree: 3400 });
    notifier("heh heh.");
    setTimeout(() => { racine.classList.remove("comic"); fini(); }, reduit ? 3500 : 7500);
  });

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
  // CHARA : quelqu'un d'autre prend le contrôle
  // ==================================================================
  const chara = unique("chara", (fini) => {
    policePixel();
    const DUREE = 8.5;
    const [cv, ctx] = toile("sort-chara");
    const L = cv.width, H = cv.height;
    const lignes = [[0.8, "* Salut."], [2.4, "* Tu croyais vraiment contrôler ce portfolio ?"], [4.6, "* Laisse-moi faire."]];
    const coupes = [5.6, 6.0, 6.35].map((t, i) => ({ t, a: -0.6 + i * 0.55 + alea(-0.15, 0.15), y: H * (0.35 + i * 0.15) }));
    boucle((t) => {
      ctx.clearRect(0, 0, L, H);
      const voile = lisse(t / 0.8) * (1 - lisse((t - (DUREE - 0.8)) / 0.8));
      ctx.fillStyle = `rgba(25, 0, 4, ${0.9 * voile})`;
      ctx.fillRect(0, 0, L, H);
      // texte tapé lentement, rouge et un peu tremblant
      ctx.font = `${Math.round(Math.min(L / 22, 44))}px 'VT323', monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      let y = H / 2 - 60;
      for (const [t0, l] of lignes) {
        if (t < t0) continue;
        const n = Math.min(l.length, Math.floor((t - t0) * 16));
        ctx.fillStyle = `rgba(255, 40, 60, ${voile})`;
        ctx.fillText(l.slice(0, n), L / 2 + (Math.random() - 0.5) * 1.5, y + (Math.random() - 0.5) * 1.5);
        y += 56;
      }
      // trois entailles rouges
      for (const c of coupes) {
        const k = (t - c.t) / 0.18;
        if (k < 0) continue;
        const a = Math.min(1, k), fade = Math.max(0, 1 - (t - c.t - 0.2) / 1.6) * voile;
        if (fade <= 0) continue;
        ctx.save();
        ctx.translate(L / 2, c.y);
        ctx.rotate(c.a);
        ctx.strokeStyle = `rgba(255, 20, 40, ${fade})`;
        ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 14;
        ctx.lineCap = "round";
        ctx.lineWidth = 7 * (1 - Math.max(0, k - 1) * 0.3);
        ctx.beginPath(); ctx.moveTo(-L * 0.45, 0); ctx.lineTo(-L * 0.45 + L * 0.9 * a, 0); ctx.stroke();
        ctx.restore();
        if (k >= 1 && !c.faite) { c.faite = true; trembler(300); }
      }
      if (t > 6.9) {
        ctx.fillStyle = `rgba(255, 40, 60, ${voile})`;
        ctx.font = "40px 'VT323', monospace";
        ctx.fillText("=)", L / 2, H / 2 + 150);
      }
    }, reduit ? 0.01 : DUREE, () => { cv.remove(); if (reduit) notifier("* Salut."); fini(); });
  });

  // ==================================================================
  // FLOWEY : le combat des « grains d'amitié »
  // ==================================================================
  function fleur(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = "#2e9a3a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, r * 0.6); ctx.quadraticCurveTo(r * 0.4, r * 1.6, 0, r * 2.6); ctx.stroke();
    ctx.fillStyle = "#2e9a3a";
    ctx.beginPath(); ctx.ellipse(-r * 0.5, r * 1.9, r * 0.5, r * 0.18, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd400";
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, r * 0.55, r * 0.42, a, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#fffbe6";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function grain(ctx, x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  const flowey = unique("flowey", (fini) => {
    if (reduit) { notifier("* Une fleur vous regarde… et sourit un peu trop."); fini(); return; }
    policePixel();
    const DUREE = 12.5;
    const [cv, ctx] = toile("sort-flowey");
    const L = cv.width, H = cv.height;
    const BW = Math.min(380, L - 40), BH = 170, bx = (L - BW) / 2, by = H / 2 - 10;
    const ame = { x: L / 2, y: by + BH / 2 };
    const fl = { x: L / 2, y: by - 95, rot: 0, vx: 0, vy: 0, chasse: false };
    let pv = 20, flash = 0, touche = false;
    let grains = [];
    let anneau = null, boule = null;
    const etapes = [
      [0.3, () => dialogue("* Salut ! Ici, l'amitié se partage avec des « grains d'amitié » !", { duree: 2900, haut: true })],
      [3.4, () => dialogue("* Allez, attrape-les !", { duree: 1600, haut: true })],
      [3.6, () => { for (let i = 0; i < 5; i++) grains.push({ x: fl.x + (i - 2) * 26, y: fl.y - 10, v: 150 + i * 8, rot: 0 }); }],
      [6.6, () => dialogue(touche ? "* Hi hi hi… tu es vraiment trop naïf." : "* … Tu les as évités ? Bon. Fini de jouer.", { duree: 2200, haut: true })],
      [7.2, () => { anneau = { r: 120, depart: 7.2 }; }],
      [9.4, () => { boule = { x: L + 40, y: fl.y }; }],
      [10.4, () => dialogue("* Une boule de feu a chassé la fleur. Ouf.", { duree: 1900, haut: true })],
    ].map(([t, f]) => ({ t, f, fait: false }));
    boucle((t, dt) => {
      for (const e of etapes) if (!e.fait && t >= e.t) { e.fait = true; e.f(); }
      ctx.clearRect(0, 0, L, H);
      const voile = lisse(t / 0.5) * (1 - lisse((t - (DUREE - 0.6)) / 0.6));
      ctx.fillStyle = `rgba(0,0,0,${0.93 * voile})`;
      ctx.fillRect(0, 0, L, H);
      ctx.globalAlpha = voile;
      // l'âme suit la souris, dans la boîte
      ame.x += (Math.min(bx + BW - 12, Math.max(bx + 12, souris.x)) - ame.x) * Math.min(1, dt * 12);
      ame.y += (Math.min(by + BH - 12, Math.max(by + 12, souris.y)) - ame.y) * Math.min(1, dt * 12);
      // la fleur (balancement), puis chassée par la boule de feu
      if (fl.chasse) { fl.vy += 600 * dt; fl.x += fl.vx * dt; fl.y += fl.vy * dt; fl.rot -= dt * 8; }
      else fl.rot = Math.sin(t * 2.5) * 0.12;
      fleur(ctx, fl.x, fl.y, 30, fl.rot);
      // boîte
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 4;
      ctx.strokeRect(bx, by, BW, BH);
      // grains qui foncent vers l'âme
      for (const g of grains) {
        const d = Math.hypot(ame.x - g.x, ame.y - g.y) || 1;
        g.x += ((ame.x - g.x) / d) * g.v * dt; g.y += ((ame.y - g.y) / d) * g.v * dt; g.rot += dt * 10;
        grain(ctx, g.x, g.y, g.rot);
        if (d < 12 && !g.mort) { g.mort = true; if (!touche) { touche = true; pv = 1; flash = 0.5; trembler(300); } }
      }
      grains = grains.filter((g) => !g.mort && t < 7.2);
      // l'anneau qui se referme
      if (anneau) {
        const r = boule && boule.x < fl.x + 30 ? anneau.r : Math.max(22, anneau.r - (t - anneau.depart) * 40);
        for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + t; grain(ctx, ame.x + Math.cos(a) * r, ame.y + Math.sin(a) * r, a * 3); }
      }
      // la boule de feu
      if (boule && !fl.chasse) {
        boule.x -= 900 * dt;
        const g = ctx.createRadialGradient(boule.x, boule.y, 0, boule.x, boule.y, 26);
        g.addColorStop(0, "#fff7c0"); g.addColorStop(0.4, "#ff9a2a"); g.addColorStop(1, "rgba(255,60,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(boule.x, boule.y, 26, 0, Math.PI * 2); ctx.fill();
        if (boule.x < fl.x + 20) { fl.chasse = true; fl.vx = -520; fl.vy = -380; anneau = null; trembler(250); if (window.Magie) window.Magie.explosion(fl.x, fl.y, 24, ["flamme", "braise", "blanc"], 6); }
      }
      if (!(flash > 0 && Math.floor(t * 20) % 2)) dessinerCoeur(ctx, ame.x, ame.y, 20, "#ff1a1a");
      // PV
      ctx.font = "26px 'VT323', monospace"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff"; ctx.fillText("VOUS   NV 1", bx, by + BH + 30);
      ctx.fillText("PV", bx + 170, by + BH + 30);
      ctx.fillStyle = "#c00"; ctx.fillRect(bx + 205, by + BH + 20, 60, 20);
      ctx.fillStyle = "#ff0"; ctx.fillRect(bx + 205, by + BH + 20, 60 * (pv / 20), 20);
      ctx.fillStyle = "#fff"; ctx.fillText(`${pv} / 20`, bx + 280, by + BH + 30);
      ctx.globalAlpha = 1;
      if (flash > 0) { flash -= dt; ctx.fillStyle = `rgba(255,255,255,${Math.max(0, flash)})`; ctx.fillRect(0, 0, L, H); }
    }, DUREE, () => { cv.remove(); fini(); });
  });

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
  const temmie = unique("temmie", (fini) => {
    policePixel();
    const DUREE = 7000;
    // tous les morceaux de texte des titres, boutons et liens du menu
    const cibles = [];
    document.querySelectorAll("main h1, main h2, main h3, .bouton, .entete .logo, .entete nav a").forEach((el) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n && cibles.length < 200; n = w.nextNode()) if (n.nodeValue.trim()) cibles.push({ n, original: n.nodeValue, el });
    });
    const tremblent = new Set(cibles.map((c) => c.el));
    cibles.forEach((c) => { c.n.nodeValue = temmifier(c.original); });
    tremblent.forEach((el) => el.classList.add("tem-tremble"));
    dialogue("* hOI !! bIEnvENuuE oO pOrTfOLIo d'EvAN !! tEm a bESoIN d'aRgEnT pOuR l'ÉcOOLe !!", { duree: 3600 });
    const id = setInterval(() => cibles.forEach((c) => { c.n.nodeValue = temmifier(c.original); }), 700);
    setTimeout(() => {
      clearInterval(id);
      cibles.forEach((c) => { c.n.nodeValue = c.original; });
      tremblent.forEach((el) => el.classList.remove("tem-tremble"));
      fini();
    }, reduit ? 2500 : DUREE);
  });

  // ==================================================================
  // PAPYRUS : la police… particulière
  // ==================================================================
  const papyrus = unique("papyrus", (fini) => {
    racine.classList.add("papyrus");
    const titre = document.createElement("div");
    titre.className = "papyrus-cri";
    titre.setAttribute("aria-hidden", "true");
    titre.innerHTML = "NYEH HEH HEH !<span>🍝</span>";
    document.body.append(titre);
    notifier("Le site entier est maintenant écrit en Papyrus. Quelle élégance.");
    setTimeout(() => { titre.remove(); racine.classList.remove("papyrus"); fini(); }, reduit ? 3000 : 7000);
  });

  // ==================================================================
  // JEVIL : le chaos
  // ==================================================================
  const jevil = unique("jevil", (fini) => {
    if (reduit) { notifier("* CHAOS, CHAOS !"); fini(); return; }
    const DUREE = 7.5;
    const [cv, ctx] = toile("sort-jevil");
    const L = cv.width, H = cv.height, cx = L / 2, cy = H / 2;
    const els = prendre(leger() ? 60 : 140).map((e) => Object.assign(e, { v: alea(180, 540) * (Math.random() < 0.5 ? -1 : 1) }));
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
    const blocs = elementsVisibles(60);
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
    const cibles = elementsVisibles(80).filter((el) => el.textContent.trim().length > 2).sort(() => Math.random() - 0.5).slice(0, leger() ? 4 : 7);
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
    const els = prendre(leger() ? 50 : 120).map((e) => { const r = e.el.getBoundingClientRect(); return Object.assign(e, { x: r.left + r.width / 2, y: r.top + r.height / 2, touche: false }); });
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

  // KNIGHT : anneaux d'épées, croissants, puis l'épée géante et la fontaine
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
  const knight = unique("knight", (fini) => {
    if (reduit) { notifier("* Le Chevalier lève son épée…"); fini(); return; }
    policePixel();
    const DUREE = 11;
    const [cv, ctx] = toile("sort-knight");
    const L = cv.width, H = cv.height;
    const ame = { x: souris.x, y: souris.y };
    const anneaux = [];
    const croissants = [];
    const volutes = [];
    let geante = null, fontaine = null;
    dialogue("* Le Chevalier lève son épée.", { duree: 2000, haut: true });
    [1.2, 2.2, 3.2].forEach((t) => anneaux.push({ t, cx: 0, cy: 0, pret: false }));
    [4.4, 4.9, 5.4, 5.9].forEach((t, i) => croissants.push({ t, sens: i % 2 ? -1 : 1, y: alea(H * 0.2, H * 0.8), inc: alea(-0.4, 0.4) }));
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const nuit = lisse(t / 0.8) * (1 - lisse((t - (DUREE - 1)) / 1));
      ctx.fillStyle = `rgba(0,0,0,${0.94 * nuit})`;
      ctx.fillRect(0, 0, L, H);
      ame.x += (souris.x - ame.x) * Math.min(1, dt * 12);
      ame.y += (souris.y - ame.y) * Math.min(1, dt * 12);
      // anneaux d'épées qui se referment sur l'âme
      for (const a of anneaux) {
        const e = t - a.t;
        if (e < 0 || e > 1.4) continue;
        if (!a.pret) { a.pret = true; a.cx = ame.x; a.cy = ame.y; }
        const r = e < 0.5 ? 220 : 220 - (e - 0.5) * 700;
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2 + a.t;
          epee(ctx, a.cx + Math.cos(ang) * r, a.cy + Math.sin(ang) * r, ang + Math.PI, 70, Math.min(1, e * 4) * Math.max(0, Math.min(1, (r + 60) / 80)) * nuit);
        }
      }
      // croissants blancs qui balaient l'écran
      for (const c of croissants) {
        const e = (t - c.t) / 0.55;
        if (e < 0 || e > 1.4) continue;
        const x = c.sens > 0 ? -200 + (L + 400) * Math.min(1, e) : L + 200 - (L + 400) * Math.min(1, e);
        ctx.save();
        ctx.translate(x, c.y); ctx.rotate(c.inc); ctx.scale(c.sens, 1);
        ctx.globalAlpha = (e > 1 ? 1.4 - e : 1) * nuit;
        ctx.shadowColor = "#fff"; ctx.shadowBlur = 25;
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.moveTo(-20, -170); ctx.quadraticCurveTo(140, 0, -20, 170); ctx.quadraticCurveTo(70, 0, -20, -170); ctx.fill();
        ctx.restore();
      }
      // l'épée géante tombe, puis une fontaine de ténèbres jaillit
      if (t > 6.6) {
        if (!geante) geante = { y: -H * 0.6 };
        const cx = L / 2, cible = H * 0.62;
        if (!fontaine) {
          geante.y = Math.min(cible, geante.y + 2600 * dt);
          if (geante.y >= cible) { fontaine = { t }; trembler(800); if (window.Magie) window.Magie.onde(cx, cible, "blanc"); }
        }
        epee(ctx, cx, geante.y, Math.PI / 2, H * 0.55, nuit * (fontaine ? Math.max(0, 1 - (t - fontaine.t) * 2) : 1));
        if (fontaine) {
          const larg = 110 * lisse((t - fontaine.t) / 0.5) * (1 - lisse((t - (DUREE - 1.3)) / 1));
          const g = ctx.createLinearGradient(cx - larg, 0, cx + larg, 0);
          g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.15, "rgba(255,255,255,0.45)"); g.addColorStop(0.3, "#000"); g.addColorStop(0.7, "#000"); g.addColorStop(0.85, "rgba(255,255,255,0.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g; ctx.globalAlpha = nuit;
          ctx.fillRect(cx - larg, 0, larg * 2, cible + 20);
          if (Math.random() < 0.95) volutes.push({ x: cx + alea(-larg, larg) * 0.6, y: cible, v: alea(200, 480), r: alea(2, 5), ph: alea(0, 6) });
        }
      }
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (const v of volutes) { v.y -= v.v * dt; v.x += Math.sin(v.y * 0.02 + v.ph) * 0.8; ctx.globalAlpha = nuit; ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2); ctx.fill(); }
      for (let i = volutes.length - 1; i >= 0; i--) if (volutes[i].y < -10) volutes.splice(i, 1);
      ctx.globalAlpha = nuit;
      dessinerCoeur(ctx, ame.x, ame.y, 20, "#ff1a1a");
      ctx.globalAlpha = 1;
    }, DUREE, () => { cv.remove(); fini(); });
  });

  // ROARING : des fontaines de ténèbres se solidifient en titans
  const TITAN = [[-0.16, 0], [-0.12, 0.35], [-0.3, 0.45], [-0.5, 0.28], [-0.44, 0.52], [-0.28, 0.66], [-0.14, 0.72], [-0.11, 0.79], [-0.2, 0.9], [-0.3, 1.04], [-0.1, 0.95], [0, 1.0], [0.1, 0.95], [0.3, 1.04], [0.2, 0.9], [0.11, 0.79], [0.14, 0.72], [0.28, 0.66], [0.44, 0.52], [0.5, 0.28], [0.3, 0.45], [0.12, 0.35], [0.16, 0]];
  const roaring = unique("roaring", (fini) => {
    if (reduit) { notifier("* Les ténèbres rugissent… les titans s'éveillent."); fini(); return; }
    policePixel();
    const DUREE = 12;
    const [cv, ctx] = toile("sort-roaring");
    const L = cv.width, H = cv.height;
    const n = L < 700 ? 3 : 5;
    const titans = Array.from({ length: n }, (_, i) => ({ x: L * ((i + 0.5) / n) + alea(-30, 30), h: H * alea(0.55, 0.82), t: 0.6 + i * 0.35, larg: alea(40, 70), ph: alea(0, 6) }));
    const volutes = [];
    const etoiles = Array.from({ length: 90 }, () => ({ x: alea(0, L), y: alea(0, H), v: alea(10, 50), s: alea(1, 2.5) }));
    setTimeout(() => dialogue("* Les ténèbres rugissent… les titans s'éveillent.", { duree: 3000, haut: true }), 5200);
    let gronde = false;
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const nuit = lisse(t / 1.2) * (1 - lisse((t - (DUREE - 1.2)) / 1.2));
      ctx.fillStyle = `rgba(2, 2, 14, ${0.9 * nuit})`;
      ctx.fillRect(0, 0, L, H);
      ctx.fillStyle = `rgba(255,255,255,${0.8 * nuit})`;
      for (const e of etoiles) { const y = (e.y - t * e.v + H) % H; ctx.fillRect(e.x, y, e.s, e.s); }
      for (const ti of titans) {
        const jaillit = lisse((t - ti.t) / 1.4); // la fontaine monte
        const fige = lisse((t - ti.t - 2.4) / 1.6); // elle se solidifie en titan
        if (jaillit <= 0) continue;
        // fontaine
        const hauteur = H * jaillit * (1 - fige) + ti.h * fige * 0.3;
        const larg = ti.larg * (1 - fige * 0.6);
        if (fige < 1) {
          ctx.globalAlpha = nuit * (1 - fige);
          const g = ctx.createLinearGradient(ti.x - larg, 0, ti.x + larg, 0);
          g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.15, "rgba(255,255,255,0.5)"); g.addColorStop(0.3, "#000"); g.addColorStop(0.7, "#000"); g.addColorStop(0.85, "rgba(255,255,255,0.5)"); g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(ti.x - larg, H - hauteur, larg * 2, hauteur);
          if (Math.random() < 0.6) volutes.push({ x: ti.x + alea(-larg, larg) * 0.6, y: H, v: alea(200, 450), r: alea(1.5, 4), ph: alea(0, 6) });
        }
        // titan
        if (fige > 0) {
          const w = ti.h * 0.45, sway = Math.sin(t * 0.8 + ti.ph) * 0.03;
          ctx.save();
          ctx.translate(ti.x, H + 4);
          ctx.rotate(sway);
          ctx.scale(1, 0.6 + 0.4 * fige);
          ctx.globalAlpha = nuit * fige;
          ctx.beginPath();
          TITAN.forEach(([u, v], i) => (i ? ctx.lineTo(u * w, -v * ti.h) : ctx.moveTo(u * w, -v * ti.h)));
          ctx.closePath();
          ctx.fillStyle = "#000";
          ctx.shadowColor = "rgba(255,255,255,0.8)"; ctx.shadowBlur = 24;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2;
          ctx.stroke();
          // les yeux s'ouvrent
          const yeux = lisse((t - ti.t - 4.2) / 0.5);
          if (yeux > 0) {
            ctx.fillStyle = "#fff"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 18;
            for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * w * 0.07, -ti.h * 0.86, w * 0.05, w * 0.016 * yeux + 0.5, s * 0.25, 0, Math.PI * 2); ctx.fill(); }
            ctx.shadowBlur = 0;
          }
          ctx.restore();
        }
      }
      ctx.globalAlpha = nuit;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (const v of volutes) { v.y -= v.v * dt; v.x += Math.sin(v.y * 0.02 + v.ph) * 0.8; ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2); ctx.fill(); }
      for (let i = volutes.length - 1; i >= 0; i--) if (volutes[i].y < -10) volutes.splice(i, 1);
      ctx.globalAlpha = 1;
      if (t > 5 && !gronde) { gronde = true; trembler(1200); }
    }, DUREE, () => { cv.remove(); fini(); });
  });

  // GENOCIDE : chaque élément reçoit une entaille rouge, puis tombe en poussière grise
  const genocide = unique("genocide", (fini) => {
    policePixel();
    const liste = elementsVisibles(leger() ? 24 : 40).filter((el) => { const r = el.getBoundingClientRect(); return r.width > 8 && r.height > 8; });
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
    const pas = reduit ? 0.05 : Math.min(0.32, 9 / Math.max(1, liste.length));
    const debut = 0.9;
    liste.forEach((el, i) => { el.dataset.genocide = String(debut + i * pas); });
    const fin = debut + liste.length * pas + 2.8;
    let annonce = false;
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      for (const el of liste) {
        const t0 = Number(el.dataset.genocide);
        if (t < t0 || el.dataset.genocideFait) continue;
        el.dataset.genocideFait = "1";
        const r = el.getBoundingClientRect();
        entailles.push({ r, t: t0 });
        // l'élément se change en poussière juste après l'entaille
        setTimeout(() => {
          el.classList.add("poussiere");
          const pasP = Math.max(5, Math.sqrt((r.width * r.height) / (leger() ? 160 : 380)));
          for (let x = r.left; x < r.right; x += pasP) for (let y = r.top; y < r.bottom; y += pasP) {
            const g = (150 + Math.random() * 80) | 0;
            poudre.push({ x, y, vx: alea(30, 90), vy: alea(-50, 0), retard: ((x - r.left) / r.width) * 0.6, vie: alea(0.9, 1.6), c: `rgb(${g},${g},${g})`, s: alea(1.5, 3) });
          }
          restants--; maj();
          if (restants === 0 && !annonce) { annonce = true; dialogue("* Il ne reste personne.", { duree: 2300 }); }
        }, reduit ? 0 : 260);
      }
      // entailles rouges (un arc qui traverse l'élément)
      for (const e of entailles) {
        const k = (t - e.t) / 0.22, a = Math.max(0, 1 - (t - e.t - 0.22) / 0.35);
        if (k < 0 || a <= 0) continue;
        const { r } = e;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 20, 40, ${a})`;
        ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 12;
        ctx.lineWidth = Math.max(4, Math.min(12, r.height * 0.12));
        ctx.lineCap = "round";
        ctx.beginPath();
        const x0 = r.left - 10, y0 = r.top - 6, x1 = r.right + 10, y1 = r.bottom + 6;
        const kk = Math.min(1, k);
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) / 2 + r.width * 0.1, (y0 + y1) / 2 - r.height * 0.4, x0 + (x1 - x0) * kk, y0 + (y1 - y0) * kk);
        ctx.stroke();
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

  window.Sorts.enregistrerDemons({ omega, knight, roaring, genocide, kris });

  window.Sorts.enregistrerAilleurs({ gaster, determination, sans, toby, spamton, chara, flowey, temmie, papyrus, jevil, mettaton, noelle, ralsei, berdly, susie });
})();
