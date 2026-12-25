# 4. `sorts.js` : le système de sorts et le grimoire

`assets/js/sorts.js` est le cœur des easter eggs. Il contient :

1. la **liste** de tous les sorts (pour le grimoire) ;
2. les **outils partagés** que tous les sorts utilisent (y compris ceux de `demons.js` et `ailleurs.js`) ;
3. les sorts du grimoire normal codés dans ce fichier (overdrive, umbra, fulgur, zephyr, terra, void, chronos, levitas) ;
4. le **grimoire** (`spellbook`), sa transformation en grimoire maudit (`diabolus`) et sa bénédiction ;
5. les **modes** qui restent actifs (sans, papyrus, temmie) et `toutRetablir()` (chronos) ;
6. `lancerSort()`, la porte d'entrée de tous les sorts.

---

## Le parcours d'un sort, du clavier à l'écran

Exemple : on tape `zephyr`.

1. `interface.js` garde les dernières lettres tapées, voit que la fin vaut `zephyr` (présent dans `MOTS`) et appelle `window.Sorts.lancer("zephyr")`.
2. `lancerSort("zephyr")` cherche le sort dans les listes `SORTS` (grimoire normal) et `DEMONS` (grimoire maudit).
3. Il vérifie les **règles des grimoires** :
   - un sort de `DEMONS` lancé sans grimoire maudit → « Rien ne se passe… » ;
   - un sort de `SORTS` lancé avec le grimoire maudit → « Le grimoire maudit refuse ce sort. »
4. Il cherche la fonction du sort, dans cet ordre :
   `ACTIONS` (sorts de ce fichier) → `ACTIONS_AILLEURS` (remplie par `ailleurs.js`) → `ANCIENS` (easter eggs de `interface.js` : ignis, glacies, arise, surcharge).
   Pour un sort démoniaque : `ACTIONS_DEMONS` (rempli par `demons.js`) puis `ACTIONS_AILLEURS`, et, si le sort a `banniere: true` dans `DEMONS` (les plus spectaculaires : omega, knight, roaring, reality.exe, le sceau), une **bannière** rouge affiche d'abord son nom en grand. Pour les autres, rien n'annonce le sort : l'effet commence directement.
5. Il exécute la fonction, puis `decouvrir("zephyr")` inscrit le sort dans le grimoire.

```js
function lancerSort(id) {
  const demon = DEMONS.some((s) => s.id === id);
  const normal = SORTS.some((s) => s.id === id);
  if (!demon && !normal) return false;
  if (demon && !estMaudit()) { notifier("Rien ne se passe…"); return false; }
  if (normal && estMaudit()) { notifier("Le grimoire maudit refuse ce sort.", "ombre"); return false; }
  …
}
```

### Pourquoi `demons.js` et `ailleurs.js` « s'enregistrent »

Ces fichiers sont chargés **après** `sorts.js`. Ils ne peuvent pas être appelés directement par lui, donc ils lui donnent leurs fonctions :

```js
// à la fin de demons.js
window.Sorts.enregistrerDemons({ sanguis, inferno, catena, … });
```

`enregistrerDemons` copie simplement ces fonctions dans `ACTIONS_DEMONS` (`Object.assign`). Même principe pour `enregistrerAilleurs`.

---

## Les listes `SORTS` et `DEMONS`

Chaque sort est décrit par un objet ; c'est ce que le grimoire affiche :

```js
{ id: "zephyr", nom: "Zephyr", mot: "zephyr", element: "Vent", couleur: "#9ff0d0",
  desc: "Une tornade aspire l'interface…",   // affichée quand le sort est découvert
  indice: "Un vent doux venu de l'ouest." }  // affichée tant qu'il ne l'est pas
```

- `SORTS` : le grimoire à quatre feuilles (23 sorts). Le dernier, `surcharge`, est l'emplacement mystérieux du code Konami.
- `DEMONS` : le grimoire maudit (19 sorts). Le dernier, `sigillum`, est le Konami maudit.
- L'ordre de la liste est l'ordre dans le grimoire.

### Les sorts découverts

`lireDecouverts()` lit la liste des identifiants dans `sessionStorage` (clé `grimoire`, un tableau en JSON).
`decouvrir(id)` ajoute l'identifiant s'il n'y est pas encore et affiche « Nouveau sort inscrit dans le grimoire : Zephyr (3/23) ».

L'état maudit est la classe `maudit` sur `<html>` et la clé `grimoire-maudit` de `sessionStorage` ; `estMaudit()` teste la classe.

---

## Les outils partagés (`window.Sorts.outils`)

Ces fonctions évitent de réécrire la même mécanique dans chaque sort. Les autres fichiers les récupèrent avec une **déstructuration** :

```js
const { toile, boucle, unique, trembler, souris, leger, alea, lisse, elementsVisibles, prendre, rendre, notifier } = window.Sorts.outils;
```

| Outil | Ce qu'il fait |
|---|---|
| `toile(classe)` | crée un `<canvas>` plein écran (classe `sort-canvas`), l'ajoute à la page et renvoie `[canvas, ctx]` |
| `boucle(maj, duree, fin)` | appelle `maj(t, dt)` à chaque image pendant `duree` secondes (`t` = temps écoulé, `dt` = durée de l'image, limitée à 1/20 s), puis `fin()` |
| `unique(id, fn)` | empêche un sort d'être lancé deux fois en même temps (voir plus bas) |
| `trembler(ms)` | fait trembler l'écran (classe `tremblement` sur `<html>`) |
| `souris` | objet `{ x, y }` toujours à jour avec la position du pointeur |
| `leger()` | vrai si le mode animations légères est actif |
| `alea(a, b)` | nombre au hasard entre `a` et `b` |
| `lisse(k)` | courbe douce de 0 à 1 (voir le README) |
| `elementsVisibles(max, ecran)` | découpe la page en éléments à animer (voir plus bas) |
| `prendre(max)` / `rendre(liste)` | prépare des éléments à être déplacés, puis les remet exactement comme avant |
| `notifier(texte)` | raccourci vers `window.notifier` |

### `unique()` : un sort à la fois

```js
const enCours = new Set();
function unique(id, fn) {
  return function () {
    if (enCours.has(id)) return;          // déjà en cours : on ignore
    enCours.add(id);
    fn(() => enCours.delete(id));         // on donne au sort une fonction « fini »
  };
}
```

Un sort s'écrit donc ainsi :

```js
const zephyr = unique("zephyr", (fini) => {
  …
  boucle((t, dt) => { … }, DUREE, () => { /* nettoyage */ fini(); });
});
```

Si un sort oublie d'appeler `fini()` (par exemple parce qu'une erreur arrête sa boucle), il ne peut plus jamais être relancé avant de recharger la page.
C'est la première chose à vérifier si un sort « ne marche plus qu'une fois ».

### `elementsVisibles()` : découper la page en morceaux

Plusieurs sorts déplacent les éléments de la page (zephyr, levitas, jevil, genocide…). Il faut une liste d'éléments :

- assez petits pour que l'effet soit joli (on ne fait pas tourner tout le `<main>` d'un bloc) ;
- **sans doublon parent/enfant** (sinon un élément serait déplacé deux fois : avec son parent et tout seul).

L'algorithme parcourt la page depuis `<body>` :
- il ignore ce qui est caché, hors de la largeur de l'écran, ou dans la liste `EXCLUS` (canvas des sorts, grimoire, notifications…) ;
- si un élément est **grand** (plus de 18 % de la surface de l'écran) et a des enfants, il descend dans ses enfants ;
- sinon il le prend en entier.

Par défaut, il prend **toute la page**, même ce qui est en dehors de l'écran. Avec `ecran = true`, seulement ce qui est affiché
(pour les effets dessinés à côté d'un élément, comme les « +PV » de ralsei).

### `prendre()` et `rendre()`

```js
function prendre(max) {
  return elementsVisibles(max).map((el) => {
    const avant = el.style.cssText;                              // on mémorise le style d'origine
    if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
    el.style.transition = "none";
    el.style.willChange = "transform";
    return { el, avant };
  });
}
function rendre(liste) { liste.forEach((e) => { e.el.style.cssText = e.avant; }); }
```

- Un élément `inline` (un lien dans une phrase, par exemple) **ignore** `transform` : on le passe en `inline-block` pour qu'il puisse bouger.
- `transition: none` : sinon les transitions CSS du site ralentiraient chaque mouvement.
- `willChange: transform` prévient le navigateur qu'il va bouger (il prépare un calque, c'est plus fluide).
- `rendre` remet le style mémorisé : la page revient **exactement** à l'état d'avant, même si le sort a écrit plein de styles.

---

## Les sorts de `sorts.js`

Tous suivent le même schéma : `unique` → une ou plusieurs `toile()` → `boucle()` qui dessine selon `t` → nettoyage → `fini()`.
Les étapes sont chronométrées avec des constantes (`DUREE`, `BASCULE`…) et `lisse()`.

| Sort | Comment c'est fait |
|---|---|
| **overdrive** | classe `overdrive` sur `<html>` (police Consolas et variables de couleur vertes, comme un terminal), une couche de lignes de balayage (`.overdrive-scan`), un petit terminal (`.overdrive-hud`) qui écrit des lignes. Les textes de la page sont remplacés par des caractères au hasard (`CARACTERES`) puis « décodés » lettre par lettre jusqu'au texte d'origine (gardé dans `original`). Une pluie de caractères est dessinée dans un canvas. |
| **umbra** | on enregistre l'historique des positions de la souris (`histo`). L'ombre est dessinée à la position que la souris avait **1,6 s plus tôt** (`positionA(t - RETARD)` interpole entre deux points enregistrés). Une flèche de curseur noire (`FLECHE`) avec une traînée de fumée. |
| **fulgur** | L'orage, 13 s, raconté plus bas (« Fulgur et terra : les grands sorts »). `eclair()` fabrique un éclair : un segment qu'on découpe récursivement en deux en décalant le milieu au hasard, avec des branches. |
| **zephyr** | une tornade de grains qui tournent autour d'un axe. Chaque élément (`prendre`) est aspiré : il part de sa place, rejoint un cercle autour de la tornade, tourne et rétrécit, puis revient. Le `retard` dépend de la distance au centre : les éléments proches partent en premier. |
| **terra** | Le séisme, 13 s, raconté plus bas. `fendre()` dessine des fissures : une ligne qui avance pas à pas en changeant un peu de direction, avec parfois une branche (fonction récursive). Chaque segment a une date d'apparition, ce qui fait « courir » la fissure. `rocher()` fabrique un polygone irrégulier, `dessinerRocher()` le peint (dégradé, facettes, veine de lave). |
| **void** | une faille s'ouvre au centre et aspire l'en-tête, le contenu et le pied de page : leur `transform` les fait rétrécir et tourner vers le centre (`transformOrigin` placé sur le centre de l'écran). Au moment `BASCULE`, on change de thème (`basculerTheme("neant")`), puis la faille recrache tout. Retaper `void` fait l'inverse. |
| **chronos** | classe `chronos` sur `<html>` et `Magie.geler(true)` : tout se fige. Une horloge (chiffres romains, `ROMAINS`) part de l'heure réelle ; les aiguilles s'arrêtent, hésitent, puis tournent à l'envers de plus en plus vite, avec du sable qui remonte. À 4,6 s : on dégèle et **`toutRetablir()`** annule toutes les modifications (thèmes, modes, lévitation). |
| **levitas** | voir ci-dessous, c'est le plus « physique ». |

### Fulgur et terra : les grands sorts

Ces deux sorts reprennent la recette de Snowgrave (voir [5-sorts-demons-et-ailleurs.md](5-sorts-demons-et-ailleurs.md)) : une **montée** (la menace s'installe), un **moment fort** avec le nom du sort en grand, un **déchaînement**, puis un **final** et le retour au calme. Trois outils, définis juste avant fulgur, servent aux deux :

- `ressorts(max)` monte les éléments de la page sur des **ressorts amortis**. `pousser(x, y, force, portee)` leur donne une vitesse qui les éloigne d'un point (plus ils sont proches, plus ils partent vite) ; `maj(dt, t, tremble)` les ramène à chaque image (`v += (-décalage × 40 - v × 7) × dt` : le 40 rappelle, le 7 freine) et peut les faire trembler. C'est ce qui fait « encaisser » les coups à la page.
- `onde(ctx, o, t, couleur)` dessine une onde de choc : un cercle (ou une ellipse aplatie, pour le sol) qui grandit et s'affine pendant 1,1 s.
- `grandTitre(ctx, texte, t, t0, couleurs)` affiche le nom du sort au moment fort : il arrive en zoom, brille puis s'efface.

Les événements ponctuels sont dans une liste `evenements` de paires `[instant, fonction]` : à chaque image, une fonction est lancée si son instant vient d'être dépassé (`prec < quand && t >= quand`). La secousse est un décalage du canvas (`setTransform`) qui décroît tout seul (`× 0.04^dt`).

**fulgur** (13 s) : le ciel s'assombrit et des nuages roulent en haut (0 à 2,5 s) ; le curseur se charge d'arcs de plus en plus nombreux (2,5 à 4,8 s) ; à 4,8 s un éclair énorme tombe sur le curseur (flash, onde, « FULGUR », la pluie commence) ; jusqu'à 8,2 s la foudre frappe les éléments visibles de la page, de plus en plus vite (intervalle de 0,4 s à 0,09 s) et saute de l'un à l'autre (éclair entre la cible précédente et la nouvelle) ; une colonne de foudre se forme sur le curseur ; à 9,2 s une décharge traverse l'écran et souffle la page.

**terra** (13 s) : la terre gronde (tremblement croissant, poussière, fissures incandescentes qui montent du bas) ; des rochers s'arrachent du sol et tournent autour du curseur, tirés par un ressort vers leur place sur l'orbite, au-dessus d'un sceau de pierre ; à 4,6 s, « TERRA » et des piliers de roche (contour irrégulier tiré au hasard, strates, veine de lave) jaillissent de gauche à droite ; à 6,6 s les rochers se fondent en un bloc géant qui grossit et chauffe ; à 8,3 s il tombe en accélérant (`y = y0 + 2400 t²`) et s'écrase : onde au sol, gerbe de lave, piliers brisés en éclats, toute la page projetée. Les fissures refroidissent ensuite (orange puis rouge sombre).

**Photosensibilité** : un seul grand flash par moment fort (deux pour fulgur, un pour terra). Les frappes rapides de fulgur n'allument qu'une lueur autour de l'impact, jamais tout l'écran, pour éviter un effet stroboscope.

### `aqua` : l'inondation

- `niveau(t)` donne la hauteur de l'eau : `lisse()` la fait monter de 1,5 s à 7 s jusqu'à 86 % de l'écran, puis redescendre de 10 s à 13 s.
- `surface(x, t, n)` additionne **trois sinus** de tailles et de vitesses différentes : la surface ondule sans jamais se répéter de façon visible.
- L'eau est un chemin (`lineTo` tous les 16 px le long de la surface, puis les coins du bas) rempli d'un dégradé bleu clair → bleu profond.
  Le canvas est **au-dessus** de la page : ce qui est sous l'eau paraît bleu, sans rien changer aux éléments.
- `ctx.clip()` limite les reflets (des vagues claires) à l'intérieur de l'eau.
- Une goutte de pluie qui touche la surface crée un **rond** (une ellipse qui grandit et s'efface) ; les bulles montent en ondulant et
  éclatent en rond à la surface.
- Les éléments de la page (`prendre()`) **flottent** : pour chacun, `prof` = sa profondeur sous la surface. Plus il est profond,
  plus il est poussé vers le haut et balancé. Il rejoint cette cible en douceur (`1 - Math.pow(0.08, dt)`), comme freiné par l'eau.
  À la fin, `rendre()` remet tout en place.

### `levitas` : de la physique simple

Chaque élément reçoit un « corps » : position `x, y`, vitesse `vx, vy`, rotation `rot`, vitesse de rotation `vrot`.
À chaque image :

1. **flottement** : une force le ramène vers sa hauteur de vol (`haut`) qui ondule avec un sinus. L'air le freine (`v *= 0.55^dt`) ;
2. **rebonds** : s'il dépasse un bord de **la page entière** (largeur et hauteur du document), il repart dans l'autre sens en perdant 40 % de sa vitesse ;
3. **la souris** : `pointerdown` trouve le corps sous le curseur (en remontant les parents de l'élément cliqué), `pointermove` le déplace et mesure la vitesse du geste ;
   au lâcher, le corps garde cette vitesse : on peut le lancer. Pendant qu'on le tient, la page défile toute seule près du haut ou du bas de l'écran ;
4. **fin** (retaper `levitas`, Échap, ou 1 min 30) : un ressort ramène chaque élément vers `(0, 0)`, c'est-à-dire sa place d'origine, avec un petit rebond ; puis `rendre()`.

Un clic juste après un déplacement est bloqué (`clic()` en phase de capture), pour ne pas suivre un lien qu'on voulait juste déplacer.

---

## Le grimoire (`spellbook`)

### Construction

- `construireGrimoire({ maudit, eveil })` fabrique le livre : un fond sombre, la couverture (avec le trèfle en SVG, `trefle()`), et deux pages.
  `eveil: true` : le livre est construit **fermé** (couverture visible), pour être ouvert ensuite par une animation.
- `ficheSort(s, connu)` fabrique la fiche d'un sort : pastille, nom, élément, puis
  - si le sort est connu : « Incantation : zephyr », sa description, et un bouton **Lancer** ;
  - sinon : un cadenas, « Sort inconnu » et l'indice.
- `trefle(cinq)` dessine les feuilles en forme de cœur à partir d'un seul chemin SVG (`FEUILLE`), tourné selon les angles `ANGLES_4` ou `ANGLES_5`. La cinquième feuille existe toujours, mais à l'échelle 0 sur le grimoire normal : c'est elle qui « pousse » pendant `diabolus`.

### L'ouverture : `ouvrirLivre()`

L'ouverture est animée en JavaScript, image par image, pour que tout reste synchronisé :

```js
const angle = 180 * lisse((p - 0.05) / 0.8);                                // rotation de la couverture, de 0 à 180°
const deplie = angle > 90 ? -Math.cos((angle * Math.PI) / 180) : 0;          // largeur visible du côté gauche
pages.style.clipPath = `inset(0 0 0 ${50 * (1 - deplie)}%)`;                 // on révèle la page de gauche
couv.style.transform = `… rotateY(${-Math.min(angle, 90)}deg)`;
```

Tant que la couverture n'a pas passé 90°, la page de gauche reste cachée. Après 90°, elle se dévoile exactement à la largeur que prendrait
la couverture retournée (`-cos(angle)`) : pas de rectangle qui apparaît trop tôt.
Sur petit écran ou avec `prefers-reduced-motion`, on garde une ouverture CSS simple.

### Les pages et le feuilletage

- `paginer(livre)` remplit les pages : il ajoute les fiches une à une dans la page de gauche et **mesure** si ça dépasse
  (`offsetTop + offsetHeight` comparé à la hauteur utile de la page). Si ça dépasse, la fiche passe sur la feuille suivante.
  La première feuille porte l'en-tête (titre, jauge, compteur). Le nombre de feuilles est rendu pair (une page blanche à la fin si besoin).
- `surveillerMise(livre)` relance `paginer` quand les polices finissent de charger (`document.fonts.ready`) ou quand la page change de taille
  (`ResizeObserver`, qui inclut le zoom) : sinon le texte deviendrait plus grand après la mesure et déborderait.
- `afficherPlanche(livre, k)` affiche la double page `k` (feuilles `2k` et `2k+1`), avec leurs numéros.
- `tournerPage(livre, sens)` anime la feuille qui tourne :
  1. on crée une feuille à deux faces par-dessus la page de droite (ou de gauche si on recule) : le **recto** est une copie de la page qu'on quitte,
     le **verso** une copie de la page qui arrive de l'autre côté ;
  2. on met tout de suite le nouveau contenu dans la page découverte en dessous ;
  3. on fait tourner la feuille de 180° autour de la reliure avec l'**API Web Animations** (`element.animate([...], { duration: 750 })`) ;
  4. à la fin (`onfinish`), on retire la feuille et on affiche la nouvelle double page.

  Flèches ‹ › en bas des pages, ou flèches du clavier (gérées dans `echapGrimoire`, qui gère aussi Échap pour fermer).

### `oneforall` : le sort ultime

Il n'est dans aucune liste (`SORTS` ou `DEMONS`), sinon il compterait dans les grimoires qu'il faut justement compléter.
`interface.js` l'ajoute aux mots reconnus, et `lancerSort()` le traite en premier : tant que `toutDecouvert()` est faux (un sort
des deux grimoires manque dans `lireDecouverts()`), il renvoie `false` sans rien afficher (le sort reste secret) ; sinon il lance
`oneforall()`. Il marche avec les deux grimoires.

Une fois tout découvert, les **deux grimoires** gagnent une **dernière page** avec un seul bouton « One For All » au milieu
(`pageOneForAll()`, ajoutée par `paginer()` après les sorts). Elle tombe toujours à droite : si besoin, une page blanche est
insérée avant. Sur mobile, où l'on ne voit que la première double page, elle vient juste sous la liste des sorts. Le bouton
fait comme les boutons « Lancer » : il ferme le grimoire, puis lance le sort.

L'effet (environ 33 s) suit la recette des grands sorts (`ressorts`, `onde`, `grandTitre`, liste `evenements`) :

- **0 à 1 s, l'éveil** : la page s'assombrit, le halo du curseur bat comme un cœur (deux ondes) et des **veines** vertes partent
  du curseur (même principe que les fissures de terra : une ligne qui avance pas à pas avec des branches, chaque segment ayant sa date
  d'apparition). Leur vitesse est calculée pour qu'elles aient atteint les bords de l'écran à la fin du montage.
- **Le montage des héritages** : chacun des 42 sorts (`[...SORTS, ...DEMONS]`) a son **plan plein écran**, avec une coupe franche
  de l'un à l'autre, et pendant tout le montage **on vole vers le fond de l'écran**. La profondeur est une vraie perspective :
  la caméra avance, et un point du monde `(X, Y, Z)` s'affiche en `(L/2 + S·X/dz, H/2 + S·Y/dz)`, où `dz` est
  sa distance devant la caméra (`ecran()`) : plus il est loin, plus il est petit et proche du centre ; s'il est derrière, on ne le dessine pas.
  La caméra **accélère** pendant tout le montage (vitesse de 4 à 12) : sa position est `zCam(t) = V0·t + ½·a·(t − 1)²`.
  `dessinerPlan(plan, u)` dessine tout dans la couleur du sort (`rvb()` transforme `#ff7a3d` en `[255, 122, 61]`, puis `fonce(k)` et
  `clair(k)` l'assombrissent ou l'éclaircissent) :
  - un **tunnel** : un anneau tous les 0,6 en profondeur, chacun avec sa teinte ; comme la caméra avance, ils grandissent vers nous
    et de nouveaux apparaissent au fond, où brille une lumière. Un anneau passe une dizaine de fois par seconde au même endroit de
    l'écran : les teintes sont donc proches les unes des autres, sinon ce serait un clignotement (photosensibilité).
    Pour la profondeur, un anneau est d'autant plus clair qu'il est loin (il se fond dans la lumière du fond), et son bord est un
    trait fin, d'autant plus épais et visible qu'il est proche ;
  - des **lignes de vitesse** posées autour de l'axe de la caméra, chacune d'une **couleur au hasard** (`hsla(h, 95 %, 65 %)`), qui
    filent vers les bords et repartent au fond quand on les dépasse. Chacune est dessinée comme un trapèze : son épaisseur dans le
    monde (`w`) est divisée par la distance, elle est donc fine au loin et épaisse tout près, et elle devient plus visible en approchant ;
  - de la **poussière** : des points immobiles dans le monde, qu'on traverse ; ils grossissent et s'éclairent en approchant ;
  - l'**hyperespace**, pendant les 0,8 dernières secondes : les lignes de vitesse s'étirent et s'épaississent,
    et la lumière du fond grandit jusqu'au blanc de 100 % ;
  - le **flash de couleur** là où le trait arrive sur le sort : une lueur fixée dans le monde, qui grandit donc à mesure qu'on s'en
    approche et s'éteint en 0,3 s (locale, pas un écran blanc) ;
  - le **souvenir du sort** : son moment le plus fort qui **se rejoue**, un peu flou (le froid qui gagne l'écran puis le casse pour
    glacies, la lame qui le traverse pour lamina…), et qui grandit un peu pendant le plan. Tous les souvenirs sont dans une seule vidéo
    muette, `assets/video/souvenirs.mp4` (480 × 300, 280 Ko) : un morceau par sort, dans l'ordre du grimoire, et **chaque morceau dure
    exactement le temps du plan de son sort**. La vidéo démarre avec le montage ; à chaque image, on regarde où elle en est
    (`souvenirs.currentTime + 1`) et on ne la dessine que si ce temps tombe dans le plan en cours : si elle n'est pas encore chargée
    ou en retard, le sort passe sans souvenir plutôt qu'avec celui d'un autre. Si elle a plus de 0,3 s de retard, on la recale
    (`currentTime = t − 1`, une fois par seconde au plus). Elle est dessinée en mode `screen` : seules les parties lumineuses
    du sort ressortent sur le tunnel. Elle est chargée à l'avance (`fetch`) dès que tout est découvert.
    Elle a été faite en filmant chaque sort en vrai dans Chrome (Playwright, un carré vert en haut à gauche au lancement pour
    retrouver l'instant exact dans la vidéo), puis en coupant autour de son moment le plus fort (choisi à la main) un morceau de la
    durée de son plan (ffmpeg : flou léger, bords assombris). Les sorts de texte ont un morceau noir. **Si on ajoute ou retire un sort,
    la durée ne correspond plus** (`Math.abs(souvenirs.duration + 1 − T_CENT) < 0,5`) : la vidéo est ignorée tant qu'on ne l'a pas refaite ;
  - pour les **sorts de texte** (`TEXTES_SORTS` : sans, papyrus, temmie, possessio), pas d'image mais une **phrase d'encouragement**
    dans leur police (Comic Sans, Papyrus, la police du site temmifiée, et à l'envers pour possessio) ;
  - le nom du sort (réduit s'il est trop large) et le pourcentage, par-dessus le trait pour rester lisibles (la phrase aussi).

  Le montage va **de plus en plus vite** (`dureePlan(k, id)`, ≈ 27 s en tout) : jusqu'à papyrus, le dernier des sorts de texte du
  début, les plans restent longs pour qu'on lise les phrases (de 1 s à 0,85 s) ; juste après, on passe d'un coup à 0,7 s, puis ça
  accélère de plus en plus (courbe en carré) jusqu'à 0,34 s. Seule exception : possessio, un sort de texte placé plus loin, garde
  0,9 s pour qu'on lise sa phrase. Si on change ces durées, il faut refaire la vidéo des souvenirs. Un plan ne dure jamais moins de 0,34 s :
  **jamais plus de trois coupes par seconde**, la limite habituelle pour ne pas gêner les personnes photosensibles. Tous les autres moments sont calculés à partir de la fin
  du montage (`T_CENT`) : un sort ajouté à un grimoire apparaît tout seul.
- **Le trait blanc** : un seul trait **continu** qui file devant nous de sort en sort. Sa tête passe par des points de contrôle
  (liste `controles`) : au loin (`LOIN` devant la caméra) au début du plan de chaque sort, et tout près (`PROCHE`), écartée sur le côté
  (une fois à gauche, une fois à droite), au milieu du plan. Entre deux sorts, elle revient donc vers nous et **sort de l'écran**,
  puis repart au loin plus vite que la caméra vers le sort suivant. `tete(t)` passe par ces points avec une courbe de Catmull-Rom
  (sur X, Y et la distance), donc le trait tourne sans angle. Il part de tout près au début et finit au loin, sur le curseur.
  `dessinerSerpent(t, couleur)` prend le chemin de la tête pendant la dernière seconde et le projette avec la caméra d'aujourd'hui :
  les points les plus anciens sont maintenant près de nous (grands, épais) ou déjà derrière, si bien que le trait arrive de hors
  de l'écran, épais, et s'affine jusqu'à la tête au loin (épaisseur `0,022 × S / dz`). Trois couches (un halo de la couleur du sort,
  un blanc crème, un cœur blanc) et une étoile à quatre branches au bout.
- **100 %** : le blanc total tient 0,15 s, puis « ONE FOR ALL » ; les couleurs des 42 sorts se mettent à tourner autour du curseur.
  `grandTitre()` réduit le texte s'il est plus large que 90 % de l'écran (mobile).
- **La concentration (3 s)** : des traits de vent foncent vers le curseur, la page est **attirée** (`pousser()` avec une force négative,
  appliquée à chaque image) et tremble de plus en plus, les points de couleur s'enroulent dans une boule d'énergie qui grossit.
  Une **aura** de flammes vertes monte du curseur (des disques qui rétrécissent en montant), et la puissance déborde : la foudre part
  du curseur et frappe des éléments de la page, toutes les 0,35 s au début, toutes les 0,1 s à la fin (`prochaineFrappe`).
- **Le cri** : pendant la concentration, « Au-delà des limites… » s'écrit lettre par lettre en bas de l'écran (une lettre toutes
  les 0,07 s : `phrase.slice(0, n)`), puis « PLUS ULTRA !!!! » éclate en grand (`grandTitre()`) au début du silence.
- **Le silence (0,8 s)** : `dt` vaut 0, donc plus rien ne bouge (les arcs restent figés), l'obscurité est presque totale.
- **Le coup** : le blanc total tient 0,22 s, puis la **déflagration** : neuf anneaux de lumière (du blanc au bleu nuit), chacun dessiné
  comme un cercle déformé par des sinus et étiré en largeur, qui grandissent très vite puis ralentissent ; un trait horizontal traverse
  l'écran avec des taches de couleur. En même temps : trois ondes de choc, seize éclairs jusqu'aux bords, 320 éclats aux couleurs des sorts,
  la page projetée très loin (`pousser` 4500) que les ressorts ramènent. L'obscurité est repoussée par l'onde : un dégradé radial
  transparent au centre dont le rayon grandit. **L'écran se brise** (`briserEcran()`) : une grille d'éclats autour du point
  d'impact (14 rayons coupés par 7 cercles irréguliers, comme la vitre de chara). Chaque éclat est un polygone de verre (un reflet
  en diagonale, une arête sombre et une arête claire) qui **pend encore par son coin le plus haut** : 0,9 s avant de lâcher, il se met
  à pencher et à se balancer de plus en plus (rotation autour de ce coin), puis il se détache et tombe en tournant (pesanteur).
  Ceux du centre lâchent d'abord, puis de plus en plus loin (`td = coup + 1 + anneau × 0,5 + un peu de hasard`) : l'écran
  se vide morceau par morceau, et tout est tombé avant la fin du sort. 0,8 s après, **l'onde de retour** : un deuxième choc un peu moins fort
  (onde, éclairs, page à nouveau projetée).
- **Ensuite** : la lumière du point d'impact refroidit, des étincelles de toutes les couleurs remontent, quelques arcs crépitent encore.

**La musique** (`assets/audio/oneforall.mp3`, les 50 premières secondes du morceau, sans aucune coupe) démarre au début du
morceau en même temps que le sort et se joue d'un seul tenant, avec un fondu au début et un fondu de 2 s à la fin du sort
(`musique.volume` mis à jour à chaque image). Elle n'est plus calée sur le coup : des versions précédentes rallongeaient la montée
en rejouant des mesures pour que l'explosion tombe sur le coup, mais on entendait la musique « revenir en arrière ».
Si le navigateur refuse de jouer le son, `play()` échoue sans bruit (`.catch`) et le sort
continue. À la fin, la musique est arrêtée et libérée.

**Le bouton « Skip »** (`.sort-skip`, en bas à gauche) est un piège : au lieu de passer le sort, il le **relance depuis le début**.
Le clic lève un drapeau (`relancer`) ; à l'image suivante, la mise à jour nettoie tout (`arreter()` : canvas, bouton, musique, page
remise en place), libère le sort (`fini()`), le relance (`oneforall()`) et renvoie `false`. Pour ça, `boucle()` s'arrête maintenant
quand la mise à jour renvoie `false` (sans appeler `fin`) ; les autres sorts ne renvoient rien, donc rien ne change pour eux.

`dessinerEclair()` accepte maintenant ses couleurs en 5ᵉ paramètre (halo, contour, cœur) : bleu par défaut, vert (`VERT`) ici.

### Grimoire complet : le bouton « Félicitations ! »

Quand tous les sorts d'un grimoire sont découverts (les 22 du grimoire normal, ou les 20 du grimoire maudit), `boutonBravo()` ajoute
un bouton `.bravo` tout en haut de l'accueil, juste avant `.eveil` (il n'existe que sur l'accueil, donc rien ailleurs).
Il est appelé au chargement de la page et à chaque sort découvert (`decouvrir()`) : le bouton apparaît dès le dernier sort lancé.
Chaque clic (`lacherChat()`) pose à un endroit au hasard de l'écran un chat noir qui applaudit (`assets/img/chat-felicitations.webp`,
vidéo de hakimdoski10 sur Instagram, fond retiré, crédit affiché dessous). La position est tirée pour que l'image reste entière à l'écran ;
le chat disparaît au clic ou après 8 s. `.bravo-chat` est dans `EXCLUS`, pour que les sorts ne l'emportent pas avec la page.

### `diabolus` : le grimoire devient maudit

`diabolus()` est une suite d'étapes programmées avec `setTimeout` (tableau `etapes` de `[instant en ms, fonction]`) :

1. le livre se trouble, le fond s'assombrit ;
2. des phrases apparaissent une à une (« Espérance. », « Foi. »…) ;
3. 3,3 s : la cinquième feuille pousse (`pousserFeuille`) et l'écran tremble ;
4. 4,7 s : `devenirMaudit()` : classe `maudit` sur `<html>` et sur le livre, sauvegarde dans `sessionStorage`, explosion rouge,
   la liste du livre devient `DEMONS` et on repagine ;
5. 6,7 s : `ouvrirLivre()` ; 8,1 s : notification de fin.

Retaper `diabolus` sur un grimoire maudit lance **`benediction()`** : une lumière descend, la cinquième feuille se flétrit et tombe en cendres,
le grimoire redevient normal (on retire `maudit` partout).

---

## Les modes qui restent (`sans`, `papyrus`, `temmie`)

Certains sorts ne sont pas une animation qui se termine : ils changent le site **jusqu'à ce qu'on retape le mot**, même en changeant de page.

```js
window.Sorts.enregistrerMode("papyrus", {
  exclut: ["sans"],                                   // les deux polices ne se cumulent pas
  activer() { racine.classList.add("papyrus"); },
  desactiver() { racine.classList.remove("papyrus"); },
});
```

- La liste des modes actifs est dans `sessionStorage` (clé `modes`, tableau JSON).
- `enregistrerMode(nom, mode)` : déclare le mode **et le réactive tout de suite** s'il était actif (c'est ce qui le fait survivre au changement de page).
  Pour les polices, le script du `<head>` remet déjà la classe avant l'affichage, pour éviter un flash.
- `basculerMode(nom)` : interrupteur. Renvoie `true` si le mode vient d'être activé (pour afficher un message d'arrivée seulement à ce moment-là).
- `toutRetablir()` (chronos) : désactive tous les modes, arrête la lévitation et efface le thème actif.

---

## Un mot, deux sorts (`noelle`)

`noelle` existe dans les deux grimoires. Au début de `lancerSort()` :

```js
if (estMaudit()) id = (DEMONS.find((s) => s.mot === id) || { id }).id;
```

En mode maudit, on cherche dans `DEMONS` un sort dont le **mot** est celui tapé : `noelle` devient `snowgrave`.
Pour les autres mots, rien ne change (leur `id` est leur mot). Le grimoire normal garde sa Noelle, le maudit a la sienne.

## `window.Sorts` : ce que le fichier rend disponible

```js
window.Sorts = {
  lancer, konami, ouvrirGrimoire, diabolus, decouvrir, estMaudit,
  enregistrerDemons, enregistrerAilleurs, enregistrerMode, basculerMode, toutRetablir,
  liste: SORTS, demons: DEMONS,
  outils: { toile, boucle, unique, trembler, souris, leger, alea, lisse, elementsVisibles, prendre, rendre, notifier },
};
```
