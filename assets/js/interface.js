/* ==========================================================================
   interface.js — comportements de l'interface :
   apparitions au défilement, notifications, machine à écrire,
   compteurs, barre de mana, menu mobile, compétences dépliables,
   transition entre les pages et visionneuse d'images.
   ========================================================================== */
(function () {
  "use strict";

  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, racine = document) => racine.querySelector(sel);
  const $$ = (sel, racine = document) => Array.from(racine.querySelectorAll(sel));

  // sessionStorage peut être bloqué (navigation privée stricte) : on protège les accès
  const memoire = {
    lire(cle) { try { return sessionStorage.getItem(cle); } catch (e) { return null; } },
    ecrire(cle, val) { try { sessionStorage.setItem(cle, val); } catch (e) { /* rien */ } },
    effacer(cle) { try { sessionStorage.removeItem(cle); } catch (e) { /* rien */ } },
  };

  // ------------------------------------------------------------------ notifications
  const zoneNotifs = $(".notifications");
  function notifier(texte, type = "", duree = 4200) {
    if (!zoneNotifs) return;
    const n = document.createElement("div");
    n.className = "notif " + type;
    n.innerHTML = '<span class="notif-icone">i</span><div></div>';
    n.querySelector("div").append(document.createTextNode(texte));
    zoneNotifs.append(n);
    while (zoneNotifs.children.length > 3) zoneNotifs.firstElementChild.remove();
    setTimeout(() => {
      n.classList.add("sortie");
      n.addEventListener("animationend", () => n.remove(), { once: true });
    }, duree);
  }
  window.notifier = notifier;

  // ------------------------------------------------------------------ machine à écrire
  function ecrire(el) {
    const texte = el.dataset.ecrire || "";
    if (reduit) { el.textContent = texte; return Promise.resolve(); }
    el.textContent = "";
    el.classList.add("ecriture");
    return new Promise((fini) => {
      let i = 0;
      const id = setInterval(() => {
        el.textContent = texte.slice(0, ++i);
        if (i >= texte.length) {
          clearInterval(id);
          setTimeout(() => { el.classList.remove("ecriture"); fini(); }, 900);
        }
      }, 38);
    });
  }

  // ------------------------------------------------------------------ compteurs
  function compter(el) {
    const cible = parseInt(el.dataset.compteur, 10) || 0;
    const prefixe = el.dataset.prefixe || "";
    if (reduit) { el.textContent = prefixe + cible; return; }
    const debut = performance.now(), duree = 1400;
    (function pas(t) {
      const p = Math.min((t - debut) / duree, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = prefixe + Math.round(cible * ease);
      if (p < 1) requestAnimationFrame(pas);
    })(debut);
  }

  // ------------------------------------------------------------------ glitch
  function glitch(el) {
    if (reduit || !el) return;
    el.classList.remove("glitch");
    void el.offsetWidth; // relance l'animation
    el.classList.add("glitch");
    setTimeout(() => el.classList.remove("glitch"), 400);
  }

  // ------------------------------------------------------------------ apparitions au défilement
  const observateur = new IntersectionObserver((entrees) => {
    for (const entree of entrees) {
      if (!entree.isIntersecting) continue;
      const el = entree.target;
      el.classList.add("visible");
      $$("[data-compteur]", el).forEach(compter);
      if (el.matches("[data-compteur]")) compter(el);
      if (el.classList.contains("titre-section")) glitch($("h2", el));
      observateur.unobserve(el);
    }
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  // petit décalage entre les éléments d'une même grille (effet cascade)
  $$(".apparition").forEach((el) => {
    const freres = el.parentElement ? $$(":scope > .apparition", el.parentElement) : [];
    const rang = freres.indexOf(el);
    if (rang > 0 && freres.length > 1) el.style.transitionDelay = Math.min(rang, 8) * 90 + "ms";
    observateur.observe(el);
  });

  // ------------------------------------------------------------------ barre de mana + lien actif
  const barre = $(".barre-mp-remplie");
  const liens = $$(".menu a[href*='#']");
  const sections = liens
    .map((a) => document.getElementById(a.getAttribute("href").split("#")[1]))
    .filter(Boolean);

  function auDefilement() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? window.scrollY / max : 0;
    if (barre) barre.style.transform = `scaleX(${p})`;

    if (sections.length && document.body.contains(sections[0])) {
      let courante = null;
      for (const s of sections) if (s.getBoundingClientRect().top < window.innerHeight * 0.4) courante = s;
      liens.forEach((a) => a.classList.toggle("actif", courante && a.getAttribute("href").endsWith("#" + courante.id)));
    }
  }
  let attente = false;
  window.addEventListener("scroll", () => {
    if (attente) return;
    attente = true;
    requestAnimationFrame(() => { auDefilement(); attente = false; });
  }, { passive: true });
  auDefilement();

  // ------------------------------------------------------------------ menu mobile
  const burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", () => {
      const ouvert = menu.classList.toggle("ouvert");
      burger.setAttribute("aria-expanded", String(ouvert));
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", () => {
      menu.classList.remove("ouvert");
      burger.setAttribute("aria-expanded", "false");
    }));
  }

  // ------------------------------------------------------------------ compétences dépliables
  const couleursElements = { feu: ["blanc", "violet"], foudre: ["blanc", "cyan"], glace: ["cyan", "blanc"], ombre: ["violet", "bleu"] };
  $$(".competence-entete").forEach((bouton) => {
    bouton.addEventListener("click", () => {
      const carte = bouton.closest(".competence");
      const ouverte = carte.classList.toggle("ouverte");
      bouton.setAttribute("aria-expanded", String(ouverte));
      if (ouverte && window.Magie && !reduit) {
        const r = $(".competence-rune", carte).getBoundingClientRect();
        const el = (carte.className.match(/element-(\w+)/) || [])[1];
        window.Magie.explosion(r.left + r.width / 2, r.top + r.height / 2, 22, couleursElements[el] || ["cyan"], 5);
      }
    });
  });

  // ------------------------------------------------------------------ transition entre les pages (mosaïque)
  // Des tuiles sombres recouvrent l'écran en cascade depuis le point du clic,
  // puis se retirent depuis le centre à l'arrivée sur la nouvelle page.
  const transition = $(".page-transition");
  const DUREE_TUILE = 450, ETALEMENT = 380;

  function preparerTuiles(x, y) {
    const taille = window.innerWidth < 600 ? 60 : 90;
    const colonnes = Math.ceil(window.innerWidth / taille);
    const lignes = Math.ceil(window.innerHeight / taille);
    transition.style.setProperty("--colonnes", colonnes);
    transition.textContent = "";
    const l = window.innerWidth / colonnes, h = window.innerHeight / lignes;
    const max = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const fragment = document.createDocumentFragment();
    for (let j = 0; j < lignes; j++) {
      for (let i = 0; i < colonnes; i++) {
        const t = document.createElement("div");
        t.className = "tuile";
        const d = Math.hypot((i + 0.5) * l - x, (j + 0.5) * h - y) / max;
        t.style.setProperty("--delai", Math.round(d * ETALEMENT + Math.random() * 60) + "ms");
        fragment.append(t);
      }
    }
    transition.append(fragment);
  }

  // Arrivée sur la page : l'écran est déjà couvert (classe posée dans le <head>), on découvre
  if (transition && document.documentElement.classList.contains("arrivee")) {
    memoire.effacer("transition");
    preparerTuiles(window.innerWidth / 2, window.innerHeight / 2);
    transition.classList.add("prete", "ouverture");
    setTimeout(() => {
      document.documentElement.classList.remove("arrivee");
      transition.classList.remove("prete", "ouverture");
      transition.textContent = "";
    }, ETALEMENT + DUREE_TUILE + 120);
  }

  $$("[data-portail]").forEach((lien) => {
    lien.addEventListener("click", (e) => {
      if (reduit || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0 || !transition) return;
      e.preventDefault();
      const carte = lien.closest(".portail");
      if (carte) {
        carte.classList.add("choisi");
        carte.parentElement.classList.add("selection");
      }
      preparerTuiles(e.clientX, e.clientY);
      // laisse le temps à la carte de s'avancer avant de recouvrir l'écran
      setTimeout(() => transition.classList.add("fermeture"), carte ? 180 : 0);
      memoire.ecrire("transition", "1");
      setTimeout(() => { window.location.href = lien.href; }, (carte ? 180 : 0) + ETALEMENT + DUREE_TUILE);
    });
  });

  // retour arrière du navigateur : on remet la page dans son état normal
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted || !transition) return;
    transition.className = "page-transition";
    transition.textContent = "";
    document.documentElement.classList.remove("arrivee");
    $$(".selection").forEach((el) => el.classList.remove("selection"));
    $$(".choisi").forEach((el) => el.classList.remove("choisi"));
  });

  // ------------------------------------------------------------------ visionneuse d'images
  const visionneuse = $(".visionneuse");
  if (visionneuse) {
    const img = $("img", visionneuse);
    const fermer = () => { visionneuse.hidden = true; img.src = ""; };
    $$("[data-agrandir]").forEach((el) => {
      el.addEventListener("click", () => {
        img.src = el.currentSrc || el.src;
        img.alt = el.alt;
        img.classList.toggle("pixel", el.classList.contains("pixel"));
        visionneuse.hidden = false;
      });
    });
    visionneuse.addEventListener("click", fermer);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !visionneuse.hidden) fermer(); });
  }

  // ------------------------------------------------------------------ fiches des cartes (page Motrilem)
  // Un clic sur une carte l'agrandit jusqu'au centre de l'écran : sprite en grand + description détaillée.
  (function () {
    const cartes = $$(".carte-fiche");
    if (!cartes.length) return;
    const DUREE = reduit ? 0 : 380;
    let ouverte = null;

    // Agrandit un sprite (image ou planche animée) pour qu'il tienne dans environ hMax × lMax pixels
    function agrandir(el, hMax, lMax) {
      const pixel = el.classList.contains("pixel") || el.classList.contains("sprite-anime");
      let l, h;
      if (el.classList.contains("sprite-anime")) { l = +el.dataset.l; h = +el.dataset.h; }
      else { l = el.naturalWidth || el.width; h = el.naturalHeight || el.height; }
      if (!l || !h) return;
      let k = Math.min(hMax / h, lMax / l, 8);
      if (pixel && k > 1) k = Math.floor(k); // facteur entier : pixels bien nets
      el.style.width = Math.round(l * k) + "px";
      el.style.height = Math.round(h * k) + "px";
      el.removeAttribute("width");
    }

    function ouvrir(carte) {
      if (ouverte) return;
      const detail = $(".carte-detail", carte);
      const depart = carte.getBoundingClientRect();
      const petit = window.innerWidth < 700;

      const fond = document.createElement("div");
      fond.className = "fiche-fond";
      const fiche = document.createElement("div");
      fiche.className = "fiche";
      fiche.setAttribute("role", "dialog");
      fiche.setAttribute("aria-modal", "true");
      fiche.setAttribute("aria-label", $("h3", carte).textContent);
      fiche.innerHTML = '<button class="fiche-fermer" aria-label="Fermer">✕</button><div class="fiche-visuel"></div><div class="fiche-texte"></div>';

      // visuel : copie des sprites de la carte, agrandis
      const visuel = $(".fiche-visuel", fiche);
      const sprites = $$(":scope > img, :scope > .sprite-anime, :scope > .duo-sprites", carte);
      sprites.forEach((sp) => {
        const copie = sp.cloneNode(true);
        visuel.append(copie);
        const cibles = copie.classList.contains("duo-sprites") ? $$("img", copie) : [copie];
        cibles.forEach((c) => agrandir(c, petit ? 170 : (cibles.length > 1 ? 210 : 280), petit ? 260 : (cibles.length > 1 ? 170 : 340)));
      });

      // texte : étiquette, titre, résumé de la carte, puis le détail
      const texte = $(".fiche-texte", fiche);
      const etiquette = document.createElement("span");
      etiquette.className = "fiche-etiquette" + (detail.dataset.etiquette === "Sketch design" ? " sketch" : "");
      etiquette.textContent = detail.dataset.etiquette;
      const titre = document.createElement("h3");
      titre.textContent = $("h3", carte).textContent;
      const resume = $(":scope > p", carte);
      texte.append(etiquette, titre);
      if (resume) { const r = resume.cloneNode(true); r.className = "fiche-resume"; texte.append(r); }
      $$(":scope > *", detail).forEach((n) => texte.append(n.cloneNode(true)));

      document.body.append(fond, fiche);
      document.documentElement.classList.add("fiche-active");

      // FLIP : on part de la place exacte de la carte et on grandit jusqu'à la position finale
      const arrivee = fiche.getBoundingClientRect();
      const depuis = `translate(${depart.left - arrivee.left}px, ${depart.top - arrivee.top}px) scale(${depart.width / arrivee.width}, ${depart.height / arrivee.height})`;
      fiche.style.transformOrigin = "0 0";
      fiche.style.transform = depuis;
      carte.classList.add("carte-source");
      void fiche.offsetWidth;
      fiche.style.transition = `transform ${DUREE}ms cubic-bezier(0.2, 0.8, 0.2, 1)`;
      fiche.style.transform = "none";
      fond.classList.add("visible");
      setTimeout(() => fiche.classList.add("contenu-visible"), DUREE * 0.55);

      ouverte = { carte, fond, fiche, depuis };
      fond.addEventListener("click", fermer);
      $(".fiche-fermer", fiche).addEventListener("click", fermer);
      $(".fiche-fermer", fiche).focus({ preventScroll: true });
    }

    function fermer() {
      if (!ouverte) return;
      const { carte, fond, fiche, depuis } = ouverte;
      ouverte = null;
      fiche.classList.remove("contenu-visible");
      fiche.style.transition = `transform ${DUREE * 0.8}ms cubic-bezier(0.6, 0, 0.8, 0.4)`;
      fiche.style.transform = depuis;
      fond.classList.remove("visible");
      setTimeout(() => {
        fiche.remove(); fond.remove();
        carte.classList.remove("carte-source");
        document.documentElement.classList.remove("fiche-active");
        carte.focus({ preventScroll: true });
      }, DUREE * 0.8);
    }

    cartes.forEach((carte) => {
      carte.addEventListener("click", () => ouvrir(carte));
      carte.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(carte); }
      });
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(); });
  })();

  // ------------------------------------------------------------------ inclinaison 3D des portails
  if (!reduit && window.matchMedia("(pointer: fine)").matches) {
    $$(".portail-lien").forEach((carte) => {
      carte.addEventListener("pointermove", (e) => {
        const r = carte.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        carte.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
      });
      carte.addEventListener("pointerleave", () => { carte.style.transform = ""; });
    });
  }

  // ------------------------------------------------------------------ easter eggs
  // Taper au clavier (en dehors des champs du formulaire) :
  //   « arise »  -> Domaine du Monarque : tout le site passe au violet (retaper pour en sortir)
  //   Code Konami (↑ ↑ ↓ ↓ ← → ← → B A) -> surcharge de mana
  //   Les autres sorts et le grimoire (« spellbook ») sont dans assets/js/sorts.js
  (function () {
    const racine = document.documentElement;
    const THEMES = ["monarque", "neant", "enfer", "emeraude", "rose", "ambre", "noel", "halloween", "paques"];
    const THEMES_SORTS = ["monarque", "neant", "enfer"]; // ceux qui viennent d'un sort (arise, void, sanguis)
    let saisie = "";
    let konami = [];
    const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

    // Thèmes de couleur ----------------------------------------------------
    const voile = document.createElement("div");
    voile.className = "voile-theme";
    voile.setAttribute("aria-hidden", "true");
    document.body.append(voile);
    const themeActuel = () => THEMES.find((t) => racine.classList.contains(t)) || null;
    if (window.Magie) window.Magie.theme(themeActuel());

    /** Active un thème (ou l'enlève s'il est déjà actif). Renvoie true s'il vient d'être activé. */
    function basculerTheme(nom) {
      const actif = themeActuel() !== nom;
      racine.classList.add("theme-transition");
      THEMES.forEach((t) => racine.classList.remove(t));
      if (actif) racine.classList.add(nom);
      // « aucun » et pas rien : sinon le thème de saison (décembre, octobre) reviendrait à la page suivante
      memoire.ecrire("theme", actif ? nom : "aucun");
      if (window.Magie) window.Magie.theme(actif ? nom : null);
      setTimeout(() => racine.classList.remove("theme-transition"), 1400);
      animerFantomes(); // ne fait rien si ce n'est pas Halloween
      return actif;
    }

    /** Retire le thème venu d'un sort (chronos). Un thème choisi dans les paramètres reste. Renvoie true s'il y en avait un. */
    function effacerTheme() {
      const t = themeActuel();
      if (!THEMES_SORTS.includes(t)) return false;
      basculerTheme(t);
      return true;
    }

    // Thèmes de saison : un décor affiché seulement quand la classe du thème est sur <html> (voir style.css).
    //   Noël : neige derrière le contenu, et un traîneau qui passe de temps en temps.
    //   Halloween : citrouilles et bougies devant le contenu (sans bloquer les clics), fantômes qui errent sur la page.
    //   Pâques : des œufs cachés dans la page ; un clic en ouvre un et donne une info.
    // En décembre et en octobre, le thème de saison se met tout seul (script en tête de page, haut.php).
    const CITROUILLE = `<svg viewBox="0 0 100 90" aria-hidden="true"><ellipse cx="30" cy="56" rx="22" ry="30" fill="#d9650a"/><ellipse cx="70" cy="56" rx="22" ry="30" fill="#d9650a"/><ellipse cx="50" cy="56" rx="25" ry="32" fill="#ff8c1a"/><path d="M47 25 Q45 12 54 5 L58 9 Q52 14 53 25 Z" fill="#4f6f25"/><g class="visage"><path d="M29 47 L41 47 L35 37 Z M59 47 L71 47 L65 37 Z M46 57 L54 57 L50 50 Z M27 64 L35 70 L42 64 L50 71 L58 64 L65 70 L73 64 Q50 84 27 64 Z"/></g></svg>`;
    const TRAINEAU = `<svg viewBox="0 0 280 80" aria-hidden="true">
      <path d="M40 22 Q100 30 168 46" stroke="#d6b27a" stroke-width="1.5" fill="none"/>
      ${[0, 46, 92].map((x, i) => `<g transform="translate(${x} ${i % 2 ? 4 : 0})">
        <ellipse cx="24" cy="20" rx="13" ry="6.5" fill="#8b5a2b"/>
        <path d="M13 18 L8 10 L2 10 L1 13 L7 14 L12 21 Z" fill="#8b5a2b"/>
        <path d="M7 10 L5 3 M5.5 5 L2.5 3.5 M8.5 10 L11 3 M10 5.5 L13.5 4.5" stroke="#e2c08f" stroke-width="1.4" fill="none"/>
        <path d="M16 24 L11 31 M19 25 L18 32 M30 24 L35 30 M33 23 L39 27" stroke="#5c3a1a" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="1.8" cy="11.8" r="1.9" fill="${i === 0 ? "#ff3b3b" : "#3b2412"}"/></g>`).join("")}
      <circle cx="232" cy="30" r="15" fill="#7a4a24"/><rect x="214" y="30" width="12" height="11" fill="#2fbf71"/><rect x="236" y="34" width="11" height="9" fill="#3d8bff"/>
      <path d="M163 40 L236 40 Q252 40 249 55 L244 64 L167 64 Q158 64 160 53 Z" fill="#c8102e" stroke="#f3d27a" stroke-width="2"/>
      <path d="M160 70 L246 70 Q258 70 257 58" stroke="#e8c25a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M172 64 L170 70 M236 64 L238 70" stroke="#e8c25a" stroke-width="2.5"/>
      <ellipse cx="200" cy="34" rx="14" ry="12" fill="#d0142c"/><rect x="186" y="36" width="28" height="4" fill="#222"/>
      <circle cx="194" cy="21" r="6" fill="#f2c9a0"/><path d="M187 22 Q194 35 201 22 Z" fill="#fff"/>
      <path d="M187 13 Q190 3 203 4 L210 1 L204 12 Z" fill="#d0142c"/><circle cx="210" cy="2" r="3" fill="#fff"/><rect x="186" y="11" width="18" height="4" rx="2" fill="#fff"/>
      <path d="M188 30 L178 20" stroke="#d0142c" stroke-width="5" stroke-linecap="round"/><circle cx="177" cy="19" r="3" fill="#fff"/></svg>`;
    const decor = document.createElement("div");
    decor.className = "decor-saison";
    decor.setAttribute("aria-hidden", "true");
    const BOUGIE = `<svg class="bougie" viewBox="0 0 30 80" aria-hidden="true"><rect x="8" y="32" width="14" height="48" rx="2" fill="#efe2c4"/><path d="M8 36 Q8 32 12 32 L18 32 Q22 32 22 36 L22 44 Q20 48 19 43 Q18 40 17 46 Q16 50 14 44 Q12 40 11 45 Q9 48 8 44 Z" fill="#fff6e0"/><path d="M15 32 L15 26" stroke="#3a2a1a" stroke-width="1.5"/><g class="flamme"><path d="M15 6 C21 15 21 22 15 28 C9 22 9 15 15 6 Z" fill="#ff9d1f"/><path d="M15 14 C18 19 18 23 15 26 C12 23 12 19 15 14 Z" fill="#fff3b0"/></g></svg>`;
    const FANTOME = `<svg viewBox="0 0 60 66" aria-hidden="true"><path d="M8 34 Q8 4 30 4 Q52 4 52 34 L52 60 L45 54 L38 61 L30 54 L22 61 L15 54 L8 60 Z" fill="#f4f7ff"/><ellipse cx="22" cy="28" rx="4" ry="6" fill="#1b1b2e"/><ellipse cx="38" cy="28" rx="4" ry="6" fill="#1b1b2e"/><ellipse cx="30" cy="42" rx="4" ry="5" fill="#1b1b2e"/></svg>`;
    decor.innerHTML = `<div class="decor-neige"></div><div class="decor-citrouilles">${CITROUILLE.repeat(3)}${BOUGIE.repeat(3)}</div><div class="decor-fantomes"></div>`;
    document.body.append(decor);

    // Les fantômes errent : chacun file vers un point au hasard de l'écran, puis en choisit un autre.
    // Ils flottent (sinus) et s'estompent par moments ; ils regardent dans le sens où ils vont.
    const zoneFantomes = decor.querySelector(".decor-fantomes");
    const fantomes = [];
    let fantomesActifs = false;
    function animerFantomes() {
      if (fantomesActifs || reduit || !racine.classList.contains("halloween")) return;
      fantomesActifs = true;
      if (!fantomes.length) {
        for (let i = 0; i < (racine.classList.contains("anim-legeres") ? 2 : 4); i++) {
          const el = document.createElement("div");
          el.className = "fantome";
          el.innerHTML = FANTOME;
          zoneFantomes.append(el);
          fantomes.push({ el, x: Math.random() * innerWidth, y: Math.random() * innerHeight, cx: Math.random() * innerWidth, cy: Math.random() * innerHeight, v: 40 + Math.random() * 50, ph: Math.random() * 6, sens: 1 });
        }
      }
      let avant = performance.now();
      const image = (maintenant) => {
        if (!racine.classList.contains("halloween")) { fantomesActifs = false; return; } // le thème a changé : on s'arrête
        const dt = Math.min(0.05, (maintenant - avant) / 1000);
        avant = maintenant;
        for (const f of fantomes) {
          const dx = f.cx - f.x, dy = f.cy - f.y, d = Math.hypot(dx, dy);
          if (d < 20) { f.cx = Math.random() * (innerWidth - 60); f.cy = 60 + Math.random() * (innerHeight - 140); }
          else { f.x += (dx / d) * f.v * dt; f.y += (dy / d) * f.v * dt; if (Math.abs(dx) > 5) f.sens = dx > 0 ? -1 : 1; }
          const flotte = Math.sin(maintenant / 600 + f.ph) * 10;
          f.el.style.transform = `translate(${f.x.toFixed(1)}px, ${(f.y + flotte).toFixed(1)}px) scaleX(${f.sens})`;
          f.el.style.opacity = (0.5 + 0.35 * Math.sin(maintenant / 1400 + f.ph)).toFixed(2);
        }
        requestAnimationFrame(image);
      };
      requestAnimationFrame(image);
    }
    animerFantomes();

    // Œufs de Pâques : placés une fois pour toutes dans la page (cachés par le CSS sans le thème Pâques).
    // Chaque œuf ouvert donne un fun fact (informatique, jeux vidéo, Pâques…).
    const FUN_FACTS = [
      "Le premier « bug » informatique était un vrai insecte : un papillon de nuit coincé dans un relais du Harvard Mark II, en 1947.",
      "Le langage Python doit son nom aux Monty Python, pas au serpent.",
      "JavaScript a été créé en seulement 10 jours, en 1995, par Brendan Eich.",
      "Le tout premier site web, créé au CERN par Tim Berners-Lee, est toujours consultable à l'adresse info.cern.ch.",
      "En France, ce sont les cloches qui rapportent les œufs de Rome ; en Allemagne et aux États-Unis, c'est un lapin.",
      "PHP voulait d'abord dire « Personal Home Page » : c'était un petit outil pour la page perso de son créateur, Rasmus Lerdorf.",
      "Pong, l'un des premiers jeux vidéo à succès, est sorti en 1972.",
      "Unity a été présenté en 2005… et ne marchait alors que sur Mac.",
      "La coquille d'un œuf de poule est percée de milliers de pores, jusqu'à 17 000, par lesquels le poussin respire.",
      "Le @ s'appelle « arobase » en français, mais « chiocciola » (escargot) en italien.",
      "Le premier e-mail a été envoyé en 1971 par Ray Tomlinson, qui a choisi le @ pour séparer le nom et la machine.",
      "Java devait s'appeler Oak (« chêne »), comme l'arbre devant le bureau de son créateur.",
      "Minecraft est le jeu vidéo le plus vendu de l'histoire, avec plus de 300 millions d'exemplaires.",
      "L'ENIAC, l'un des premiers ordinateurs électroniques (1945), pesait environ 27 tonnes.",
      "Le mot « robot » vient du tchèque robota (« travail forcé ») et d'une pièce de théâtre de Karel Čapek, en 1920.",
      "Ada Lovelace est considérée comme la première programmeuse : elle a écrit un algorithme pour une machine qui n'existait pas encore, en 1843.",
      "Le mot « Pâques » vient, par le latin pascha, de l'hébreu Pessa'h, « passage ».",
    ];
    // chaque page commence à un endroit différent de la liste, pour ne pas montrer partout les mêmes
    const debut = [...location.pathname].reduce((somme, c) => somme + c.charCodeAt(0), 0);
    const hotes = [...document.querySelectorAll(".eveil, .portail, main section.bloc, .infos-donjon, .donjon-contenu .fenetre, .espace-prof, .pied")];
    const nbOeufs = Math.min(8, hotes.length);
    let trouves = [];
    try { trouves = JSON.parse(sessionStorage.getItem("oeufs")) || []; } catch (e) { /* stockage indisponible */ }
    const COULEURS = [["#ffb3d9", "#ff6fae"], ["#b8f2c9", "#4fc77a"], ["#c9b8ff", "#8a66ff"], ["#ffe38a", "#ffb31f"], ["#a8e3ff", "#3db4f2"]];
    const PLACES = [{ right: "5%", bottom: "8px" }, { left: "4%", bottom: "6px" }, { right: "14%", top: "8px" }, { left: "46%", bottom: "4px" }];
    const oeufs = [];
    for (let i = 0; i < nbOeufs; i++) {
      const hote = hotes[Math.floor((i * hotes.length) / nbOeufs)]; // répartis du haut au bas de la page
      const cle = location.pathname + "#" + i;
      if (trouves.includes(cle)) continue;
      const [clair, fonce] = COULEURS[i % COULEURS.length];
      // trois motifs : rayures, zigzag, pois (clipPath : le motif ne dépasse pas de l'œuf)
      const motif = [
        `<rect x="0" y="18" width="40" height="6" fill="${fonce}"/><rect x="0" y="32" width="40" height="6" fill="${fonce}"/>`,
        `<path d="M0 26 L6 20 L12 26 L18 20 L24 26 L30 20 L36 26 L42 20" stroke="${fonce}" stroke-width="4" fill="none"/>`,
        `<circle cx="12" cy="18" r="3.5" fill="${fonce}"/><circle cx="27" cy="24" r="3.5" fill="${fonce}"/><circle cx="15" cy="36" r="3.5" fill="${fonce}"/><circle cx="29" cy="40" r="3" fill="${fonce}"/>`,
      ][i % 3];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "oeuf";
      b.setAttribute("aria-label", "Œuf de Pâques caché");
      b.innerHTML = `<svg viewBox="0 0 40 52" aria-hidden="true"><clipPath id="oeuf-${i}"><path d="M20 2 C31 2 38 20 38 31 C38 43 30 50 20 50 C10 50 2 43 2 31 C2 20 9 2 20 2 Z"/></clipPath><path d="M20 2 C31 2 38 20 38 31 C38 43 30 50 20 50 C10 50 2 43 2 31 C2 20 9 2 20 2 Z" fill="${clair}"/><g clip-path="url(#oeuf-${i})">${motif}</g><ellipse cx="13" cy="16" rx="4" ry="7" fill="#fff" opacity="0.5"/></svg>`;
      Object.assign(b.style, PLACES[i % PLACES.length]);
      b.style.setProperty("--penche", `${(i % 2 ? 1 : -1) * (8 + (i * 7) % 14)}deg`); // un peu penché, comme posé là
      if (getComputedStyle(hote).position === "static") hote.style.position = "relative";
      hote.append(b);
      oeufs.push(b);
      b.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation(); // l'œuf peut être dans une carte qui est un lien
        trouves.push(cle);
        memoire.ecrire("oeufs", JSON.stringify(trouves));
        const n = trouves.filter((k) => k.startsWith(location.pathname + "#")).length;
        const fin = n >= nbOeufs ? " Tu as trouvé tous les œufs de cette page, joyeuses Pâques !" : "";
        bulleOeuf(b, `Œuf trouvé ! (${n} / ${nbOeufs}) Le savais-tu ?`, FUN_FACTS[(debut + i) % FUN_FACTS.length] + fin);
        b.classList.add("ouvert");
        b.addEventListener("animationend", () => b.remove(), { once: true });
      });
    }
    /** Petite bulle au-dessus de l'œuf ouvert ; elle part seule après 9 s, ou au prochain clic. */
    function bulleOeuf(oeuf, titre, texte) {
      document.querySelectorAll(".oeuf-bulle").forEach((x) => x.remove());
      const r = oeuf.getBoundingClientRect();
      const bulle = document.createElement("div");
      bulle.className = "oeuf-bulle";
      bulle.setAttribute("role", "status");
      bulle.innerHTML = `<strong></strong><p></p>`;
      bulle.querySelector("strong").textContent = titre;
      bulle.querySelector("p").textContent = texte;
      document.body.append(bulle);
      const l = Math.min(innerWidth - bulle.offsetWidth - 10, Math.max(10, r.left + r.width / 2 - bulle.offsetWidth / 2));
      const h = r.top - bulle.offsetHeight - 12;
      bulle.style.left = l + "px";
      bulle.style.top = (h > 10 ? h : r.bottom + 12) + "px"; // au-dessus, ou en dessous s'il n'y a pas la place
      const fermer = () => bulle.remove();
      setTimeout(fermer, 9000);
      setTimeout(() => document.addEventListener("click", fermer, { once: true }), 0);
      // on la ferme si la page défile vraiment (pas pour le petit défilement qui finit au moment du clic)
      const y0 = scrollY;
      const defile = () => { if (Math.abs(scrollY - y0) > 120) { fermer(); removeEventListener("scroll", defile); } };
      addEventListener("scroll", defile, { passive: true });
    }
    let prochainTraineau = performance.now() + 5000;
    setInterval(() => {
      if (reduit || document.hidden || !racine.classList.contains("noel") || performance.now() < prochainTraineau) return;
      prochainTraineau = performance.now() + 25000 + Math.random() * 30000; // le prochain passage, dans 25 à 55 s
      const traineau = document.createElement("div");
      traineau.className = "pere-noel";
      traineau.setAttribute("aria-hidden", "true");
      traineau.style.top = (12 + Math.random() * 30) + "vh";
      traineau.innerHTML = TRAINEAU;
      document.body.append(traineau);
      traineau.addEventListener("animationend", (e) => { if (e.target === traineau) traineau.remove(); });
    }, 1000);

    // Paramètres d'affichage (bouton en haut à droite) : mode clair/sombre et thème --------
    // Les thèmes des sorts restent bloqués (« ??? ») tant que le sort n'est pas dans le grimoire.
    const CHOIX_THEMES = [
      { id: null, nom: "Mana", couleur: "#4fd8ff" },
      { id: "emeraude", nom: "Émeraude", couleur: "#3ddc8c" },
      { id: "rose", nom: "Rose", couleur: "#ff6eb4" },
      { id: "ambre", nom: "Ambre", couleur: "#ffb43c" },
      { id: "noel", nom: "Noël", couleur: "#ff4d5e" },
      { id: "halloween", nom: "Halloween", couleur: "#ff8c1a" },
      { id: "paques", nom: "Pâques", couleur: "#ffb3d9" },
      { id: "monarque", nom: "Monarque", couleur: "#a77bff", sort: "arise" },
      { id: "neant", nom: "Néant", couleur: "#c084fc", sort: "void" },
      { id: "enfer", nom: "Sang", couleur: "#ff2a3d", sort: "sanguis" },
    ];
    const boutonParam = $(".bouton-parametres");
    if (boutonParam) {
      const panneau = document.createElement("div");
      panneau.id = "parametres";
      panneau.className = "parametres-panneau";
      panneau.hidden = true;
      panneau.innerHTML = `
        <p class="parametres-titre" id="param-mode">Mode</p>
        <div class="parametres-modes" role="radiogroup" aria-labelledby="param-mode">
          <button type="button" role="radio" data-mode="sombre">☾ Sombre</button>
          <button type="button" role="radio" data-mode="clair">☀ Clair</button>
        </div>
        <p class="parametres-titre" id="param-theme">Thème</p>
        <div class="parametres-themes" role="radiogroup" aria-labelledby="param-theme"></div>`;
      document.body.append(panneau);
      const zoneThemes = panneau.querySelector(".parametres-themes");

      /** Redessine le panneau : thème et mode actuels, thèmes débloqués (ils changent aussi en tapant un sort). */
      function afficherParametres() {
        let decouverts = [];
        try { decouverts = JSON.parse(sessionStorage.getItem("grimoire")) || []; } catch (e) { /* stockage indisponible */ }
        const actuel = themeActuel();
        zoneThemes.innerHTML = "";
        for (const t of CHOIX_THEMES) {
          const libre = !t.sort || decouverts.includes(t.sort);
          const b = document.createElement("button");
          b.type = "button";
          b.setAttribute("role", "radio");
          b.setAttribute("aria-checked", String(actuel === t.id));
          b.disabled = !libre;
          b.style.setProperty("--pastille", t.couleur);
          b.innerHTML = libre ? `<span class="pastille" aria-hidden="true"></span>${t.nom}` : `<span class="pastille verrou" aria-hidden="true">🔒</span>???`;
          if (!libre) b.title = "Pas encore débloqué";
          b.addEventListener("click", () => {
            const avant = themeActuel();
            if (avant !== t.id) basculerTheme(t.id || avant); // basculer le thème actuel le retire (retour à Mana)
            afficherParametres();
          });
          zoneThemes.append(b);
        }
        const clair = racine.classList.contains("clair");
        panneau.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-checked", String((b.dataset.mode === "clair") === clair)));
      }
      panneau.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
        const clair = b.dataset.mode === "clair";
        racine.classList.add("theme-transition");
        racine.classList.toggle("clair", clair);
        if (clair) memoire.ecrire("mode", "clair"); else memoire.effacer("mode");
        setTimeout(() => racine.classList.remove("theme-transition"), 1400);
        afficherParametres();
      }));

      const ouvrir = (oui) => {
        panneau.hidden = !oui;
        boutonParam.setAttribute("aria-expanded", String(oui));
        if (oui) afficherParametres();
      };
      boutonParam.addEventListener("click", () => ouvrir(panneau.hidden));
      // composedPath : le bouton cliqué peut avoir été redessiné (retiré du panneau) avant que le clic n'arrive ici
      document.addEventListener("click", (e) => { const chemin = e.composedPath(); if (!panneau.hidden && !chemin.includes(panneau) && !chemin.includes(boutonParam)) ouvrir(false); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panneau.hidden) { ouvrir(false); boutonParam.focus(); } });
    }

    // Domaine du Monarque -------------------------------------------------
    function domaine() {
      if (basculerTheme("monarque")) {
        const ecran = document.createElement("div");
        ecran.className = "arise";
        ecran.innerHTML = "<span>ARISE</span>";
        document.body.append(ecran);
        setTimeout(() => ecran.remove(), 2600);
        if (window.Magie && !reduit) window.Magie.ombres();
        notifier("Domaine du Monarque déployé.", "ombre");
      } else {
        notifier("Le domaine se dissipe.");
      }
    }

    // Ignis : explosions de flammes en chaîne (moteur dans assets/js/ignis.js)
    function ignis() {
      if (window.Ignis) window.Ignis.lancer();
    }

    // Glacies : l'écran gèle puis vole en éclats (moteur dans assets/js/glacies.js)
    function glacies() {
      if (window.Glacies) window.Glacies.lancer();
    }

    // Surcharge de mana (code Konami) -------------------------------------
    // Un cercle magique apparaît, tourne de plus en plus vite pendant que le mana converge vers lui,
    // puis il explose : onde de choc, tremblement de l'écran et pluie d'étincelles.
    let surchargeEnCours = false;
    function surcharge() {
      if (surchargeEnCours) return;
      if (reduit || !window.Magie) { notifier("Surcharge de mana !"); return; }
      surchargeEnCours = true;
      const cx = window.innerWidth / 2, cy = window.innerHeight / 2;

      const scene = document.createElement("div");
      scene.className = "surcharge";
      scene.setAttribute("aria-hidden", "true");
      const modele = $(".cercle-magique");
      if (modele) {
        const cercle = modele.cloneNode(true);
        cercle.setAttribute("class", "cercle-magique surcharge-cercle");
        scene.append(cercle);
      }
      const texte = document.createElement("p");
      texte.className = "surcharge-texte";
      texte.innerHTML = "SURCHARGE<br>DE MANA";
      scene.append(texte);
      document.body.append(scene);

      window.Magie.charge(cx, cy, 1300);                       // 0 → 1,3 s : le mana converge
      setTimeout(() => {                                        // 1,4 s : explosion
        scene.classList.add("explosion");
        racine.classList.add("tremblement");
        window.Magie.explosion(cx, cy, 90, ["cyan", "bleu", "blanc"], 16);
        window.Magie.onde(cx, cy, "cyan");
        setTimeout(() => window.Magie.onde(cx, cy, "bleu"), 120);
        setTimeout(() => window.Magie.onde(cx, cy, "blanc"), 240);
        for (let k = 0; k < 6; k++) {
          setTimeout(() => {
            const x = window.innerWidth * (0.1 + Math.random() * 0.8);
            const y = window.innerHeight * (0.15 + Math.random() * 0.7);
            window.Magie.explosion(x, y, 28, ["cyan", "bleu", "blanc"], 7);
          }, 250 + k * 140);
        }
      }, 1400);
      setTimeout(() => racine.classList.remove("tremblement"), 2000);
      setTimeout(() => {
        scene.classList.add("sortie");
        setTimeout(() => { scene.remove(); surchargeEnCours = false; }, 600);
        notifier("Surcharge de mana !");
      }, 2900);
    }

    document.addEventListener("keydown", (e) => {
      if (e.target instanceof Element && e.target.closest("input, textarea")) return;

      konami = konami.concat(e.key.length === 1 ? e.key.toLowerCase() : e.key).slice(-KONAMI.length);
      if (konami.join() === KONAMI.join()) { konami = []; if (window.Sorts) window.Sorts.konami(); else surcharge(); return; }

      if (e.key.length !== 1) return;
      saisie = (saisie + e.key.toLowerCase()).slice(-14);
      const S = window.Sorts;
      // sorts déjà présents ici, et nouveaux sorts (assets/js/sorts.js)
      const MOTS = ["arise", "ignis", "glacies", "overdrive", "umbra", "fulgur", "zephyr", "terra", "void", "chronos", "levitas", "aqua",
        // sorts du grimoire maudit (assets/js/demons.js)
        "sanguis", "inferno", "catena", "oculus", "lamina", "spiritus", "possessio", "ruina", "reality.exe",
        // sorts venus d'ailleurs (assets/js/ailleurs.js)
        "gaster", "sans", "toby", "spamton", "chara", "temmie", "papyrus", "jevil", "mettaton", "noelle", "ralsei", "berdly", "susie",
        // sorts sombres du grimoire maudit (assets/js/ailleurs.js)
        "omega", "knight", "roaring", "genocide", "kris"];
      const mot = MOTS.find((m) => saisie.endsWith(m));
      if (mot) { saisie = ""; if (S) S.lancer(mot); else ({ arise: domaine, ignis, glacies })[mot]?.(); return; }
      if (saisie.endsWith("spellbook")) { saisie = ""; if (S) S.ouvrirGrimoire(); }
      else if (saisie.endsWith("diabolus")) { saisie = ""; if (S) S.diabolus(); }
    });

    window.EasterEggs = { domaine, surcharge, ignis, glacies, basculerTheme, effacerTheme };

    // Un indice pour les curieux qui ouvrent la console
    console.log("%c✦ Ce site cache quelques secrets… essaie de taper certains mots au clavier.", "color:#4fd8ff;font-size:14px;font-weight:bold");
  })();

  // ------------------------------------------------------------------ au chargement
  const lignes = $$("[data-ecrire]");
  (async () => {
    for (const l of lignes) await ecrire(l);
  })();

  const titrePrincipal = $(".lueur");
  if (titrePrincipal && !reduit) {
    setTimeout(() => glitch(titrePrincipal), 1200);
    setInterval(() => glitch(titrePrincipal), 6500);
  }

})();
