/* ==========================================================================
   ailleurs.js — sorts « venus d'ailleurs » : clins d'œil à Undertale et Deltarune.
   Les effets et les textes sont originaux (aucun personnage, image ou réplique
   des jeux n'est reproduit). Ils répondent avec les deux grimoires.
     gaster         -> le site « plante » : glitchs, écran noir, symboles, redémarrage
     determination  -> une âme rouge apparaît et le portfolio est sauvegardé
     sans           -> un combat d'os : l'âme suit la souris et doit les éviter
     toby           -> un petit chien blanc traverse la page et vole le titre
     spamton        -> des publicités [[Incroyables]] envahissent l'écran
     chara          -> l'écran rougit, quelqu'un prend la parole, puis tranche la page
     flowey         -> des « grains d'amitié » encerclent le curseur
     temmie         -> les titres sont « temmifiés »
     papyrus        -> tout le site passe en police Papyrus
     jevil          -> le chaos : la page tourne, des cartes volent
     mettaton       -> show télévisé : projecteurs, confettis, audience
   ========================================================================== */
(function () {
  "use strict";
  if (!window.Sorts) return;
  const { toile, boucle, unique, trembler, souris, leger, alea, lisse, notifier } = window.Sorts.outils;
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
  // DETERMINATION : l'âme et la sauvegarde
  // ==================================================================
  const determination = unique("determination", (fini) => {
    const DUREE = 7;
    const [cv, ctx] = toile("sort-determination");
    const L = cv.width, H = cv.height;
    setTimeout(() => dialogue("* Ce portfolio vous remplit de DÉTERMINATION.", { duree: 2800 }), 1000);
    setTimeout(() => dialogue("* Fichier sauvegardé.   EVAN   NV 2   PV 20/20", { duree: 2400 }), 4000);
    boucle((t) => {
      ctx.clearRect(0, 0, L, H);
      const voile = lisse(t / 0.6) * (1 - lisse((t - (DUREE - 0.7)) / 0.7));
      ctx.fillStyle = `rgba(0,0,0,${0.88 * voile})`;
      ctx.fillRect(0, 0, L, H);
      // l'âme bat doucement
      const b = 1 + Math.max(0, Math.sin(t * 6)) * 0.08;
      dessinerCoeur(ctx, L / 2, H / 2 - 40, 66 * b * voile, `rgba(255, 0, 0, ${voile})`);
      // point de sauvegarde : une étoile qui scintille
      const sx = L / 2 + 140, sy = H / 2 - 40, sc = (0.8 + 0.3 * Math.sin(t * 8)) * voile;
      ctx.fillStyle = `rgba(255, 236, 90, ${voile})`;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 * sc : 18 * sc, a = (i / 8) * Math.PI * 2 - Math.PI / 2; ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
      ctx.fill();
      // éclat de sauvegarde
      if (t > 4 && t < 4.6) { ctx.fillStyle = `rgba(255,255,255,${0.4 * (1 - (t - 4) / 0.6)})`; ctx.fillRect(0, 0, L, H); }
    }, reduit ? 4 : DUREE, () => { cv.remove(); fini(); });
  });

  // ==================================================================
  // SANS : le combat d'os
  // ==================================================================
  const sans = unique("sans", (fini) => {
    const DUREE = 10.5, DEBUT = 2.2, FIN_ATTAQUE = 9;
    policePixel();
    const [cv, ctx] = toile("sort-sans");
    const L = cv.width, H = cv.height;
    const BW = Math.min(440, L - 40), BH = 170, bx = (L - BW) / 2, by = H / 2 - BH / 2 + 40;
    const ame = { x: L / 2, y: by + BH / 2 };
    let pv = 20, invincible = 0, flash = 0, conclu = false;
    const os = [];
    let prochain = DEBUT;
    dialogue("* Vous allez passer un sale quart d'heure.", { duree: 2100, haut: true });
    function osDessin(o) {
      ctx.fillStyle = o.bleu ? "#3fa9ff" : "#fff";
      const w = 10;
      ctx.fillRect(o.x - w / 2 + 2, o.y, w - 4, o.h);
      for (const yy of [o.y, o.y + o.h]) { ctx.beginPath(); ctx.arc(o.x - 3, yy, 5, 0, Math.PI * 2); ctx.arc(o.x + 3, yy, 5, 0, Math.PI * 2); ctx.fill(); }
    }
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const voile = lisse(t / 0.4) * (1 - lisse((t - (DUREE - 0.6)) / 0.6));
      ctx.fillStyle = `rgba(0,0,0,${0.92 * voile})`;
      ctx.fillRect(0, 0, L, H);
      // vagues d'os
      if (t > prochain && t < FIN_ATTAQUE) {
        const gauche = Math.random() < 0.5;
        const trou = alea(by + 30, by + BH - 30);
        const bleu = Math.random() < 0.25;
        const v = alea(220, 340) * (gauche ? 1 : -1);
        if (bleu) os.push({ x: gauche ? bx - 10 : bx + BW + 10, y: by + 4, h: BH - 8, v, bleu: true });
        else {
          os.push({ x: gauche ? bx - 10 : bx + BW + 10, y: by + 4, h: Math.max(0, trou - 32 - by - 4), v });
          os.push({ x: gauche ? bx - 10 : bx + BW + 10, y: trou + 32, h: Math.max(0, by + BH - 4 - trou - 32), v });
        }
        prochain = t + alea(0.45, 0.8) * (leger() ? 1.3 : 1);
      }
      // l'âme suit la souris, sans sortir de la boîte
      const cibleX = Math.min(bx + BW - 12, Math.max(bx + 12, souris.x)), cibleY = Math.min(by + BH - 12, Math.max(by + 12, souris.y));
      const avant = { x: ame.x, y: ame.y };
      ame.x += (cibleX - ame.x) * Math.min(1, dt * 12);
      ame.y += (cibleY - ame.y) * Math.min(1, dt * 12);
      const bouge = Math.hypot(ame.x - avant.x, ame.y - avant.y) > 0.6;
      // boîte de combat
      ctx.save();
      ctx.globalAlpha = voile;
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 4;
      ctx.strokeRect(bx, by, BW, BH);
      ctx.beginPath(); ctx.rect(bx + 2, by + 2, BW - 4, BH - 4); ctx.clip();
      invincible = Math.max(0, invincible - dt);
      for (const o of os) {
        o.x += o.v * dt;
        osDessin(o);
        // collision (les os bleus ne blessent que si l'âme bouge)
        const touche = Math.abs(o.x - ame.x) < 11 && ame.y > o.y - 6 && ame.y < o.y + o.h + 6;
        if (touche && invincible <= 0 && (!o.bleu || bouge)) { pv = Math.max(0, pv - 3); invincible = 0.8; flash = 0.35; trembler(200); }
      }
      if (!(invincible > 0 && Math.floor(t * 20) % 2)) dessinerCoeur(ctx, ame.x, ame.y, 22, "#ff1a1a");
      ctx.restore();
      for (let i = os.length - 1; i >= 0; i--) if (os[i].x < bx - 40 || os[i].x > bx + BW + 40) os.splice(i, 1);
      // barre de PV
      ctx.globalAlpha = voile;
      ctx.font = "26px 'VT323', monospace"; ctx.textBaseline = "middle"; ctx.textAlign = "left";
      ctx.fillStyle = "#fff";
      ctx.fillText("VOUS   NV 2", bx, by + BH + 30);
      ctx.fillText("PV", bx + 170, by + BH + 30);
      ctx.fillStyle = "#c00"; ctx.fillRect(bx + 205, by + BH + 20, 60, 20);
      ctx.fillStyle = "#ff0"; ctx.fillRect(bx + 205, by + BH + 20, 60 * (pv / 20), 20);
      ctx.fillStyle = "#fff"; ctx.fillText(`${pv} / 20`, bx + 280, by + BH + 30);
      ctx.globalAlpha = 1;
      if (flash > 0) { flash -= dt; ctx.fillStyle = `rgba(255,255,255,${Math.max(0, flash)})`; ctx.fillRect(0, 0, L, H); }
      if (t > FIN_ATTAQUE && !conclu) {
        conclu = true;
        dialogue(pv > 0 ? `* Vous avez tenu bon. Il vous reste ${pv} PV.` : "* Vous êtes K.O.… mais vous restez déterminé.", { duree: 1500, haut: true });
      }
    }, reduit ? 0.01 : DUREE, () => { cv.remove(); if (reduit) notifier("Un rire résonne… mais aucun os n'apparaît."); fini(); });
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
  // FLOWEY : les « grains d'amitié »
  // ==================================================================
  function fleur(ctx, x, y, r, a) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.fillStyle = "#2e9a3a";
    ctx.fillRect(-2, r * 0.6, 4, r * 2.2);
    ctx.fillStyle = "#ffd400";
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(Math.cos((i * Math.PI) / 3) * r * 0.75, Math.sin((i * Math.PI) / 3) * r * 0.75, r * 0.55, r * 0.38, (i * Math.PI) / 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#fff6c7";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  const flowey = unique("flowey", (fini) => {
    if (reduit) { notifier("* Une fleur vous regarde… et sourit."); fini(); return; }
    const DUREE = 9.5;
    const [cv, ctx] = toile("sort-flowey");
    const L = cv.width, H = cv.height;
    dialogue("* Salut ! Tiens, attrape mes « grains d'amitié » !", { duree: 2600, haut: true });
    const grains = Array.from({ length: 10 }, (_, i) => ({ a: (i / 10) * Math.PI * 2, r: 170 }));
    let pv = 20, touche = false, rire = false, explose = false;
    const fuite = [];
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const voile = lisse(t / 0.5) * (1 - lisse((t - (DUREE - 0.6)) / 0.6));
      ctx.fillStyle = `rgba(0, 0, 0, ${0.55 * voile})`;
      ctx.fillRect(0, 0, L, H);
      // la fleur pousse en bas de l'écran
      fleur(ctx, L / 2, H - 120 + (1 - lisse(t / 1)) * 120, 26, voile);
      // les grains tournent autour du curseur, puis se referment
      const serre = t < 2.8 ? 1 : Math.max(0, 1 - (t - 2.8) / 2.2);
      if (!explose) {
        for (const g of grains) {
          g.a += dt * 1.4;
          const r = g.r * serre;
          const x = souris.x + Math.cos(g.a) * r, y = souris.y + Math.sin(g.a) * r;
          ctx.save();
          ctx.translate(x, y); ctx.rotate(g.a * 3);
          ctx.fillStyle = `rgba(255, 255, 255, ${voile})`;
          ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
      if (serre < 0.12 && !touche) {
        touche = true; pv = 1; trembler(400);
        ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(0, 0, L, H);
      }
      if (touche && !rire && t > 5.4) { rire = true; dialogue("* Hi hi hi… tu es vraiment trop naïf.", { duree: 2200, haut: true }); }
      // une boule de feu chasse les grains (et sauve le curseur)
      if (t > 7.4 && !explose) {
        explose = true;
        grains.forEach((g) => fuite.push({ x: souris.x, y: souris.y, vx: Math.cos(g.a) * 600, vy: Math.sin(g.a) * 600 }));
        if (window.Magie) window.Magie.explosion(souris.x, souris.y, 30, ["flamme", "braise", "blanc"], 7);
      }
      ctx.fillStyle = `rgba(255, 255, 255, ${voile})`;
      for (const f of fuite) { f.x += f.vx * dt; f.y += f.vy * dt; ctx.beginPath(); ctx.ellipse(f.x, f.y, 7, 4, 0, 0, Math.PI * 2); ctx.fill(); }
      // PV
      ctx.globalAlpha = voile;
      ctx.font = "26px 'VT323', monospace"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff"; ctx.fillText("PV", L / 2 - 90, H - 40);
      ctx.fillStyle = "#c00"; ctx.fillRect(L / 2 - 55, H - 50, 80, 20);
      ctx.fillStyle = "#ff0"; ctx.fillRect(L / 2 - 55, H - 50, 80 * (pv / 20), 20);
      ctx.fillStyle = "#fff"; ctx.fillText(`${pv} / 20`, L / 2 + 35, H - 40);
      ctx.globalAlpha = 1;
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
    const els = [...document.querySelectorAll("main h1, main h2, .bouton, .carte-projet, .profil, .competence, figure")]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < H && r.width * r.height < L * H * 0.35; })
      .slice(0, 24).map((el) => ({ el, avant: el.style.cssText, v: alea(180, 540) * (Math.random() < 0.5 ? -1 : 1) }));
    els.forEach((e) => { e.el.style.transition = "none"; });
    const couleurs = { "♠": "#2b2b2b", "♣": "#2b2b2b", "♥": "#e0213a", "♦": "#e0213a" };
    const cartes = Array.from({ length: leger() ? 24 : 48 }, (_, i) => ({ s: "♠♥♣♦"[i % 4], a: (i / 48) * Math.PI * 2, r: alea(80, Math.min(L, H) * 0.5), v: alea(0.8, 2) * (i % 2 ? 1 : -1), rot: 0 }));
    dialogue("* CHAOS, CHAOS !", { duree: 2000, haut: true });
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const force = lisse(t / 0.8) * (1 - lisse((t - (DUREE - 1.2)) / 1));
      ctx.fillStyle = `rgba(30, 0, 50, ${0.35 * force})`;
      ctx.fillRect(0, 0, L, H);
      // carrousel de cartes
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
      // la page tourne sur elle-même
      for (const e of els) e.el.style.transform = `rotate(${(e.v * t * force).toFixed(1)}deg)`;
    }, DUREE, () => { els.forEach((e) => { e.el.style.cssText = e.avant; }); cv.remove(); fini(); });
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

  window.Sorts.enregistrerAilleurs({ gaster, determination, sans, toby, spamton, chara, flowey, temmie, papyrus, jevil, mettaton });
})();
