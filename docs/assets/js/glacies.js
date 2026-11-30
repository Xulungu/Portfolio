/* ==========================================================================
   glacies.js — easter egg « glacies » : l'écran gèle puis vole en éclats.
   Déroulé (≈ 5,5 s) :
   1. le givre pousse depuis les bords de l'écran (cristaux qui se ramifient),
      la page se fige (couleurs glacées, animations et particules à l'arrêt) ;
   2. la glace se fissure depuis le centre, l'écran tremble ;
   3. elle éclate en morceaux qui tombent en tournant, avec de la poussière de glace.
   Utilisation : window.Glacies.lancer()
   ========================================================================== */
(function () {
  "use strict";
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const racine = document.documentElement;

  // Durées (secondes)
  const GIVRE = 2.4;     // pousse du givre
  const FISSURE = 2.7;   // début des fissures
  const ECLAT = 3.5;     // la glace éclate
  const FIN = 5.6;       // tout a disparu

  let cv, ctx, L, H, cx, cy;
  let givre, gctx;        // calque des cristaux (dessinés au fur et à mesure)
  let glace;              // calque final figé (brume + cristaux + fissures) découpé en éclats
  let branches, eclats, poussiere, scintillements, fissures;
  let enCours = false, t0, dernier, secousse = 0, eclate = false, fissureLancee = false, allege = 1;

  const alea = (a, b) => a + Math.random() * (b - a);

  // ------------------------------------------------------------------ préparation
  function calque() {
    const c = document.createElement("canvas");
    c.width = L; c.height = H;
    return c;
  }

  function preparer() {
    L = window.innerWidth; H = window.innerHeight;
    cx = L / 2; cy = H / 2;
    allege = window.Perf && window.Perf.legere() ? 0.5 : 1;
    cv = calque();
    cv.className = "glacies-canvas";
    cv.setAttribute("aria-hidden", "true");
    document.body.append(cv);
    ctx = cv.getContext("2d");
    givre = calque();
    gctx = givre.getContext("2d");
    gctx.lineCap = "round";
    branches = []; eclats = []; poussiere = []; scintillements = []; fissures = [];
    eclate = false; fissureLancee = false; secousse = 0;
    preparerGivre();
    preparerFissures();
  }

  // Cristaux : des branches partent des bords vers le centre et se ramifient à 60°
  // (comme le givre sur une vitre). Chaque segment a une « date de naissance »
  // qui dépend de sa distance au bord : le givre avance donc progressivement.
  function preparerGivre() {
    const nb = Math.round((L + H) / 48 * allege);
    const portee = Math.min(L, H) * 0.36;
    for (let i = 0; i < nb; i++) {
      // point de départ sur le contour de l'écran
      const t = Math.random() * 2 * (L + H);
      let x, y;
      if (t < L) { x = t; y = 0; }
      else if (t < L + H) { x = L; y = t - L; }
      else if (t < 2 * L + H) { x = 2 * L + H - t; y = H; }
      else { x = 0; y = 2 * (L + H) - t; }
      // les coins gèlent davantage
      const coin = Math.min(Math.hypot(x, y), Math.hypot(L - x, y), Math.hypot(x, H - y), Math.hypot(L - x, H - y));
      const bonus = coin < Math.min(L, H) * 0.25 ? 1.5 : 1;
      const angle = Math.atan2(cy - y, cx - x) + alea(-0.6, 0.6);
      pousser(x, y, angle, portee * alea(0.45, 1) * bonus, 0, 2.2, 0);
    }
  }

  function pousser(x, y, angle, longueur, naissance, epaisseur, niveau) {
    const pas = 7;
    let dist = 0;
    while (dist < longueur) {
      angle += alea(-0.07, 0.07);
      const nx = x + Math.cos(angle) * pas, ny = y + Math.sin(angle) * pas;
      branches.push({ x1: x, y1: y, x2: nx, y2: ny, naissance: naissance + dist / 260, epaisseur, dessine: false });
      // ramifications de part et d'autre
      if (niveau < 2 && Math.random() < (niveau === 0 ? 0.22 : 0.12)) {
        const cote = Math.random() < 0.5 ? -1 : 1;
        pousser(nx, ny, angle + cote * Math.PI / 3, (longueur - dist) * alea(0.25, 0.5),
          naissance + dist / 260, epaisseur * 0.6, niveau + 1);
      }
      x = nx; y = ny; dist += pas;
    }
  }

  // Fissures : des rayons partent du point d'impact, reliés par des anneaux.
  // Les mêmes lignes servent ensuite à découper les éclats.
  function preparerFissures() {
    const n = 13;
    const loin = Math.hypot(L, H);
    const angles = [];
    for (let i = 0; i < n; i++) angles.push((i / n) * Math.PI * 2 + alea(-0.15, 0.15));
    const anneaux = [0, 60, 150, 280, 450, 680, loin];
    // points de la grille (rayon, anneau) avec un peu de désordre
    const pts = angles.map((a) => anneaux.map((r, k) => {
      const rr = k === 0 ? 0 : r * alea(0.85, 1.15);
      const aa = a + (k === 0 ? 0 : alea(-0.08, 0.08));
      return { x: cx + Math.cos(aa) * rr, y: cy + Math.sin(aa) * rr, r: rr };
    }));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      for (let k = 0; k < anneaux.length - 1; k++) {
        const a = pts[i][k], b = pts[i][k + 1], c = pts[j][k + 1], d = pts[j][k];
        // fissure radiale (segment a → b) et fissure en anneau (b → c)
        fissures.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, r: a.r });
        if (k < anneaux.length - 2) fissures.push({ x1: b.x, y1: b.y, x2: c.x, y2: c.y, r: b.r });
        // éclat : le quadrilatère a b c d
        const poly = k === 0 ? [a, b, c] : [a, b, c, d];
        const gx = poly.reduce((s, p) => s + p.x, 0) / poly.length;
        const gy = poly.reduce((s, p) => s + p.y, 0) / poly.length;
        const dir = Math.atan2(gy - cy, gx - cx);
        const force = 1 / (1 + k * 0.35);
        eclats.push({
          poly, gx, gy,
          vx: Math.cos(dir) * alea(80, 260) * force, vy: Math.sin(dir) * alea(80, 260) * force - alea(40, 160),
          rot: 0, vrot: alea(-2.5, 2.5) * force, retard: k * 0.05 + Math.random() * 0.08,
        });
      }
    }
  }

  // ------------------------------------------------------------------ dessin
  function brume(cible, k) {
    // voile glacé, plus épais sur les bords
    const g = cible.createRadialGradient(cx, cy, Math.min(L, H) * 0.15, cx, cy, Math.hypot(L, H) / 2);
    g.addColorStop(0, `rgba(190, 230, 255, ${0.1 * k})`);
    g.addColorStop(0.6, `rgba(170, 220, 255, ${0.28 * k})`);
    g.addColorStop(1, `rgba(225, 245, 255, ${0.78 * k})`);
    cible.fillStyle = g;
    cible.fillRect(0, 0, L, H);
  }

  function dessinerBranches(temps) {
    for (const b of branches) {
      if (b.dessine || b.naissance > temps) continue;
      b.dessine = true;
      // halo bleuté, puis trait de glace net
      gctx.strokeStyle = "rgba(150, 215, 255, 0.18)";
      gctx.lineWidth = b.epaisseur * 3.5;
      gctx.beginPath(); gctx.moveTo(b.x1, b.y1); gctx.lineTo(b.x2, b.y2); gctx.stroke();
      gctx.strokeStyle = "rgba(245, 253, 255, 0.85)";
      gctx.lineWidth = b.epaisseur * 0.7;
      gctx.beginPath(); gctx.moveTo(b.x1, b.y1); gctx.lineTo(b.x2, b.y2); gctx.stroke();
      // de temps en temps, une petite étoile de glace
      if (Math.random() < 0.015 * allege) scintillements.push({ x: b.x2, y: b.y2, phase: Math.random() * 6, taille: alea(3, 7) });
    }
  }

  function dessinerFissures(cible, avance) {
    // avance : rayon atteint par les fissures
    cible.lineCap = "round";
    for (const f of fissures) {
      if (f.r > avance) continue;
      const k = Math.min(1, (avance - f.r) / 120);
      const x2 = f.x1 + (f.x2 - f.x1) * k, y2 = f.y1 + (f.y2 - f.y1) * k;
      cible.strokeStyle = "rgba(255, 255, 255, 0.9)";
      cible.lineWidth = 2;
      cible.beginPath(); cible.moveTo(f.x1, f.y1); cible.lineTo(x2, y2); cible.stroke();
      cible.strokeStyle = "rgba(90, 160, 210, 0.45)";
      cible.lineWidth = 1;
      cible.beginPath(); cible.moveTo(f.x1 + 1.5, f.y1 + 1.5); cible.lineTo(x2 + 1.5, y2 + 1.5); cible.stroke();
    }
  }

  function etoile(x, y, taille, alpha) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.moveTo(x - Math.cos(a) * taille, y - Math.sin(a) * taille);
      ctx.lineTo(x + Math.cos(a) * taille, y + Math.sin(a) * taille);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ boucle
  function image(t) {
    const dt = Math.max(0, Math.min((t - dernier) / 1000, 1 / 30));
    dernier = t;
    const e = (t - t0) / 1000;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, L, H);
    secousse *= Math.pow(0.03, dt);
    const sx = (Math.random() - 0.5) * secousse, sy = (Math.random() - 0.5) * secousse;

    if (!eclate) {
      const k = Math.min(1, e / GIVRE);
      dessinerBranches(e * 1.15);
      ctx.translate(sx, sy);
      brume(ctx, k * k * (3 - 2 * k));
      ctx.drawImage(givre, 0, 0);
      for (const s of scintillements) etoile(s.x, s.y, s.taille, 0.5 + 0.5 * Math.sin(e * 5 + s.phase));
      if (e > FISSURE) {
        if (!fissureLancee) { fissureLancee = true; secousse = 9; }
        dessinerFissures(ctx, (e - FISSURE) * 1400);
      }
      if (e >= ECLAT) briser();
    } else {
      // les éclats tombent en tournant et s'effacent
      const k = (e - ECLAT) / (FIN - ECLAT);
      for (const c of eclats) {
        const te = Math.max(0, e - ECLAT - c.retard);
        if (te > 0) {
          c.vy += 900 * dt;
          c.gx += c.vx * dt; c.gy += c.vy * dt;
          c.rot += c.vrot * dt;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, k - 0.35) / 0.65);
        ctx.translate(c.gx, c.gy);
        ctx.rotate(c.rot);
        ctx.translate(-c.ox, -c.oy);
        ctx.beginPath();
        c.poly.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(glace, 0, 0);
        ctx.strokeStyle = "rgba(255,255,255,0.8)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      // poussière de glace
      ctx.fillStyle = "#f2fbff";
      for (const p of poussiere) {
        p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vie -= dt;
        ctx.globalAlpha = Math.max(0, p.vie);
        ctx.fillRect(p.x, p.y, p.taille, p.taille);
      }
      ctx.globalAlpha = 1;
      poussiere = poussiere.filter((p) => p.vie > 0);
    }

    if (e < FIN) requestAnimationFrame(image);
    else terminer();
  }

  // La glace éclate : on fige l'image (brume + cristaux + fissures) dans un calque
  // que chaque éclat emporte avec lui.
  function briser() {
    eclate = true;
    glace = calque();
    const g = glace.getContext("2d");
    brume(g, 1);
    g.drawImage(givre, 0, 0);
    dessinerFissures(g, 1e5);
    for (const c of eclats) { c.ox = c.gx; c.oy = c.gy; }
    secousse = 22;
    for (let i = 0; i < 260 * allege; i++) {
      const a = Math.random() * Math.PI * 2, v = alea(100, 700);
      poussiere.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, vie: alea(0.5, 1.3), taille: alea(1.5, 4) });
    }
    if (window.Magie) {
      window.Magie.onde(cx, cy, "blanc");
      window.Magie.explosion(cx, cy, 50, ["blanc", "cyan"], 10);
    }
    degeler();
  }

  // ------------------------------------------------------------------ la page se fige
  function geler() {
    racine.classList.add("gel");
    if (window.Magie && window.Magie.geler) window.Magie.geler(true);
  }
  function degeler() {
    racine.classList.remove("gel");
    if (window.Magie && window.Magie.geler) window.Magie.geler(false);
  }

  function terminer() {
    cv.remove();
    givre = glace = null;
    degeler();
    enCours = false;
  }

  // Version sobre (mouvements réduits) : le givre apparaît puis fond, sans éclats
  function versionSobre() {
    preparer();
    geler();
    for (const b of branches) b.naissance = 0;
    dessinerBranches(1);
    brume(ctx, 1);
    ctx.drawImage(givre, 0, 0);
    cv.classList.add("glacies-sobre");
    setTimeout(() => cv.classList.add("fond"), 2500);
    setTimeout(terminer, 3600);
  }

  function lancer() {
    if (enCours) return;
    enCours = true;
    if (reduit) { versionSobre(); return; }
    preparer();
    geler();
    t0 = dernier = performance.now();
    requestAnimationFrame(image);
  }

  window.Glacies = { lancer };
})();
