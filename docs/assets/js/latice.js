/* ==========================================================================
   latice.js — une partie de Latice jouable dans la page du projet.
   Mêmes règles que la version JavaFX de l'équipe (dépôt ProgrameurGentil/latice) :
   - 72 tuiles (6 formes × 6 couleurs, en double), 36 par joueur, rack de 5 ;
   - la première tuile se pose sur la Lune, au centre ;
   - une tuile se pose à côté d'au moins une tuile, et chaque voisine doit avoir
     la même forme OU la même couleur ;
   - points : case soleil +2, double +1, triple +2, Latice (4 voisines) +4 ;
   - 2 points : acheter une action (jouer une tuile de plus) ou échanger son rack ;
   - fin : un joueur n'a plus de tuiles, ou 10 tours chacun. Le gagnant est celui
     qui a le moins de tuiles.
   ========================================================================== */
(function () {
  "use strict";
  const racine = document.getElementById("latice-jeu");
  if (!racine) return;

  const FORMES = ["fleur", "plume", "dauphin", "tortue", "oiseau", "lezard"];
  const COULEURS = ["rouge", "bleu", "jaune", "rose", "vert", "bleu_fonce"];
  const NOMS_COULEURS = { rouge: "rouge", bleu: "bleu", jaune: "jaune", rose: "rose", vert: "vert", bleu_fonce: "bleu foncé" };
  const TAILLE = 9, CENTRE = "4,4", TOURS_MAX = 10, TAILLE_RACK = 5;
  const SOLEILS = new Set(["0,0", "1,1", "2,2", "0,8", "1,7", "2,6", "8,8", "7,7", "6,6", "8,0", "7,1", "6,2", "0,4", "4,0", "8,4", "4,8"]);
  const IMAGES = racine.dataset.images || "assets/img/latice/jeu/";
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let etat = null;
  let selection = null; // index de la tuile choisie dans le rack
  let iaEnCours = false;

  // ------------------------------------------------------------------ règles
  const cle = (c, l) => `${c},${l}`;
  const voisines = (k) => {
    const [c, l] = k.split(",").map(Number);
    return [[c - 1, l], [c + 1, l], [c, l - 1], [c, l + 1]].filter(([x, y]) => x >= 0 && y >= 0 && x < TAILLE && y < TAILLE).map(([x, y]) => cle(x, y));
  };
  function melanger(t) {
    for (let i = t.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [t[i], t[j]] = [t[j], t[i]]; }
    return t;
  }
  function posable(tuile, k) {
    if (etat.plateau.size === 0) return k === CENTRE;
    if (etat.plateau.has(k)) return false;
    let autour = 0;
    for (const v of voisines(k)) {
      const t = etat.plateau.get(v);
      if (!t) continue;
      autour++;
      if (t.forme !== tuile.forme && t.couleur !== tuile.couleur) return false;
    }
    return autour > 0;
  }
  function gain(k) {
    const autour = voisines(k).filter((v) => etat.plateau.has(v)).length;
    const detail = [];
    if (SOLEILS.has(k)) detail.push(["Soleil", 2]);
    if (autour === 2) detail.push(["Double", 1]);
    if (autour === 3) detail.push(["Triple", 2]);
    if (autour === 4) detail.push(["Latice", 4]);
    return detail;
  }
  /** Coups possibles du joueur : [{ i (index rack), k (case), points }] */
  function coups(j) {
    const liste = [];
    j.rack.forEach((t, i) => {
      for (let c = 0; c < TAILLE; c++) for (let l = 0; l < TAILLE; l++) {
        const k = cle(c, l);
        if (posable(t, k)) liste.push({ i, k, points: gain(k).reduce((s, [, p]) => s + p, 0) });
      }
    });
    return liste;
  }
  // nombre de cases différentes où le joueur peut encore poser (comme la version JavaFX)
  function nbCoupsDistincts(j) { return new Set(coups(j).map((c) => c.k)).size; }
  const total = (j) => j.pioche.length + j.rack.length;
  const joueur = () => etat.joueurs[etat.courant];
  function remplir(j) { while (j.rack.length < TAILLE_RACK && j.pioche.length) j.rack.push(j.pioche.shift()); }

  function nouvellePartie(mode) {
    const tuiles = [];
    for (const forme of FORMES) for (const couleur of COULEURS) for (let n = 0; n < 2; n++) tuiles.push({ forme, couleur });
    melanger(tuiles);
    const ia = mode === "ia";
    etat = {
      mode,
      plateau: new Map(),
      joueurs: [
        { nom: ia ? "Vous" : "Joueur 1", points: 0, actions: 1, pioche: tuiles.slice(0, 36), rack: [], ia: false },
        { nom: ia ? "Ordinateur" : "Joueur 2", points: 0, actions: 1, pioche: tuiles.slice(36), rack: [], ia },
      ],
      courant: (Math.random() * 2) | 0,
      tours: 0,
      fini: false,
      dernier: null,
    };
    etat.joueurs.forEach(remplir);
    selection = null;
    afficherJeu();
    annoncer(`${joueur().nom} commence. La première tuile se pose sur la Lune, au centre.`);
    if (joueur().ia) jouerIA();
  }

  function poser(i, k) {
    const j = joueur();
    if (etat.fini) return false;
    if (j.actions <= 0) { annoncer("Plus d'action ce tour-ci : achetez-en une (2 points) ou passez votre tour.", "erreur"); return false; }
    const t = j.rack[i];
    if (!t || !posable(t, k)) {
      annoncer(etat.plateau.size === 0 ? "La première tuile doit être posée sur la Lune, au centre." : "Placement impossible : chaque tuile voisine doit avoir la même forme ou la même couleur.", "erreur");
      return false;
    }
    const detail = gain(k);
    etat.plateau.set(k, t);
    j.rack.splice(i, 1);
    j.actions--;
    const pts = detail.reduce((s, [, p]) => s + p, 0);
    j.points += pts;
    etat.dernier = k;
    selection = null;
    afficherJeu();
    if (detail.length) bulle(k, detail.map(([n, p]) => `${n} +${p}`).join(" · "));
    if (total(j) === 0) { finDePartie(); return true; }
    if (!j.ia) {
      if (j.actions > 0) annoncer(`Tuile posée${pts ? ` (+${pts})` : ""}. Il vous reste ${j.actions} action${j.actions > 1 ? "s" : ""}.`);
      else annoncer(`Tuile posée${pts ? ` (+${pts})` : ""}. Passez votre tour, ou achetez une action pour 2 points.`);
    }
    return true;
  }
  function acheterAction() {
    const j = joueur();
    if (j.points < 2) { annoncer("Il faut 2 points pour acheter une action.", "erreur"); return false; }
    if (j.actions >= nbCoupsDistincts(j)) { annoncer("Inutile : il n'y a pas d'autre placement possible.", "erreur"); return false; }
    j.points -= 2; j.actions++;
    afficherJeu();
    if (!j.ia) annoncer("Action achetée : vous pouvez poser une tuile de plus.");
    return true;
  }
  function echangerRack() {
    const j = joueur();
    if (etat.plateau.size === 0) { annoncer("La première tuile doit d'abord être posée sur la Lune.", "erreur"); return false; }
    if (j.points < 2) { annoncer("Il faut 2 points pour échanger son rack.", "erreur"); return false; }
    if (j.pioche.length < 5) { annoncer("Pas assez de tuiles dans la pioche pour échanger le rack.", "erreur"); return false; }
    j.points -= 2;
    const anciennes = j.rack.splice(0);
    remplir(j);
    j.pioche.push(...anciennes);
    melanger(j.pioche);
    annoncer(`${j.nom} échange son rack.`);
    tourSuivant();
    return true;
  }
  function passer() {
    if (etat.plateau.size === 0) { annoncer("Vous ne pouvez pas passer : la première tuile doit être posée sur la Lune.", "erreur"); return false; }
    tourSuivant();
    return true;
  }
  function tourSuivant() {
    etat.tours++;
    if (etat.tours >= TOURS_MAX * 2) { finDePartie(); return; }
    etat.courant = 1 - etat.courant;
    const j = joueur();
    j.actions = 1;
    remplir(j);
    selection = null;
    afficherJeu();
    if (j.ia) jouerIA();
    else annoncer(etat.mode === "ia" ? "À vous de jouer." : `Au tour de ${j.nom}.`);
  }
  function finDePartie() {
    etat.fini = true;
    const [a, b] = etat.joueurs;
    let gagnant = null;
    if (total(a) !== total(b)) gagnant = total(a) < total(b) ? a : b;
    else if (a.points !== b.points) gagnant = a.points > b.points ? a : b;
    afficherJeu();
    const fin = document.createElement("div");
    fin.className = "latice-fin";
    fin.innerHTML = `<div class="latice-fin-boite" role="dialog" aria-label="Fin de la partie">
      <p class="latice-fin-sur">Fin de la partie</p>
      <h3></h3>
      <table><thead><tr><th>Joueur</th><th>Tuiles restantes</th><th>Points</th></tr></thead><tbody></tbody></table>
      <button type="button" class="bouton bouton-principal latice-rejouer">Rejouer</button>
    </div>`;
    fin.querySelector("h3").textContent = gagnant ? (gagnant.nom === "Vous" ? "Vous avez gagné !" : `${gagnant.nom} gagne !`) : "Égalité parfaite !";
    const corps = fin.querySelector("tbody");
    for (const j of etat.joueurs) {
      const tr = document.createElement("tr");
      [j.nom, total(j), j.points].forEach((v) => { const td = document.createElement("td"); td.textContent = v; tr.append(td); });
      corps.append(tr);
    }
    fin.querySelector(".latice-rejouer").addEventListener("click", () => afficherAccueil());
    racine.querySelector(".latice-zone").append(fin);
    fin.querySelector(".latice-rejouer").focus({ preventScroll: true });
    if (gagnant && !gagnant.ia && window.Magie && !reduit) {
      const r = racine.getBoundingClientRect();
      window.Magie.explosion(r.left + r.width / 2, r.top + r.height / 2, 60, ["or", "blanc", "cyan"], 10);
    }
  }

  // ------------------------------------------------------------------ ordinateur
  const pause = (ms) => new Promise((ok) => setTimeout(ok, reduit ? 0 : ms));
  async function jouerIA() {
    iaEnCours = true;
    afficherJeu();
    const j = joueur();
    await pause(900);
    if (etat.plateau.size === 0) {
      // première tuile au centre
      poser(0, CENTRE);
      await pause(700);
    } else {
      let possibles = coups(j);
      if (!possibles.length && j.points >= 2 && j.pioche.length >= 5) { iaEnCours = false; echangerRack(); return; }
      while (!etat.fini && possibles.length) {
        if (j.actions <= 0) {
          // acheter une action seulement si on garde au moins 2 points de réserve ou si le coup rapporte
          const meilleur = Math.max(...possibles.map((c) => c.points));
          if (j.points >= 2 && (meilleur >= 2 || j.points >= 6) && j.actions < nbCoupsDistincts(j)) { acheterAction(); await pause(500); } else break;
        }
        const max = Math.max(...possibles.map((c) => c.points));
        const meilleurs = possibles.filter((c) => c.points === max);
        const coup = meilleurs[(Math.random() * meilleurs.length) | 0];
        poser(coup.i, coup.k);
        await pause(800);
        possibles = coups(j);
      }
    }
    iaEnCours = false;
    if (!etat.fini) { annoncer("L'ordinateur passe son tour."); tourSuivant(); }
  }

  // ------------------------------------------------------------------ affichage
  function tuileHTML(t) {
    const x = COULEURS.indexOf(t.couleur), y = FORMES.indexOf(t.forme);
    return `<span class="latice-tuile" style="background-position:${x * 20}% ${y * 20}%" role="img" aria-label="${t.forme} ${NOMS_COULEURS[t.couleur]}"></span>`;
  }
  function afficherAccueil() {
    etat = null;
    racine.innerHTML = `
      <div class="latice-accueil">
        <img src="${IMAGES}plateau.webp" alt="" class="latice-accueil-plateau" width="558" height="558" loading="lazy">
        <div>
          <p class="latice-choix">Choisissez votre adversaire :</p>
          <div class="latice-modes">
            <button type="button" class="bouton bouton-principal" data-mode="ia">Contre l'ordinateur</button>
            <button type="button" class="bouton" data-mode="duo">À deux sur le même écran</button>
          </div>
          <details class="latice-regles">
            <summary>Règles du jeu</summary>
            <ul>
              <li>Chaque joueur a 36 tuiles et un rack de 5.</li>
              <li>La première tuile se pose sur la <strong>Lune</strong>, au centre.</li>
              <li>Ensuite, une tuile se pose à côté d'une autre, et chaque voisine doit avoir la <strong>même forme ou la même couleur</strong>.</li>
              <li>Points : case soleil +2, Double +1, Triple +2, Latice (4 voisines) +4.</li>
              <li>Avec 2 points : acheter une action (poser une tuile de plus) ou échanger son rack.</li>
              <li>La partie s'arrête quand un joueur a posé toutes ses tuiles, ou après 10 tours chacun. Celui qui a le moins de tuiles gagne.</li>
            </ul>
          </details>
        </div>
      </div>`;
    racine.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => nouvellePartie(b.dataset.mode)));
  }

  function afficherJeu() {
    const j = joueur();
    const humain = !j.ia && !etat.fini;
    const tuileChoisie = selection !== null ? j.rack[selection] : null;
    if (!racine.querySelector(".latice-zone")) {
      racine.innerHTML = `
        <div class="latice-zone">
          <div class="latice-cadre-plateau">
            <div class="latice-plateau" style="background-image:url('${IMAGES}plateau.webp')" aria-label="Plateau de Latice"></div>
            <div class="latice-bulles" aria-hidden="true"></div>
          </div>
          <aside class="latice-panneau">
            <div class="latice-joueurs"></div>
            <p class="latice-tour"></p>
            <div class="latice-actions">
              <button type="button" class="bouton" data-action="acheter">Acheter une action <small>2 pts</small></button>
              <button type="button" class="bouton" data-action="echanger">Échanger le rack <small>2 pts</small></button>
              <button type="button" class="bouton bouton-principal" data-action="passer">Passer le tour</button>
            </div>
            <p class="latice-message" role="status" aria-live="polite"></p>
            <button type="button" class="latice-quitter">Abandonner la partie</button>
          </aside>
          <div class="latice-rack" style="background-image:url('${IMAGES}rack.webp')" aria-label="Votre rack"></div>
        </div>`;
      const plateau = racine.querySelector(".latice-plateau");
      for (let l = 0; l < TAILLE; l++) for (let c = 0; c < TAILLE; c++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "latice-case";
        b.dataset.k = cle(c, l);
        b.setAttribute("aria-label", `Ligne ${l + 1}, colonne ${c + 1}${cle(c, l) === CENTRE ? " (Lune)" : SOLEILS.has(cle(c, l)) ? " (Soleil)" : ""}`);
        b.addEventListener("click", () => clicCase(b.dataset.k));
        b.addEventListener("dragover", (e) => { if (selection !== null) e.preventDefault(); });
        b.addEventListener("drop", (e) => { e.preventDefault(); clicCase(b.dataset.k); });
        plateau.append(b);
      }
      racine.querySelector('[data-action="acheter"]').addEventListener("click", () => !iaEnCours && acheterAction());
      racine.querySelector('[data-action="echanger"]').addEventListener("click", () => !iaEnCours && echangerRack());
      racine.querySelector('[data-action="passer"]').addEventListener("click", () => !iaEnCours && passer());
      racine.querySelector(".latice-quitter").addEventListener("click", () => { if (!iaEnCours || etat.fini) afficherAccueil(); });
    }
    // cases
    racine.querySelectorAll(".latice-case").forEach((b) => {
      const k = b.dataset.k, t = etat.plateau.get(k);
      b.innerHTML = t ? tuileHTML(t) : "";
      b.classList.toggle("occupee", !!t);
      b.classList.toggle("derniere", k === etat.dernier);
      const ok = tuileChoisie && humain && j.actions > 0 && !t && posable(tuileChoisie, k);
      b.classList.toggle("possible", !!ok);
      b.classList.toggle("interdite", !!(tuileChoisie && humain && !t && !ok));
      b.disabled = !humain || !!t;
    });
    // joueurs
    racine.querySelector(".latice-joueurs").innerHTML = etat.joueurs.map((p, i) => `
      <div class="latice-joueur${i === etat.courant && !etat.fini ? " actif" : ""}">
        <strong></strong>
        <span><b>${p.points}</b> pts</span>
        <span><b>${total(p)}</b> tuiles</span>
      </div>`).join("");
    racine.querySelectorAll(".latice-joueur strong").forEach((s, i) => { s.textContent = etat.joueurs[i].nom; });
    racine.querySelector(".latice-tour").textContent = etat.fini ? "Partie terminée"
      : `Tour ${Math.min(TOURS_MAX, Math.floor(etat.tours / 2) + 1)} / ${TOURS_MAX} · ${j.nom} · ${j.actions} action${j.actions > 1 ? "s" : ""}`;
    racine.querySelectorAll(".latice-actions button").forEach((b) => { b.disabled = !humain || iaEnCours; });
    // rack (celui du joueur humain qui joue ; pendant le tour de l'ordinateur, on montre le vôtre)
    const montre = j.ia ? etat.joueurs.find((p) => !p.ia) : j;
    const rack = racine.querySelector(".latice-rack");
    rack.innerHTML = "";
    rack.setAttribute("aria-label", `Rack de ${montre.nom}`);
    montre.rack.forEach((t, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "latice-rack-tuile" + (humain && montre === j && i === selection ? " choisie" : "");
      b.innerHTML = tuileHTML(t);
      b.disabled = !humain || montre !== j;
      b.draggable = humain && montre === j;
      b.addEventListener("click", () => { selection = selection === i ? null : i; afficherJeu(); });
      b.addEventListener("dragstart", (e) => { selection = i; e.dataTransfer.setData("text/plain", String(i)); e.dataTransfer.effectAllowed = "move"; requestAnimationFrame(afficherJeu); });
      rack.append(b);
    });
  }
  function clicCase(k) {
    if (iaEnCours || etat.fini || joueur().ia) return;
    if (selection === null) { annoncer("Choisissez d'abord une tuile dans votre rack.", "erreur"); return; }
    poser(selection, k);
  }
  function annoncer(texte, type = "") {
    const m = racine.querySelector(".latice-message");
    if (!m) return;
    m.textContent = texte;
    m.className = "latice-message " + type;
  }
  function bulle(k, texte) {
    const zone = racine.querySelector(".latice-bulles");
    if (!zone) return;
    const [c, l] = k.split(",").map(Number);
    const s = document.createElement("span");
    s.className = "latice-bulle";
    s.textContent = texte;
    s.style.left = `${((c + 0.5) / TAILLE) * 100}%`;
    s.style.top = `${(l / TAILLE) * 100}%`;
    zone.append(s);
    setTimeout(() => s.remove(), 1700);
  }

  afficherAccueil();
})();
