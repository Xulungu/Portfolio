# Documentation du code du portfolio

Ces fichiers expliquent comment fonctionne tout le code du portfolio, partie par partie.
Ils sont écrits pour qu'on puisse reprendre le projet sans l'avoir codé soi-même :
chaque fichier part de « à quoi ça sert », puis montre comment c'est fait, avec des extraits du vrai code.

| Fichier | Ce qu'il explique |
|---|---|
| [1-php.md](1-php.md) | Les pages PHP, les données des projets et des compétences, l'admin des projets, la génération du site statique |
| [2-css.md](2-css.md) | L'organisation de `style.css` : variables, thèmes, mode clair, animations, mode léger |
| [3-javascript-interface.md](3-javascript-interface.md) | Le JavaScript « normal » du site : interface, paramètres d'affichage, bandeau cookies, fond animé, formulaire, ignis et glacies |
| [4-sorts-et-grimoire.md](4-sorts-et-grimoire.md) | `sorts.js` : le système de sorts, les outils partagés, le grimoire, les sorts du grimoire normal |
| [5-sorts-demons-et-ailleurs.md](5-sorts-demons-et-ailleurs.md) | `demons.js` et `ailleurs.js` : les sorts démoniaques et les clins d'œil à Undertale / Deltarune |
| [6-latice.md](6-latice.md) | `latice.js` : la partie de Latice jouable dans la page du projet |
| [7-recettes.md](7-recettes.md) | Modifier le site pas à pas : ajouter un projet, un sort, changer un texte, publier |

**Pour apprendre pas à pas** : ouvre [`cours.html`](cours.html) dans ton navigateur (double-clic). C'est un cours en 9 chapitres avec des démonstrations, une vérification à la fin de chaque chapitre, un quiz de 14 questions et un challenge (créer ton propre sort).

**Pour apprendre les langages eux-mêmes** : ouvre [`cours/index.html`](cours/index.html). Quatre cours complets partant de zéro (PHP, JavaScript, Astro, et les mathématiques de l'animation), chacun avec une vérification par chapitre, un quiz de 16 questions et un challenge corrigé. Ta progression est gardée dans le navigateur.

Ordre de lecture conseillé : ce fichier, puis 1, 2, 3, et seulement ensuite 4 et 5 (ils s'appuient sur les précédents).
Le fichier 7 sert de mémo quand on veut changer quelque chose.

---

## Vue d'ensemble

Le portfolio est un site **PHP** sans base de données et sans framework.

```
Portfolio/
├── index.php              page d'accueil
├── projet.php             page d'un projet (projet.php?id=latice)
├── includes/              morceaux communs à toutes les pages
│   ├── config.php         réglages + petites fonctions (e(), lien_projet()…)
│   ├── composants.php     fonctions qui fabriquent du HTML (carte de projet, cercle magique…)
│   ├── haut.php           début de page : <head>, en-tête, menu
│   └── bas.php            fin de page : pied de page, chargement des scripts
├── data/                  les données, écrites en PHP
│   ├── projets.json       la liste des projets (titre, techs, AC…), écrite par admin.php
│   ├── projets.php        lit projets.json (constante PROJETS)
│   └── competences.php    les 6 compétences du BUT, les AC, les technologies
├── contenus/              le texte détaillé de chaque projet (un fichier par projet)
├── assets/
│   ├── css/               style.css (tout le style)
│   ├── js/                tout le JavaScript (un fichier par sujet)
│   └── img/               les images, rangées par projet
├── outils/build.php       génère la version statique du site dans docs/
├── docs/                  le site statique généré (c'est lui qui est en ligne) — ne pas modifier à la main
├── netlify.toml           dit à Netlify de publier docs/
└── documentation/         ces fichiers
```

### Le chemin d'une page, du serveur au navigateur

1. **PHP** (côté serveur, ou au moment du `build`) assemble la page : `haut.php` + le contenu + `bas.php`.
   Les textes des projets viennent de `data/projets.json` et `contenus/<id>.php`.
2. Le navigateur reçoit du **HTML**. `style.css` lui donne son apparence.
3. Les **scripts JavaScript** se lancent ensuite et ajoutent tout ce qui bouge :
   apparitions au défilement, fond de particules, transitions, puis les easter eggs et les sorts.

### Pourquoi un dossier `docs/` ?

Netlify (l'hébergeur) ne sait pas exécuter du PHP. On transforme donc le site PHP en simples fichiers HTML
avec la commande :

```
php outils/build.php
```

Elle « exécute » chaque page PHP et enregistre le résultat dans `docs/` (`index.html`, `projet-latice.html`…),
puis copie le dossier `assets/`. **Après chaque modification, il faut relancer cette commande**, sinon le site en ligne
ne change pas. Le détail est dans [1-php.md](1-php.md).

### L'ordre de chargement des scripts

Dans `<head>` (avant que la page s'affiche) :

1. un petit script en ligne qui reprend la sauvegarde acceptée, puis remet les réglages de la session (thème, mode clair, grimoire maudit, polices des sorts…) ;
2. `performance.js` : décide si on passe en « animations légères » ;
3. `consentement.js` : le bandeau « Données et cookies ».

À la fin du `<body>` (avec `defer`, donc une fois la page lue), dans cet ordre :

`magie.js` → `interface.js` → `contact.js` → `ignis.js` → `glacies.js` → `sorts.js` → `demons.js` → `ailleurs.js`

L'ordre compte : `sorts.js` a besoin de `window.Magie` (créé par `magie.js`),
et `demons.js` / `ailleurs.js` ont besoin de `window.Sorts` (créé par `sorts.js`).

---

## Notions à connaître pour lire le code

Ces idées reviennent partout. Si l'une d'elles n'est pas claire, relis cette partie avant le reste.

### Les fichiers JavaScript sont « enfermés » dans une fonction

Presque tous les fichiers commencent et finissent ainsi :

```js
(function () {
  "use strict";
  // ... tout le code ...
})();
```

C'est une fonction qu'on appelle tout de suite. Les variables déclarées dedans restent **privées** au fichier :
`reduit` dans `magie.js` et `reduit` dans `sorts.js` ne se gênent pas.
Pour qu'un fichier donne accès à quelque chose aux autres, il le range dans `window` :

| Objet global | Créé par | Sert à |
|---|---|---|
| `window.Perf` | performance.js | savoir si les animations sont légères |
| `window.Magie` | magie.js | lancer des explosions et des ondes de particules |
| `window.notifier` | interface.js | afficher une notification en haut à droite |
| `window.EasterEggs` | interface.js | thèmes de couleur, arise… |
| `window.Ignis`, `window.Glacies` | ignis.js, glacies.js | lancer ces deux sorts |
| `window.Sorts` | sorts.js | lancer un sort, ouvrir le grimoire, outils partagés |

`"use strict"` active un mode plus strict de JavaScript qui transforme certaines erreurs silencieuses en vraies erreurs.

### Le canvas et la boucle d'animation

Presque tous les effets sont dessinés dans un `<canvas>` : une zone où l'on dessine en JavaScript, pixel par pixel
(`ctx.fillRect`, `ctx.arc`, `ctx.lineTo`…). Pour animer, on **efface et on redessine tout, environ 60 fois par seconde** :

```js
function image(t) {
  ctx.clearRect(0, 0, largeur, hauteur); // on efface
  // ... on dessine chaque particule à sa nouvelle position ...
  requestAnimationFrame(image);          // le navigateur rappellera image() à la prochaine image
}
requestAnimationFrame(image);
```

`requestAnimationFrame` est fait pour ça : il appelle la fonction juste avant que l'écran se rafraîchisse,
et se met en pause quand l'onglet est caché.

**`dt` (delta time)** : le temps écoulé depuis l'image précédente. On multiplie les vitesses par `dt`
pour que l'animation aille à la même vitesse sur un écran à 60 Hz et sur un écran à 144 Hz.
Par exemple `x += vitesse * dt` avec `vitesse` en pixels par seconde.

### Les particules

Une particule, c'est un simple objet `{ x, y, vx, vy, vie }` dans un tableau.
À chaque image : on avance `x` et `y` de `vx` et `vy`, on diminue `vie`, on la dessine, et on la retire du tableau quand `vie` tombe à 0.
Le feu d'ignis, la neige de noelle, la poussière de genocide… fonctionnent tous comme ça.

### `lisse()` : des mouvements qui accélèrent et ralentissent en douceur

```js
const lisse = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
```

On lui donne une progression `k` entre 0 et 1, elle renvoie une valeur entre 0 et 1 qui démarre doucement et finit doucement
(courbe en S). Avec ça, `lisse((t - 2) / 0.5)` veut dire « passe de 0 à 1 entre la seconde 2 et la seconde 2,5 ».
C'est la façon dont presque toutes les étapes des sorts sont chronométrées.

### `sessionStorage` et `localStorage`

Deux petites mémoires du navigateur, sous forme de paires clé → texte :

- `sessionStorage` est effacé quand on ferme l'onglet. Le site y garde le thème actif, les sorts découverts, les modes (`sans`, `papyrus`…).
- `localStorage` reste d'une visite à l'autre. Le site y met le réglage des animations, le choix du bandeau cookies et,
  seulement si le visiteur l'a accepté, une copie du thème, du mode clair et du grimoire.

Les accès sont toujours entourés de `try { … } catch (e) { … }`, parce que certains navigateurs (navigation privée stricte)
refusent ces mémoires et lancent une erreur.

### Les classes sur `<html>`

Beaucoup d'états du site sont simplement une classe ajoutée sur la balise `<html>` (`document.documentElement`) :
`monarque`, `neant`, `maudit`, `papyrus`, `tremblement`, `anim-legeres`…
Le CSS réagit à ces classes (`html.monarque .bouton { … }`). Le JavaScript n'a qu'à ajouter ou retirer la classe.

### `prefers-reduced-motion` et le mode léger

- `prefers-reduced-motion` : réglage du système (Windows, macOS…) pour les personnes que les animations dérangent.
  Le code le lit avec `window.matchMedia("(prefers-reduced-motion: reduce)").matches`, et la variable s'appelle presque toujours `reduit`.
  Dans ce cas, les sorts affichent juste une notification ou une version sans mouvement.
- Le **mode léger** (`anim-legeres`) : pour les ordinateurs modestes. Moins de particules, moins d'effets coûteux.
  Le code le teste avec `leger()`.
