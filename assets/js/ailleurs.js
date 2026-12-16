/* ==========================================================================
   ailleurs.js — sorts « venus d'ailleurs » : clins d'œil à Undertale et Deltarune.
   Les effets et les textes sont originaux (aucun personnage, image ou réplique
   des jeux n'est reproduit). Ils sont répartis entre les deux grimoires (listes SORTS et DEMONS de sorts.js).
     gaster         -> le site « plante » : glitchs, écran noir, symboles, redémarrage
     sans           -> tout le site passe en Comic Sans
     toby           -> un petit chien blanc traverse la page et vole le titre
     spamton        -> des publicités [[Incroyables]] envahissent l'écran
     chara          -> dans le noir, des entailles fissurent l'écran, il éclate, puis un sourire « =) »
     temmie         -> tout le texte du site est « temmifié » (reste jusqu'à ce qu'on retape le mot)
     papyrus        -> tout le site passe en police Papyrus
     jevil          -> le chaos : la page tourne, des cartes volent
     mettaton       -> show télévisé : projecteurs, confettis, audience
     noelle         -> beaucoup de neige, guirlande et boules de Noël ; Noelle tente une blague (Fahahaha !)
     ralsei         -> soins pour toute la page, et un gâteau
     berdly         -> notes pédantes, QI qui grimpe, plumes bleues
     susie          -> Rude Buster : une vague d'énergie violette frappe la page
   Sorts sombres, réservés au grimoire maudit :
     omega, knight, roaring, genocide, kris
     noelle (maudit) -> Snowgrave : la charge, la neige engloutit l'écran, des colonnes de glace, la cible gelée puis brisée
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
    const chien = document.createElement("img"); // un chiot en pixel art (assets/img/sprites/chien.png), tourné vers la gauche
    chien.className = "toby";
    chien.src = "assets/img/sprites/chien.png";
    chien.alt = "";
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
      chien.style.transform = `translate(${x - 32}px, ${sol - 48 - saut}px) scaleX(${-sens})`;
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
  // NOELLE : la neige tombe et Noelle tente une blague (avec son rire)
  // ==================================================================
  // Chaque blague : la question, puis la chute (affichée après une petite pause).
  const BLAGUES = [
    ["Quel est le plat préféré des bonhommes de neige ?", "Les flocons d'avoine !"],
    ["Comment appelle-t-on un chat tombé dans la peinture le soir de Noël ?", "Un chat-peint de Noël !"],
    ["Que fait un flocon de neige quand il est triste ?", "Il fond en larmes !"],
    ["Pourquoi les bonhommes de neige ne se disputent jamais ?", "Parce qu'ils gardent leur sang-froid !"],
    ["Que dit un bonhomme de neige à un autre bonhomme de neige ?", "« Ça sent la carotte, non ? »"],
    ["Que dit le Père Noël quand il jardine ?", "Houx, houx, houx !"],
    ["Pourquoi le sapin ne sait pas coudre ?", "Parce qu'il perd toujours ses aiguilles !"],
    ["Quel est le comble pour un bonhomme de neige ?", "Avoir des sueurs froides !"],
    ["Comment les flocons règlent-ils leurs disputes ?", "Ils finissent toujours par tomber d'accord !"],
    ["Pourquoi le Père Noël est-il toujours de bonne humeur ?", "Parce qu'il ne travaille qu'une nuit par an !"],
    ["Pourquoi les rennes du Père Noël volent-ils ?", "Parce qu'à pied, les cadeaux arriveraient à Pâques !"],
    ["Pourquoi la neige est-elle blanche ?", "Parce que noire, ce serait du charbon… et ça, c'est pour les enfants pas sages !"],
    ["Comment le Père Noël trouve-t-il toutes les maisons ?", "Grâce aux renne-seignements !"],
    ["Que dit le thermomètre au bonhomme de neige ?", "« Pas de panique, je ne vais pas faire monter la température ! »"],
    ["Où les bonhommes de neige partent-ils en vacances ?", "Dans le congélateur : c'est leur résidence secondaire !"],
    ["Quel plat les bonhommes de neige détestent-ils ?", "La fondue !"],
    ["Pourquoi le Père Noël a-t-il un gros ventre ?", "Pour amortir la descente dans les cheminées !"],
    ["Quel est le comble pour le Père Noël ?", "Avoir peur du noir… alors qu'il travaille de nuit !"],
    ["Que dit le Père Noël à ses rennes avant le départ ?", "« Attachez vos ceintures… et vos clochettes ! »"],
    ["Pourquoi les manchots ne s'habillent-ils pas pour le réveillon ?", "Ils sont déjà en costume toute l'année !"],
  ];
  const noelle = unique("noelle", (fini) => {
    const DUREE = reduit ? 6 : 12;
    const [question, chute] = BLAGUES[Math.floor(Math.random() * BLAGUES.length)];
    dialogue(`* ${question}`, { duree: 4600 });
    setTimeout(() => dialogue(`* ${chute}  Fahahaha !`, { duree: 5200 }), 4900);
    if (reduit) { setTimeout(fini, DUREE * 1000); return; }
    const [cv, ctx] = toile("sort-noelle");
    const L = cv.width, H = cv.height;
    // beaucoup de neige : petits flocons lents au fond, gros flocons plus rapides devant
    const flocons = Array.from({ length: leger() ? 220 : 560 }, () => {
      const r = Math.random() < 0.8 ? alea(1, 3) : alea(3, 6);
      return { x: alea(0, L), y: alea(-H, H), r, v: 25 + r * 22, ph: alea(0, 6) };
    });
    // guirlande lumineuse sous l'en-tête
    const ampoules = Array.from({ length: Math.round(L / 46) }, (_, i) => ({ i, c: ["#ff4d4d", "#ffd84d", "#4dff88", "#4dc3ff", "#ff7af5"][i % 5] }));
    // boules de Noël suspendues en haut de l'écran, qui se balancent
    const nBoules = Math.max(4, Math.round(L / 170));
    const boules = Array.from({ length: nBoules }, (_, i) => ({
      x: (i + 0.5) * L / nBoules + alea(-30, 30), fil: alea(110, 200), r: alea(13, 20), ph: alea(0, 6),
      c: ["#e8283c", "#ffcc33", "#2fbf71", "#3d8bff", "#d04dff"][i % 5],
    }));
    let neigeAuSol = 0;
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const vis = lisse(t / 0.8) * (1 - lisse((t - (DUREE - 1)) / 1));
      ctx.globalAlpha = vis;
      // boules : un pendule (l'angle oscille), un fil, la boule et son reflet
      for (const b of boules) {
        const a = Math.sin(t * 1.4 + b.ph) * 0.12 * lisse(t / 1.2);
        const bx = b.x + Math.sin(a) * b.fil, by = Math.cos(a) * b.fil * lisse(t / 1.2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.5)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(b.x, 0); ctx.lineTo(bx, by - b.r); ctx.stroke();
        ctx.fillStyle = "#d9b44a"; ctx.fillRect(bx - 4, by - b.r - 5, 8, 6);
        const g = ctx.createRadialGradient(bx - b.r * 0.35, by - b.r * 0.35, 1, bx, by, b.r);
        g.addColorStop(0, "#fff"); g.addColorStop(0.25, b.c); g.addColorStop(1, "#1a0508");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, b.r, 0, Math.PI * 2); ctx.fill();
      }
      // guirlande
      const y0 = 88;
      ctx.strokeStyle = "#2b4a2b"; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= L; x += 8) { const k = (x % 230) / 230; ctx.lineTo(x, y0 + Math.sin(k * Math.PI) * 26); }
      ctx.stroke();
      for (const a of ampoules) {
        const x = a.i * 46 + 23, k = (x % 230) / 230, y = y0 + Math.sin(k * Math.PI) * 26 + 6;
        const allumee = Math.sin(t * 4 + a.i * 1.7) > -0.3;
        ctx.fillStyle = allumee ? a.c : "#333";
        ctx.shadowColor = a.c; ctx.shadowBlur = allumee ? 14 : 0;
        ctx.beginPath(); ctx.ellipse(x, y, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      // neige
      ctx.fillStyle = "#fff";
      for (const f of flocons) {
        f.y += f.v * dt; f.x += Math.sin(t + f.ph) * 15 * dt;
        if (f.y > H - neigeAuSol) { f.y = -5; f.x = alea(0, L); }
        ctx.globalAlpha = vis * (f.r > 3 ? 0.95 : 0.7);
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      // la neige s'entasse en bas de l'écran
      neigeAuSol = Math.min(46, neigeAuSol + dt * 6);
      ctx.globalAlpha = vis;
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= L + 20; x += 20) ctx.lineTo(x, H - neigeAuSol + Math.sin(x * 0.02) * 6 + Math.sin(x * 0.051) * 4);
      ctx.lineTo(L, H); ctx.fill();
      ctx.globalAlpha = 1;
    }, DUREE, () => { cv.remove(); fini(); });
  });

  // ==================================================================
  // NOELLE (grimoire maudit) : Snowgrave, le sort qui ne laisse aucune chance
  //  0   s  « Regarde ce qu'il se passe… » : la page s'assombrit, le givre gagne les bords
  //  3,6 s  la charge : le froid converge en spirale vers le curseur, un sceau de glace tourne, tout tremble
  //  5,4 s  la libération : éclair blanc, onde de choc, l'écran est englouti par la neige
  //  5,7 s  les colonnes de glace s'abattent l'une après l'autre, un flocon géant tourne derrière la cible
  //  8,5 s  tout devient blanc, la cible est prise dans un cristal, le temps se fige, les dégâts tombent
  // 10,6 s  le cristal se fissure puis vole en éclats ; il ne reste que la neige
  // ==================================================================
  /** Étoile à quatre branches (les étincelles). */
  function etoile(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, d = i % 2 ? r * 0.22 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    ctx.fill();
  }
  /** Flocon à six bras (chaque bras porte deux paires de branches) ; k = part déjà tracée (0 → 1). */
  function flocon(ctx, x, y, R, k, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    for (let b = 0; b < 6; b++) {
      ctx.rotate(Math.PI / 3);
      const r = R * k;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r, 0);
      for (const f of [0.45, 0.72]) if (r > R * f) {
        const lb = R * 0.22 * Math.min(1, (r - R * f) / (R * 0.15));
        ctx.moveTo(R * f, 0); ctx.lineTo(R * f + lb * 0.7, -lb);
        ctx.moveTo(R * f, 0); ctx.lineTo(R * f + lb * 0.7, lb);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  const snowgrave = unique("snowgrave", (fini) => {
    policePixel();
    const PHRASE = "* Regarde ce qu'il se passe quand je lance un sort que je ne maîtrise pas !";
    if (reduit) { dialogue(PHRASE, { duree: 3600 }); setTimeout(fini, 3700); return; }
    const DUREE = 15;
    const [cv, ctx] = toile("sort-snowgrave");
    const L = cv.width, H = cv.height, diag = Math.hypot(L, H);
    const k = (t, a, b) => lisse((t - a) / (b - a)); // 0 avant a, 1 après b, en douceur entre les deux

    // --- la cible : l'élément visible sous le curseur (le plus petit), sinon le grand titre
    const visibles = elementsVisibles(250, true);
    const sous = visibles.filter((el) => { const r = el.getBoundingClientRect(); return souris.x >= r.left && souris.x <= r.right && souris.y >= r.top && souris.y <= r.bottom; });
    const cible = sous.sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0] || document.querySelector("main h1") || visibles[0];
    const rc = cible ? cible.getBoundingClientRect() : { left: L / 2 - 100, top: H / 2 - 80, width: 200, height: 160 };
    const cx = Math.min(L - 80, Math.max(80, rc.left + rc.width / 2)), cy = Math.min(H - 90, Math.max(90, rc.top + rc.height / 2));
    const cw = Math.min(300, Math.max(130, rc.width + 40)), ch = Math.min(400, Math.max(rc.height + 70, cw * 1.3));

    // --- les éléments de la page (ressort : ils sont secoués, soufflés, puis reviennent)
    const els = prendre(leger() ? 120 : 300).map((e) => {
      const r = e.el.getBoundingClientRect();
      return { ...e, x: r.left + r.width / 2, y: r.top + r.height / 2, ph: alea(0, 6), ox: 0, oy: 0, vx: 0, vy: 0 };
    });
    function pousser(x, y, force, portee) { // une onde repousse les éléments proches
      for (const e of els) {
        const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy) || 1;
        if (d > portee) continue;
        const f = force * (1 - d / portee);
        e.vx += (dx / d) * f; e.vy += (dy / d) * f;
      }
    }

    // --- le givre pousse depuis les bords (branches récursives)
    const givre = [];
    function branche(x, y, a, long, prof) {
      const pts = [[x, y]];
      for (let i = 0; i < 6; i++) { a += alea(-0.45, 0.45); x += Math.cos(a) * long / 6; y += Math.sin(a) * long / 6; pts.push([x, y]); }
      givre.push({ pts, prof });
      if (prof < 2) for (let j = 0; j < 2; j++) { const p = pts[2 + j * 2]; branche(p[0], p[1], a + (j ? 0.9 : -0.9), long * 0.5, prof + 1); }
    }
    for (let i = 0; i < (leger() ? 14 : 26); i++) {
      const u = Math.random();
      const [x, y, a] = [[u * L, 0, Math.PI / 2], [u * L, H, -Math.PI / 2], [0, u * H, 0], [L, u * H, Math.PI]][i % 4];
      branche(x, y, a + alea(-0.4, 0.4), alea(110, 230), 0);
    }

    // --- les particules
    const flocons = Array.from({ length: leger() ? 180 : 420 }, () => ({ x: alea(0, L), y: alea(0, H), r: alea(2.5, 11), a: alea(0.35, 1), v: alea(30, 80), ph: alea(0, 6) }));
    const spirale = Array.from({ length: leger() ? 90 : 220 }, () => ({ a: alea(0, Math.PI * 2), d: alea(160, diag * 0.5), w: alea(2, 4), v: alea(140, 320), r: alea(1, 2.6) }));
    const eclats = [], anneaux = [];
    function briser(x, y, n, vitesse, taille) {
      for (let i = 0; i < n; i++) {
        const a = alea(0, Math.PI * 2), v = alea(vitesse * 0.3, vitesse);
        eclats.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - vitesse * 0.3, r: alea(0, 6), vr: alea(-10, 10), s: alea(taille * 0.4, taille), vie: alea(1.2, 2.4) });
      }
    }
    // colonnes : la principale sur la cible, puis une rafale de gauche à droite
    const colonnes = [{ x: cx, w: Math.min(440, Math.max(200, cw * 1.4)), t0: 5.7, duree: 2.6 }];
    const nb = Math.max(4, Math.round(L / 260));
    for (let i = 0; i < nb; i++) {
      const x = (i + 0.5) * L / nb + alea(-40, 40);
      if (Math.abs(x - cx) > 160) colonnes.push({ x, w: alea(110, 190), t0: 6.0 + i * 0.22, duree: 1.3 });
    }
    // fissures du cristal : du centre vers les bords, en zigzag
    const fissures = Array.from({ length: 9 }, (_, i) => {
      let a = (i / 9) * Math.PI * 2 + alea(-0.2, 0.2), x = 0, y = 0;
      return Array.from({ length: 6 }, () => { a += alea(-0.5, 0.5); x += Math.cos(a) * cw * 0.1; y += Math.sin(a) * ch * 0.1; return [x, y]; });
    });
    // le cristal : hexagone pointu en haut et en bas
    const dx0 = cw / 2, dy0 = ch / 2, pointe = dy0 * 0.32;
    const sommets = [[0, -dy0], [dx0, -dy0 + pointe], [dx0, dy0 - pointe], [0, dy0], [-dx0, dy0 - pointe], [-dx0, -dy0 + pointe]];

    let foyer = { x: souris.x, y: souris.y };
    let secousse = 0, prec = 0, brise = false;
    const evenements = [
      [3.6, () => { foyer = { x: souris.x, y: souris.y }; }],
      [5.4, () => { secousse = 26; trembler(900); anneaux.push({ x: foyer.x, y: foyer.y, t0: 5.4, v: diag * 1.4, l: 40 }); pousser(foyer.x, foyer.y, 900, diag); }],
      ...colonnes.map((c) => [c.t0, () => { secousse = Math.max(secousse, c === colonnes[0] ? 22 : 10); briser(c.x, H, c === colonnes[0] ? 50 : 18, 900, 16); pousser(c.x, H * 0.6, 500, c.w * 2); }]),
      [8.5, () => { secousse = 30; trembler(800); anneaux.push({ x: cx, y: cy, t0: 8.5, v: diag, l: 28 }); }],
      [10.6, () => {
        brise = true; secousse = 34; trembler(1000);
        anneaux.push({ x: cx, y: cy, t0: 10.6, v: diag * 1.2, l: 50 });
        pousser(cx, cy, 1400, diag);
        // le cristal éclate en triangles : centre + bords découpés en 12 points
        const bord = sommets.flatMap((p, i) => { const q = sommets[(i + 1) % 6]; return [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]]; });
        bord.forEach((p, i) => {
          const q = bord[(i + 1) % bord.length], mx = (p[0] + q[0]) / 3, my = (p[1] + q[1]) / 3, d = Math.hypot(mx, my) || 1;
          eclats.push({ x: cx + mx, y: cy + my, vx: (mx / d) * alea(300, 700), vy: (my / d) * alea(300, 700) - 200, r: 0, vr: alea(-6, 6), forme: [[-mx, -my], [p[0] - mx, p[1] - my], [q[0] - mx, q[1] - my]], vie: 2.6 });
        });
        briser(cx, cy, 120, 1200, 14);
      }],
    ];
    dialogue(PHRASE, { duree: 3500, haut: true });
    setTimeout(() => dialogue("* … Il ne reste que la neige.", { duree: 2800, haut: true }), 11800);

    boucle((t, dtReel) => {
      for (const [quand, faire] of evenements) if (prec < quand && t >= quand) faire();
      prec = t;
      const fige = t > 8.75 && t < 9.65;          // le temps s'arrête une seconde après la congélation
      const dt = fige ? 0 : dtReel;
      const fin = 1 - k(t, DUREE - 1.6, DUREE);
      const charge = k(t, 3.6, 5.4) * (t < 5.4 ? 1 : 0);
      secousse = Math.max(charge * 7, secousse * Math.pow(0.04, dtReel));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, L, H);
      ctx.setTransform(1, 0, 0, 1, alea(-1, 1) * secousse, alea(-1, 1) * secousse); // tout le dessin tremble

      // 1. la page s'assombrit (le calme avant la tempête)
      const nuit = k(t, 0, 3) * (1 - k(t, 5.4, 5.6));
      if (nuit > 0) { ctx.fillStyle = `rgba(3, 8, 26, ${0.45 * nuit + 0.3 * charge})`; ctx.fillRect(-60, -60, L + 120, H + 120); }

      // 2. la neige engloutit l'écran : dégradé gris clair → bleu-violet → indigo, gros flocons
      const champ = k(t, 5.4, 5.6) * fin;
      const gris = k(t, 11, 13);
      if (champ > 0) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, `rgba(${215 - 60 * gris}, ${222 - 60 * gris}, ${238 - 50 * gris}, ${0.62 * champ})`);
        g.addColorStop(0.55, `rgba(${88 - 20 * gris}, ${78 - 10 * gris}, ${172 - 70 * gris}, ${0.72 * champ})`);
        g.addColorStop(1, `rgba(${28 + 20 * gris}, ${18 + 20 * gris}, ${108 - 50 * gris}, ${0.88 * champ})`);
        ctx.fillStyle = g; ctx.fillRect(-60, -60, L + 120, H + 120);
        const vent = (1 - k(t, 5.4, 9)) * 1400;  // la rafale du début se calme peu à peu
        const c = Math.round(255 - 70 * gris);
        for (const f of flocons) {
          f.x += (vent * (0.4 + f.r / 14)) * dt; f.y += (f.v + vent * 0.25) * dt + Math.sin(t * 0.8 + f.ph) * 12 * dt;
          if (f.x > L + 20) { f.x = -20; f.y = alea(0, H); }
          if (f.y > H + 14) { f.y = -14; f.x = alea(0, L); }
          ctx.fillStyle = `rgba(${c}, ${c}, ${Math.min(255, c + 6)}, ${f.a * champ})`;
          ctx.beginPath();
          const etire = vent > 300 ? Math.min(5, vent / 300) : 1; // une rafale étire les flocons
          ctx.ellipse(f.x, f.y, f.r * etire, f.r * (etire > 1 ? 0.55 : 1), 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. le givre sur les bords
      const givreVis = k(t, 0.3, 4) * (1 - k(t, 5.6, 6.6)); // il annonce le froid, puis la neige le recouvre
      if (givreVis > 0) {
        ctx.strokeStyle = `rgba(210, 240, 255, ${0.8 * givreVis})`;
        ctx.shadowColor = "#9fe3ff"; ctx.shadowBlur = 6;
        for (const br of givre) {
          const p = Math.max(0, Math.min(1, givreVis * 1.6 - br.prof * 0.3));
          if (!p) continue;
          ctx.lineWidth = 2.2 - br.prof * 0.6;
          ctx.beginPath(); ctx.moveTo(br.pts[0][0], br.pts[0][1]);
          for (let i = 1; i <= Math.max(1, Math.floor(p * 6)); i++) ctx.lineTo(br.pts[i][0], br.pts[i][1]);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }

      // 4. le flocon géant tourne derrière la cible
      const geant = k(t, 6, 7.4) * (1 - k(t, 8.5, 8.8));
      if (geant > 0) {
        ctx.strokeStyle = `rgba(225, 245, 255, ${0.75 * geant})`; ctx.lineWidth = 6; ctx.lineCap = "round";
        ctx.shadowColor = "#7fd1ff"; ctx.shadowBlur = 30;
        flocon(ctx, cx, cy, Math.min(L, H) * 0.42 * (0.7 + 0.3 * geant), geant, t * 0.6);
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(L, H) * 0.47 * geant, 0, Math.PI * 2); ctx.lineWidth = 2; ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // 5. les colonnes de glace : elles montent du sol en 0,25 s, scintillent, puis s'éteignent
      for (const c of colonnes) {
        const vie = (t - c.t0) / c.duree;
        if (vie < 0 || vie > 1) continue;
        const force = Math.min(1, vie * 8) * (1 - lisse((vie - 0.7) / 0.3));
        const haut = H * (1 - lisse((t - c.t0) / 0.25));
        for (let b = 0; b < 4; b++) {
          const lk = c.w * (1 - b * 0.2) + alea(-12, 12);
          const gc = ctx.createLinearGradient(c.x - lk / 2, 0, c.x + lk / 2, 0);
          gc.addColorStop(0, "rgba(120, 180, 255, 0)");
          gc.addColorStop(0.2, `rgba(150, 205, 255, ${0.45 * force})`);
          gc.addColorStop(0.5, `rgba(240, 250, 255, ${0.8 * force})`);
          gc.addColorStop(0.8, `rgba(150, 205, 255, ${0.45 * force})`);
          gc.addColorStop(1, "rgba(120, 180, 255, 0)");
          ctx.fillStyle = gc;
          ctx.fillRect(c.x - lk / 2, haut, lk, H - haut);
        }
        // paillettes qui filent vers le haut
        ctx.fillStyle = `rgba(255, 255, 255, ${force})`;
        for (let i = 0; i < (leger() ? 14 : 34); i++) {
          const y = H - ((t * alea(900, 1500) + i * 97) % (H - haut + 1));
          const x = c.x + alea(-0.45, 0.45) * c.w;
          if (Math.random() < 0.12) etoile(ctx, x, y, alea(5, 12)); else { ctx.beginPath(); ctx.arc(x, y, alea(1, 4), 0, Math.PI * 2); ctx.fill(); }
        }
      }

      // 6. les éclats de glace (bases des colonnes, puis le cristal brisé)
      for (const e of eclats) {
        e.vie -= dt; e.vy += 900 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.r += e.vr * dt;
        if (e.vie <= 0) continue;
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.r);
        ctx.globalAlpha = Math.min(1, e.vie) * fin;
        if (e.forme) {
          ctx.beginPath(); e.forme.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath();
          ctx.fillStyle = "rgba(160, 215, 255, 0.75)"; ctx.fill();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.9)"; ctx.lineWidth = 2; ctx.stroke();
        } else {
          ctx.fillStyle = "rgba(220, 242, 255, 0.95)";
          ctx.beginPath(); ctx.moveTo(0, -e.s); ctx.lineTo(e.s * 0.35, 0); ctx.lineTo(0, e.s); ctx.lineTo(-e.s * 0.35, 0); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // 7. la charge : le froid converge en spirale, un sceau tourne, un cœur de glace grossit
      if (t > 3.6 && t < 5.5) {
        const c = Math.min(1, charge + (t >= 5.4 ? 1 : 0));
        for (const p of spirale) {
          p.a += p.w * dtReel * (1 + c * 2); p.d = Math.max(0, p.d - p.v * dtReel * (1 + c * 3));
          if (p.d < 6) { p.d = alea(200, diag * 0.5); p.a = alea(0, Math.PI * 2); }
          const x = foyer.x + Math.cos(p.a) * p.d, y = foyer.y + Math.sin(p.a) * p.d;
          ctx.strokeStyle = `rgba(200, 240, 255, ${0.25 + 0.6 * c})`; ctx.lineWidth = p.r;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(foyer.x + Math.cos(p.a - 0.12) * (p.d + 18), foyer.y + Math.sin(p.a - 0.12) * (p.d + 18)); ctx.stroke();
        }
        // sceau : deux cercles et un hexagramme qui tournent en sens contraires
        const R = 70 + 110 * c;
        ctx.strokeStyle = `rgba(190, 235, 255, ${0.9 * c})`; ctx.lineWidth = 2.5; ctx.shadowColor = "#8fdcff"; ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.arc(foyer.x, foyer.y, R, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(foyer.x, foyer.y, R * 0.82, 0, Math.PI * 2); ctx.stroke();
        for (const sens of [1, -1]) {
          ctx.beginPath();
          for (let i = 0; i <= 3; i++) { const a = t * 1.8 * sens * (1 + c * 3) + (i / 3) * Math.PI * 2 + (sens < 0 ? Math.PI / 3 : 0); ctx.lineTo(foyer.x + Math.cos(a) * R * 0.82, foyer.y + Math.sin(a) * R * 0.82); }
          ctx.stroke();
        }
        flocon(ctx, foyer.x, foyer.y, R * 0.55, c, -t * 2.5);
        const coeur = ctx.createRadialGradient(foyer.x, foyer.y, 0, foyer.x, foyer.y, 18 + 50 * c);
        coeur.addColorStop(0, "rgba(255, 255, 255, 1)"); coeur.addColorStop(0.4, `rgba(170, 225, 255, ${0.8 * c})`); coeur.addColorStop(1, "rgba(80, 160, 255, 0)");
        ctx.fillStyle = coeur; ctx.beginPath(); ctx.arc(foyer.x, foyer.y, 18 + 50 * c, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 8. les ondes de choc
      for (const o of anneaux) {
        const v = t - o.t0, r = v * o.v, a = 1 - v / 1.1;
        if (a <= 0) continue;
        ctx.strokeStyle = `rgba(230, 248, 255, ${a})`; ctx.lineWidth = o.l * a;
        ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, Math.PI * 2); ctx.stroke();
      }

      // 9. le cristal : il enferme la cible, se fige, se fissure, puis éclate
      if (t > 8.5 && !brise) {
        const e = 1 + 0.15 * (1 - k(t, 8.5, 8.9));
        const forme = (f) => { ctx.beginPath(); sommets.forEach(([x, y]) => ctx.lineTo(cx + x * f * e, cy + y * f * e)); ctx.closePath(); };
        const gx = ctx.createLinearGradient(cx - dx0, cy - dy0, cx + dx0, cy + dy0);
        gx.addColorStop(0, "rgba(205, 238, 255, 0.8)"); gx.addColorStop(0.5, "rgba(120, 190, 245, 0.6)"); gx.addColorStop(1, "rgba(60, 130, 220, 0.75)");
        ctx.shadowColor = "#bfe9ff"; ctx.shadowBlur = 40;
        ctx.fillStyle = gx; forme(1); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(235, 250, 255, 0.35)"; forme(0.72); ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.95)"; ctx.lineWidth = 3; forme(1); ctx.stroke();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.5)"; ctx.lineWidth = 1.5; forme(0.72); ctx.stroke();
        ctx.beginPath(); sommets.forEach(([x, y]) => { ctx.moveTo(cx + x * e, cy + y * e); ctx.lineTo(cx + x * 0.72 * e, cy + y * 0.72 * e); }); ctx.stroke();
        // les fissures se propagent du centre avant l'éclatement
        const fis = k(t, 9.7, 10.55);
        if (fis > 0) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.95)"; ctx.lineWidth = 2;
          for (const f of fissures) {
            ctx.beginPath(); ctx.moveTo(cx, cy);
            for (let i = 0; i < Math.ceil(fis * f.length); i++) ctx.lineTo(cx + f[i][0], cy + f[i][1]);
            ctx.stroke();
          }
        }
      }

      // 10. les dégâts : un nombre énorme qui tombe sur la cible
      const degats = k(t, 8.9, 9.05) * (1 - k(t, 11.6, 12.2));
      if (degats > 0) {
        const pop = 1 + 0.7 * (1 - k(t, 8.9, 9.2));
        ctx.save();
        ctx.translate(cx, cy - ch / 2 - 30 - k(t, 9.2, 12.2) * 40);
        ctx.scale(pop, pop);
        ctx.globalAlpha = degats;
        ctx.font = `${Math.round(Math.min(110, L / 9))}px 'VT323', monospace`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.lineWidth = 8; ctx.strokeStyle = "#0b2a6b"; ctx.strokeText("99999", 0, 0);
        ctx.shadowColor = "#7fd1ff"; ctx.shadowBlur = 24; ctx.fillStyle = "#f2fbff"; ctx.fillText("99999", 0, 0);
        ctx.restore();
      }

      // le nom du sort éclate en même temps que la libération, puis s'efface
      const titre = k(t, 5.4, 5.5) * (1 - k(t, 6.4, 7));
      if (titre > 0) {
        ctx.save();
        ctx.translate(L / 2, H * 0.42);
        const z = 1 + 0.35 * (1 - k(t, 5.4, 6.2));
        ctx.scale(z, z);
        ctx.globalAlpha = titre;
        ctx.font = `800 ${Math.round(Math.min(130, L / 8))}px Cinzel, serif`;
        ctx.letterSpacing = "10px";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const gt = ctx.createLinearGradient(0, -60, 0, 60);
        gt.addColorStop(0, "#ffffff"); gt.addColorStop(0.6, "#bfe9ff"); gt.addColorStop(1, "#5aa8ff");
        ctx.lineWidth = 6; ctx.strokeStyle = "#0b2a6b"; ctx.strokeText("SNOWGRAVE", 0, 0);
        ctx.shadowColor = "#7fd1ff"; ctx.shadowBlur = 40; ctx.fillStyle = gt; ctx.fillText("SNOWGRAVE", 0, 0);
        ctx.restore();
      }

      // 11. les éclairs blancs : la libération, la congélation, l'éclatement
      const flash = Math.max(1 - k(t, 5.4, 5.9), k(t, 8.25, 8.5) * (1 - k(t, 8.5, 9)), t >= 10.6 ? 1 - k(t, 10.6, 11.1) : 0);
      if (flash > 0 && t > 5.4) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = `rgba(240, 250, 255, ${flash * 0.92})`; ctx.fillRect(0, 0, L, H);
      }

      // les éléments de la page : ils tremblent pendant la charge, sont soufflés puis reviennent (ressort amorti)
      if (!fige) for (const e of els) {
        e.vx += (-e.ox * 40 - e.vx * 7) * dtReel; e.vy += (-e.oy * 40 - e.vy * 7) * dtReel;
        e.ox += e.vx * dtReel; e.oy += e.vy * dtReel;
        const j = charge * 3;
        e.el.style.transform = `translate(${(e.ox + Math.sin(t * 50 + e.ph) * j).toFixed(1)}px, ${(e.oy + Math.cos(t * 43 + e.ph) * j).toFixed(1)}px)`;
      }
    }, DUREE, () => { rendre(els); cv.remove(); fini(); });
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

  window.Sorts.enregistrerDemons({ omega, knight, roaring, genocide, kris, chara, gaster, snowgrave });

  window.Sorts.enregistrerAilleurs({ sans, toby, spamton, temmie, papyrus, jevil, mettaton, noelle, ralsei, berdly, susie });
})();
