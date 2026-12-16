/* ==========================================================================
   sorts.js — les sorts secrets et le grimoire.
   Taper au clavier (hors formulaire) :
     overdrive  -> mode cybernétique (scanlines, glitchs, pluie de caractères, terminal)
     umbra      -> une ombre du curseur le suit avec quelques secondes de retard
     fulgur     -> l'orage : charge au curseur, la foudre frappe la page de plus en plus vite, décharge finale
     zephyr     -> une tornade aspire l'interface, la fait tourner puis la remet en place
     terra      -> le séisme : rochers en orbite, piliers de roche, un bloc géant s'écrase
     void       -> une faille aspire l'interface, qui revient dans une dimension alternative
                   (retaper pour revenir)
     chronos    -> le temps s'arrête puis remonte en arrière
     levitas    -> antigravité : les éléments flottent et se déplacent à la souris
     aqua       -> une averse, puis l'eau monte et inonde la page avant de se retirer
     spellbook  -> ouvre le grimoire à quatre feuilles (sorts découverts)
     diabolus   -> une cinquième feuille pousse : le grimoire devient maudit,
                   seuls les sorts démoniaques (assets/js/demons.js) répondent (retaper pour le refermer)
   Les sorts découverts sont gardés le temps de la session (sessionStorage « grimoire »).
   ========================================================================== */
(function () {
  "use strict";
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const racine = document.documentElement;
  const leger = () => !!(window.Perf && window.Perf.legere());
  const notifier = (t, type) => window.notifier && window.notifier(t, type);
  const alea = (a, b) => a + Math.random() * (b - a);
  const lisse = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

  // ------------------------------------------------------------------ registre des sorts
  const SORTS = [
    { id: "ignis", nom: "Ignis", mot: "ignis", element: "Feu", couleur: "#ff7a3d", desc: "Des explosions de flammes s'enchaînent au centre de l'écran.", indice: "Le feu, dans la langue des anciens." },
    { id: "glacies", nom: "Glacies", mot: "glacies", element: "Glace", couleur: "#7fd6ff", desc: "L'écran gèle, se fissure puis vole en éclats.", indice: "Le contraire du feu, dans la même langue." },
    { id: "arise", nom: "Arise", mot: "arise", element: "Ombre", couleur: "#a77bff", desc: "Déploie le Domaine du Monarque : tout passe au violet.", indice: "L'ordre qu'un monarque donne à ses ombres." },
    { id: "fulgur", nom: "Fulgur", mot: "fulgur", element: "Foudre", couleur: "#ffd84d", desc: "Le ciel se couvre, le curseur se charge, puis la foudre s'abat sur toute la page avant une décharge qui balaie l'écran.", indice: "La foudre, dans la langue des anciens." },
    { id: "zephyr", nom: "Zephyr", mot: "zephyr", element: "Vent", couleur: "#8ff0c8", desc: "Une tornade aspire l'interface, la fait tourner puis la remet en place.", indice: "Un vent doux venu de l'ouest." },
    { id: "terra", nom: "Terra", mot: "terra", element: "Terre", couleur: "#e0a35c", desc: "La terre gronde, des rochers s'arrachent du sol, des piliers de roche jaillissent et un bloc géant s'écrase sur la page.", indice: "La terre, dans la langue des anciens." },
    { id: "umbra", nom: "Umbra", mot: "umbra", element: "Ombre", couleur: "#8b5cf6", desc: "Une ombre du curseur le suit, avec quelques secondes de retard.", indice: "Ce qui vous suit quand la lumière est derrière vous." },
    { id: "overdrive", nom: "Overdrive", mot: "overdrive", element: "Technologie", couleur: "#39ff88", desc: "Le portfolio passe en mode cybernétique.", indice: "Pousser la machine au-delà de ses limites." },
    { id: "void", nom: "Void", mot: "void", element: "Néant", couleur: "#c084fc", desc: "Une faille aspire l'interface, qui revient dans une dimension alternative.", indice: "Le vide, dans la langue d'aujourd'hui." },
    { id: "chronos", nom: "Chronos", mot: "chronos", element: "Temps", couleur: "#f5d68a", desc: "Le temps s'arrête, puis remonte en arrière : toutes les modifications du site sont annulées.", indice: "Le dieu qui dévore les heures." },
    { id: "levitas", nom: "Levitas", mot: "levitas", element: "Gravité", couleur: "#b9f0ff", desc: "Tout perd son poids : les éléments flottent et s'attrapent à la souris pour être lancés (retaper pour rétablir la gravité).", indice: "La légèreté, dans la langue des anciens." },
    // clins d'œil à Undertale et Deltarune (effets dans assets/js/ailleurs.js)
    { id: "sans", nom: "Sans", mot: "sans", element: "Os", couleur: "#5aa0ff", desc: "Tout le site passe en Comic Sans (retaper pour revenir). heh.", indice: "Un squelette farceur, plus fort qu'il n'en a l'air." },
    { id: "toby", nom: "Toby", mot: "toby", element: "Chien", couleur: "#f2f2f2", desc: "Un petit chien blanc traverse la page et vole le titre.", indice: "Le créateur… ou son chien." },
    { id: "temmie", nom: "Temmie", mot: "temmie", element: "tEm", couleur: "#f5e6c8", desc: "TOuT lE tExtE dU sItE eSt tEmmIFié !! (retaper pour revenir)", indice: "hOI !! (elle veut aller à l'école)" },
    { id: "papyrus", nom: "Papyrus", mot: "papyrus", element: "Spaghettis", couleur: "#ff8a1f", desc: "Le site entier passe dans une police… très particulière (retaper pour revenir). Nyeh heh heh !", indice: "Un grand squelette, et une police d'écriture." },
    { id: "mettaton", nom: "Mettaton", mot: "mettaton", element: "Spectacle", couleur: "#ff5fa2", desc: "Le portfolio devient un show télévisé : projecteurs, confettis et audience.", indice: "Une star de la télé, en métal." },
    { id: "noelle", nom: "Noelle", mot: "noelle", element: "Glace", couleur: "#9fe3ff", desc: "Il neige à gros flocons, guirlande et boules de Noël s'allument, et Noelle tente une blague… Fahahaha !", indice: "Une renne timide qui maîtrise la glace." },
    { id: "ralsei", nom: "Ralsei", mot: "ralsei", element: "Soin", couleur: "#5dff8f", desc: "Toute la page récupère des PV… et un gâteau tombe du ciel.", indice: "Un prince tout doux qui soigne et cuisine." },
    { id: "berdly", nom: "Berdly", mot: "berdly", element: "Intelligence", couleur: "#4da3ff", desc: "Des notes pédantes couvrent la page et un QI grimpe sans fin.", indice: "L'oiseau le plus intelligent (selon lui)." },
    { id: "susie", nom: "Susie", mot: "susie", element: "Rude Buster", couleur: "#c04dff", desc: "Une vague d'énergie violette traverse la page et frappe tout sur son passage.", indice: "Une grande violette à la hache." },
    { id: "aqua", nom: "Aqua", mot: "aqua", element: "Eau", couleur: "#30c9f4", desc: "Une averse tombe, l'eau monte et inonde le portfolio, puis se retire.", indice: "L'eau, dans la langue des anciens." },
    { id: "surcharge", nom: "Surcharge de mana", mot: "↑ ↑ ↓ ↓ ← → ← → B A", element: "Mana", couleur: "#4fd8ff", mystere: true, desc: "Un cercle magique se charge puis explose.", indice: "Emplacement mystérieux." },
  ];

  // Sorts du grimoire maudit : d'autres mots, d'autres effets (assets/js/demons.js)
  // banniere: true -> le nom du sort s'affiche en grand au lancement (réservé aux sorts les plus spectaculaires)
  const DEMONS = [
    { id: "sanguis", nom: "Sanguis", mot: "sanguis", element: "Sang", couleur: "#c4142b", desc: "Du sang coule du haut de l'écran, puis le site prend la couleur du sang (retaper pour l'effacer).", indice: "Ce qui coule dans les veines, dans la langue des anciens." },
    { id: "inferno", nom: "Inferno", mot: "inferno", element: "Flammes noires", couleur: "#ff4a1c", desc: "Un mur de flammes infernales monte du bas de l'écran puis retombe en braises.", indice: "Le plus brûlant des neuf cercles." },
    { id: "catena", nom: "Catena", mot: "catena", element: "Chaînes", couleur: "#8a8f9c", desc: "Des chaînes jaillissent des bords de l'écran, enchaînent la page, puis se brisent.", indice: "Ce qui retient les damnés." },
    { id: "oculus", nom: "Oculus", mot: "oculus", element: "Regard", couleur: "#ffb21f", desc: "Un œil démoniaque s'ouvre au centre de l'écran et suit votre curseur.", indice: "Il vous regarde déjà." },
    { id: "lamina", nom: "Lamina", mot: "lamina", element: "Lame", couleur: "#e8e8ee", desc: "Une lame noire tranche l'écran de part en part.", indice: "Le fil d'une épée, dans la langue des anciens." },
    { id: "spiritus", nom: "Spiritus", mot: "spiritus", element: "Esprits", couleur: "#bfe9ff", desc: "Des esprits pâles traversent l'écran et fuient votre curseur.", indice: "Le dernier souffle des morts." },
    { id: "possessio", nom: "Possessio", mot: "possessio", element: "Possession", couleur: "#9b1d3a", desc: "La page est possédée : les textes se retournent et des voix murmurent.", indice: "Quand un démon prend le contrôle." },
    { id: "ruina", nom: "Ruina", mot: "ruina", element: "Météores", couleur: "#ff5a36", desc: "Une pluie de météores s\'abat sur la page, puis un météore géant s\'écrase et souffle tout sur son passage.", indice: "Ce qui reste quand tout s'effondre." },
    { id: "omega", banniere: true, nom: "Omega", mot: "omega", element: "Corruption", couleur: "#5cc26b", desc: "La forme ultime de la fleur : tuyaux, yeux, télé qui grésille, mâchoires… et votre sauvegarde écrasée.", indice: "Une fleur devenue toute-puissante, sous sa forme ultime." },
    { id: "knight", banniere: true, nom: "Knight", mot: "knight", element: "Ténèbres", couleur: "#e8e8ff", desc: "L\'épée du Chevalier ouvre une fontaine de ténèbres qui engloutit l\'écran… jusqu\'à ce qu\'une lame le fende en deux.", indice: "Un chevalier qui ouvre des fontaines." },
    { id: "roaring", banniere: true, nom: "Roaring", mot: "roaring", element: "Fin du monde", couleur: "#9aa0ff", desc: "Des fontaines de ténèbres jaillissent, et au loin, des titans immenses se lèvent et rugissent.", indice: "Quand les ténèbres rugissent." },
    { id: "genocide", nom: "Génocide", mot: "genocide", element: "Poussière", couleur: "#bdbdbd", desc: "Chaque élément de la page reçoit une entaille rouge et tombe en poussière grise.", indice: "La route sans pitié (en anglais)." },
    { id: "kris", nom: "Kris", mot: "kris", element: "Âme", couleur: "#ff2a2a", desc: "L'âme est arrachée et enfermée dans une cage : vous perdez le contrôle du curseur.", indice: "Ce n'est pas vous qui décidez." },
    { id: "gaster", nom: "Gaster", mot: "gaster", element: "Anomalie", couleur: "#d9d9d9", desc: "Le site plante, des symboles étranges s'affichent sur un écran noir, puis tout redémarre.", indice: "Un savant que personne ne se rappelle." },
    { id: "chara", nom: "Chara", mot: "chara", element: "Inquiétant", couleur: "#d10f2a", desc: "Dans le noir, des entailles rouges brisent l'écran une à une… puis un sourire apparaît.", indice: "Le tout premier humain tombé." },
    { id: "spamton", nom: "Spamton", mot: "spamton", element: "[[Affaires]]", couleur: "#ff4fd8", desc: "Des publicités [[Incroyables]] envahissent l'écran.", indice: "Un vendeur de [[Bonnes Affaires]]." },
    { id: "jevil", nom: "Jevil", mot: "jevil", element: "Chaos", couleur: "#9b4dff", desc: "Le chaos s'empare de la page : tout tourne et des cartes volent.", indice: "Un bouffon qui peut tout faire." },
    { id: "snowgrave", nom: "Noelle", mot: "noelle", element: "Snowgrave", couleur: "#7fd1ff", desc: "Le froid se concentre, puis tout se libère : la neige engloutit l'écran, des colonnes de glace s'abattent, et ce que vous visez finit gelé… puis brisé.", indice: "La même renne timide… poussée beaucoup trop loin." },
    { id: "reality.exe", banniere: true, nom: "reality.exe", mot: "reality.exe", element: "Réalité", couleur: "#00ff9c", desc: "La réalité du portfolio se corrompt : pixels, textes qui déraillent, écran qui se brise… jusqu'au noir.", indice: "Le programme qui fait tourner le monde (n'oubliez pas l'extension)." },
    { id: "sigillum", banniere: true, nom: "Sceau du démon", mot: "↑ ↑ ↓ ↓ ← → ← → B A", element: "Sceau", couleur: "#ff1f3d", mystere: true, desc: "Un sceau de sang se trace sur l'écran, et le démon ouvre les yeux.", indice: "Emplacement mystérieux." },
  ];


  // ------------------------------------------------------------------ sorts découverts (session)
  function lireDecouverts() {
    try { return JSON.parse(sessionStorage.getItem("grimoire")) || []; } catch (e) { return []; }
  }
  // grimoire maudit (mot « diabolus ») : les sorts deviennent démoniaques
  const estMaudit = () => racine.classList.contains("maudit");
  try { if (sessionStorage.getItem("grimoire-maudit")) racine.classList.add("maudit"); } catch (e) { /* rien */ }

  function decouvrir(id) {
    const sort = [...SORTS, ...DEMONS].find((s) => s.id === id);
    if (!sort) return;
    const tous = DEMONS.includes(sort) ? DEMONS : SORTS;
    const liste = lireDecouverts();
    if (liste.includes(id)) return;
    liste.push(id);
    try { sessionStorage.setItem("grimoire", JSON.stringify(liste)); } catch (e) { /* stockage indisponible */ }
    boutonBravo();
    setTimeout(() => notifier(`Nouveau sort inscrit dans le grimoire${tous === DEMONS ? " maudit" : ""} : ${sort.nom} (${liste.filter((i) => tous.some((s) => s.id === i)).length}/${tous.length}).`, "ombre"), 1200);
  }

  // ------------------------------------------------------------------ grimoire complet : bouton en haut de l'accueil
  // Tous les sorts d'un grimoire (normal ou maudit) découverts : un bouton apparaît au-dessus de l'accueil.
  // Chaque clic lâche, à un endroit au hasard de l'écran, un chat qui applaudit (vidéo de hakimdoski10 sur Instagram, fond retiré).
  function boutonBravo() {
    const accueil = document.querySelector("main .eveil");
    const connus = lireDecouverts();
    if (!accueil || document.querySelector(".bravo") || ![SORTS, DEMONS].some((l) => l.every((s) => connus.includes(s.id)))) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bravo";
    b.textContent = "🎉 Félicitations !";
    b.addEventListener("click", lacherChat);
    accueil.before(b);
  }
  function lacherChat() {
    const chat = document.createElement("figure");
    chat.className = "bravo-chat";
    chat.innerHTML = `<img src="assets/img/chat-felicitations.webp" alt="Un chat noir qui applaudit"><figcaption>vidéo : IG hakimdoski10</figcaption>`;
    const taille = Math.min(260, window.innerWidth * 0.6);
    chat.style.width = `${taille}px`;
    chat.style.left = `${Math.random() * (window.innerWidth - taille)}px`;
    chat.style.top = `${Math.random() * (window.innerHeight - taille - 20)}px`;
    chat.addEventListener("click", () => chat.remove());
    document.body.append(chat);
    setTimeout(() => chat.remove(), 8000);
  }

  // ------------------------------------------------------------------ outils communs
  function toile(classe = "") {
    const c = document.createElement("canvas");
    c.className = "sort-canvas " + classe;
    c.setAttribute("aria-hidden", "true");
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    document.body.append(c);
    return [c, c.getContext("2d")];
  }
  /** Boucle d'animation : maj(t, dt) jusqu'à « duree » secondes, puis fin(). */
  function boucle(maj, duree, fin) {
    const t0 = performance.now();
    let prec = t0;
    function image(n) {
      const dt = Math.max(0, Math.min((n - prec) / 1000, 1 / 20));
      prec = n;
      const t = (n - t0) / 1000;
      if (t >= duree) { if (fin) fin(); return; }
      maj(t, dt);
      requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
  }
  const enCours = new Set();
  function unique(id, fn) {
    return function () {
      if (enCours.has(id)) return;
      enCours.add(id);
      fn(() => enCours.delete(id));
    };
  }
  function trembler(duree = 500) {
    racine.classList.add("tremblement");
    setTimeout(() => racine.classList.remove("tremblement"), duree);
  }

  // position du pointeur
  const souris = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  window.addEventListener("pointermove", (e) => { souris.x = e.clientX; souris.y = e.clientY; }, { passive: true });
  window.addEventListener("pointerdown", (e) => { souris.x = e.clientX; souris.y = e.clientY; }, { passive: true });

  // éléments visibles de l'interface, sans doublons parent/enfant
  // Éléments visibles de l'interface, sans doublons parent/enfant.
  // On découpe la page en blocs : un bloc assez petit est pris en entier (une carte, un titre,
  // un paragraphe, l'en-tête…), un bloc trop grand est découpé en ses enfants. Ainsi, tout ce qui
  // est à l'écran est emporté par les animations.
  const EXCLUS = "script, style, noscript, canvas, .sort-canvas, .grimoire, .grimoire-fond, .notifications, .rpg-dialogue, .spam, .page-transition, .visionneuse, .voile-theme, .overdrive-scan, .overdrive-hud, .banniere-demon, .show-bandeau, .toby, .latice-fin, .consentement-bandeau, .consentement-panneau, .consentement-fond, .parametres-panneau, .decor-saison, .pere-noel, .oeuf, .oeuf-bulle, .bravo-chat";
  /** Découpe la page en éléments à animer. Par défaut toute la page, même ce qui est hors de l'écran ;
      ecran = true : seulement ce qui est affiché (pour les effets dessinés par-dessus l'écran). */
  function elementsVisibles(max = 400, ecran = false) {
    const L = window.innerWidth, H = window.innerHeight, seuil = L * H * 0.18;
    const liste = [];
    (function visiter(parent) {
      for (const el of parent.children) {
        if (liste.length >= max) return;
        if (el.matches(EXCLUS)) continue;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || cs.display === "contents") { if (cs.display === "contents") visiter(el); continue; }
        const r = el.getBoundingClientRect();
        if (r.right < 0 || r.left > L) continue;
        if (ecran && (r.bottom < 0 || r.top > H)) continue;
        if (r.width < 3 || r.height < 3) continue;
        if (r.width * r.height > seuil && el.children.length) { visiter(el); continue; }
        liste.push(el);
      }
    })(document.body);
    return liste;
  }
  /** Prépare des éléments à être déplacés : garde leur style d'origine et rend
      « inline-block » les éléments en ligne (sinon les transformations ne s'appliquent pas). */
  function prendre(max) {
    return elementsVisibles(max).map((el) => {
      const avant = el.style.cssText;
      if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
      el.style.transition = "none";
      el.style.willChange = "transform";
      return { el, avant };
    });
  }
  function rendre(liste) { liste.forEach((e) => { e.el.style.cssText = e.avant; }); }

  // ==================================================================
  // OVERDRIVE : mode cybernétique
  // ==================================================================
  const CARACTERES = "01アイウエオカキクケコサシスセソタチツテト<>/{}[]#$%&*+=ABCDEF";
  const overdrive = unique("overdrive", (fini) => {
    const DUREE = 9;
    const JEU = CARACTERES;
    racine.classList.add("overdrive");
    const scan = document.createElement("div");
    scan.className = "overdrive-scan";
    scan.setAttribute("aria-hidden", "true");
    const hud = document.createElement("div");
    hud.className = "overdrive-hud";
    hud.setAttribute("aria-hidden", "true");
    document.body.append(scan, hud);

    // textes brouillés puis décodés
    const textes = elementsVisibles()
      .flatMap((el) => [el, ...el.querySelectorAll("h1, h2, h3, strong, .bouton")])
      .filter((el) => el.childElementCount === 0 && el.textContent.trim().length > 1 && el.textContent.length < 80)
      .slice(0, 90)
      .map((el) => ({ el, original: el.textContent }));
    function brouiller(versOriginal, duree) {
      return new Promise((ok) => {
        const t0 = performance.now();
        (function pas() {
          const k = Math.min(1, (performance.now() - t0) / duree);
          for (const t of textes) {
            const n = t.original.length;
            const net = Math.floor((versOriginal ? k : 1 - k) * n);
            t.el.textContent = t.original.slice(0, net) + Array.from({ length: n - net }, (_, i) =>
              t.original[net + i] === " " ? " " : JEU[(Math.random() * JEU.length) | 0]).join("");
          }
          if (k < 1) requestAnimationFrame(pas); else ok();
        })();
      });
    }
    if (!reduit) brouiller(false, 250).then(() => brouiller(true, 900));

    // terminal
    const lignes = ["> overdrive --engager", "[ OK ] noyau neural synchronisé", "[ OK ] interface cybernétique active", "[ !! ] surchauffe du processeur : 97 %", "[ .. ] refroidissement en cours", "> retour au mode normal"];
    lignes.forEach((l, i) => setTimeout(() => {
      const p = document.createElement("p");
      hud.append(p);
      let j = 0;
      const id = setInterval(() => { p.textContent = l.slice(0, ++j); if (j >= l.length) clearInterval(id); }, reduit ? 1 : 22);
    }, 300 + i * 1350));

    // glitchs ponctuels
    let glitchs = 0;
    function glitch() {
      if (!racine.classList.contains("overdrive") || reduit) return;
      const cibles = elementsVisibles(30, true);
      const el = cibles[(Math.random() * cibles.length) | 0];
      if (el) { el.classList.add("od-glitch"); setTimeout(() => el.classList.remove("od-glitch"), 220); }
      if (++glitchs % 5 === 0) { racine.classList.add("od-glitch-ecran"); setTimeout(() => racine.classList.remove("od-glitch-ecran"), 160); }
      setTimeout(glitch, alea(250, 750));
    }
    setTimeout(glitch, 600);

    // pluie de caractères
    const [cv, ctx] = toile("overdrive-pluie sort-overdrive");
    const L = cv.width, H = cv.height, pas = 20;
    const colonnes = [];
    for (let x = 0; x < L; x += pas * (leger() ? 2.2 : 1.1)) colonnes.push({ x, y: alea(-H, 0), v: alea(120, 380), n: (alea(8, 22)) | 0, car: [] });
    ctx.font = "16px monospace";
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const fondu = Math.min(1, t / 0.6, (DUREE - t) / 0.8);
      for (const c of colonnes) {
        c.y += c.v * dt;
        if (c.y - c.n * pas > H) { c.y = alea(-200, 0); c.v = alea(120, 380); }
        for (let i = 0; i < c.n; i++) {
          if (!c.car[i] || Math.random() < 0.04) c.car[i] = JEU[(Math.random() * JEU.length) | 0];
          const y = c.y - i * pas;
          if (y < -pas || y > H + pas) continue;
          const a = (i === 0 ? 0.95 : 0.55 * (1 - i / c.n)) * fondu * 0.6;
          ctx.fillStyle = i === 0 ? `rgba(220,255,235,${a})` : `rgba(57,255,136,${a})`;
          ctx.fillText(c.car[i], c.x, y);
        }
      }
    }, reduit ? 0.01 : DUREE, () => {
      cv.remove();
      const finir = () => {
        textes.forEach((t) => { t.el.textContent = t.original; });
        racine.classList.remove("overdrive", "od-glitch-ecran");
        scan.remove(); hud.remove();
        fini();
      };
      if (reduit) setTimeout(finir, DUREE * 1000); else brouiller(false, 200).then(() => brouiller(true, 500)).then(finir);
    });
  });

  // ==================================================================
  // UMBRA : l'ombre du curseur
  // ==================================================================
  const FLECHE = [[0, 0], [0, 17], [4.2, 13], [7.2, 20], [10, 18.8], [7.2, 12.2], [12.5, 12.2]];
  const umbra = unique("umbra", (fini) => {
    const DUREE = 13, RETARD = 1.6;
    const [cv, ctx] = toile("sort-umbra");
    const histo = [];
    const debut = performance.now();
    const noter = () => histo.push({ t: (performance.now() - debut) / 1000, x: souris.x, y: souris.y });
    noter();
    const suivi = (e) => noter();
    window.addEventListener("pointermove", suivi, { passive: true });
    const fumee = [];
    let ombre = { x: souris.x, y: souris.y };
    notifier("Une ombre s'est détachée de votre curseur…", "ombre");

    function positionA(t) {
      // position du curseur à l'instant t (interpolée)
      if (t <= histo[0].t) return histo[0];
      for (let i = histo.length - 1; i >= 0; i--) {
        if (histo[i].t <= t) {
          const a = histo[i], b = histo[i + 1];
          if (!b) return a;
          const k = (t - a.t) / Math.max(0.0001, b.t - a.t);
          return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
        }
      }
      return histo[0];
    }
    boucle((t, dt) => {
      noter();
      while (histo.length > 2 && histo[1].t < t - RETARD - 0.5) histo.shift();
      const ctxT = t;
      let cible = positionA(ctxT - RETARD);
      // à la fin, l'ombre rattrape le curseur
      const rattrape = lisse((t - (DUREE - 1.6)) / 1.2);
      cible = { x: cible.x + (souris.x - cible.x) * rattrape, y: cible.y + (souris.y - cible.y) * rattrape };
      ombre.x += (cible.x - ombre.x) * Math.min(1, dt * 14);
      ombre.y += (cible.y - ombre.y) * Math.min(1, dt * 14);
      const apparition = lisse(t / 0.8) * (1 - lisse((t - (DUREE - 0.5)) / 0.5));

      if (Math.random() < (leger() ? 0.4 : 0.9)) fumee.push({ x: ombre.x + alea(2, 12), y: ombre.y + alea(4, 20), vx: alea(-12, 12), vy: alea(-30, -8), vie: 1, taille: alea(6, 16) });
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const f of fumee) {
        f.x += f.vx * dt; f.y += f.vy * dt; f.vie -= dt * 1.1;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.taille);
        g.addColorStop(0, `rgba(150, 90, 240, ${0.4 * f.vie * apparition})`);
        g.addColorStop(1, "rgba(20, 5, 40, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(f.x - f.taille, f.y - f.taille, f.taille * 2, f.taille * 2);
      }
      for (let i = fumee.length - 1; i >= 0; i--) if (fumee[i].vie <= 0) fumee.splice(i, 1);

      // la flèche sombre
      ctx.save();
      ctx.globalAlpha = apparition;
      ctx.translate(ombre.x, ombre.y);
      // aura
      const aura = ctx.createRadialGradient(10, 18, 0, 10, 18, 46);
      aura.addColorStop(0, "rgba(139, 92, 246, 0.35)");
      aura.addColorStop(1, "rgba(139, 92, 246, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(-40, -30, 100, 100);
      ctx.scale(2.1, 2.1);
      ctx.beginPath();
      FLECHE.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.shadowColor = "#8b5cf6";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#0b0614";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(183, 148, 255, 0.9)";
      ctx.lineWidth = 1;
      ctx.stroke();
      // deux yeux rouges
      ctx.fillStyle = "#ff3b5c";
      ctx.fillRect(2.2, 7, 1.6, 1.6);
      ctx.fillRect(5.2, 9.2, 1.6, 1.6);
      ctx.restore();
    }, DUREE, () => {
      window.removeEventListener("pointermove", suivi);
      cv.remove();
      if (window.Magie) window.Magie.explosion(souris.x, souris.y, 18, ["violet", "blanc"], 4);
      fini();
    });
  });

  // ==================================================================
  // OUTILS DES GRANDS SORTS (fulgur, terra) : la page sur ressorts, les ondes de choc, le nom en grand
  // ==================================================================
  /** Les éléments de la page montés sur des ressorts amortis : un choc les projette, ils reviennent en oscillant. */
  function ressorts(max) {
    const els = prendre(max).map((e) => {
      const r = e.el.getBoundingClientRect();
      return { ...e, x: r.left + r.width / 2, y: r.top + r.height / 2, ox: 0, oy: 0, vx: 0, vy: 0, ph: alea(0, 6) };
    });
    return {
      /** Une onde partie de (x, y) : plus l'élément est proche, plus il est projeté loin. */
      pousser(x, y, force, portee) {
        for (const e of els) {
          const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy) || 1;
          if (d < portee) { const f = force * (1 - d / portee); e.vx += (dx / d) * f; e.vy += (dy / d) * f; }
        }
      },
      /** À chaque image : rappel vers sa place (× 40), frein (× 7), et un tremblement si on en demande un. */
      maj(dt, t, tremble = 0) {
        for (const e of els) {
          e.vx += (-e.ox * 40 - e.vx * 7) * dt; e.vy += (-e.oy * 40 - e.vy * 7) * dt;
          e.ox += e.vx * dt; e.oy += e.vy * dt;
          const jx = Math.sin(t * 50 + e.ph) * tremble, jy = Math.cos(t * 43 + e.ph) * tremble;
          e.el.style.transform = `translate(${(e.ox + jx).toFixed(1)}px, ${(e.oy + jy).toFixed(1)}px)`;
        }
      },
      rendre: () => rendre(els),
    };
  }
  /** Onde de choc : un cercle qui grandit et s'affine pendant 1,1 s. couleur contient « A » à la place de l'opacité. */
  function onde(ctx, o, t, couleur) {
    const v = t - o.t0, a = 1 - v / 1.1;
    if (v < 0 || a <= 0) return;
    ctx.strokeStyle = couleur.replace("A", a.toFixed(2));
    ctx.lineWidth = o.l * a;
    ctx.beginPath(); ctx.ellipse(o.x, o.y, v * o.v, v * o.v * (o.aplati || 1), 0, 0, Math.PI * 2); ctx.stroke();
  }
  /** Le nom du sort en grand au moment fort (t0) : il arrive en zoom puis s'efface. couleurs : haut, milieu, bas, contour. */
  function grandTitre(ctx, texte, t, t0, couleurs) {
    const vis = lisse((t - t0) / 0.1) * (1 - lisse((t - t0 - 1) / 0.6));
    if (vis <= 0) return;
    const L = ctx.canvas.width, H = ctx.canvas.height;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(L / 2, H * 0.42);
    const z = 1 + 0.35 * (1 - lisse((t - t0) / 0.8));
    ctx.scale(z, z);
    ctx.globalAlpha = vis;
    ctx.font = `800 ${Math.round(Math.min(130, L / 8))}px Cinzel, serif`;
    ctx.letterSpacing = "10px";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const g = ctx.createLinearGradient(0, -60, 0, 60);
    g.addColorStop(0, couleurs[0]); g.addColorStop(0.6, couleurs[1]); g.addColorStop(1, couleurs[2]);
    ctx.lineWidth = 6; ctx.strokeStyle = couleurs[3]; ctx.strokeText(texte, 0, 0);
    ctx.shadowColor = couleurs[1]; ctx.shadowBlur = 40; ctx.fillStyle = g; ctx.fillText(texte, 0, 0);
    ctx.restore();
  }
  const entre = (t, a, b) => lisse((t - a) / (b - a)); // 0 avant a, 1 après b, en douceur entre les deux

  // ==================================================================
  // FULGUR : la foudre
  // ==================================================================
  /** Éclair entre deux points (déplacement du point milieu), avec ramifications. */
  function eclair(x1, y1, x2, y2, ecart, branches = true) {
    let pts = [[x1, y1], [x2, y2]];
    let e = ecart;
    for (let n = 0; n < 7; n++) {
      const suite = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
        const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
        const d = alea(-e, e);
        suite.push([(ax + bx) / 2 - (dy / l) * d, (ay + by) / 2 + (dx / l) * d], pts[i + 1]);
      }
      pts = suite;
      e *= 0.55;
    }
    const traits = [pts];
    if (branches) {
      for (let i = 0; i < 4; i++) {
        const k = (alea(0.2, 0.8) * pts.length) | 0;
        const [bx, by] = pts[k];
        const ang = Math.atan2(y2 - y1, x2 - x1) + alea(-1, 1);
        const lg = Math.hypot(x2 - x1, y2 - y1) * alea(0.15, 0.35);
        traits.push(...eclair(bx, by, bx + Math.cos(ang) * lg, by + Math.sin(ang) * lg, ecart * 0.35, false).map((t) => Object.assign(t, { fin: true })));
      }
    }
    return traits;
  }
  function dessinerEclair(ctx, traits, epaisseur, alpha) {
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const [lw, col] of [[epaisseur * 6, `rgba(90, 150, 255, ${0.18 * alpha})`], [epaisseur * 2.2, `rgba(170, 210, 255, ${0.6 * alpha})`], [epaisseur, `rgba(255, 255, 255, ${alpha})`]]) {
      for (const pts of traits) {
        ctx.lineWidth = pts.fin ? lw * 0.5 : lw;
        ctx.strokeStyle = col;
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
      }
    }
  }
  // L'orage :
  //  0   s  le ciel se couvre : la page s'assombrit, des nuages roulent en haut et des éclairs y couvent
  //  2,5 s  la charge : le curseur crépite de plus en plus, la foudre tombe autour de lui
  //  4,8 s  LA FRAPPE : un éclair énorme tombe sur le curseur, éclair blanc, onde de choc, « FULGUR », la pluie
  //  5   s  le déluge : la foudre frappe les éléments de la page de plus en plus vite et saute de l'un à l'autre
  //  8,2 s  la surcharge : une colonne de foudre se forme sur le curseur
  //  9,2 s  la décharge : un éclair traverse tout l'écran, tout est soufflé ; puis l'orage se dissipe
  // Les grands éclairs blancs ne sont que deux : les frappes rapides n'allument qu'une lueur locale (pas de stroboscope).
  const fulgur = unique("fulgur", (fini) => {
    if (reduit) { notifier("Fulgur : la foudre gronde au loin."); fini(); return; }
    const DUREE = 13;
    const [cv, ctx] = toile("sort-fulgur");
    const L = cv.width, H = cv.height, diag = Math.hypot(L, H);
    const page = ressorts(leger() ? 120 : 300);
    const cibles = elementsVisibles(200, true).map((el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }).filter((c) => c.y > 70);
    const nuages = Array.from({ length: leger() ? 8 : 16 }, () => ({ x: alea(-100, L + 100), y: alea(-40, H * 0.16), r: alea(90, 210), v: alea(10, 40) }));
    const pluie = Array.from({ length: leger() ? 120 : 300 }, () => ({ x: alea(0, L + 200), y: alea(-H, H), v: alea(900, 1300) }));
    let eclairs = [], etincelles = [], lueurs = [];
    const anneaux = [];
    let secousse = 0, flash = 0, prec = 0, grande = null, colonne = null, prochaine = 5, derniere = null;

    /** La foudre tombe du ciel sur (x, y) : un éclair, des étincelles, une lueur autour de l'impact. */
    function frapper(x, y, epaisseur, vie) {
      eclairs.push({ traits: eclair(x + alea(-160, 160), -20, x, y, 110), e: epaisseur, vie, max: vie });
      lueurs.push({ x, y, r: 60 + epaisseur * 30, vie: 0.35 });
      for (let i = 0; i < (leger() ? 8 : 18); i++) {
        const a = alea(0, Math.PI * 2), v = alea(150, 600);
        etincelles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, vie: alea(0.3, 0.8) });
      }
    }
    const evenements = [
      [4.8, () => {
        frapper(souris.x, souris.y, 7, 0.7); flash = 1; secousse = 30; trembler(900);
        anneaux.push({ x: souris.x, y: souris.y, t0: 4.8, v: diag * 1.3, l: 40 });
        page.pousser(souris.x, souris.y, 1000, diag);
      }],
      [8.2, () => { colonne = { x: souris.x }; secousse = 20; trembler(1000); }],
      [9.2, () => {
        const y = Math.min(H * 0.85, Math.max(H * 0.15, souris.y));
        grande = { y, vie: 1.4 }; flash = 1; secousse = 36; trembler(1000);
        anneaux.push({ x: souris.x, y, t0: 9.2, v: diag * 1.5, l: 60 });
        page.pousser(souris.x, y, 1500, diag);
      }],
    ];

    boucle((t, dt) => {
      for (const [quand, faire] of evenements) if (prec < quand && t >= quand) faire();
      prec = t;
      const fin = 1 - entre(t, DUREE - 2, DUREE);
      const charge = t > 2.5 && t < 4.8 ? entre(t, 2.5, 4.8) : 0;
      secousse = Math.max(charge * 6 + (t < 2.5 ? entre(t, 0, 2.5) * 2 : 0), secousse * Math.pow(0.04, dt));
      flash *= Math.pow(0.003, dt);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, L, H);
      ctx.setTransform(1, 0, 0, 1, alea(-1, 1) * secousse, alea(-1, 1) * secousse); // tout le dessin tremble

      // 1. le ciel se couvre ; de temps en temps un nuage s'éclaire de l'intérieur
      const nuit = entre(t, 0, 2) * fin;
      ctx.fillStyle = `rgba(4, 6, 20, ${0.62 * nuit})`;
      ctx.fillRect(-60, -60, L + 120, H + 120);
      for (const n of nuages) {
        n.x += n.v * dt;
        if (n.x - n.r > L + 100) n.x = -n.r - 100;
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
        g.addColorStop(0, Math.random() < 0.01 ? `rgba(200, 210, 255, ${0.7 * nuit})` : `rgba(40, 44, 70, ${0.9 * nuit})`);
        g.addColorStop(1, "rgba(20, 22, 40, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
      // la pluie, à partir de la grande frappe
      const averse = entre(t, 4.8, 5.4) * fin;
      if (averse > 0) {
        ctx.strokeStyle = `rgba(170, 190, 255, ${0.45 * averse})`; ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (const g of pluie) {
          g.y += g.v * dt; g.x -= g.v * 0.15 * dt;
          if (g.y > H) { g.y = alea(-60, 0); g.x = alea(0, L + 200); }
          ctx.moveTo(g.x, g.y); ctx.lineTo(g.x + 4, g.y - 22);
        }
        ctx.stroke();
      }

      // 2. la charge : des arcs autour du curseur, de plus en plus nombreux et longs ; la foudre tombe autour
      if (charge > 0) {
        for (let i = 0; i < 2 + Math.round(charge * 8); i++) {
          const a = alea(0, Math.PI * 2), r = alea(14, 30 + charge * 90);
          dessinerEclair(ctx, eclair(souris.x, souris.y, souris.x + Math.cos(a) * r, souris.y + Math.sin(a) * r, 10, false), 0.9 + charge, alea(0.5, 1));
        }
        const R = 40 + charge * 90;
        const g = ctx.createRadialGradient(souris.x, souris.y, 0, souris.x, souris.y, R);
        g.addColorStop(0, `rgba(255, 255, 255, ${0.5 + charge * 0.5})`); g.addColorStop(0.3, `rgba(170, 210, 255, ${0.3 + charge * 0.4})`); g.addColorStop(1, "rgba(80, 140, 255, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(souris.x, souris.y, R, 0, Math.PI * 2); ctx.fill();
        if (Math.random() < charge * 0.06) frapper(souris.x + alea(-260, 260), souris.y + alea(-120, 160), 1.6, 0.22);
      }

      // 3. le déluge : la foudre frappe les éléments de la page, de plus en plus vite, et saute de l'un à l'autre
      if (t >= prochaine && t < 8.2 && cibles.length) {
        const c = cibles[(Math.random() * cibles.length) | 0];
        frapper(c.x, c.y, 2.6, 0.3);
        if (derniere) eclairs.push({ traits: eclair(derniere.x, derniere.y, c.x, c.y, 60, false), e: 1.6, vie: 0.25, max: 0.25 }); // foudre en chaîne
        derniere = c;
        secousse = Math.max(secousse, 9);
        anneaux.push({ x: c.x, y: c.y, t0: t, v: 500, l: 10 });
        page.pousser(c.x, c.y, 500, 260);
        prochaine = t + Math.max(0.09, 0.4 - (t - 5) * 0.1); // l'intervalle raccourcit : 0,4 s, puis jusqu'à 0,09 s
      }

      // 4. la surcharge : une colonne de foudre au curseur, de plus en plus épaisse
      if (colonne && t < 9.3) {
        const c = entre(t, 8.2, 9.1);
        for (let i = 0; i < 3; i++) dessinerEclair(ctx, eclair(colonne.x + alea(-30, 30), -20, colonne.x + alea(-30, 30), H + 20, 40 + c * 60), 3 + c * 5, alea(0.7, 1));
        const g = ctx.createLinearGradient(colonne.x - 170, 0, colonne.x + 170, 0);
        g.addColorStop(0, "rgba(120, 170, 255, 0)"); g.addColorStop(0.5, `rgba(230, 240, 255, ${0.3 + 0.45 * c})`); g.addColorStop(1, "rgba(120, 170, 255, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(colonne.x - 170, -60, 340, H + 120);
      }

      // 5. la décharge : un éclair épais traverse l'écran ; on le redessine souvent pour qu'il crépite
      if (grande && grande.vie > 0) {
        grande.vie -= dt;
        if (!grande.traits || Math.random() < 0.3) grande.traits = [...eclair(-20, grande.y + alea(-50, 50), L + 20, grande.y + alea(-50, 50), 160), ...eclair(-20, grande.y, L + 20, grande.y + alea(-140, 140), 120)];
        dessinerEclair(ctx, grande.traits, 6, Math.min(1, grande.vie / 0.6) * alea(0.7, 1));
      }

      // lueurs d'impact, éclairs, étincelles, ondes de choc, nom du sort
      for (const l of lueurs) {
        l.vie -= dt;
        if (l.vie <= 0) continue;
        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
        g.addColorStop(0, `rgba(240, 245, 255, ${l.vie * 2})`); g.addColorStop(1, "rgba(120, 170, 255, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2); ctx.fill();
      }
      lueurs = lueurs.filter((l) => l.vie > 0);
      for (const e of eclairs) { e.vie -= dt; if (e.vie > 0) dessinerEclair(ctx, e.traits, e.e, (e.vie / e.max) * alea(0.6, 1)); }
      eclairs = eclairs.filter((e) => e.vie > 0);
      ctx.fillStyle = "#fff8d0";
      for (const s of etincelles) { s.vie -= dt; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.vie > 0) ctx.fillRect(s.x, s.y, 2.5, 2.5); }
      etincelles = etincelles.filter((s) => s.vie > 0);
      for (const o of anneaux) onde(ctx, o, t, "rgba(225, 235, 255, A)");
      grandTitre(ctx, "FULGUR", t, 4.8, ["#ffffff", "#ffe066", "#ffb020", "#3a2a00"]);
      if (flash > 0.01) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(235, 240, 255, ${Math.min(0.95, flash)})`; ctx.fillRect(0, 0, L, H); }
      page.maj(dt, t, charge * 2.5 + (colonne && t < 9.2 ? 3 : 0));
    }, DUREE, () => { page.rendre(); cv.remove(); fini(); });
  });

  // ==================================================================
  // AQUA : l'averse, puis l'inondation
  // La pluie tombe, l'eau monte du bas de l'écran jusqu'à noyer presque toute la page :
  // vagues, bulles, reflets ; les éléments immergés flottent. Puis l'eau se retire.
  // ==================================================================
  const aqua = unique("aqua", (fini) => {
    if (reduit) { notifier("Il pleut… (animations réduites)"); fini(); return; }
    const DUREE = 14;
    const [cv, ctx] = toile();
    const L = cv.width, H = cv.height;
    const gouttes = Array.from({ length: leger() ? 150 : 400 }, () => ({ x: alea(0, L), y: alea(-H, 0), v: alea(600, 900) }));
    const bulles = [], ronds = [];
    const s0 = window.scrollY;
    // éléments de la page : on garde leur position de départ pour savoir s'ils sont sous l'eau
    const els = prendre(leger() ? 150 : 350).map((e) => {
      const r = e.el.getBoundingClientRect();
      return { ...e, x: r.left + r.width / 2, y: r.top + r.height / 2, ph: alea(0, 6), dx: 0, dy: 0, rot: 0 };
    });

    // hauteur de l'eau : monte de 1,5 s à 7 s, reste, puis redescend de 10 s à 13 s
    const niveau = (t) => H - (H * 0.86) * lisse((t - 1.5) / 5.5) * (1 - lisse((t - 10) / 3));
    // la surface ondule : trois vagues de tailles et de vitesses différentes
    const surface = (x, t, n) => n + 10 * Math.sin(x * 0.012 + t * 2.2) + 6 * Math.sin(x * 0.027 - t * 3.1) + 4 * Math.sin(x * 0.05 + t * 1.3);

    setTimeout(() => notifier("L'eau monte… le portfolio est inondé !"), 2500);
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const n = niveau(t);
      // 1. la pluie (s'arrête quand la page est noyée) ; chaque goutte fait un rond en touchant l'eau
      const pluie = lisse(t / 0.5) * (1 - lisse((t - 7) / 1.5));
      ctx.strokeStyle = `rgba(150, 200, 255, ${0.6 * pluie})`;
      ctx.lineWidth = 1.5;
      for (const g of gouttes) {
        g.y += g.v * dt;
        const sy = surface(g.x, t, n);
        if (g.y > sy) {
          if (pluie > 0.2 && sy < H && Math.random() < 0.25) ronds.push({ x: g.x, y: sy, r: 1, vie: 1 });
          g.y = alea(-60, 0);
        }
        ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - 2, g.y + 14); ctx.stroke();
      }
      if (n >= H - 1) return;
      // 2. le corps de l'eau, du bleu clair à la surface au bleu profond en bas
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= L + 16; x += 16) ctx.lineTo(x, surface(x, t, n));
      ctx.lineTo(L, H);
      ctx.closePath();
      const eau = ctx.createLinearGradient(0, n - 20, 0, H);
      eau.addColorStop(0, "rgba(70, 180, 255, 0.32)");
      eau.addColorStop(1, "rgba(8, 50, 130, 0.62)");
      ctx.fillStyle = eau;
      ctx.fill();
      // reflets qui dansent sous l'eau
      ctx.save(); ctx.clip();
      ctx.strokeStyle = "rgba(190, 235, 255, 0.10)"; ctx.lineWidth = 3;
      for (let k = 0; k < 9; k++) {
        ctx.beginPath();
        for (let x = 0; x <= L; x += 24) ctx.lineTo(x, n + 50 + k * 80 + 14 * Math.sin(x * 0.02 + t * (1.2 + k * 0.1) + k));
        ctx.stroke();
      }
      ctx.restore();
      // la ligne de surface, plus claire
      ctx.strokeStyle = "rgba(210, 245, 255, 0.85)"; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= L + 16; x += 16) ctx.lineTo(x, surface(x, t, n));
      ctx.stroke();
      // 3. les ronds de pluie à la surface
      ctx.lineWidth = 1;
      for (const r of ronds) {
        r.r += 30 * dt; r.vie -= dt * 1.6;
        ctx.strokeStyle = `rgba(220, 245, 255, ${Math.max(0, r.vie) * 0.7})`;
        ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ronds.splice(0, ronds.length, ...ronds.filter((r) => r.vie > 0));
      // 4. les bulles remontent en ondulant et éclatent à la surface
      if (bulles.length < (leger() ? 50 : 130) && Math.random() < 0.6) bulles.push({ x: alea(0, L), y: H + 10, r: alea(2, 7), v: alea(40, 120), ph: alea(0, 6) });
      ctx.strokeStyle = "rgba(220, 245, 255, 0.6)"; ctx.lineWidth = 1.2;
      for (const b of bulles) {
        b.y -= b.v * dt; b.x += Math.sin(t * 3 + b.ph) * 20 * dt;
        if (b.y < surface(b.x, t, n)) { b.mort = true; ronds.push({ x: b.x, y: b.y, r: b.r, vie: 0.6 }); continue; }
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
      }
      bulles.splice(0, bulles.length, ...bulles.filter((b) => !b.mort));
      // 5. les éléments sous l'eau flottent : poussée vers le haut, balancement, légère rotation
      const defil = window.scrollY - s0;
      for (const e of els) {
        const prof = e.y - defil - surface(e.x, t, n);  // > 0 : l'élément est sous l'eau
        const k = lisse(prof / 120);
        const cibleY = -Math.min(prof * 0.15, 30) * k + Math.sin(t * 1.6 + e.ph) * 8 * k;
        const cibleX = Math.sin(t * 0.9 + e.ph) * 12 * k;
        const cibleR = Math.sin(t * 1.1 + e.ph) * 3 * k;
        // on rejoint la cible en douceur (l'eau freine les mouvements)
        const f = 1 - Math.pow(0.08, dt);
        e.dx += (cibleX - e.dx) * f; e.dy += (cibleY - e.dy) * f; e.rot += (cibleR - e.rot) * f;
        e.el.style.transform = `translate(${e.dx.toFixed(1)}px, ${e.dy.toFixed(1)}px) rotate(${e.rot.toFixed(2)}deg)`;
      }
    }, DUREE, () => { rendre(els); cv.remove(); notifier("L'eau s'est retirée."); fini(); });
  });

  // ==================================================================
  // ZEPHYR : la tornade
  // ==================================================================
  const zephyr = unique("zephyr", (fini) => {
    const DUREE = 5.6;
    const [cv, ctx] = toile("sort-zephyr");
    const L = cv.width, H = cv.height, cx = L / 2, cy = H / 2;
    const bas = cy + H * 0.36, haut = cy - H * 0.42;
    const grains = [];
    for (let i = 0; i < (leger() ? 220 : 520); i++) grains.push({ h: Math.random(), a: alea(0, Math.PI * 2), v: alea(2.5, 5), px: null, py: null });

    // éléments aspirés
    const els = reduit ? [] : prendre(leger() ? 150 : 400).map(({ el, avant }) => {
      const r = el.getBoundingClientRect();
      const ox = r.left + r.width / 2, oy = r.top + r.height / 2;
      return {
        el, ox, oy, avant,
        retard: Math.min(0.6, Math.hypot(ox - cx, oy - cy) / Math.hypot(cx, cy) * 0.6),
        rayon: alea(60, 260), hauteur: alea(-0.32, 0.22) * H, a0: Math.atan2(oy - cy, ox - cx), w: alea(2.4, 4.2) * (Math.random() < 0.5 ? 1 : 1),
        tour: alea(-540, 540), echelle: alea(0.35, 0.6),
      };
    });

    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const force = lisse(t / 0.7) * (1 - lisse((t - (DUREE - 1)) / 0.9));
      // entonnoir
      ctx.lineWidth = 2;
      for (let k = 0; k < 22; k++) {
        const h = k / 21, y = bas + (haut - bas) * h, rx = (18 + h * h * 250) * force, ry = rx * 0.22;
        ctx.strokeStyle = `rgba(200, 255, 235, ${0.13 * force})`;
        ctx.beginPath();
        const dep = t * 6 + k;
        ctx.ellipse(cx + Math.sin(t * 2 + h * 4) * 18 * h, y, rx, ry, 0, dep % (Math.PI * 2), dep % (Math.PI * 2) + Math.PI * 1.3);
        ctx.stroke();
      }
      // poussière qui tourne
      ctx.lineWidth = 1.5;
      for (const g of grains) {
        g.a += g.v * (1.3 + (1 - g.h)) * dt;
        const r = (16 + g.h * g.h * 260) * force;
        const x = cx + Math.cos(g.a) * r + Math.sin(t * 2 + g.h * 4) * 18 * g.h;
        const y = bas + (haut - bas) * g.h + Math.sin(g.a) * r * 0.22;
        if (g.px !== null) {
          ctx.strokeStyle = `rgba(220, 255, 240, ${0.5 * force})`;
          ctx.beginPath(); ctx.moveTo(g.px, g.py); ctx.lineTo(x, y); ctx.stroke();
        }
        g.px = x; g.py = y;
      }
      // éléments de l'interface
      for (const e of els) {
        const aller = lisse((t - 0.3 - e.retard) / 1.4);
        const retour = lisse((t - 3.5 + e.retard * 0.4) / 1.2);
        const p = aller * (1 - retour);
        const ang = e.a0 + e.w * Math.max(0, t - 0.3 - e.retard);
        const tx = cx + Math.cos(ang) * e.rayon, ty = cy + e.hauteur + Math.sin(ang) * e.rayon * 0.28;
        const dx = (tx - e.ox) * p, dy = (ty - e.oy) * p;
        e.el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${(e.tour * p).toFixed(1)}deg) scale(${(1 - (1 - e.echelle) * p).toFixed(3)})`;
      }
    }, DUREE, () => {
      rendre(els);
      cv.remove();
      fini();
    });
  });

  // ==================================================================
  // TERRA : le séisme
  //  0   s  la terre gronde : tout tremble de plus en plus, de la poussière tombe, les fissures montent du bas
  //  2,5 s  la charge : des rochers s'arrachent du sol et tournent autour du curseur, un sceau de pierre s'allume
  //  4,6 s  LA FRAPPE : « TERRA », des piliers de roche jaillissent du sol de gauche à droite
  //  6,6 s  les rochers se rassemblent en un énorme bloc au-dessus du curseur
  //  8,3 s  le bloc s'écrase : onde de choc au sol, la lave jaillit, les piliers s'effondrent, tout est projeté
  //  9   s  la poussière retombe, les fissures refroidissent
  // ==================================================================
  function rocher(r = alea(10, 26)) {
    const n = 7 + ((Math.random() * 4) | 0);
    const pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + alea(-0.25, 0.25); pts.push([Math.cos(a) * r * alea(0.75, 1.12), Math.sin(a) * r * alea(0.75, 1.12)]); }
    return { pts, r };
  }
  /** Un rocher : polygone irrégulier, dégradé de pierre, halo de lave et une veine incandescente. */
  function dessinerRocher(ctx, r, x, y, rot, echelle, chaleur) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(echelle, echelle);
    ctx.beginPath();
    r.pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    const g = ctx.createLinearGradient(-r.r, -r.r, r.r, r.r);
    g.addColorStop(0, "#9a8670"); g.addColorStop(0.5, "#5b4c3e"); g.addColorStop(1, "#2a2119");
    ctx.fillStyle = g;
    ctx.shadowColor = `rgba(255, 130, 30, ${0.8 * chaleur})`; ctx.shadowBlur = leger() ? 0 : 14;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(255, 170, 70, ${0.7 * chaleur})`; ctx.lineWidth = 1.5 / echelle;
    ctx.stroke();
    // facettes : un polygone intérieur relié aux sommets, plus clair d'un côté (la pierre taillée)
    ctx.beginPath();
    r.pts.forEach(([px, py], i) => (i ? ctx.lineTo(px * 0.55, py * 0.55) : ctx.moveTo(px * 0.55, py * 0.55)));
    ctx.closePath();
    ctx.fillStyle = "rgba(255, 240, 220, 0.08)"; ctx.fill();
    r.pts.forEach(([px, py]) => { ctx.moveTo(px, py); ctx.lineTo(px * 0.55, py * 0.55); });
    ctx.strokeStyle = "rgba(20, 12, 6, 0.45)"; ctx.lineWidth = 1.2 / echelle; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.pts[0][0] * 0.6, r.pts[0][1] * 0.6); ctx.lineTo(0, 0); ctx.lineTo(r.pts[3][0] * 0.55, r.pts[3][1] * 0.55);
    ctx.strokeStyle = `rgba(255, 200, 100, ${0.9 * chaleur})`; ctx.lineWidth = 2 / echelle; ctx.stroke();
    ctx.restore();
  }
  const terra = unique("terra", (fini) => {
    if (reduit) { notifier("Terra : le sol gronde sous vos pieds."); fini(); return; }
    const DUREE = 13;
    const [cv, ctx] = toile("sort-terra");
    const L = cv.width, H = cv.height, diag = Math.hypot(L, H);
    const page = ressorts(leger() ? 120 : 300);

    // fissures : des segments qui apparaissent chacun à leur heure, en partant du bas de l'écran
    const segs = [];
    function fendre(x, y, ang, lg, t0, ep, niv) {
      const pas = 9;
      for (let d = 0; d < lg; d += pas) {
        ang += alea(-0.35, 0.35);
        const nx = x + Math.cos(ang) * pas, ny = y + Math.sin(ang) * pas;
        segs.push({ x1: x, y1: y, x2: nx, y2: ny, t: t0 + d / 500 });
        if (niv < 2 && Math.random() < 0.07) fendre(nx, ny, ang + alea(0.5, 1.1) * (Math.random() < 0.5 ? -1 : 1), (lg - d) * 0.5, t0 + d / 500, ep * 0.6, niv + 1);
        x = nx; y = ny;
      }
    }
    for (let i = 0; i < 6; i++) fendre(alea(0, L), H, -Math.PI / 2 + alea(-0.7, 0.7), alea(H * 0.3, H * 0.7), 0.3 + i * 0.25, 3, 0);

    // rochers en orbite autour du curseur
    const rochers = Array.from({ length: leger() ? 10 : 22 }, (_, i) => Object.assign(rocher(), {
      x: alea(0, L), y: H + 30, vx: 0, vy: 0, apparait: 2.5 + i * (1.9 / (leger() ? 10 : 22)), rot: alea(0, 6), vrot: alea(-1.5, 1.5),
      orbite: alea(70, 190), ang: alea(0, Math.PI * 2), w: alea(0.9, 2) * (Math.random() < 0.5 ? -1 : 1),
    }));
    // piliers qui jaillissent du sol de gauche à droite
    const nb = Math.max(5, Math.ceil(L / 150));
    const piliers = Array.from({ length: nb }, (_, i) => {
      // le contour : bord gauche bosselé du bas vers le haut, une pointe, bord droit du haut vers le bas
      // (x en largeurs de pilier, y en part de sa hauteur)
      const forme = [];
      for (let j = 0; j <= 5; j++) forme.push([-0.5 + alea(-0.1, 0.08), (j / 5) * alea(0.7, 0.85)]);
      forme.push([alea(-0.25, 0.25), 1]);
      for (let j = 5; j >= 0; j--) forme.push([0.5 + alea(-0.08, 0.1), (j / 5) * alea(0.65, 0.85)]);
      return { x: (i + 0.5) * L / nb + alea(-25, 25), l: alea(80, 130), h: alea(0.32, 0.65) * H, t0: 4.6 + i * 0.16, bris: false, forme, penche: alea(-0.12, 0.12) };
    });
    const poussiere = [], debris = [], lave = [], nuages = [], anneaux = [];
    const bloc = Object.assign(rocher(Math.min(L, H) * 0.2), { x: 0, y: 0, rot: 0 });
    let secousse = 0, prec = 0, chute = null, impact = null, flash = 0;

    /** Des éclats de pierre (et de la poussière) partent de (x, y). */
    function eclabousser(x, y, n, force) {
      for (let i = 0; i < n; i++) {
        const a = alea(-Math.PI, 0), v = alea(force * 0.3, force);
        debris.push(Object.assign(rocher(alea(3, 9)), { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: alea(0, 6), vrot: alea(-8, 8), vie: alea(1.5, 2.6) }));
      }
      for (let i = 0; i < 3; i++) nuages.push({ x: x + alea(-60, 60), y: y - alea(0, 30), r: alea(40, 90), v: alea(30, 90), vie: 2.5 });
    }
    const evenements = [
      ...piliers.map((p) => [p.t0, () => { secousse = Math.max(secousse, 14); eclabousser(p.x, H, leger() ? 6 : 12, 700); page.pousser(p.x, H, 700, 320); }]),
      [4.6, () => { trembler(900); anneaux.push({ x: L / 2, y: H, t0: 4.6, v: diag, l: 30, aplati: 0.25 }); }],
      [6.6, () => { bloc.x = Math.min(L - bloc.r, Math.max(bloc.r, souris.x)); bloc.y = Math.max(bloc.r + 70, souris.y - 120); }],
      [8.3, () => { chute = { y0: bloc.y, t0: 8.3 }; }],
    ];

    boucle((t, dt) => {
      for (const [quand, faire] of evenements) if (prec < quand && t >= quand) faire();
      prec = t;
      const fin = 1 - entre(t, DUREE - 2, DUREE);
      const gronde = t < 4.6 ? entre(t, 0, 4.4) : 0;
      secousse = Math.max(gronde * 7, secousse * Math.pow(0.05, dt));
      flash *= Math.pow(0.004, dt);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, L, H);
      ctx.setTransform(1, 0, 0, 1, alea(-1, 1) * secousse, alea(-1, 1) * secousse);

      // 1. la page s'assombrit (lumière chaude, comme sous terre) ; la poussière tombe du haut pendant le grondement
      ctx.fillStyle = `rgba(22, 12, 4, ${0.5 * entre(t, 0, 2) * fin})`;
      ctx.fillRect(-60, -60, L + 120, H + 120);
      if (gronde > 0 && Math.random() < gronde) for (let i = 0; i < 3; i++) poussiere.push({ x: alea(0, L), y: -5, vy: alea(60, 160), vie: 3 });

      // 2. les fissures : incandescentes jusqu'à l'impact, puis elles refroidissent (orange -> rouge sombre)
      const froid = entre(t, 9, 12.5);
      const pulse = 0.75 + 0.25 * Math.sin(t * 6);
      ctx.lineCap = "round";
      for (const [lw, a, c] of [[9, 0.25 * pulse, [255, 110, 20]], [3, 0.85, [255, 180, 80]], [1.2, 1, [255, 240, 200]]]) {
        ctx.strokeStyle = `rgba(${c[0]}, ${Math.round(c[1] * (1 - froid * 0.7))}, ${Math.round(c[2] * (1 - froid))}, ${a * fin * (1 - froid * 0.5)})`;
        ctx.lineWidth = lw * (1 + (impact ? 0.6 * (1 - froid) : 0));
        ctx.beginPath();
        for (const s of segs) if (s.t <= t) { ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); }
        ctx.stroke();
      }

      // 3. les piliers : ils jaillissent en 0,2 s (vite puis en freinant), veine de lave, arête éclairée
      for (const p of piliers) {
        if (t < p.t0 || p.bris) continue;
        const k = 1 - Math.pow(1 - Math.min(1, (t - p.t0) / 0.2), 3);
        // point du contour -> écran (le pilier penche un peu et monte avec k)
        const pt = ([fx, fy]) => [p.x + fx * p.l + p.penche * fy * p.h * k, H + 5 - fy * p.h * k];
        ctx.beginPath();
        p.forme.forEach((f, j) => { const [x, y] = pt(f); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        ctx.closePath();
        const g = ctx.createLinearGradient(p.x - p.l / 2, 0, p.x + p.l / 2, 0);
        g.addColorStop(0, "#463b33"); g.addColorStop(0.3, "#8f7f70"); g.addColorStop(0.55, "#6a5c50"); g.addColorStop(1, "#28211c");
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = "rgba(15, 10, 6, 0.9)"; ctx.lineWidth = 2.5; ctx.stroke();
        // strates : quelques lignes sombres en travers, et une arête claire à gauche
        ctx.save(); ctx.clip();
        ctx.strokeStyle = "rgba(25, 18, 12, 0.55)"; ctx.lineWidth = 2;
        for (const fy of [0.22, 0.47, 0.7]) { const [x1, y1] = pt([-0.6, fy]), [x2, y2] = pt([0.6, fy + 0.04]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
        ctx.strokeStyle = "rgba(255, 235, 210, 0.25)"; ctx.lineWidth = 4;
        ctx.beginPath(); p.forme.slice(0, 7).forEach((f, j) => { const [x, y] = pt([f[0] + 0.12, f[1]]); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        // la lave dans une fissure du pilier
        ctx.strokeStyle = `rgba(255, 150, 40, ${0.6 + 0.3 * pulse})`; ctx.lineWidth = 3;
        ctx.shadowColor = "#ff8a1c"; ctx.shadowBlur = leger() ? 0 : 12;
        ctx.beginPath(); [[-0.1, 0], [0.08, 0.2], [-0.05, 0.38], [0.1, 0.55], [0, 0.68]].forEach((f, j) => { const [x, y] = pt(f); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.restore();
      }

      // 4. la charge : un sceau de pierre (cercle et losanges) s'allume sous le curseur, les rochers tournent autour
      const sceau = entre(t, 2.5, 4) * (1 - entre(t, 6.6, 7.2));
      if (sceau > 0) {
        ctx.strokeStyle = `rgba(255, 170, 70, ${0.8 * sceau})`; ctx.lineWidth = 3; ctx.shadowColor = "#ff8a1c"; ctx.shadowBlur = 16;
        const R = 70 + 90 * sceau;
        ctx.beginPath(); ctx.arc(souris.x, souris.y, R, 0, Math.PI * 2); ctx.stroke();
        for (const decal of [0, Math.PI / 4]) {
          ctx.beginPath();
          for (let i = 0; i <= 4; i++) { const a = t * 0.8 + decal + (i / 4) * Math.PI * 2; ctx.lineTo(souris.x + Math.cos(a) * R * 0.85, souris.y + Math.sin(a) * R * 0.85); }
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }
      for (const r of rochers) {
        if (t < r.apparait || r.fondu) continue;
        if (t < 6.6) { // en orbite : un ressort tire le rocher vers sa place sur l'orbite
          r.ang += r.w * dt;
          const tx = souris.x + Math.cos(r.ang) * r.orbite, ty = souris.y + Math.sin(r.ang) * r.orbite * 0.75;
          r.vx += (tx - r.x) * 9 * dt; r.vy += (ty - r.y) * 9 * dt;
          r.vx *= Math.pow(0.08, dt); r.vy *= Math.pow(0.08, dt);
        } else { // ils foncent vers le bloc et s'y fondent
          r.vx += (bloc.x - r.x) * 30 * dt; r.vy += (bloc.y - r.y) * 30 * dt;
          r.vx *= Math.pow(0.02, dt); r.vy *= Math.pow(0.02, dt);
          if (Math.hypot(bloc.x - r.x, bloc.y - r.y) < bloc.r * 0.6) r.fondu = true;
        }
        r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vrot * dt;
        dessinerRocher(ctx, r, r.x, r.y, r.rot, lisse((t - r.apparait) / 0.4), 1);
      }

      // 5. le bloc géant : il grossit, tremble, puis tombe (de plus en plus vite) et s'écrase
      if (t >= 6.6 && !impact) {
        const taille = entre(t, 6.6, 7.9);
        let y = bloc.y, x = bloc.x + (t > 7.9 ? alea(-3, 3) : 0);
        if (chute) {
          const tc = t - chute.t0, sol = H - bloc.r * 0.55;
          y = Math.min(sol, chute.y0 + 2400 * tc * tc); // chute accélérée
          if (y >= sol) { // L'IMPACT
            impact = { x, y: H, t0: t };
            flash = 0.45; secousse = 42; trembler(1200);
            anneaux.push({ x, y: H, t0: t, v: diag * 1.2, l: 60, aplati: 0.22 }, { x, y: H - bloc.r * 0.3, t0: t, v: diag, l: 30 });
            page.pousser(x, H, 1800, diag);
            for (const p of piliers) { p.bris = true; eclabousser(p.x, H - p.h * 0.5, leger() ? 5 : 10, 900); }
            eclabousser(x, H, leger() ? 20 : 40, 1300);
            for (let i = 0; i < (leger() ? 60 : 140); i++) { const a = alea(-Math.PI * 0.9, -Math.PI * 0.1), v = alea(300, 1300); lave.push({ x, y: H - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: alea(1, 2.2) }); }
          }
        }
        if (!impact) {
          // un halo de chaleur autour du bloc
          const R = bloc.r * (0.6 + taille);
          const h = ctx.createRadialGradient(x, y, R * 0.4, x, y, R * 1.5);
          h.addColorStop(0, `rgba(255, 120, 30, ${0.45 * taille})`); h.addColorStop(1, "rgba(255, 80, 10, 0)");
          ctx.fillStyle = h; ctx.beginPath(); ctx.arc(x, y, R * 1.5, 0, Math.PI * 2); ctx.fill();
          dessinerRocher(ctx, bloc, x, y, t * 0.3, Math.max(0.05, taille), 0.6 + 0.4 * taille);
        }
      }

      // 6. après l'impact : lave, éclats, nuages de poussière
      ctx.fillStyle = "#ffb347";
      for (const g of lave) {
        g.vie -= dt; g.vy += 1100 * dt; g.x += g.vx * dt; g.y += g.vy * dt;
        if (g.vie > 0) { ctx.globalAlpha = Math.min(1, g.vie) * fin; ctx.fillRect(g.x, g.y, 4, 4); }
      }
      ctx.globalAlpha = 1;
      for (const d of debris) {
        d.vie -= dt; d.vy += 1000 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vrot * dt;
        if (d.vie > 0) { ctx.globalAlpha = Math.min(1, d.vie) * fin; dessinerRocher(ctx, d, d.x, d.y, d.rot, 1, 0.4); }
      }
      ctx.globalAlpha = 1;
      for (const n of nuages) {
        n.vie -= dt; n.r += n.v * dt; n.y -= 12 * dt;
        if (n.vie <= 0) continue;
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
        g.addColorStop(0, `rgba(150, 120, 90, ${0.35 * Math.min(1, n.vie) * fin})`); g.addColorStop(1, "rgba(120, 95, 70, 0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "rgba(200, 170, 130, 0.8)";
      for (const p of poussiere) { p.vie -= dt; p.y += p.vy * dt; if (p.vie > 0) ctx.fillRect(p.x, p.y, 2.5, 2.5); }
      for (const o of anneaux) onde(ctx, o, t, "rgba(255, 190, 110, A)");
      grandTitre(ctx, "TERRA", t, 4.6, ["#fff3d6", "#e0a35c", "#8a4b12", "#2a1606"]);
      if (flash > 0.01) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255, 220, 170, ${flash})`; ctx.fillRect(0, 0, L, H); }
      page.maj(dt, t, gronde * 3 + (t > 7.9 && !impact ? 2 : 0));
      // on retire ce qui est fini, pour ne pas ralentir
      for (const liste of [poussiere, debris, lave, nuages]) for (let i = liste.length - 1; i >= 0; i--) if (liste[i].vie <= 0) liste.splice(i, 1);
    }, DUREE, () => { page.rendre(); cv.remove(); fini(); });
  });

  // ==================================================================
  // VOID : la faille et la dimension alternative
  // ==================================================================
  const voidSort = unique("void", (fini) => {
    const versNeant = !racine.classList.contains("neant");
    const basculer = () => window.EasterEggs && window.EasterEggs.basculerTheme && window.EasterEggs.basculerTheme("neant");
    if (reduit) { basculer(); notifier(versNeant ? "Vous avez basculé dans une autre dimension." : "Retour dans votre dimension."); fini(); return; }
    const DUREE = 5.2, BASCULE = 2.7;
    const [cv, ctx] = toile("void-canvas sort-void");
    const L = cv.width, H = cv.height, cx = L / 2, cy = H / 2;
    const blocs = [...document.querySelectorAll("body > .entete, body > main, body > .pied, #mana")].map((el) => {
      const r = el.getBoundingClientRect();
      return { el, avant: el.style.cssText, origine: `${(cx - r.left).toFixed(0)}px ${(cy - r.top).toFixed(0)}px` };
    });
    blocs.forEach((b) => { b.el.style.transition = "none"; b.el.style.transformOrigin = b.origine; b.el.style.willChange = "transform, filter"; });
    const grains = [];
    let bascule = false;
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      // ouverture puis fermeture de la faille
      const ouvre = lisse(t / 1.1);
      const engloutit = lisse((t - 2.0) / 0.6);
      const referme = lisse((t - (BASCULE + 0.3)) / 1.6);
      const largeur = (6 + ouvre * 80 + engloutit * Math.max(L, H) * 1.2) * (1 - referme);
      const hauteur = (ouvre * H * 0.7 + engloutit * H * 1.5) * (1 - referme);
      // aspiration / retour de l'interface
      const p = t < BASCULE ? lisse((t - 0.8) / 1.6) : 1 - lisse((t - BASCULE - 0.2) / 1.6);
      const sens = t < BASCULE ? 1 : -1;
      for (const b of blocs) {
        b.el.style.transform = `scale(${(1 - p * 0.97).toFixed(3)}) rotate(${(sens * p * 140).toFixed(1)}deg)`;
        b.el.style.filter = `blur(${(p * 6).toFixed(1)}px)`;
      }
      if (t >= BASCULE && !bascule) { bascule = true; basculer(); }
      // particules aspirées
      if (t < BASCULE + 0.5) for (let i = 0; i < (leger() ? 2 : 6); i++) {
        const a = alea(0, Math.PI * 2), d = Math.hypot(L, H) / 2;
        grains.push({ a, d, v: alea(200, 500) });
      }
      ctx.lineWidth = 1.5;
      for (const g of grains) {
        const d0 = g.d;
        g.d -= g.v * dt * (1 + (1 - g.d / Math.hypot(L, H))) ;
        g.a += dt * 1.6;
        const x0 = cx + Math.cos(g.a - dt * 1.6) * d0, y0 = cy + Math.sin(g.a - dt * 1.6) * d0 * 0.8;
        const x1 = cx + Math.cos(g.a) * g.d, y1 = cy + Math.sin(g.a) * g.d * 0.8;
        ctx.strokeStyle = `rgba(200, 150, 255, ${Math.min(0.7, g.d / 300)})`;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      for (let i = grains.length - 1; i >= 0; i--) if (grains[i].d < 10) grains.splice(i, 1);
      // la faille : un trou noir bordé de violet, aux bords déchirés
      if (largeur > 1 && hauteur > 1) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.beginPath();
        const n = 60;
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * Math.PI * 2;
          const dech = 1 + Math.sin(a * 7 + t * 9) * 0.06 + Math.sin(a * 13 - t * 7) * 0.04;
          const x = Math.cos(a) * largeur / 2 * dech, y = Math.sin(a) * hauteur / 2 * dech;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = "#000";
        ctx.shadowColor = "#a855f7";
        ctx.shadowBlur = 40;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(216, 180, 254, 0.9)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }, DUREE, () => {
      blocs.forEach((b) => { b.el.style.cssText = b.avant; });
      cv.remove();
      notifier(versNeant ? "Bienvenue dans la dimension alternative. Retapez « void » pour revenir." : "Retour dans votre dimension.", "ombre");
      fini();
    });
  });

  // ==================================================================
  // CHRONOS : le temps s'arrête puis remonte
  // ==================================================================
  const ROMAINS = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  const chronos = unique("chronos", (fini) => {
    const DUREE = 6.2;
    racine.classList.add("chronos");
    if (window.Magie && window.Magie.geler) window.Magie.geler(true);
    const [cv, ctx] = toile("sort-chronos");
    const L = cv.width, H = cv.height, cx = L / 2, cy = H / 2, R = Math.min(L, H) * 0.32;
    const scrollDepart = window.scrollY;
    const maintenant = new Date();
    let angH = ((maintenant.getHours() % 12) + maintenant.getMinutes() / 60) / 12 * Math.PI * 2;
    let angM = maintenant.getMinutes() / 60 * Math.PI * 2;
    let angS = maintenant.getSeconds() / 60 * Math.PI * 2;
    const sable = [];
    const ondes = [{ t: 0.1 }];
    let ondeFin = false;
    boucle((t, dt) => {
      ctx.clearRect(0, 0, L, H);
      const vis = lisse(t / 0.7) * (1 - lisse((t - (DUREE - 0.9)) / 0.8));
      // vitesse des aiguilles : arrêt, saccades, puis marche arrière de plus en plus rapide
      let v = 0;
      if (t < 0.6) v = 1 - t / 0.6;
      else if (t < 1.8) v = Math.random() < 0.04 ? 6 : 0;
      else if (t < 4.6) v = -Math.pow((t - 1.8) / 2.8, 2) * 60;
      else v = 2;
      angS += v * dt * (Math.PI * 2 / 60) * 6;
      angM += v * dt * (Math.PI * 2 / 60) * 0.6;
      angH += v * dt * (Math.PI * 2 / 60) * 0.05;
      // remontée du défilement
      if (scrollDepart > 0 && t > 1.8 && t < 4.6) window.scrollTo(0, scrollDepart * (1 - lisse((t - 1.8) / 2.8)));
      if (t > 4.6 && !ondeFin) {
        ondeFin = true; ondes.push({ t }); racine.classList.remove("chronos");
        if (window.Magie && window.Magie.geler) window.Magie.geler(false);
        // le temps est remonté : toutes les modifications du site sont annulées
        if (toutRetablir()) notifier("Chronos : le site est revenu à son état d'origine.");
      }

      // grains de sable qui remontent pendant le retour en arrière
      if (t > 1.8 && t < 4.8 && Math.random() < (leger() ? 0.4 : 1)) sable.push({ x: cx + alea(-R, R), y: H + 5, v: alea(120, 320), vie: 1 });
      ctx.fillStyle = "rgba(245, 214, 138, 0.8)";
      for (const g of sable) { g.y -= g.v * dt; g.vie -= dt * 0.4; ctx.globalAlpha = Math.max(0, g.vie) * vis; ctx.fillRect(g.x, g.y, 2, 2); }
      ctx.globalAlpha = 1;

      // ondes « le temps s'arrête »
      for (const o of ondes) {
        const k = (t - o.t) / 1.2;
        if (k < 0 || k > 1) continue;
        ctx.strokeStyle = `rgba(245, 214, 138, ${0.6 * (1 - k)})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, k * Math.hypot(L, H) / 1.6, 0, Math.PI * 2); ctx.stroke();
      }

      // le cadran
      ctx.save();
      ctx.globalAlpha = vis;
      ctx.translate(cx, cy);
      ctx.scale(0.85 + 0.15 * vis, 0.85 + 0.15 * vis);
      const fond = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, R);
      fond.addColorStop(0, "rgba(40, 30, 10, 0.25)"); fond.addColorStop(1, "rgba(20, 14, 4, 0.55)");
      ctx.fillStyle = fond;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(245, 214, 138, 0.9)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, R * 0.62, 0, Math.PI * 2); ctx.stroke();
      // anneau extérieur qui tourne à l'envers
      ctx.save(); ctx.rotate(-t * 0.6);
      for (let i = 0; i < 60; i++) {
        ctx.rotate(Math.PI / 30);
        ctx.beginPath(); ctx.moveTo(0, -R * 0.92); ctx.lineTo(0, -R * (i % 5 ? 0.88 : 0.84)); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "rgba(255, 236, 190, 0.95)";
      ctx.font = `600 ${Math.round(R * 0.11)}px Cinzel, serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ROMAINS.forEach((r, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; ctx.fillText(r, Math.cos(a) * R * 0.75, Math.sin(a) * R * 0.75); });
      // aiguilles
      const aiguille = (ang, lg, ep, col) => {
        ctx.save(); ctx.rotate(ang);
        ctx.strokeStyle = col; ctx.lineWidth = ep; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, R * 0.08); ctx.lineTo(0, -lg); ctx.stroke();
        ctx.restore();
      };
      aiguille(angH, R * 0.42, 6, "rgba(255, 236, 190, 0.95)");
      aiguille(angM, R * 0.6, 4, "rgba(255, 236, 190, 0.95)");
      aiguille(angS, R * 0.7, 1.5, "rgba(255, 120, 90, 0.95)");
      ctx.fillStyle = "#f5d68a"; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }, reduit ? 0.01 : DUREE, () => {
      cv.remove();
      racine.classList.remove("chronos");
      if (window.Magie && window.Magie.geler) window.Magie.geler(false);
      if (reduit) { toutRetablir(); notifier("Chronos : le temps s'est arrêté un instant, et le site est revenu à son état d'origine."); }
      fini();
    });
  });

  // ==================================================================
  // GRIMOIRE : trèfle à quatre feuilles… ou à cinq
  // ==================================================================
  // Une feuille en forme de cœur, pointe au centre du trèfle (60, 60)
  const FEUILLE = "M60 60 C49 52 36 43 39 30 C42 19 55 18 60 29 C65 18 78 19 81 30 C84 43 71 52 60 60 Z";
  const ANGLES_4 = [0, 90, 180, 270, 315];
  const ANGLES_5 = [0, 72, 144, 216, 288];
  function trefle(cinq) {
    const feuilles = [0, 1, 2, 3, 4].map((i) => {
      const a = (cinq ? ANGLES_5 : ANGLES_4)[i];
      const ech = i === 4 && !cinq ? 0 : 1;
      return `<path class="feuille${i === 4 ? " cinquieme" : ""}" d="${FEUILLE}" style="transform: rotate(${a}deg) scale(${ech})"/>`;
    }).join("");
    return `<svg class="trefle" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="57" class="trefle-cercle"/>
      <circle cx="60" cy="60" r="51" class="trefle-cercle fin"/>
      <path class="trefle-tige" d="M60 60 C66 78 72 90 84 100"/>
      ${feuilles}
      <circle cx="60" cy="60" r="4.5" class="trefle-coeur"/>
    </svg>`;
  }
  // fissures de la couverture maudite (dessinées pendant l'éveil)
  const FISSURES = `<svg class="grimoire-fissures" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
    <path d="M50 70 L44 58 L47 46 L40 33 L43 20 L37 6"/><path d="M50 70 L58 80 L55 92 L63 104 L60 118 L66 136"/>
    <path d="M50 70 L36 74 L28 70 L16 77 L4 74"/><path d="M50 70 L64 66 L73 70 L86 62 L98 66"/>
    <path d="M43 46 L32 42 L24 46"/><path d="M58 80 L70 86 L76 96"/><path d="M28 70 L24 82 L14 90"/>
  </svg>`;

  function ficheSort(s, connu) {
    const li = document.createElement("li");
    li.className = "sort-entree" + (connu ? "" : " verrou") + (s.mystere && !connu ? " mystere" : "");
    li.style.setProperty("--sort", s.couleur);
    li.innerHTML = `
      <span class="sort-sceau" aria-hidden="true"></span>
      <div class="sort-texte">
        <h3><span class="sort-nom"></span> <span class="sort-element"></span></h3>
        <p class="sort-statut"></p>
        <p class="sort-desc"></p>
      </div>`;
    li.querySelector(".sort-sceau").textContent = connu ? s.nom[0].toUpperCase() : s.mystere ? "?" : "🔒";
    li.querySelector(".sort-nom").textContent = connu || !s.mystere ? s.nom : "???";
    const el = li.querySelector(".sort-element");
    if (connu || !s.mystere) el.textContent = s.element; else el.remove();
    li.querySelector(".sort-statut").textContent = connu ? `Incantation : ${s.mot}` : s.mystere ? "Emplacement mystérieux" : "Sort inconnu";
    li.querySelector(".sort-desc").textContent = connu ? s.desc : s.mystere ? "Certains sorts ne se prononcent pas…" : s.indice;
    if (connu) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sort-lancer";
      b.textContent = "Lancer";
      b.addEventListener("click", () => { fermerGrimoire(); setTimeout(() => lancerSort(s.id), 450); });
      li.querySelector(".sort-texte").append(b);
    }
    return li;
  }


  /** Ouvre le livre : la couverture pivote sur le dos, puis la page de gauche se déplie
      exactement au rythme de son passage de l'autre côté (aucun fond ne se montre trop tôt). */
  const petitEcran = () => window.matchMedia("(max-width: 760px)").matches;
  function ouvrirLivre(livre, fini) {
    const etats = ["eveil", "trouble", "pousse", "benediction", "fletrit"];
    if (reduit || petitEcran()) { livre.classList.remove(...etats); livre.classList.add("ouvre"); if (fini) fini(); return; }
    const pages = livre.querySelector(".grimoire-pages");
    const couv = livre.querySelector(".grimoire-couverture");
    const gauche = livre.querySelector(".grimoire-page.gauche");
    const DUREE = 1700;
    const lisseC = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const debut = performance.now();
    function image(maintenant) {
      if (!livre.isConnected) return;
      const p = (maintenant - debut) / DUREE;
      const angle = 180 * lisseC((p - 0.05) / 0.8); // rotation de la couverture
      const glisse = lisseC(p / 0.95); // le livre se recentre en s'ouvrant
      const deplie = angle > 90 ? -Math.cos((angle * Math.PI) / 180) : 0; // largeur visible du côté gauche
      pages.style.transform = `translateX(${-25 * (1 - glisse)}%)`;
      pages.style.clipPath = `inset(0 0 0 ${50 * (1 - deplie)}%)`;
      gauche.style.opacity = "1";
      gauche.style.filter = `brightness(${0.45 + 0.55 * deplie})`;
      couv.style.transform = `translateX(${-50 * (1 - glisse)}%) rotateY(${-Math.min(angle, 90)}deg)`;
      couv.style.opacity = angle < 90 ? "1" : "0";
      couv.style.filter = `brightness(${1 - 0.5 * Math.min(angle, 90) / 90})`;
      if (p < 1) { requestAnimationFrame(image); return; }
      for (const el of [pages, gauche, couv]) el.removeAttribute("style");
      livre.classList.add("ouvert");
      if (fini) fini();
    }
    image(debut); // première image posée avant de quitter l'état fermé : pas de saut
    livre.classList.remove(...etats);
  }

  // ------------------------------------------------------------------ pages du grimoire
  // Les sorts sont répartis sur autant de pages que nécessaire (mesurées sur la vraie page),
  // et on les feuillette deux par deux, comme un vrai livre.
  function nouvelleFeuille(avecTete, livre) {
    const f = document.createElement("div");
    f.className = "grimoire-feuille";
    if (avecTete) f.append(livre._tete);
    const ul = document.createElement("ul");
    ul.className = "grimoire-liste";
    f.append(ul);
    return f;
  }
  function paginer(livre) {
    const connus = lireDecouverts();
    const gauche = livre.querySelector(".grimoire-page.gauche");
    const zone = gauche.querySelector(".grimoire-contenu");
    const feuilles = [];
    let f = nouvelleFeuille(true, livre);
    zone.replaceChildren(f);
    const unePage = petitEcran(); // sur mobile : une seule colonne qui défile
    // hauteur utile de la page (sans la marge du bas réservée au numéro et aux flèches)
    const dispo = gauche.clientHeight - parseFloat(getComputedStyle(gauche).paddingBottom) - 4;
    for (const s of livre._liste) {
      const li = ficheSort(s, connus.includes(s.id));
      const ul = f.querySelector(".grimoire-liste");
      ul.append(li);
      if (!unePage && f.offsetTop + f.offsetHeight > dispo && ul.children.length > 1) {
        li.remove();
        feuilles.push(f);
        f = nouvelleFeuille(false, livre);
        zone.replaceChildren(f);
        f.querySelector(".grimoire-liste").append(li);
      }
    }
    feuilles.push(f);
    if (feuilles.length % 2) feuilles.push(nouvelleFeuille(false, livre)); // page de fin laissée blanche
    livre._feuilles = feuilles;
    afficherPlanche(livre, Math.min(livre._planche || 0, feuilles.length / 2 - 1));
    surveillerMise(livre);
  }
  // Les polices du grimoire se chargent parfois après la première mesure, et la fenêtre peut
  // changer de taille (zoom compris) : on recompose alors les pages pour que rien ne dépasse.
  function surveillerMise(livre) {
    if (livre._surveille) return;
    livre._surveille = true;
    const refaire = () => {
      clearTimeout(livre._refaire);
      livre._refaire = setTimeout(() => {
        if (!livre.isConnected) return;
        if (livre._tourne) { refaire(); return; }
        paginer(livre);
      }, 120);
    };
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(refaire);
    const page = livre.querySelector(".grimoire-page.gauche");
    let taille = `${page.clientWidth}x${page.clientHeight}`;
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        const t = `${page.clientWidth}x${page.clientHeight}`;
        if (t !== taille) { taille = t; refaire(); }
      }).observe(page);
    }
  }
  function poser(page, feuille, numero) {
    page.querySelector(".grimoire-contenu").replaceChildren(feuille);
    page.querySelector(".grimoire-folio").textContent = numero ? `— ${numero} —` : "";
  }
  function afficherPlanche(livre, k) {
    livre._planche = k;
    const [g, d] = livre.querySelectorAll(".grimoire-page");
    const fs = livre._feuilles;
    poser(g, fs[2 * k], 2 * k + 1);
    poser(d, fs[2 * k + 1], fs[2 * k + 1].querySelector("li") ? 2 * k + 2 : 0);
    majBoutons(livre);
  }
  function majBoutons(livre) {
    const k = livre._planche, max = livre._feuilles.length / 2 - 1;
    livre.querySelector(".grimoire-tourner.precedent").hidden = k <= 0;
    livre.querySelector(".grimoire-tourner.suivant").hidden = k >= max;
  }
  // une page factice (copie) pour la feuille qui tourne
  function pageFactice(cote, feuille, numero) {
    const p = document.createElement("div");
    p.className = `grimoire-page ${cote} face`;
    const c = document.createElement("div");
    c.className = "grimoire-contenu";
    c.append(feuille.cloneNode(true));
    const n = document.createElement("p");
    n.className = "grimoire-folio";
    n.textContent = numero ? `— ${numero} —` : "";
    p.append(c, n);
    return p;
  }
  function tournerPage(livre, sens) {
    const fs = livre._feuilles;
    if (!fs || livre._tourne) return;
    const k = livre._planche, cible = k + sens;
    if (cible < 0 || cible > fs.length / 2 - 1) return;
    const [g, d] = livre.querySelectorAll(".grimoire-page");
    if (reduit || petitEcran()) { afficherPlanche(livre, cible); return; }
    livre._tourne = true;
    const conteneur = livre.querySelector(".grimoire-pages");
    const source = sens > 0 ? d : g;
    const num = (i) => (fs[i] && fs[i].querySelector("li") ? i + 1 : 0);
    // la feuille qui tourne : recto = la page qu'on quitte, verso = celle qui arrive de l'autre côté
    const feuille = document.createElement("div");
    feuille.className = "grimoire-tourne " + (sens > 0 ? "vers-gauche" : "vers-droite");
    Object.assign(feuille.style, { left: source.offsetLeft + "px", top: source.offsetTop + "px", width: source.offsetWidth + "px", height: source.offsetHeight + "px" });
    const recto = sens > 0 ? pageFactice("droite", fs[2 * k + 1], num(2 * k + 1)) : pageFactice("gauche", fs[2 * k], num(2 * k));
    const verso = sens > 0 ? pageFactice("gauche", fs[2 * cible], num(2 * cible)) : pageFactice("droite", fs[2 * cible + 1], num(2 * cible + 1));
    recto.classList.add("recto"); verso.classList.add("verso");
    const ombre = document.createElement("div");
    ombre.className = "grimoire-ombre-page";
    feuille.append(recto, verso);
    conteneur.append(feuille, ombre);
    // dessous : la page découverte reçoit déjà son nouveau contenu
    if (sens > 0) poser(d, fs[2 * cible + 1], num(2 * cible + 1)); else poser(g, fs[2 * cible], num(2 * cible));
    const angle = sens > 0 ? -180 : 180;
    const anim = feuille.animate(
      [{ transform: "perspective(2400px) rotateY(0deg)" }, { transform: `perspective(2400px) rotateY(${angle * 0.5}deg)`, offset: 0.5 }, { transform: `perspective(2400px) rotateY(${angle}deg)` }],
      { duration: 750, easing: "cubic-bezier(0.45, 0.05, 0.3, 1)" },
    );
    ombre.animate([{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 750 });
    anim.onfinish = () => {
      feuille.remove(); ombre.remove();
      afficherPlanche(livre, cible);
      livre._tourne = false;
    };
  }

  let grimoire = null;
  /** Construit le grimoire. eveil = true : couverture seule, en attente de l'éveil du démon. */
  function construireGrimoire({ maudit, eveil }) {
    const connus = lireDecouverts();
    const liste = maudit ? DEMONS : SORTS;
    const total = liste.length, n = liste.filter((s) => connus.includes(s.id)).length;
    const fond = document.createElement("div");
    fond.className = "grimoire-fond" + (maudit ? " maudit" : "");
    const livre = document.createElement("div");
    livre.className = "grimoire" + (maudit ? " maudit" : "") + (reduit ? " sans-anim" : "") + (eveil ? " eveil" : " ouvre");
    livre.setAttribute("role", "dialog");
    livre.setAttribute("aria-modal", "true");
    livre.setAttribute("aria-label", maudit ? "Grimoire maudit" : "Grimoire à quatre feuilles");
    livre.innerHTML = `
      <div class="grimoire-aura" aria-hidden="true"></div>
      <div class="grimoire-pages">
        <section class="grimoire-page gauche">
          <div class="grimoire-contenu">
            <header class="grimoire-tete">
              <p class="grimoire-sur"></p>
              <h2></h2>
              <div class="grimoire-jauge"><span style="width:${(n / total) * 100}%"></span></div>
              <p class="grimoire-compte">${n} / ${total}${n === total ? " — grimoire complet !" : ""}</p>
            </header>
          </div>
          <button type="button" class="grimoire-tourner precedent" aria-label="Page précédente">‹</button>
          <p class="grimoire-folio"></p>
        </section>
        <section class="grimoire-page droite">
          <div class="grimoire-contenu"></div>
          <button type="button" class="grimoire-tourner suivant" aria-label="Page suivante">›</button>
          <p class="grimoire-folio"></p>
        </section>
      </div>
      <div class="grimoire-couverture" aria-hidden="true">
        ${FISSURES}
        <div class="grimoire-embleme">${trefle(maudit)}</div>
        <p class="grimoire-titre"></p>
        <p class="grimoire-sous-titre"></p>
      </div>
      <button type="button" class="grimoire-fermer" aria-label="Fermer le grimoire">✕</button>`;
    remplirTextes(livre, maudit, n, total);
    livre._tete = livre.querySelector(".grimoire-tete");
    livre._liste = liste;
    livre.querySelector(".grimoire-tourner.precedent").addEventListener("click", () => tournerPage(livre, -1));
    livre.querySelector(".grimoire-tourner.suivant").addEventListener("click", () => tournerPage(livre, 1));
    return { fond, livre };
  }
  function remplirTextes(livre, maudit, n, total) {
    livre.querySelector(".grimoire-sur").textContent = maudit ? "Grimoire maudit" : "Grimoire à quatre feuilles";
    livre.querySelector(".grimoire-tete h2").textContent = maudit ? "Sorts démoniaques" : "Sorts découverts";
    livre.querySelector(".grimoire-titre").textContent = maudit ? "Grimoire" : "Grimoire";
    livre.querySelector(".grimoire-sous-titre").textContent = maudit ? `Cinquième feuille · ${n} / ${total}` : `${n} / ${total} sorts`;
  }
  function afficherGrimoire(g) {
    document.body.append(g.fond, g.livre);
    grimoire = g;
    paginer(g.livre);
    g.fond.addEventListener("click", fermerGrimoire);
    g.livre.querySelector(".grimoire-fermer").addEventListener("click", fermerGrimoire);
    document.addEventListener("keydown", echapGrimoire);
    g.livre.querySelector(".grimoire-fermer").focus({ preventScroll: true });
  }
  function ouvrirGrimoire() {
    if (grimoire) return;
    const maudit = estMaudit();
    const anime = !reduit && !petitEcran();
    const g = construireGrimoire({ maudit, eveil: anime });
    afficherGrimoire(g);
    if (anime) setTimeout(() => ouvrirLivre(g.livre), 420);
    if (window.Magie && !reduit) setTimeout(() => window.Magie.explosion(window.innerWidth / 2, window.innerHeight / 2, 40, maudit ? ["sang", "braise"] : ["or", "blanc", "etincelle"], 8), 500);
  }
  function echapGrimoire(e) {
    if (e.key === "Escape") fermerGrimoire();
    else if (grimoire && !grimoire.livre.classList.contains("eveil") && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      tournerPage(grimoire.livre, e.key === "ArrowRight" ? 1 : -1);
    }
  }
  function fermerGrimoire() {
    if (!grimoire) return;
    const { fond, livre } = grimoire;
    grimoire = null;
    document.removeEventListener("keydown", echapGrimoire);
    livre.classList.add("sortie");
    fond.classList.add("sortie");
    setTimeout(() => { livre.remove(); fond.remove(); }, reduit ? 0 : 420);
  }

  // ------------------------------------------------------------------ « diabolus » : la cinquième feuille
  // Espérance, Foi, Charité, Chance… et dans la cinquième feuille, le démon.
  let eveilEnCours = false;
  function diabolus() {
    if (eveilEnCours) return;
    if (estMaudit()) { benediction(); return; }
    eveilEnCours = true;
    fermerGrimoire();
    const g = construireGrimoire({ maudit: false, eveil: true });
    afficherGrimoire(g);
    const { livre, fond } = g;
    const texte = document.createElement("p");
    texte.className = "grimoire-murmure";
    livre.append(texte);
    const phrases = ["Espérance.", "Foi.", "Charité.", "Chance.", "Et dans la cinquième feuille…"];
    const etapes = reduit
      ? [[0, () => {}], [300, devenirMaudit], [600, ouvrir], [700, terminer]]
      : [
        [600, () => { livre.classList.add("trouble"); fond.classList.add("assombri"); }],
        ...phrases.map((p, i) => [700 + i * 650, () => { texte.textContent = p; texte.classList.remove("apparait"); void texte.offsetWidth; texte.classList.add("apparait"); }]),
        [3300, () => { livre.classList.add("pousse"); trembler(1200); pousserFeuille(livre); }],
        [4700, devenirMaudit],
        [6700, ouvrir],
        [8100, terminer],
      ];
    function devenirMaudit() {
      racine.classList.add("maudit");
      try { sessionStorage.setItem("grimoire-maudit", "1"); } catch (e) { /* rien */ }
      livre.classList.add("maudit");
      livre.classList.remove("pousse", "trouble"); // la couverture devient du vieux cuir noir
      fond.classList.add("maudit");
      texte.textContent = "…réside le démon.";
      texte.classList.add("demon");
      if (window.Magie && !reduit) {
        window.Magie.onde(window.innerWidth / 2, window.innerHeight / 2, "sang");
        window.Magie.explosion(window.innerWidth / 2, window.innerHeight / 2, 80, ["sang", "braise"], 12);
      }
      trembler(700);
      const connus = lireDecouverts();
      remplirTextes(livre, true, DEMONS.filter((s) => connus.includes(s.id)).length, DEMONS.length);
      livre._liste = DEMONS;
      paginer(livre);
      livre.querySelector(".grimoire-compte").textContent = `${DEMONS.filter((s) => connus.includes(s.id)).length} / ${DEMONS.length}`;
      livre.querySelector(".grimoire-jauge span").style.width = `${(DEMONS.filter((s) => connus.includes(s.id)).length / DEMONS.length) * 100}%`;
    }
    function ouvrir() { texte.classList.add("sortie"); ouvrirLivre(livre); }
    function terminer() { texte.remove(); eveilEnCours = false; notifier("Le grimoire est devenu maudit : seuls les sorts démoniaques répondent désormais. Retapez « diabolus » pour le refermer.", "ombre"); }
    etapes.forEach(([t, f]) => setTimeout(f, t));
  }
  // ------------------------------------------------------------------ « diabolus » retapé : la bénédiction
  // Une lumière descend sur le grimoire maudit, la cinquième feuille se flétrit et tombe en cendres,
  // les quatre autres reprennent leur place et leur couleur d'or.
  function benediction() {
    eveilEnCours = true;
    fermerGrimoire();
    const g = construireGrimoire({ maudit: true, eveil: true });
    afficherGrimoire(g);
    const { livre, fond } = g;
    const texte = document.createElement("p");
    texte.className = "grimoire-murmure demon";
    texte.textContent = "…réside le démon.";
    const rayon = document.createElement("div");
    rayon.className = "grimoire-rayon";
    rayon.setAttribute("aria-hidden", "true");
    livre.append(rayon, texte);
    const dire = (phrase, classe = "") => {
      texte.className = "grimoire-murmure " + classe;
      texte.textContent = phrase;
      void texte.offsetWidth;
      texte.classList.add("apparait");
    };
    const feuilles = () => livre.querySelectorAll(".trefle .feuille");
    function fletrir() {
      livre.classList.add("fletrit");
      const cinquieme = livre.querySelector(".trefle .cinquieme");
      if (cinquieme) cinquieme.style.transform = `rotate(${ANGLES_5[4] + 40}deg) scale(0)`;
      // cendres qui tombent de la feuille
      const embleme = livre.querySelector(".grimoire-embleme");
      for (let i = 0; i < 16; i++) {
        const c = document.createElement("span");
        c.className = "cendre";
        c.style.left = `${alea(15, 55)}%`;
        c.style.top = `${alea(55, 80)}%`;
        c.style.animationDelay = `${alea(0, 0.9)}s`;
        c.style.setProperty("--derive", `${alea(-40, 40)}px`);
        embleme.append(c);
      }
    }
    function replacer() {
      livre.classList.remove("maudit");
      fond.classList.remove("maudit");
      feuilles().forEach((f, i) => { if (i < 4) f.style.transform = `rotate(${ANGLES_4[i]}deg) scale(1)`; });
    }
    function purifier() {
      racine.classList.remove("maudit");
      try { sessionStorage.removeItem("grimoire-maudit"); } catch (e) { /* rien */ }
      if (racine.classList.contains("enfer") && window.EasterEggs) window.EasterEggs.basculerTheme("enfer");
      livre.classList.add("purifie");
      fond.classList.remove("assombri");
      fond.classList.add("beni");
      dire("Le grimoire retrouve ses quatre feuilles.", "beni");
      if (window.Magie && !reduit) {
        window.Magie.onde(window.innerWidth / 2, window.innerHeight / 2, "or");
        window.Magie.explosion(window.innerWidth / 2, window.innerHeight / 2, 70, ["or", "blanc", "etincelle"], 11);
      }
      // les pages redeviennent celles du grimoire à quatre feuilles
      const connus = lireDecouverts();
      const n = SORTS.filter((s) => connus.includes(s.id)).length;
      remplirTextes(livre, false, n, SORTS.length);
      livre.querySelector(".grimoire-compte").textContent = `${n} / ${SORTS.length}`;
      livre.querySelector(".grimoire-jauge span").style.width = `${(n / SORTS.length) * 100}%`;
      livre._liste = SORTS;
      paginer(livre);
    }
    function ouvrir() { texte.classList.add("sortie"); rayon.classList.add("sortie"); ouvrirLivre(livre); }
    function terminer() { texte.remove(); rayon.remove(); eveilEnCours = false; notifier("La cinquième feuille s'est flétrie : le grimoire à quatre feuilles est de retour."); }
    const etapes = reduit
      ? [[200, fletrir], [300, replacer], [400, purifier], [700, ouvrir], [800, terminer]]
      : [
        [500, () => { livre.classList.add("benediction"); fond.classList.add("beni-debut"); dire("Que la lumière descende sur ce grimoire…", "beni"); }],
        [2000, () => dire("Espérance. Foi. Charité. Chance.", "beni")],
        [2700, () => { fletrir(); dire("La cinquième feuille se flétrit…", "beni"); }],
        [4300, replacer],
        [5400, purifier],
        [6700, ouvrir],
        [8100, terminer],
      ];
    etapes.forEach(([t, f]) => setTimeout(f, t));
  }

  function pousserFeuille(livre) {
    const feuilles = livre.querySelectorAll(".trefle .feuille");
    feuilles.forEach((f, i) => { f.style.transform = `rotate(${ANGLES_5[i]}deg) scale(1)`; });
  }

  // ------------------------------------------------------------------ bannière des sorts démoniaques
  function banniere(nom) {
    const b = document.createElement("div");
    b.className = "banniere-demon";
    b.setAttribute("aria-hidden", "true");
    b.textContent = nom;
    document.body.append(b);
    setTimeout(() => b.remove(), 2200);
  }

  // ------------------------------------------------------------------ LEVITAS : antigravité
  // Tous les éléments décollent et flottent ; on peut les attraper et les lancer à la souris.
  // Retaper « levitas » (ou Échap) rétablit la gravité : tout retombe à sa place.
  let levitation = null;
  function levitas() {
    if (levitation) { levitation.arreter(); return; }
    if (reduit) { notifier("Vous vous sentez plus léger… mais rien ne décolle (animations réduites)."); return; }
    const pris = prendre(leger() ? 150 : 400); // toute la page, pas seulement l'écran
    // limites : toute la page (largeur et hauteur du document), pas la fenêtre
    const largeurDoc = document.documentElement.clientWidth;
    const hauteurDoc = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    const corps = pris.map(({ el, avant }) => {
      const r = el.getBoundingClientRect();
      el.classList.add("flottant");
      return {
        el, avant, r, gx: r.left + window.scrollX, gy: r.top + window.scrollY,
        x: 0, y: 0, vx: alea(-12, 12), vy: alea(-40, -10), rot: 0, vrot: alea(-8, 8),
        haut: alea(-70, -15), phase: alea(0, Math.PI * 2), ampl: alea(4, 10), saisi: false,
      };
    });
    const parEl = new Map(corps.map((c) => [c.el, c]));
    racine.classList.add("levitation");
    let saisie = null, bouge = 0, fin = null, actif = true, dessus = 60;

    function trouver(cible) {
      for (let n = cible; n && n !== document.body; n = n.parentElement) if (parEl.has(n)) return parEl.get(n);
      return null;
    }
    function presser(e) {
      if (fin || e.button !== 0) return;
      const c = trouver(e.target);
      if (!c) return;
      e.preventDefault();
      saisie = { c, dx: e.clientX - c.x, dy: e.clientY - c.y, px: e.clientX, py: e.clientY, t: performance.now() };
      c.saisi = true; c.vx = 0; c.vy = 0;
      c.el.classList.add("saisi");
      // l'élément attrapé passe au premier plan (et y reste une fois lâché)
      if (getComputedStyle(c.el).position === "static") c.el.style.position = "relative";
      c.el.style.zIndex = String(++dessus);
      bouge = 0;
    }
    function glisser(e) {
      if (!saisie) return;
      const c = saisie.c, maintenant = performance.now();
      const dt = Math.max(1, maintenant - saisie.t) / 1000;
      const nx = e.clientX - saisie.dx, ny = e.clientY - saisie.dy;
      bouge += Math.hypot(e.clientX - saisie.px, e.clientY - saisie.py);
      // la vitesse du geste sert à lancer l'élément quand on le lâche
      c.vx = c.vx * 0.5 + ((nx - c.x) / dt) * 0.5;
      c.vy = c.vy * 0.5 + ((ny - c.y) / dt) * 0.5;
      c.x = nx; c.y = ny;
      saisie.px = e.clientX; saisie.py = e.clientY; saisie.t = maintenant;
    }
    // en faisant défiler la page avec un élément en main, il reste sous le curseur
    let defil = window.scrollY;
    function defiler() {
      const d = window.scrollY - defil;
      defil = window.scrollY;
      if (saisie) { saisie.c.y += d; saisie.dy -= d; }
    }
    function lacher() {
      if (!saisie) return;
      const c = saisie.c;
      c.saisi = false;
      c.el.classList.remove("saisi");
      c.vrot += c.vx * 0.02;
      saisie = null;
    }
    // un élément qu'on vient de déplacer ne déclenche pas son lien ou son bouton
    function clic(e) { if (bouge > 4 && trouver(e.target)) { e.preventDefault(); e.stopPropagation(); bouge = 0; } }
    function echap(e) { if (e.key === "Escape") arreter(); }
    document.addEventListener("pointerdown", presser, true);
    window.addEventListener("pointermove", glisser, true);
    window.addEventListener("pointerup", lacher, true);
    window.addEventListener("pointercancel", lacher, true);
    document.addEventListener("click", clic, true);
    document.addEventListener("keydown", echap);
    window.addEventListener("scroll", defiler, { passive: true });

    let prec = performance.now(), t = 0;
    function image(n) {
      const dt = Math.min(0.05, (n - prec) / 1000);
      prec = n; t += dt;
      const dec = lisse(t / 1.2); // décollage progressif
      // élément tenu près du haut ou du bas de l'écran : la page défile pour l'emmener plus loin
      if (saisie && !fin) {
        const bord = 70, y = saisie.py;
        if (y < bord) window.scrollBy(0, -Math.ceil((bord - y) * 0.35));
        else if (y > window.innerHeight - bord) window.scrollBy(0, Math.ceil((y - window.innerHeight + bord) * 0.35));
      }
      for (const c of corps) {
        if (c.saisi) { c.rot *= 0.9; }
        else if (fin) {
          // la gravité revient : chaque élément retombe à sa place avec un petit rebond
          const k = Math.min(1, (n - fin) / 900);
          c.vx += (-c.x * 60 - c.vx * 9) * dt;
          c.vy += (-c.y * 60 - c.vy * 9) * dt + 900 * dt * (1 - k);
          c.vrot += (-c.rot * 40 - c.vrot * 8) * dt;
        } else {
          // flottement : on remonte doucement vers sa hauteur de vol en ondulant, l'air freine
          const cible = c.haut * dec + Math.sin(t * 1.3 + c.phase) * c.ampl;
          c.vy += (cible - c.y) * 1.6 * dt * (Math.abs(c.vx) + Math.abs(c.vy) < 60 ? 1 : 0.15);
          c.vx *= Math.pow(0.55, dt); c.vy *= Math.pow(0.55, dt);
          c.vrot += (Math.sin(t * 0.9 + c.phase) * 4 - c.rot * 0.6) * dt;
          c.vrot *= Math.pow(0.6, dt);
        }
        if (!c.saisi) { c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vrot * dt; }
        // rebond sur les bords de la page entière (on peut emmener un élément n'importe où en faisant défiler)
        if (!fin) {
          const minX = -c.gx, maxX = largeurDoc - c.gx - c.r.width, minY = -c.gy, maxY = hauteurDoc - c.gy - c.r.height;
          if (maxX > minX) {
            if (c.x < minX) { c.x = minX; c.vx = Math.abs(c.vx) * 0.6; }
            if (c.x > maxX) { c.x = maxX; c.vx = -Math.abs(c.vx) * 0.6; }
          }
          if (maxY > minY) {
            if (c.y < minY) { c.y = minY; c.vy = Math.abs(c.vy) * 0.6; }
            if (c.y > maxY) { c.y = maxY; c.vy = -Math.abs(c.vy) * 0.6; }
          }
        }
        c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px) rotate(${c.rot.toFixed(2)}deg)`;
      }
      if (fin && n - fin > 1500) { terminer(); return; }
      if (actif) requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
    const minuteur = setTimeout(arreter, 90000);

    function arreter() {
      if (fin) return;
      lacher();
      fin = performance.now();
      racine.classList.remove("levitation");
      trembler(250);
    }
    function terminer() {
      actif = false;
      clearTimeout(minuteur);
      document.removeEventListener("pointerdown", presser, true);
      window.removeEventListener("pointermove", glisser, true);
      window.removeEventListener("pointerup", lacher, true);
      window.removeEventListener("pointercancel", lacher, true);
      document.removeEventListener("keydown", echap);
      window.removeEventListener("scroll", defiler);
      setTimeout(() => document.removeEventListener("click", clic, true), 50);
      corps.forEach((c) => c.el.classList.remove("flottant", "saisi"));
      rendre(pris);
      levitation = null;
      notifier("La gravité est revenue.");
    }
    levitation = { arreter };
    notifier("Plus rien ne pèse : attrapez les éléments à la souris. Retapez « levitas » pour rétablir la gravité.");
  }

  // ------------------------------------------------------------------ modes qui restent (police, textes…)
  // Comme les thèmes (arise, void…), certains sorts changent le site jusqu'à ce qu'on les retape,
  // même en changeant de page (sessionStorage « modes »). Chronos les annule tous.
  const MODES = {};
  function lireModes() { try { return JSON.parse(sessionStorage.getItem("modes")) || []; } catch (e) { return []; } }
  function ecrireModes(l) { try { sessionStorage.setItem("modes", JSON.stringify(l)); } catch (e) { /* rien */ } }
  /** Déclare un mode { activer(restauration), desactiver(), exclut: [...] } et le remet s'il était actif. */
  function enregistrerMode(nom, mode) {
    MODES[nom] = mode;
    if (lireModes().includes(nom)) mode.activer(true);
  }
  function desactiverMode(nom) {
    const l = lireModes();
    if (!l.includes(nom)) return;
    if (MODES[nom]) MODES[nom].desactiver();
    ecrireModes(l.filter((x) => x !== nom));
  }
  /** Active le mode, ou le retire s'il est déjà actif. Renvoie true s'il vient d'être activé. */
  function basculerMode(nom) {
    if (lireModes().includes(nom)) { desactiverMode(nom); return false; }
    (MODES[nom].exclut || []).forEach(desactiverMode);
    MODES[nom].activer(false);
    ecrireModes([...lireModes(), nom]);
    return true;
  }
  /** Chronos : tout ce qui a modifié le site revient à l'état d'origine. Renvoie true si quelque chose a changé. */
  function toutRetablir() {
    let change = false;
    lireModes().forEach((m) => { desactiverMode(m); change = true; });
    if (levitation) { levitation.arreter(); change = true; }
    const eggs = window.EasterEggs;
    if (eggs && eggs.effacerTheme && eggs.effacerTheme()) change = true;
    return change;
  }

  // ------------------------------------------------------------------ point d'entrée
  const ACTIONS = { overdrive, umbra, fulgur, zephyr, terra, void: voidSort, chronos, levitas, aqua };
  const ACTIONS_DEMONS = {}; // remplies par assets/js/demons.js
  const ACTIONS_AILLEURS = {}; // remplies par assets/js/ailleurs.js
  const ANCIENS = { ignis: "ignis", glacies: "glacies", arise: "domaine", surcharge: "surcharge" };
  function lancerSort(id) {
    // un même mot peut avoir deux sorts (« noelle ») : le grimoire maudit prend sa propre version
    if (estMaudit()) id = (DEMONS.find((s) => s.mot === id) || { id }).id;
    const demon = DEMONS.some((s) => s.id === id);
    const normal = SORTS.some((s) => s.id === id);
    if (!demon && !normal) return false;
    // chaque grimoire refuse les sorts de l'autre
    if (demon && !estMaudit()) { notifier("Rien ne se passe… ce sort ne répond qu'à un grimoire maudit."); return false; }
    if (normal && estMaudit()) { notifier("Le grimoire maudit refuse ce sort.", "ombre"); return false; }
    if (demon) {
      const action = ACTIONS_DEMONS[id] || ACTIONS_AILLEURS[id];
      if (!action) return false;
      // le nom en grand au milieu de l'écran : seulement pour les sorts les plus spectaculaires (banniere: true)
      const sort = DEMONS.find((s) => s.id === id);
      if (sort.banniere) banniere(sort.nom);
      action();
      decouvrir(id);
      return true;
    }
    const action = ACTIONS[id] || ACTIONS_AILLEURS[id];
    if (action) { action(); decouvrir(id); return true; }
    if (ANCIENS[id] && window.EasterEggs && window.EasterEggs[ANCIENS[id]]) { window.EasterEggs[ANCIENS[id]](); decouvrir(id); return true; }
    return false;
  }
  /** Code Konami : surcharge de mana, ou sceau du démon si le grimoire est maudit. */
  function konami() { return lancerSort(estMaudit() ? "sigillum" : "surcharge"); }
  function enregistrerDemons(actions) { Object.assign(ACTIONS_DEMONS, actions); }
  function enregistrerAilleurs(actions) { Object.assign(ACTIONS_AILLEURS, actions); }

  boutonBravo();
  window.Sorts = {
    lancer: lancerSort, konami, enregistrerMode, basculerMode, toutRetablir, decouvrir, ouvrirGrimoire, diabolus, enregistrerDemons, enregistrerAilleurs, estMaudit,
    liste: SORTS, demons: DEMONS,
    outils: { toile, boucle, unique, trembler, souris, leger, alea, lisse, elementsVisibles, prendre, rendre, notifier },
  };
})();
