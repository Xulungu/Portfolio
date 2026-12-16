/* ==========================================================================
   demons.js — les sorts du grimoire maudit (après « diabolus »).
   Ils ne répondent que lorsque le grimoire est maudit :
     sanguis    -> du sang coule du haut de l'écran, puis le site passe au rouge sang
     inferno    -> un mur de flammes infernales monte du bas de l'écran
     catena     -> des chaînes enchaînent la page, puis se brisent
     oculus     -> un œil démoniaque s'ouvre et suit le curseur
     lamina     -> une lame noire tranche l'écran
     spiritus   -> des esprits traversent l'écran et fuient le curseur
     possessio  -> la page est possédée : les textes se retournent, des voix murmurent
     ruina      -> pluie de météores, puis un météore géant souffle toute la page
     reality.exe -> la réalité du portfolio se corrompt (pixels, textes, rupture, écran noir)
     Konami     -> le sceau du démon
   ========================================================================== */
(function () {
  "use strict";
  if (!window.Sorts) return;
  const { toile, boucle, unique, trembler, souris, leger, alea, lisse, prendre, rendre, notifier, elementsVisibles } = window.Sorts.outils;
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const racine = document.documentElement;
  const magie = () => (reduit ? null : window.Magie);

  // sprite lumineux pré-dessiné (dégradé radial)
  function sprite(stops, taille = 64) {
    const c = document.createElement("canvas");
    c.width = c.height = taille;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(taille / 2, taille / 2, 0, taille / 2, taille / 2, taille / 2);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    x.fillStyle = g;
    x.fillRect(0, 0, taille, taille);
    return c;
  }

  // ==================================================================
  // SANGUIS : le sang coule, puis le site prend la couleur du sang
  // ==================================================================
  const sanguis = unique("sanguis", (fini) => {
    const eggs = window.EasterEggs;
    if (racine.classList.contains("enfer")) {
      if (eggs && eggs.basculerTheme) eggs.basculerTheme("enfer");
      notifier("Le sang sèche et disparaît.");
      fini();
      return;
    }
    if (reduit) { if (eggs) eggs.basculerTheme("enfer"); fini(); return; }
    const DUREE = 5.5;
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height;
    const gouttes = [];
    const n = leger() ? 28 : 55;
    for (let i = 0; i < n; i++) {
      gouttes.push({ x: alea(0, L), depart: alea(0, 1.6), v: alea(60, 300), lg: 0, ep: alea(3, 13), pause: 0, max: alea(H * 0.25, H * 1.1) });
    }
    let bascule = false;
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const fondu = 1 - lisse((t - (DUREE - 1)) / 1);
      ctx.globalAlpha = fondu;
      // nappe de sang en haut de l'écran
      ctx.fillStyle = "#5c0611";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let x = 0; x <= L; x += 20) ctx.lineTo(x, 10 + Math.sin(x * 0.03 + t) * 5 + lisse(t / 1.2) * 14);
      ctx.lineTo(L, 0);
      ctx.fill();
      for (const g of gouttes) {
        if (t < g.depart) continue;
        // le sang avance par à-coups
        if (g.pause > 0) g.pause -= dt;
        else if (g.lg < g.max) {
          g.lg += g.v * dt * (0.4 + 0.6 * (1 - g.lg / g.max));
          if (Math.random() < 0.01) g.pause = alea(0.1, 0.5);
        }
        const grad = ctx.createLinearGradient(0, 0, 0, g.lg);
        grad.addColorStop(0, "#4a040d");
        grad.addColorStop(1, "#a10d1e");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(g.x - g.ep / 2, 0);
        ctx.lineTo(g.x - g.ep * 0.35, g.lg);
        ctx.arc(g.x, g.lg, g.ep * 0.62, Math.PI, 0, true);
        ctx.lineTo(g.x + g.ep / 2, 0);
        ctx.fill();
        // reflet
        ctx.fillStyle = "rgba(255, 140, 140, 0.35)";
        ctx.fillRect(g.x - g.ep * 0.25, 4, Math.max(1, g.ep * 0.15), Math.max(0, g.lg - 6));
      }
      ctx.globalAlpha = 1;
      if (t > 3 && !bascule) {
        bascule = true;
        if (eggs && eggs.basculerTheme) eggs.basculerTheme("enfer");
        notifier("Le site prend la couleur du sang. Retapez « sanguis » pour l'effacer.", "ombre");
      }
    }, DUREE, () => { cv.remove(); fini(); });
  });

  // ==================================================================
  // INFERNO : un mur de flammes infernales
  // ==================================================================
  const FLAMMES = [
    sprite([[0, "rgba(255,170,110,0.75)"], [0.25, "rgba(230,50,15,0.6)"], [0.6, "rgba(120,0,0,0.3)"], [1, "rgba(40,0,0,0)"]]),
    sprite([[0, "rgba(255,60,20,0.8)"], [0.4, "rgba(150,0,10,0.45)"], [1, "rgba(40,0,0,0)"]]),
    sprite([[0, "rgba(10,0,0,0.7)"], [0.5, "rgba(20,0,0,0.35)"], [1, "rgba(0,0,0,0)"]]),
  ];
  const inferno = unique("inferno", (fini) => {
    if (reduit) { notifier("Une chaleur infernale monte du sol…"); fini(); return; }
    const DUREE = 6;
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height;
    const parts = [], braises = [];
    const debit = leger() ? 70 : 170;
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      // hauteur du front de flammes
      const front = H * 0.72 * lisse(t / 1.8) * (1 - lisse((t - 3.8) / 1.6));
      if (front > 10) {
        for (let i = 0; i < debit * dt * 10; i++) {
          parts.push({ x: alea(-20, L + 20), y: H + 20, v: alea(0.6, 1.2) * (front + 120) * 1.2, vie: alea(0.6, 1.1), age: 0, taille: alea(40, 110), fumee: Math.random() < 0.4 });
        }
        if (Math.random() < 0.6) braises.push({ x: alea(0, L), y: H - front * alea(0.3, 1), vx: alea(-30, 30), vy: alea(-160, -60), vie: alea(1, 2.4) });
      }
      // fond rougeoyant
      const g = ctx.createLinearGradient(0, H, 0, H - front * 1.3 - 1);
      g.addColorStop(0, "rgba(40, 0, 0, 0.85)");
      g.addColorStop(1, "rgba(40, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, L, H);
      for (let pass = 0; pass < 2; pass++) {
        ctx.globalCompositeOperation = pass === 0 ? "source-over" : "lighter";
        for (const p of parts) {
          if ((pass === 0) !== p.fumee) continue;
          const k = p.age / p.vie;
          const spr = p.fumee ? FLAMMES[2] : FLAMMES[k < 0.35 ? 0 : 1];
          ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k)) * (p.fumee ? 0.8 : 1);
          const tl = p.taille * (1 - k * 0.5);
          ctx.drawImage(spr, p.x - tl / 2, p.y - tl * 1.2, tl, tl * 2.2);
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      for (const p of parts) { p.age += dt; p.y -= p.v * dt; p.x += Math.sin(p.age * 6 + p.y * 0.01) * 30 * dt; }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].age > parts[i].vie) parts.splice(i, 1);
      ctx.fillStyle = "#ffb36b";
      for (const b of braises) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.vie -= dt;
        ctx.globalAlpha = Math.max(0, Math.min(1, b.vie));
        ctx.fillRect(b.x, b.y, 2.5, 2.5);
      }
      ctx.globalAlpha = 1;
      for (let i = braises.length - 1; i >= 0; i--) if (braises[i].vie <= 0) braises.splice(i, 1);
    }, DUREE, () => { cv.remove(); fini(); });
    setTimeout(() => trembler(900), 500);
  });

  // ==================================================================
  // CATENA : les chaînes
  // ==================================================================
  const catena = unique("catena", (fini) => {
    if (reduit) { notifier("Un bruit de chaînes résonne au loin…"); fini(); return; }
    const DUREE = 6;
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height, cx = L / 2, cy = H / 2;
    const R = Math.min(L, H) * 0.16;
    const departs = [[0, 0], [L / 2, 0], [L, 0], [L, H / 2], [L, H], [L / 2, H], [0, H], [0, H / 2]];
    const chaines = departs.map(([x, y], i) => {
      const a = Math.atan2(y - cy, x - cx) + alea(-0.25, 0.25);
      return { x1: x, y1: y, x2: cx + Math.cos(a) * R, y2: cy + Math.sin(a) * R, debut: 0.1 + i * 0.07 };
    });
    const debris = [];
    let brise = false;
    const pas = 17;
    function maillon(x, y, ang, vertical, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.globalAlpha = alpha;
      ctx.lineWidth = vertical ? 3 : 4.5;
      ctx.strokeStyle = "#1c1c22";
      ctx.beginPath();
      if (vertical) ctx.ellipse(0, 0, 11, 3, 0, 0, Math.PI * 2); else ctx.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = "rgba(170, 175, 190, 0.9)";
      ctx.stroke();
      ctx.restore();
    }
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      if (t > 1.1 && !racine.classList.contains("enchaine") && !brise) { racine.classList.add("enchaine"); trembler(400); }
      if (t > 4 && !brise) {
        brise = true;
        racine.classList.remove("enchaine");
        trembler(500);
        for (const c of chaines) {
          const lg = Math.hypot(c.x2 - c.x1, c.y2 - c.y1);
          for (let d = 0; d < lg; d += pas * 2) {
            const k = d / lg;
            debris.push({ x: c.x1 + (c.x2 - c.x1) * k, y: c.y1 + (c.y2 - c.y1) * k, vx: alea(-260, 260), vy: alea(-320, 40), ang: alea(0, 6), va: alea(-8, 8), vie: 1.6 });
          }
        }
        const m = magie(); if (m) { m.onde(cx, cy, "sang"); m.explosion(cx, cy, 50, ["sang", "braise", "blanc"], 10); }
      }
      if (!brise) {
        // sceau au centre
        const s = lisse((t - 0.9) / 0.5);
        if (s > 0) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.8);
          ctx.globalAlpha = s;
          ctx.strokeStyle = "rgba(255, 40, 60, 0.9)";
          ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 16;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, R * s, 0, Math.PI * 2); ctx.stroke();
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(0, 0, R * 0.78 * s, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath();
          for (let i = 0; i <= 5; i++) { const a = (i * 4 * Math.PI) / 5 - Math.PI / 2; const x = Math.cos(a) * R * 0.78 * s, y = Math.sin(a) * R * 0.78 * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.stroke();
          ctx.restore();
        }
        // chaînes qui jaillissent
        const tension = t > 1.1 ? Math.sin(t * 30) * 1.5 : 0;
        for (const c of chaines) {
          const k = lisse((t - c.debut) / 0.55);
          if (k <= 0) continue;
          const lg = Math.hypot(c.x2 - c.x1, c.y2 - c.y1) * k;
          const ang = Math.atan2(c.y2 - c.y1, c.x2 - c.x1);
          let i = 0;
          for (let d = 0; d < lg; d += pas, i++) {
            maillon(c.x1 + Math.cos(ang) * d + Math.sin(ang) * tension, c.y1 + Math.sin(ang) * d - Math.cos(ang) * tension, ang, i % 2 === 1, 1);
          }
        }
      }
      // maillons brisés
      for (const d of debris) {
        d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.ang += d.va * dt; d.vie -= dt;
        maillon(d.x, d.y, d.ang, false, Math.max(0, Math.min(1, d.vie)));
      }
    }, DUREE, () => { racine.classList.remove("enchaine"); cv.remove(); fini(); });
  });

  // ==================================================================
  // OCULUS : l'œil du démon
  // ==================================================================
  const oculus = unique("oculus", (fini) => {
    if (reduit) { notifier("Vous avez l'impression d'être observé…"); fini(); return; }
    const DUREE = 7.5;
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height, cx = L / 2, cy = H / 2;
    const W = Math.min(L * 0.62, 620), Hh = W * 0.42;
    const rIris = Hh * 0.62;
    // veines (pré-calculées)
    const veines = Array.from({ length: 22 }, () => {
      const cote = Math.random() < 0.5 ? -1 : 1;
      const x0 = cx + cote * W * alea(0.3, 0.5), y0 = cy + alea(-Hh, Hh) * 0.6;
      return [x0, y0, cx + cote * W * alea(0.15, 0.3), cy + alea(-Hh, Hh) * 0.4, cx + cote * rIris * alea(1, 1.4), cy + alea(-rIris, rIris) * 0.7];
    });
    const regard = { x: cx, y: cy };
    function paupieres(ouv) {
      ctx.beginPath();
      ctx.moveTo(cx - W / 2, cy);
      ctx.quadraticCurveTo(cx, cy - Hh * 1.25 * ouv, cx + W / 2, cy);
      ctx.quadraticCurveTo(cx, cy + Hh * 1.25 * ouv, cx - W / 2, cy);
      ctx.closePath();
    }
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      // ouverture, clignement, fermeture
      let ouv = lisse(t / 1.0);
      const cl = (t - 3.6) / 0.35;
      if (cl > 0 && cl < 1) ouv *= Math.abs(1 - 2 * cl) ** 0.7;
      ouv *= 1 - lisse((t - (DUREE - 1)) / 0.8);
      const voile = lisse(t / 0.6) * (1 - lisse((t - (DUREE - 0.6)) / 0.6));
      ctx.fillStyle = `rgba(5, 0, 2, ${0.72 * voile})`;
      ctx.fillRect(0, 0, L, H);
      if (ouv <= 0.01) return;
      // le regard suit le curseur
      const dx = souris.x - cx, dy = souris.y - cy, d = Math.hypot(dx, dy) || 1;
      const portee = Math.min(1, d / 400);
      regard.x += (cx + (dx / d) * W * 0.22 * portee - regard.x) * Math.min(1, dt * 8);
      regard.y += (cy + (dy / d) * Hh * 0.35 * portee - regard.y) * Math.min(1, dt * 8);
      ctx.save();
      paupieres(ouv);
      ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 40;
      const blanc = ctx.createRadialGradient(cx, cy, 0, cx, cy, W / 2);
      blanc.addColorStop(0, "#3a0a0e"); blanc.addColorStop(0.6, "#1f0507"); blanc.addColorStop(1, "#070102");
      ctx.fillStyle = blanc;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.clip();
      ctx.strokeStyle = "rgba(200, 20, 40, 0.55)"; ctx.lineWidth = 1.4;
      for (const [x0, y0, x1, y1, x2, y2] of veines) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x1, y1, x2, y2); ctx.stroke(); }
      // iris
      const iris = ctx.createRadialGradient(regard.x, regard.y, rIris * 0.15, regard.x, regard.y, rIris);
      iris.addColorStop(0, "#fff1a8"); iris.addColorStop(0.35, "#ffb21f"); iris.addColorStop(0.75, "#d2410c"); iris.addColorStop(1, "#4a0a03");
      ctx.fillStyle = iris;
      ctx.beginPath(); ctx.arc(regard.x, regard.y, rIris, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(90, 20, 0, 0.5)"; ctx.lineWidth = 1;
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(regard.x + Math.cos(a) * rIris * 0.3, regard.y + Math.sin(a) * rIris * 0.3); ctx.lineTo(regard.x + Math.cos(a) * rIris * 0.95, regard.y + Math.sin(a) * rIris * 0.95); ctx.stroke();
      }
      // pupille fendue (elle se dilate quand le curseur s'approche)
      const dil = 0.12 + 0.12 * (1 - portee);
      ctx.fillStyle = "#000";
      ctx.beginPath(); ctx.ellipse(regard.x, regard.y, rIris * dil, rIris * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.beginPath(); ctx.arc(regard.x - rIris * 0.35, regard.y - rIris * 0.4, rIris * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // contour des paupières
      paupieres(ouv);
      ctx.strokeStyle = "rgba(255, 50, 70, 0.9)"; ctx.lineWidth = 2.5;
      ctx.stroke();
    }, DUREE, () => { cv.remove(); fini(); });
  });

  // ==================================================================
  // LAMINA : la lame qui tranche l'écran
  // ==================================================================
  const lamina = unique("lamina", (fini) => {
    if (reduit) { notifier("Un sifflement de lame fend l'air."); fini(); return; }
    const DUREE = 3.6;
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height;
    // la coupe : une diagonale qui passe près du centre
    const sens = Math.random() < 0.5 ? 1 : -1;
    const A = { x: sens > 0 ? -40 : L + 40, y: alea(-40, H * 0.25) };
    const B = { x: sens > 0 ? L + 40 : -40, y: alea(H * 0.75, H + 40) };
    const ang = Math.atan2(B.y - A.y, B.x - A.x);
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const etincelles = [];
    let coupe = false;
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const passe = lisse((t - 0.25) / 0.22); // passage de la lame
      // la lame (une longue silhouette noire qui balaie la coupe)
      if (t > 0.2 && t < 0.62) {
        const k = passe;
        const px = A.x + (B.x - A.x) * k, py = A.y + (B.y - A.y) * k;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang + Math.PI / 2 * (1 - k) * 0.25);
        ctx.fillStyle = "#050505";
        ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 30;
        ctx.beginPath();
        ctx.moveTo(-260, -10); ctx.lineTo(120, -16); ctx.lineTo(200, 0); ctx.lineTo(120, 16); ctx.lineTo(-260, 10);
        ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(255, 70, 90, 0.9)"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();
      }
      // trait de coupe qui suit la lame
      if (t > 0.25) {
        const ecart = t < 0.6 ? 0 : 26 * lisse((t - 0.6) / 0.3) * (1 - lisse((t - 2.2) / 0.8));
        const bx = A.x + (B.x - A.x) * passe, by = A.y + (B.y - A.y) * passe;
        if (ecart > 0.5) {
          // la fente : l'écran est ouvert en deux
          ctx.fillStyle = "#000";
          ctx.beginPath();
          ctx.moveTo(A.x + nx * ecart, A.y + ny * ecart); ctx.lineTo(bx + nx * ecart, by + ny * ecart);
          ctx.lineTo(bx - nx * ecart, by - ny * ecart); ctx.lineTo(A.x - nx * ecart, A.y - ny * ecart);
          ctx.closePath(); ctx.fill();
        }
        const lueur = 1 - lisse((t - 2.6) / 0.9);
        for (const s of [1, -1]) {
          ctx.strokeStyle = `rgba(255, 40, 60, ${0.9 * lueur})`;
          ctx.lineWidth = 2;
          ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 18;
          ctx.beginPath(); ctx.moveTo(A.x + nx * ecart * s, A.y + ny * ecart * s); ctx.lineTo(bx + nx * ecart * s, by + ny * ecart * s); ctx.stroke();
          if (ecart <= 0.5) break;
        }
        ctx.shadowBlur = 0;
      }
      if (t > 0.6 && !coupe) {
        coupe = true;
        racine.classList.add("tranche");
        racine.style.setProperty("--tranche-x", `${(nx * 14).toFixed(1)}px`);
        racine.style.setProperty("--tranche-y", `${(ny * 14).toFixed(1)}px`);
        trembler(500);
        for (let i = 0; i < (leger() ? 60 : 140); i++) {
          const k = Math.random();
          etincelles.push({ x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k, vx: nx * alea(-300, 300) + alea(-60, 60), vy: ny * alea(-300, 300) + alea(-60, 60), vie: alea(0.4, 1) });
        }
        setTimeout(() => racine.classList.remove("tranche"), 1900);
      }
      ctx.fillStyle = "#ff8a6a";
      for (const e of etincelles) { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 300 * dt; e.vie -= dt; ctx.globalAlpha = Math.max(0, e.vie); ctx.fillRect(e.x, e.y, 2.5, 2.5); }
      ctx.globalAlpha = 1;
    }, DUREE, () => { racine.classList.remove("tranche"); cv.remove(); fini(); });
  });

  // ==================================================================
  // SPIRITUS : les esprits
  // ==================================================================
  const spiritus = unique("spiritus", (fini) => {
    if (reduit) { notifier("Un souffle glacé traverse la page…"); fini(); return; }
    const DUREE = 8;
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height;
    const esprits = Array.from({ length: leger() ? 6 : 11 }, (_, i) => {
      const gauche = Math.random() < 0.5;
      return {
        x: gauche ? -120 : L + 120, y: alea(H * 0.1, H * 0.9), sens: gauche ? 1 : -1,
        v: alea(110, 230), taille: alea(28, 62), phase: alea(0, 6), depart: i * 0.55 + alea(0, 0.4), trace: [],
      };
    });
    function fantome(e, t) {
      const s = e.taille;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.scale(e.sens, 1);
      ctx.rotate(Math.sin(t * 3 + e.phase) * 0.12);
      const g = ctx.createRadialGradient(0, -s * 0.2, 0, 0, 0, s * 1.4);
      g.addColorStop(0, "rgba(235, 250, 255, 0.85)");
      g.addColorStop(1, "rgba(160, 210, 255, 0.1)");
      ctx.fillStyle = g;
      ctx.shadowColor = "rgba(180, 230, 255, 0.9)"; ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(0, -s * 0.2, s * 0.55, Math.PI, 0);
      // traîne ondulante vers l'arrière
      ctx.bezierCurveTo(s * 0.55, s * 0.4, s * 0.2, s * 0.6, -s * 0.2, s * 0.55);
      for (let i = 0; i < 3; i++) ctx.quadraticCurveTo(-s * (0.5 + i * 0.35), s * (0.75 + Math.sin(t * 8 + i + e.phase) * 0.12), -s * (0.75 + i * 0.4), s * (0.45 - i * 0.05));
      ctx.quadraticCurveTo(-s * 0.9, 0, -s * 0.55, -s * 0.2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(10, 20, 40, 0.85)";
      ctx.beginPath(); ctx.ellipse(s * 0.05, -s * 0.3, s * 0.08, s * 0.13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.28, -s * 0.3, s * 0.08, s * 0.13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.17, -s * 0.02, s * 0.07, s * 0.11 + Math.sin(t * 6 + e.phase) * s * 0.03, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const voile = lisse(t / 0.8) * (1 - lisse((t - (DUREE - 0.8)) / 0.8));
      ctx.fillStyle = `rgba(0, 10, 25, ${0.4 * voile})`;
      ctx.fillRect(0, 0, L, H);
      for (const e of esprits) {
        if (t < e.depart) continue;
        // ils fuient le curseur
        const dx = e.x - souris.x, dy = e.y - souris.y, d = Math.hypot(dx, dy);
        let fuite = 0;
        if (d < 170) { fuite = (170 - d) / 170; e.y += (dy / (d || 1)) * fuite * 380 * dt; }
        e.x += e.sens * e.v * (1 + fuite * 1.5) * dt;
        e.y += Math.sin(t * 2 + e.phase) * 40 * dt;
        e.trace.push({ x: e.x - e.sens * e.taille * 0.6, y: e.y + e.taille * 0.3 });
        if (e.trace.length > 16) e.trace.shift();
        ctx.fillStyle = "rgba(190, 230, 255, 0.12)";
        e.trace.forEach((p, i) => { ctx.beginPath(); ctx.arc(p.x, p.y, (i / e.trace.length) * e.taille * 0.35, 0, Math.PI * 2); ctx.fill(); });
        fantome(e, t);
        // les esprits repartent dans l'autre sens
        if ((e.sens > 0 && e.x > L + 150) || (e.sens < 0 && e.x < -150)) { e.sens *= -1; e.y = alea(H * 0.1, H * 0.9); e.trace = []; }
      }
    }, DUREE, () => { cv.remove(); fini(); });
  });

  // ==================================================================
  // POSSESSIO : la page est possédée
  // ==================================================================
  const MURMURES = ["laisse-moi entrer", "tu m'as appelé", "il est trop tard", "je suis dans le code", "ne te retourne pas", "encore un sort…", "je te vois"];
  const possessio = unique("possessio", (fini) => {
    if (reduit) { notifier("Un murmure : « je suis dans le code »…"); fini(); return; }
    const DUREE = 7.5;
    racine.classList.add("possede");
    const cibles = prendre(leger() ? 150 : 400);
    cibles.forEach((c, i) => {
      c.el.style.transition = "transform 0.6s cubic-bezier(0.5, -0.4, 0.4, 1.6)";
      setTimeout(() => { c.el.style.transform = Math.random() < 0.5 ? "rotate(180deg)" : "scaleX(-1)"; }, 600 + i * (4200 / cibles.length));
      setTimeout(() => { c.el.style.transform = ""; }, DUREE * 1000 - 1400 + i * 30);
    });
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height;
    const voix = [];
    ctx.textAlign = "center";
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const voile = lisse(t / 0.8) * (1 - lisse((t - (DUREE - 0.8)) / 0.8));
      const pouls = 0.75 + 0.25 * Math.sin(t * 7);
      const g = ctx.createRadialGradient(L / 2, H / 2, Math.min(L, H) * 0.3, L / 2, H / 2, Math.hypot(L, H) / 2);
      g.addColorStop(0, "rgba(0, 0, 0, 0)");
      g.addColorStop(1, `rgba(60, 0, 10, ${0.75 * voile * pouls})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, L, H);
      if (Math.random() < 0.025 && t < DUREE - 1.2) voix.push({ txt: MURMURES[(Math.random() * MURMURES.length) | 0], x: alea(L * 0.15, L * 0.85), y: alea(H * 0.15, H * 0.85), age: 0 });
      for (const v of voix) {
        v.age += dt;
        const a = Math.sin(Math.PI * Math.min(1, v.age / 2.2));
        ctx.font = "italic 600 22px Cinzel, serif";
        ctx.fillStyle = `rgba(255, 80, 100, ${0.75 * a * voile})`;
        ctx.fillText(v.txt, v.x + Math.sin(v.age * 20) * 1.5, v.y - v.age * 10);
      }
      for (let i = voix.length - 1; i >= 0; i--) if (voix[i].age > 2.2) voix.splice(i, 1);
    }, DUREE, () => {
      rendre(cibles);
      racine.classList.remove("possede");
      cv.remove();
      fini();
    });
  });

  // ==================================================================
  // RUINA : les météores noirs
  // ==================================================================
  const ruina = unique("ruina", (fini) => {
    if (reduit) { notifier("Le ciel s'embrase, quelque chose approche…"); fini(); return; }
    const DUREE = 12;
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height;
    // les éléments de la page : secoués par les impacts, soufflés par le grand météore
    const pris = prendre(leger() ? 150 : 400).map((p) => {
      const r = p.el.getBoundingClientRect();
      return Object.assign(p, { x: 0, y: 0, rot: 0, vx: 0, vy: 0, vr: 0, cx: r.left + r.width / 2, cy: r.top + r.height / 2 });
    });
    const pousser = (ix, iy, force, rayon) => {
      for (const p of pris) {
        const dx = p.cx + p.x - ix, dy = p.cy + p.y - iy, d = Math.hypot(dx, dy) || 1;
        if (d > rayon) continue;
        const f = force * (1 - d / rayon);
        p.vx += (dx / d) * f; p.vy += (dy / d) * f - f * 0.3; p.vr += alea(-1, 1) * f * 0.05;
      }
    };
    // 1. une pluie de météores, de plus en plus dense
    const PLUIE = leger() ? 22 : 46;
    const meteores = Array.from({ length: PLUIE }, (_, i) => {
      const cx = alea(L * 0.05, L * 0.95), cy = alea(H * 0.25, H * 0.95);
      const a = alea(0.35, 0.7);
      const dist = Math.hypot(L, H) * 0.8;
      return { cx, cy, sx: cx + Math.sin(a) * dist, sy: cy - Math.cos(a) * dist, t0: 0.6 + Math.pow(i / PLUIE, 0.7) * 4.2 + alea(0, 0.25), duree: alea(0.35, 0.6), r: alea(4, 13), impact: false };
    });
    // 2. le grand météore final
    const GRAND = { t0: 5.4, impact: 7.6, x: L * 0.5 + alea(-L * 0.12, L * 0.12), y: H * 0.62, r: Math.min(L, H) * 0.16 };
    const crateres = [], ondes = [], debris = [], braises = [], fumee = [];
    let flash = 0, grandImpact = false, crevasses = null;
    function impact(x, y, r) {
      const fissures = Array.from({ length: 7 }, () => {
        let fx = x, fy = y, a = alea(0, Math.PI * 2);
        const pts = [[fx, fy]];
        for (let s = 0; s < 6; s++) { a += alea(-0.5, 0.5); fx += Math.cos(a) * alea(8, 20); fy += Math.sin(a) * alea(5, 14); pts.push([fx, fy]); }
        return pts;
      });
      crateres.push({ x, y, r, age: 0, fissures });
      ondes.push({ x, y, age: 0, taille: 160 + r * 6 });
      for (let i = 0; i < 14; i++) debris.push({ x, y, vx: alea(-300, 300), vy: alea(-420, -90), vie: alea(0.5, 1.1), s: alea(2, 5) });
      pousser(x, y, 260 + r * 18, 160 + r * 10);
      trembler(180);
    }
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const ciel = lisse(t / 1) * (1 - lisse((t - (DUREE - 1.4)) / 1.4));
      // ciel embrasé : rouge sombre, de plus en plus chaud à l'approche du grand météore
      const chaleur = lisse((t - GRAND.t0) / (GRAND.impact - GRAND.t0)) * (grandImpact ? Math.max(0, 1 - (t - GRAND.impact) / 2.5) : 1);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(${30 + 90 * chaleur}, ${4 + 30 * chaleur}, 4, ${0.62 * ciel})`);
      g.addColorStop(1, `rgba(${60 + 140 * chaleur}, ${10 + 50 * chaleur}, 0, ${0.5 * ciel})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
      // braises qui montent
      if (Math.random() < (leger() ? 0.4 : 1)) braises.push({ x: alea(0, L), y: H + 5, vy: alea(40, 140), vx: alea(-20, 20), vie: alea(2, 4) });
      ctx.fillStyle = "#ff9a4a";
      for (const b of braises) { b.y -= b.vy * dt; b.x += b.vx * dt + Math.sin(b.y * 0.03) * 0.4; b.vie -= dt; ctx.globalAlpha = Math.max(0, Math.min(1, b.vie)) * ciel; ctx.fillRect(b.x, b.y, 2, 2); }
      ctx.globalAlpha = 1;
      // cratères fumants
      for (const c of crateres) {
        c.age += dt;
        const a = Math.max(0, 1 - c.age / 4) * ciel;
        ctx.strokeStyle = `rgba(255, 110, 40, ${0.9 * a})`; ctx.lineWidth = 1.6; ctx.shadowColor = "#ff3300"; ctx.shadowBlur = 8;
        for (const f of c.fissures) { ctx.beginPath(); f.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
        ctx.shadowBlur = 0;
        const gr = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 3);
        gr.addColorStop(0, `rgba(255, 140, 40, ${0.7 * a})`); gr.addColorStop(0.3, `rgba(40, 5, 0, ${0.9 * a})`); gr.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 3, 0, Math.PI * 2); ctx.fill();
        if (Math.random() < 0.15) fumee.push({ x: c.x + alea(-c.r, c.r), y: c.y, r: alea(10, 24), vie: 2.5 });
      }
      // fumée
      for (const f of fumee) { f.y -= 30 * dt; f.r += 14 * dt; f.vie -= dt; ctx.fillStyle = `rgba(30, 20, 20, ${Math.max(0, f.vie / 2.5) * 0.35 * ciel})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); }
      for (let i = fumee.length - 1; i >= 0; i--) if (fumee[i].vie <= 0) fumee.splice(i, 1);
      // ondes de choc
      for (const o of ondes) {
        o.age += dt;
        const k = o.age / (o.grand ? 1.3 : 0.6);
        if (k <= 0 || k > 1) continue;
        ctx.strokeStyle = `rgba(255, ${o.grand ? 220 : 130}, ${o.grand ? 160 : 60}, ${0.85 * (1 - k)})`; ctx.lineWidth = (o.grand ? 18 : 4) * (1 - k) + 1;
        ctx.beginPath(); ctx.ellipse(o.x, o.y, k * o.taille, k * o.taille * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
      }
      // la pluie de météores
      const dessinerMeteore = (sx, sy, x, y, r, e) => {
        const tx = sx + (x - sx) * 0, ty = sy + (y - sy) * 0;
        const tr = ctx.createLinearGradient(x + (sx - x) * 0.25, y + (sy - y) * 0.25, x, y);
        tr.addColorStop(0, "rgba(255, 60, 20, 0)"); tr.addColorStop(0.7, "rgba(255, 110, 30, 0.7)"); tr.addColorStop(1, "rgba(255, 235, 180, 1)");
        ctx.strokeStyle = tr; ctx.lineWidth = r * 1.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x + (sx - x) * Math.min(0.25, e), y + (sy - y) * Math.min(0.25, e)); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = "#120604"; ctx.shadowColor = "#ff5500"; ctx.shadowBlur = r * 2;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0; ctx.strokeStyle = "rgba(255, 150, 80, 0.95)"; ctx.lineWidth = 2; ctx.stroke();
        void tx; void ty;
      };
      for (const m of meteores) {
        const k = (t - m.t0) / m.duree;
        if (k < 0 || m.impact) continue;
        if (k >= 1) { m.impact = true; impact(m.cx, m.cy, m.r); continue; }
        const e = k * k;
        dessinerMeteore(m.sx, m.sy, m.sx + (m.cx - m.sx) * e, m.sy + (m.cy - m.sy) * e, m.r, e);
      }
      // le grand météore : il apparaît au loin, grossit, l'écran tremble de plus en plus
      if (t >= GRAND.t0 && !grandImpact) {
        const k = lisse((t - GRAND.t0) / (GRAND.impact - GRAND.t0));
        const r = GRAND.r * (0.08 + 0.92 * k * k);
        const x = GRAND.x + (L * 0.2) * (1 - k), y = -GRAND.r + (GRAND.y + GRAND.r) * k * k;
        // halo de chaleur
        const halo = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 3.2);
        halo.addColorStop(0, `rgba(255, 170, 60, ${0.55 * k})`); halo.addColorStop(1, "rgba(255, 60, 0, 0)");
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, Math.PI * 2); ctx.fill();
        // traînée de feu
        ctx.strokeStyle = `rgba(255, 120, 30, ${0.5 + 0.4 * k})`; ctx.lineWidth = r * 1.7; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x + r * 2.4, y - r * 3.2); ctx.lineTo(x, y); ctx.stroke();
        // roche en fusion, veinée de fissures
        ctx.fillStyle = "#170705"; ctx.shadowColor = "#ff4400"; ctx.shadowBlur = 50;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(255, ${150 + 80 * Math.sin(t * 20)}, 60, 0.95)`; ctx.lineWidth = Math.max(1.5, r * 0.04);
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2); ctx.lineTo(x + Math.cos(a + 0.3) * r * 0.6, y + Math.sin(a + 0.3) * r * 0.6); ctx.lineTo(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95); ctx.stroke(); }
        if (Math.random() < k * 0.25) trembler(120);
        if (t >= GRAND.impact) {
          grandImpact = true; flash = 1;
          impact(GRAND.x, GRAND.y, GRAND.r * 0.5);
          ondes.push({ x: GRAND.x, y: GRAND.y, age: 0, taille: Math.hypot(L, H), grand: true });
          ondes.push({ x: GRAND.x, y: GRAND.y, age: -0.15, taille: Math.hypot(L, H) * 0.7, grand: true });
          pousser(GRAND.x, GRAND.y, 1600, Math.hypot(L, H) * 2);
          trembler(1400);
          for (let i = 0; i < (leger() ? 80 : 200); i++) debris.push({ x: GRAND.x, y: GRAND.y, vx: alea(-900, 900), vy: alea(-1100, -100), vie: alea(0.8, 2), s: alea(3, 9) });
          // l'écran se fend depuis le point d'impact
          crevasses = Array.from({ length: 12 }, (_, i) => {
            let x2 = GRAND.x, y2 = GRAND.y, a = (i / 12) * Math.PI * 2 + alea(-0.2, 0.2);
            const pts = [[x2, y2]];
            for (let s = 0; s < 14; s++) { a += alea(-0.35, 0.35); x2 += Math.cos(a) * alea(30, 70); y2 += Math.sin(a) * alea(30, 70); pts.push([x2, y2]); }
            return pts;
          });
          const mg = magie(); if (mg) mg.explosion(GRAND.x, GRAND.y, leger() ? 40 : 90, ["braise", "flamme", "or"], 14);
        }
      }
      // crevasses en fusion sur tout l'écran
      if (crevasses) {
        const a = Math.max(0, 1 - (t - GRAND.impact) / 3.5) * ciel;
        ctx.strokeStyle = `rgba(255, 140, 40, ${a})`; ctx.lineWidth = 3; ctx.shadowColor = "#ff3300"; ctx.shadowBlur = 16;
        for (const c of crevasses) { ctx.beginPath(); c.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
        ctx.shadowBlur = 0;
      }
      // débris
      ctx.fillStyle = "#2a1210";
      for (const d of debris) { d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vie -= dt; ctx.globalAlpha = Math.max(0, Math.min(1, d.vie)); ctx.fillRect(d.x, d.y, d.s, d.s); }
      ctx.globalAlpha = 1;
      // flash aveuglant de l'impact
      if (flash > 0) { ctx.fillStyle = `rgba(255, 240, 210, ${flash})`; ctx.fillRect(0, 0, L, H); flash = Math.max(0, flash - dt * 1.4); }
      // les éléments de la page : projetés puis ramenés à leur place
      const retour = t > GRAND.impact + 1.2 || t < GRAND.impact ? 1 : 0.2;
      for (const p of pris) {
        p.vx += (-p.x * 14 * retour - p.vx * 3) * dt;
        p.vy += (-p.y * 14 * retour - p.vy * 3) * dt;
        p.vr += (-p.rot * 12 * retour - p.vr * 3) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        p.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${p.rot.toFixed(2)}deg)`;
      }
    }, DUREE, () => { rendre(pris); cv.remove(); fini(); });
  });

  // ==================================================================
  // SIGILLUM (code Konami) : le sceau du démon
  // ==================================================================
  const RUNES = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
  const sigillum = unique("sigillum", (fini) => {
    if (reduit) { notifier("Un sceau de sang brille un instant."); fini(); return; }
    const DUREE = 5.6;
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height, cx = L / 2, cy = H / 2, R = Math.min(L, H) * 0.36;
    let explose = false, flash = 0;
    function trait(pts, k) {
      // dessine une ligne brisée jusqu'à la proportion k de sa longueur
      const lg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lg.push(l); total += l; }
      let reste = total * k;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length && reste > 0; i++) {
        const f = Math.min(1, reste / lg[i - 1]);
        ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f);
        reste -= lg[i - 1];
      }
      ctx.stroke();
    }
    const etoile = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i * 4 * Math.PI) / 5 + Math.PI / 2; return [Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78]; });
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      flash *= Math.pow(0.01, dt);
      const voile = lisse(t / 0.6) * (1 - lisse((t - (DUREE - 0.7)) / 0.7));
      ctx.fillStyle = `rgba(4, 0, 1, ${0.85 * voile})`;
      ctx.fillRect(0, 0, L, H);
      // les yeux du démon s'ouvrent derrière le sceau
      const yeux = lisse((t - 2.6) / 0.6) * (1 - lisse((t - (DUREE - 1)) / 0.6));
      if (yeux > 0) {
        for (const s of [-1, 1]) {
          const ex = cx + s * R * 0.55, ey = cy - R * 0.55, w = R * 0.42, h = R * 0.14 * yeux;
          ctx.save();
          ctx.translate(ex, ey); ctx.rotate(s * 0.18);
          ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 40;
          ctx.fillStyle = "#ff2a3d";
          ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, -h * 2, w, 0); ctx.quadraticCurveTo(0, h * 2, -w, 0); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.08, h * 0.9, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
      // le sceau se trace
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = voile;
      ctx.strokeStyle = "#ff2a3d"; ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 18; ctx.lineWidth = 3; ctx.lineCap = "round";
      const k1 = lisse(t / 0.9), k2 = lisse((t - 0.6) / 0.8), k3 = lisse((t - 1.2) / 1.2);
      ctx.beginPath(); ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k1); ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.82, Math.PI / 2, Math.PI / 2 - Math.PI * 2 * k2, true); ctx.stroke();
      ctx.lineWidth = 2.5;
      trait(etoile, k3);
      // runes qui tournent entre les deux cercles
      if (k2 > 0) {
        ctx.shadowBlur = 8;
        ctx.fillStyle = `rgba(255, 90, 110, ${k2})`;
        ctx.font = `${Math.round(R * 0.085)}px serif`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2 + t * 0.4;
          ctx.save(); ctx.rotate(a); ctx.fillText(RUNES[i % RUNES.length], 0, -R * 0.91); ctx.restore();
        }
      }
      ctx.restore();
      if (t > 3.6 && !explose) {
        explose = true;
        flash = 0.8;
        trembler(800);
        const m = magie(); if (m) { m.onde(cx, cy, "sang"); m.explosion(cx, cy, 90, ["sang", "braise", "blanc"], 14); }
      }
      if (flash > 0.01) { ctx.fillStyle = `rgba(255, 30, 50, ${flash})`; ctx.fillRect(0, 0, L, H); }
    }, DUREE, () => { cv.remove(); fini(); });
  });

  // ==================================================================
  // REALITY.EXE : la réalité du portfolio se corrompt, de plus en plus fort
  //   infection (pixels corrompus derrière le curseur, puis partout) → déni (les textes
  //   déraillent, les éléments sautent, les boutons se plaignent) → rupture (séisme, couleurs
  //   inversées, éléments dédoublés) → effacement : écran noir, puis tout revient.
  // Aucune vraie manipulation du navigateur : tout est dessiné dans la page et retiré à la fin.
  // ==================================================================
  const GLYPHES = "█▓▒░#@%&$?!<>/\\|~^*";
  const PLAINTES = ["pourquoi tu me touches", "ne clique pas", "arrête", "laisse-moi", "je ne marche plus", "tu me fais mal", "?"];
  const INTRUS = ["ERROR", "null", "undefined", "NaN", "0xDEAD", "404", "help", "it sees you", "laisse-moi sortir"];
  const PIXELS = ["#ff00ff", "#00ffff", "#00ff66", "#ffffff", "#000000", "#ff2d55"];
  const BOUTONS = "a, button, [role='button'], summary";
  const HORS_REALITE = "script, style, noscript, textarea, .grimoire, .notifications, .banniere-demon, .consentement-bandeau, .consentement-panneau, .parametres-panneau, .oeuf-bulle, [class^='reality-']";
  const realityExe = unique("reality.exe", (fini) => {
    // le sort se souvient du nombre de lancers (le temps de l'onglet, comme le grimoire)
    let fois = 1;
    try { fois = (+sessionStorage.getItem("reality") || 0) + 1; sessionStorage.setItem("reality", fois); } catch (e) { /* sans mémoire : toujours la première fois */ }
    const souvenir = fois === 2 ? "You again?" : fois >= 3 ? "I remember you." : "";
    if (reduit) { notifier("La réalité vacille un instant…" + (souvenir ? " " + souvenir : ""), "ombre"); fini(); return; }

    const T = { deni: 5, rupture: 11, noir: 18 };
    T.retour = T.noir + (souvenir ? 4.5 : 2.5); // un peu plus de noir pour lire le souvenir
    T.fin = T.retour + 1;
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height;
    const pixels = [];
    const couleur = () => PIXELS[(Math.random() * PIXELS.length) | 0];
    let avant = { x: souris.x, y: souris.y };
    let phase = 0, prochainTic = 0, prochainFlash = 0, prochainePlainte = 0, prochainClone = 0;

    // « Leaving already? » : le curseur sort par le haut de la fenêtre (vers l'onglet ou la croix)
    const depart = (e) => {
      if (e.relatedTarget || e.clientY > 0 || document.querySelector(".reality-depart")) return;
      const d = document.createElement("div");
      d.className = "reality-depart";
      d.setAttribute("role", "status");
      d.textContent = "Leaving already? :(";
      document.body.append(d);
      setTimeout(() => d.remove(), 2200);
    };
    document.addEventListener("mouseout", depart);

    // phase 2 : on garde chaque texte et chaque style d'origine pour pouvoir tout remettre
    const textes = [];
    let pris = [], sautes = [];
    const plaintes = new Map(); // bouton -> minuteur
    function plaindre(el, duree) {
      clearTimeout(plaintes.get(el));
      if (!plaintes.has(el)) {
        el.dataset.reality = PLAINTES[(Math.random() * PLAINTES.length) | 0];
        if (getComputedStyle(el).position === "static") el.classList.add("reality-ancre");
        el.classList.add("reality-plainte");
      }
      plaintes.set(el, setTimeout(() => calmer(el), duree));
    }
    function calmer(el) {
      clearTimeout(plaintes.get(el));
      plaintes.delete(el);
      el.classList.remove("reality-plainte", "reality-ancre");
      delete el.dataset.reality;
    }
    const toucher = (e) => { const b = e.target.closest && e.target.closest(BOUTONS); if (b && !b.closest(HORS_REALITE)) plaindre(b, 1800); };
    function corrompre(force) {
      const n = Math.ceil(textes.length * 0.05 + force * 40);
      for (let i = 0; i < n && textes.length; i++) {
        const [noeud, origine] = textes[(Math.random() * textes.length) | 0];
        const r = Math.random();
        noeud.nodeValue = r < 0.2 ? origine // le « déni » : un instant, tout semble normal
          : r < 0.2 + force * 0.12 ? INTRUS[(Math.random() * INTRUS.length) | 0]
          : [...origine].map((ch) => (ch.trim() && Math.random() < force ? GLYPHES[(Math.random() * GLYPHES.length) | 0] : ch)).join("");
      }
    }
    // des éléments sautent de côté une fraction de seconde, comme une image qui « décroche »
    function sauter(n, ampleur) {
      sautes.forEach((p) => { p.el.style.transform = ""; });
      sautes = Array.from({ length: Math.min(Math.round(n), pris.length) }, () => pris[(Math.random() * pris.length) | 0]);
      sautes.forEach((p) => { p.el.style.transform = `translate(${alea(-ampleur, ampleur)}px, ${alea(-ampleur, ampleur) * 0.2}px) skewX(${alea(-12, 12)}deg)`; });
    }

    // phase 3 : un voile qui inverse (ou décale) les couleurs, et deux doubles de chaque élément à l'écran
    const inverse = document.createElement("div");
    inverse.className = "reality-inverse";
    let clones = [];
    function dedoubler() {
      clones.forEach((c) => c.remove());
      clones = elementsVisibles(leger() ? 8 : 24, true).filter((el) => !el.matches("video, iframe, audio, [class^='reality-']")).flatMap((el) => {
        const r = el.getBoundingClientRect();
        return ["a", "b"].map((sens) => {
          const c = el.cloneNode(true);
          c.removeAttribute("id");
          c.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
          c.querySelectorAll("video, iframe, audio, canvas").forEach((x) => x.remove());
          c.setAttribute("aria-hidden", "true");
          c.inert = true;
          c.classList.add("reality-clone", sens);
          Object.assign(c.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", animationDelay: -Math.random() + "s" });
          document.body.append(c);
          return c;
        });
      });
    }
    // phase finale : le noir (et le souvenir, à partir du 2e lancer)
    const noir = document.createElement("div");
    noir.className = "reality-noir";
    noir.setAttribute("aria-hidden", "true");
    const phrase = document.createElement("p");
    phrase.className = "reality-phrase";
    noir.append(phrase);
    document.body.append(noir);

    // sous l'écran noir, la page redevient exactement comme avant
    function toutRemettre() {
      racine.classList.remove("reality-rupture");
      inverse.remove();
      clones.forEach((c) => c.remove());
      clones = [];
      textes.forEach(([noeud, origine]) => { noeud.nodeValue = origine; });
      [...plaintes.keys()].forEach(calmer);
      rendre(pris);
      pris = [];
      sautes = [];
      document.removeEventListener("pointerover", toucher);
      document.removeEventListener("focusin", toucher);
      cv.remove();
    }

    boucle((t, dt) => {
      const rage = 1 + t / 3; // tout empire avec le temps
      if (phase < 3) {
        const max = leger() ? 700 : 2500;
        // la traînée du curseur, répartie le long du trajet : continue même si la souris va vite
        const n = Math.min(30, (1 + Math.hypot(souris.x - avant.x, souris.y - avant.y) / 6) * rage);
        for (let i = 0; i < n && pixels.length < max; i++) {
          const k = Math.random(), taille = alea(3, 6 + rage * 4), barre = Math.random() < 0.08;
          pixels.push({
            x: avant.x + (souris.x - avant.x) * k + alea(-10, 10) * rage, y: avant.y + (souris.y - avant.y) * k + alea(-10, 10) * rage,
            l: barre ? alea(60, 140 + rage * 40) : taille, h: barre ? 2 : taille, couleur: couleur(), vie: 1, duree: alea(0.6, 1.6),
          });
        }
        avant = { x: souris.x, y: souris.y };
        // la contagion : des blocs corrompus apparaissent partout, de plus en plus souvent
        if (Math.random() < Math.min(0.9, t * 0.06) && pixels.length < max) {
          pixels.push({ x: alea(0, L), y: alea(0, H), l: alea(10, 30 + rage * 20), h: alea(4, 16 + rage * 4), couleur: couleur(), vie: 1, duree: alea(0.3, 1) });
        }
        // la rupture déchire l'écran : de fines bandes sur toute la largeur
        if (phase === 2 && Math.random() < 0.35) pixels.push({ x: 0, y: alea(0, H), l: L, h: alea(2, 10), couleur: couleur(), vie: 1, duree: alea(0.15, 0.35) });

        ctx.clearRect(0, 0, L, H);
        for (let i = pixels.length - 1; i >= 0; i--) {
          const p = pixels[i];
          p.vie -= dt / p.duree;
          if (p.vie <= 0) { pixels.splice(i, 1); continue; }
          ctx.globalAlpha = p.vie;
          ctx.fillStyle = p.couleur;
          ctx.fillRect(Math.round(p.x / 4) * 4, Math.round(p.y / 4) * 4, p.l, p.h); // collé à une grille de 4 px : effet « pixel »
        }
        ctx.globalAlpha = 1;
      }

      // ---- phase 2 : déni
      if (phase === 0 && t >= T.deni) {
        phase = 1;
        const marcheur = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
          acceptNode: (n) => (n.nodeValue.trim() && !n.parentElement.closest(HORS_REALITE) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
        });
        for (let n = marcheur.nextNode(); n && textes.length < (leger() ? 300 : 900); n = marcheur.nextNode()) textes.push([n, n.nodeValue]);
        pris = prendre(leger() ? 150 : 400);
        document.addEventListener("pointerover", toucher);
        document.addEventListener("focusin", toucher);
      }
      if ((phase === 1 || phase === 2) && t >= prochainTic) {
        prochainTic = t + 0.1;
        const k = phase === 1 ? (t - T.deni) / (T.rupture - T.deni) : (t - T.rupture) / (T.noir - T.rupture);
        corrompre(phase === 1 ? 0.1 + 0.35 * k : 0.45 + 0.35 * k);
        sauter(phase === 1 ? 3 + 6 * k : 10 + 14 * k, phase === 1 ? 10 + 30 * k : 40 + 60 * k);
      }
      if ((phase === 1 || phase === 2) && t >= prochainePlainte) {
        prochainePlainte = t + (phase === 1 ? 0.35 : 0.2);
        const visibles = [...document.querySelectorAll(BOUTONS)].filter((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 0 && r.bottom > 0 && r.top < innerHeight && !b.closest(HORS_REALITE);
        });
        for (let i = 0; i < 2 && visibles.length; i++) plaindre(visibles[(Math.random() * visibles.length) | 0], 1600);
      }

      // ---- phase 3 : rupture
      if (phase === 1 && t >= T.rupture) {
        phase = 2;
        racine.classList.add("reality-rupture");
        document.body.append(inverse);
      }
      if (phase === 2 && t >= prochainClone) { prochainClone = t + 1.75; dedoubler(); }
      // les couleurs changent, mais jamais plus de ~2 fois par seconde (risque photosensible)
      if (phase === 2 && t >= prochainFlash) {
        prochainFlash = t + alea(0.45, 0.9);
        const r = Math.random();
        inverse.className = "reality-inverse" + (r < 0.55 ? " actif" : r < 0.8 ? " teinte" : "");
      }

      // ---- effacement : écran noir, tout est remis en place dessous
      if (phase === 2 && t >= T.noir) {
        phase = 3;
        noir.classList.add("total");
        pixels.length = 0;
        toutRemettre();
      }
      if (phase === 3 && souvenir && t >= T.noir + 1.5) phrase.textContent = souvenir.slice(0, Math.floor((t - T.noir - 1.5) * 14));
      if (phase === 3 && t >= T.retour) { phase = 4; noir.classList.add("retour"); }
    }, T.fin, () => {
      toutRemettre(); // si l'onglet était caché, la boucle a pu sauter des phases
      noir.remove();
      document.removeEventListener("mouseout", depart);
      fini();
    });
  });

  window.Sorts.enregistrerDemons({ sanguis, inferno, catena, oculus, lamina, spiritus, possessio, ruina, sigillum, "reality.exe": realityExe });
})();
