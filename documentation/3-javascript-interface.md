# 3. Le JavaScript de l'interface

Ce fichier couvre tout le JavaScript qui n'est pas un sort du grimoire :

| Fichier | Rôle |
|---|---|
| `performance.js` | mode « animations légères » |
| `consentement.js` | bandeau et panneau « Données et cookies » |
| `magie.js` | fond de particules, traînée du curseur, explosions au clic |
| `interface.js` | apparitions, notifications, menus, transitions, images, saisie des sorts au clavier, thèmes |
| `contact.js` | envoi du formulaire de contact |
| `ignis.js`, `glacies.js` | les deux premiers sorts (feu et glace), avec leur propre moteur |

Rappel : chaque fichier est enfermé dans `(function () { … })();` et partage ce qu'il faut via `window` (voir le [README](README.md)).

---

## `performance.js` — animations légères

Chargé dans le `<head>`, avant l'affichage.

1. **Détection** : `appareilModeste()` regarde le nombre de cœurs du processeur (`navigator.hardwareConcurrency`), la mémoire
   (`navigator.deviceMemory`) et le mode « économie de données ». S'ils sont faibles, on pose la classe `anim-legeres` sur `<html>`.
2. **Choix du visiteur** : le bouton « Animations : complètes / légères » du pied de page appelle `choisir()`,
   qui enregistre le choix dans `localStorage` (clé `animations`). Un choix explicite passe toujours avant la détection.
3. **Bascule automatique** : `magie.js` mesure les images par seconde. Si le site rame (moins de 35 images/s deux fois de suite) et que
   le visiteur n'a rien choisi, il appelle `Perf.basculerAuto()`.

Quand le mode change, un **événement personnalisé** est envoyé :

```js
document.dispatchEvent(new CustomEvent("mode-animations", { detail: legere ? "legeres" : "completes" }));
```

N'importe quel autre script peut l'écouter avec `document.addEventListener("mode-animations", …)` (c'est ce que fait `magie.js`).

Ce qui est disponible pour les autres fichiers : `window.Perf.legere()` (vrai si mode léger), `choisir()`, `basculerAuto()`, `choixManuel()`.

---

## `consentement.js` — « Données et cookies »

Le site ne dépose **aucun cookie**. Le bandeau demande si l'on peut garder les **préférences** (thème, mode clair)
et la **progression** d'une visite à l'autre. Ses textes ne parlent jamais des sorts : ils doivent rester secrets.

- La clé `consentement-stockage` de `localStorage` vaut `"oui"`, `"non"` ou n'existe pas (pas encore choisi → le bandeau s'affiche).
- `GARDE = ["grimoire", "grimoire-maudit", "theme", "mode"]` : les clés gardées avec l'accord du visiteur.
- **Accepter** : `sauvegarder()` copie ces clés de `sessionStorage` vers `localStorage`.
  Cette copie est refaite à chaque fois qu'on quitte la page (`pagehide`) ou qu'on change d'onglet (`visibilitychange`).
- **Refuser** : `effacerDonnees()` supprime ces clés de `localStorage`. Tout ne vit plus que le temps de l'onglet.
- **La reprise** au retour se fait dans le petit script du `<head>` (`haut.php`) : si le consentement vaut `"oui"`, on recopie
  `localStorage` → `sessionStorage` **une fois par onglet** (la clé `reprise` le note). Comme ce script s'exécute avant tout le reste,
  le thème et le mode clair sont posés sur `<html>` avant l'affichage : pas de flash de la mauvaise couleur.
- `ouvrirPanneau()` crée le panneau détaillé (le lien du pied de page). Il se ferme avec la croix, un clic sur le fond ou Échap.

## `magie.js` — le fond de particules

Tout le fond animé est dessiné dans `<canvas id="mana">` (derrière la page) et dans un deuxième canvas, `#mana-avant`
(devant la page, pour quelques particules qui passent par-dessus les cadres).

### Les objets dessinés

| Tableau | Ce que c'est |
|---|---|
| `nappes` | grandes lueurs très floues qui dérivent lentement |
| `motes` | les particules de mana qui montent en ondulant et fuient un peu la souris |
| `etincelles` | traînée du curseur, explosions, courants : particules qui ont une `vie` qui diminue |
| `anneaux` | ondes de choc (cercles qui grandissent et s'effacent) |

### Les sprites pré-dessinés : l'astuce de performance

Dessiner un halo lumineux avec un dégradé à chaque particule et à chaque image coûterait très cher.
Au démarrage, `magie.js` dessine **une seule fois** un petit dégradé rond de 64×64 pixels par couleur (`sprites`),
puis chaque particule est juste une copie de cette image (`drawImage`) à la bonne taille. C'est beaucoup plus rapide.

`globalCompositeOperation = "lighter"` fait que les lumières qui se superposent **s'additionnent** : là où il y a beaucoup de particules, ça brille plus fort.

### La boucle `image(t)`

1. si l'onglet est caché, on arrête (la boucle reprend avec l'événement `visibilitychange`) ;
2. si `fige` est vrai (sort glacies), on ne redessine rien : les particules restent immobiles ;
3. en mode léger, on ne dessine qu'une image sur deux (30 par seconde) ;
4. on efface, puis on met à jour et dessine nappes, particules, étincelles, anneaux ;
5. `surveiller(t)` mesure la fluidité (voir `performance.js`).

`dt` y est exprimé en « images à 60 Hz » (`(t - tempsPrecedent) / 16.67`) et limité à 3, pour éviter un grand saut après une pause.

### Ce que les autres fichiers peuvent utiliser (`window.Magie`)

| Fonction | Effet |
|---|---|
| `explosion(x, y, nombre, couleurs, vitesse)` | une gerbe d'étincelles (utilisée partout : clic, formulaire, sorts) |
| `onde(x, y, couleur)` | une onde de choc circulaire |
| `ombres()` | des ombres montent du bas de l'écran (arise) |
| `theme(nom)` | change la teinte des particules selon le thème (`TEINTES`) |
| `charge(x, y, duree)` | des particules convergent vers un point (code Konami) |
| `geler(true/false)` | fige ou relance les particules (glacies, chronos) |

Les couleurs sont des noms (`"cyan"`, `"sang"`, `"or"`…) qui correspondent au tableau `COULEURS`.

---

## `interface.js` — l'interface

Tout le fichier utilise deux raccourcis : `$(sel)` = `document.querySelector(sel)` et `$$(sel)` = tous les éléments correspondants, sous forme de tableau.

### Notifications

`notifier(texte, type, duree)` crée une petite boîte en haut à droite, la retire après 4,2 s, et n'en garde jamais plus de 3.
Le texte est ajouté avec `createTextNode` (et pas `innerHTML`), donc il ne peut jamais être interprété comme du HTML.
La fonction est rendue globale (`window.notifier`) parce que presque tous les fichiers s'en servent.

### Machine à écrire, compteurs, glitch

- `ecrire(el)` : ajoute une lettre toutes les 38 ms grâce à `setInterval`. Elle renvoie une **Promise** (une « promesse » qui se tient quand le texte est fini) :
  au chargement, `for (const l of lignes) await ecrire(l);` écrit les lignes **l'une après l'autre**.
- `compter(el)` : fait monter un nombre de 0 à sa valeur en 1,4 s, en ralentissant à la fin (`1 - (1 - p)³`).
- `glitch(el)` : ajoute la classe `glitch` 400 ms. `void el.offsetWidth` force le navigateur à recalculer la page : sans ça, retirer puis remettre la classe
  tout de suite ne relancerait pas l'animation CSS.

### Apparitions au défilement

Un **IntersectionObserver** prévient quand un élément entre à l'écran (sans avoir à recalculer des positions à chaque défilement) :

```js
const observateur = new IntersectionObserver((entrees) => {
  for (const entree of entrees) {
    if (!entree.isIntersecting) continue;
    entree.target.classList.add("visible");   // le CSS le fait apparaître
    observateur.unobserve(entree.target);     // une seule fois
  }
}, { threshold: 0.12 });
```

Les éléments frères reçoivent un petit `transitionDelay` croissant : ils apparaissent en cascade.

### Barre « MP » et lien actif

À chaque défilement, `auDefilement()` remplit la barre du haut selon la position dans la page (`scaleX(p)`) et souligne dans le menu la section où l'on se trouve.
L'appel est regroupé avec `requestAnimationFrame` (`attente`) pour ne le faire qu'une fois par image, même si le navigateur envoie beaucoup d'événements `scroll`.

### Menu mobile et compétences

- Le bouton burger ajoute/retire la classe `ouvert` sur le menu et met à jour `aria-expanded`.
- Un clic sur une compétence la déplie (classe `ouverte`) et lance une petite explosion de la couleur de son élément.

### Transition entre les pages (la mosaïque)

1. Au clic sur un lien `data-portail`, on empêche la navigation (`e.preventDefault()`), on crée une grille de tuiles (`preparerTuiles`)
   avec un délai qui dépend de la **distance au point du clic** : les tuiles recouvrent l'écran en vague depuis la souris.
2. On écrit `transition = 1` dans `sessionStorage`, puis on change de page quand l'écran est couvert.
3. Sur la nouvelle page, le script du `<head>` voit `transition` et pose la classe `arrivee` (écran déjà couvert dès l'affichage, pas de flash),
   puis `interface.js` retire les tuiles depuis le centre.
4. `pageshow` avec `e.persisted` : quand on revient avec le bouton « précédent », le navigateur peut réafficher l'ancienne page telle quelle (avec les tuiles) ; on la remet en état normal.

Ctrl+clic, clic du milieu ou `prefers-reduced-motion` gardent le comportement normal du lien.

### Visionneuse et fiches de cartes

- `data-agrandir` : un clic copie l'image dans `.visionneuse` et l'affiche en grand.
- Page Motrilem, `.carte-fiche` : la carte s'agrandit jusqu'au centre avec la technique **FLIP** : on mesure la position finale de la fiche,
  on la place d'abord exactement sur la carte avec un `transform`, puis on retire ce `transform` avec une transition. Le navigateur anime le passage.
  Les sprites en pixel art sont agrandis d'un facteur entier pour rester nets.

### Inclinaison 3D des portails

Au survol d'une carte de projet, la carte s'incline légèrement vers la souris (`rotateX` / `rotateY` calculés depuis la position du pointeur).

### Easter eggs et saisie des sorts au clavier

C'est le point d'entrée de **tous les sorts**. Un seul écouteur `keydown` :

```js
saisie = (saisie + e.key.toLowerCase()).slice(-14);   // on garde les 14 dernières lettres tapées
const mot = MOTS.find((m) => saisie.endsWith(m));     // la fin correspond à un mot connu ?
if (mot) { saisie = ""; S.lancer(mot); }               // on vide et on lance le sort
```

- On ignore les touches tapées dans un champ de formulaire (`input`, `textarea`).
- `MOTS` est la liste de tous les mots de sorts. **Un nouveau sort doit être ajouté ici**, sinon taper son mot ne fait rien.
- `spellbook` ouvre le grimoire, `diabolus` le rend maudit (ou le bénit s'il l'est déjà).
- Le **code Konami** est suivi à part, dans le tableau `konami` (les 10 dernières touches, flèches comprises).

### Les thèmes de couleur

```js
const THEMES = ["monarque", "neant", "enfer", "emeraude", "rose", "ambre"];
const THEMES_SORTS = ["monarque", "neant", "enfer"];
function basculerTheme(nom) { … }
```

`basculerTheme` retire tous les thèmes de `<html>`, pose le nouveau (ou rien s'il était déjà actif : ça fait un interrupteur),
l'enregistre dans `sessionStorage` (`theme`) pour les autres pages, et prévient `Magie.theme()` pour la couleur des particules.
`effacerTheme()` (utilisé par chronos) retire le thème actif **s'il vient d'un sort** : un thème choisi dans les paramètres reste.

### Les thèmes de saison

- **En décembre et en octobre**, le petit script du `<head>` (`haut.php`) pose `noel` ou `halloween` tout seul, **si aucun thème n'a été choisi**
  (`sessionStorage` « theme » vaut `null`). C'est pour ça que `basculerTheme()` écrit `"aucun"` quand on retire un thème au lieu d'effacer la clé :
  sinon, choisir « Mana » en décembre ne tiendrait que jusqu'à la page suivante.
- Le **décor** (neige, citrouilles) est créé une fois ; c'est le CSS qui l'affiche selon la classe du thème.
  Les dessins sont des `<img>` de `assets/img/sprites/`, écrits par la petite fonction `sprite(nom, classe)`.
- Le **traîneau** : un `setInterval` d'une seconde regarde si le thème Noël est actif et si l'heure du prochain passage est arrivée.
  Si oui, il ajoute un `.pere-noel` à une hauteur au hasard et programme le passage suivant dans 25 à 55 s.
  `animationend` le retire de la page quand il a fini de traverser. Rien ne passe si l'onglet est caché ou si les animations sont réduites.
- Les **fantômes** (Halloween) : `animerFantomes()` crée 4 fantômes (2 en animations légères) et lance une boucle `requestAnimationFrame`.
  Chaque fantôme avance vers un point au hasard (on divise l'écart par la distance pour avoir une direction, multipliée par sa vitesse et par `dt`) ;
  arrivé à moins de 20 px, il choisit un autre point. Il flotte (sinus sur `y`), s'estompe par moments (sinus sur l'opacité) et se retourne
  avec `scaleX(-1)` selon le sens où il va. La boucle s'arrête d'elle-même quand le thème change ; `basculerTheme()` la relance au besoin.
- Les **œufs** (Pâques) : au chargement, on choisit jusqu'à 8 « hôtes » répartis du haut au bas de la page (accueil, cartes des projets, sections,
  fiche du projet, pied de page) et on glisse un `<button class="oeuf">` dans chacun, à un coin différent. Chaque œuf donne un fun fact
  de la liste `FUN_FACTS` ; `debut` (la somme des codes des lettres de l'adresse de la page) décale le point de départ dans la liste,
  pour que chaque page ne montre pas les mêmes.
  Un œuf ouvert est noté dans `sessionStorage` « oeufs » (`/index.php#3`…) : il ne revient pas en changeant de page, ni à la visite suivante
  si les cookies sont acceptés (`oeufs` est dans `GARDE`). Le clic fait `stopPropagation()` : un œuf posé sur une carte n'ouvre pas le projet.
  La bulle se ferme seule après 9 s, au clic suivant, ou si la page défile de plus de 120 px.

### Les paramètres d'affichage (bouton en haut à droite)

Le bouton `.bouton-parametres` est écrit dans `haut.php` ; le panneau, lui, est fabriqué en JavaScript (il ne sert à rien sans JS).

- `CHOIX_THEMES` décrit chaque thème : son `id` (la classe posée sur `<html>`, `null` pour Mana), son nom, sa pastille de couleur,
  et pour les thèmes des sorts, le `sort` qui le débloque (`arise`, `void`, `sanguis`).
- `afficherParametres()` redessine le panneau à chaque ouverture : il relit le grimoire (`sessionStorage` « grimoire ») pour savoir
  quels thèmes sont débloqués. Un thème bloqué est un bouton `disabled` qui affiche « 🔒 ??? » : on ne révèle pas le sort.
- Choisir un thème appelle `basculerTheme()`, la même fonction que les sorts : le thème est enregistré et les particules changent de couleur.
  Choisir Mana bascule le thème actuel, ce qui le retire.
- **Mode clair** : la classe `clair` sur `<html>` et la clé `mode` dans `sessionStorage`. Tout le reste est du CSS (voir [2-css.md](2-css.md)).
- Les boutons ont `role="radio"` et `aria-checked` : un lecteur d'écran annonce « bouton radio, coché ».
- Le panneau se ferme avec Échap ou un clic ailleurs. Ce clic est testé avec `e.composedPath()` et pas `panneau.contains(e.target)` :
  quand on clique un thème, le panneau est redessiné, et le bouton cliqué n'est déjà plus dedans au moment où le clic arrive au document.

Les premiers easter eggs sont écrits ici : `domaine()` (arise), `surcharge()` (Konami), et les raccourcis `ignis()` / `glacies()`
qui appellent `window.Ignis` / `window.Glacies`. Tout est exporté dans `window.EasterEggs`.

---

## `contact.js` — le formulaire

1. `verifier()` contrôle les champs : nom non vide, e-mail au bon format (expression régulière `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` :
   « des caractères sans espace ni @, un @, des caractères, un point, des caractères »), message d'au moins 5 caractères.
   Les champs faux reçoivent la classe `erreur`.
2. À l'envoi, `e.preventDefault()` bloque le rechargement de la page, puis `fetch()` envoie le formulaire à **Formspree**
   (service qui transfère le message par e-mail) avec `await`.
3. Réponse correcte : on vide le formulaire, on affiche une notification et une explosion de particules. Sinon : message d'erreur.
4. `finally` : que ça marche ou non, le bouton est réactivé.

`async` / `await` : `await` attend la réponse du réseau sans bloquer la page ; le code s'écrit comme s'il était en ligne droite.

---

## `ignis.js` — explosions de flammes

Un moteur de particules dédié au feu, dans son propre canvas.

- **Sprites selon l'âge** : quatre dégradés pré-dessinés (blanc-jaune → orange → rouge → fumée). Une particule change de sprite en vieillissant : elle a l'air de refroidir.
- `explosion(force, vitesse)` : crée des langues de feu qui partent en rayons depuis un anneau autour du centre (cœur sombre, couronne brillante).
- L'enchaînement : deux grosses explosions, puis de plus en plus rapprochées. À chaque explosion l'écran zoome et tremble.
- À la fin, un anneau de fumée se dissipe et le canvas est retiré.

Utilisation : `window.Ignis.lancer()`.

## `glacies.js` — l'écran gèle puis éclate

Déroulé en 5,6 s, réglé par des constantes en haut du fichier (`GIVRE`, `FISSURE`, `ECLAT`, `FIN`) :

1. **Givre** : des cristaux poussent depuis les bords. `pousser()` est **récursive** : une branche crée de petites branches qui créent à leur tour des branches plus petites.
   En même temps, la page est « gelée » : classe `gel` sur `<html>` (couleurs glacées, animations CSS en pause) et `Magie.geler(true)`.
2. **Fissures** : des lignes en zigzag partent du centre, l'écran tremble.
3. **Éclats** : l'image de la glace (dessinée dans un calque à part) est découpée en morceaux polygonaux. Chaque morceau garde son bout d'image
   (`clip()` puis `drawImage`) et tombe en tournant, avec de la poussière de glace.
4. On dégèle et on retire tout.

Le découpage « une image figée découpée en polygones qui tombent » est réutilisé dans `ailleurs.js` pour le sort chara.
