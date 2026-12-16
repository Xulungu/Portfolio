# 5. `demons.js` et `ailleurs.js` : les autres sorts

Ces deux fichiers ne contiennent **que des sorts**. Toute la mécanique (règles des grimoires, découverte, outils) est dans `sorts.js` :
lis d'abord [4-sorts-et-grimoire.md](4-sorts-et-grimoire.md).

Les deux fichiers commencent de la même façon :

```js
(function () {
  "use strict";
  if (!window.Sorts) return;                       // sorts.js n'est pas chargé : on ne fait rien
  const { toile, boucle, unique, … } = window.Sorts.outils;
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const racine = document.documentElement;
  …
```

et se terminent par l'enregistrement de leurs sorts auprès de `sorts.js` :

```js
window.Sorts.enregistrerDemons({ sanguis, inferno, … });    // demons.js
window.Sorts.enregistrerDemons({ omega, knight, … });       // ailleurs.js : ses sorts sombres
window.Sorts.enregistrerAilleurs({ sans, toby, … });       // ailleurs.js : le reste
```

Que le sort soit enregistré avec `enregistrerDemons` ou `enregistrerAilleurs` n'a pas d'importance pour les règles :
**c'est sa place dans la liste `SORTS` ou `DEMONS` de `sorts.js` qui décide dans quel grimoire il marche.**

Presque chaque sort commence par :

```js
if (reduit) { notifier("…"); fini(); return; }
```

Avec « moins d'animations » demandé par le système, on affiche juste une phrase.

---

## `demons.js` — les sorts du grimoire maudit

Petit outil propre au fichier : `sprite(stops)` pré-dessine un dégradé rond (même astuce que `magie.js`), et `magie()` renvoie `window.Magie` sauf en mode réduit.

| Sort | Comment c'est fait |
|---|---|
| **sanguis** | Interrupteur : si le thème `enfer` est déjà actif, on l'enlève. Sinon : une nappe de sang descend du haut de l'écran **par à-coups** (la vitesse varie avec un sinus), avec des coulures et un reflet, puis `basculerTheme("enfer")` passe le site au rouge sang (variables et voile dans le CSS `html.enfer`). |
| **inferno** | Un front de flammes monte du bas : une ligne dont la hauteur ondule, remplie de particules de feu (sprites pré-dessinés), avec un fond rougeoyant. Puis tout retombe en braises. |
| **catena** | Classe `enchaine` sur `<html>` (page grisée et légèrement rétrécie). Des chaînes (maillons dessinés en ellipses alternées) jaillissent des bords vers un sceau au centre, tiennent la page, puis se brisent en maillons qui tombent. |
| **oculus** | Un œil au centre : des veines pré-calculées, une paupière qui s'ouvre, cligne et se ferme. L'iris suit le curseur (angle `Math.atan2` vers la souris) et la pupille fendue se dilate quand la souris approche. |
| **lamina** | Une lame noire passe le long d'une diagonale proche du centre, suivie d'un trait rouge. Puis l'écran « s'ouvre » : classe `tranche` sur `<html>`, qui décale le contenu dans la direction perpendiculaire à la coupe (`--tranche-x`, `--tranche-y`). Le sort knight réutilise cette coupe. |
| **spiritus** | Des esprits pâles (une tête ronde et une traîne ondulante) traversent l'écran. S'ils passent près du curseur, ils s'en écartent, puis repartent dans l'autre sens. |
| **possessio** | Classe `possede` (page en noir et blanc, titres qui tremblent). Chaque élément (`prendre`) se retourne l'un après l'autre (`rotate(180deg)` ou `scaleX(-1)`, avec une transition « élastique »), des murmures rouges apparaissent et montent, puis tout se remet et `rendre()`. |
| **ruina** | Le ciel s'embrase ; une pluie de météores tombe, de plus en plus dense. Chaque impact laisse un cratère fumant et **pousse** les éléments proches (fonction `pousser` : une vitesse dirigée à l'opposé de l'impact, plus forte quand on est près). Un météore géant grossit en approchant, puis à l'impact : flash, ondes de choc, crevasses en fusion, toute la page est soufflée, et un ressort ramène chaque élément à sa place. |
| **sigillum** (Konami) | Un sceau se trace petit à petit (`k` = proportion de la longueur déjà dessinée de chaque ligne brisée), puis le démon ouvre les yeux. |
| **reality.exe** | La réalité du portfolio se corrompt de plus en plus fort, jusqu'à un écran noir, puis tout revient exactement comme avant. Détails juste en dessous. |

### Ruina en détail : une physique en trois lignes

Chaque élément a une position `x, y` et une vitesse `vx, vy`. À chaque image :

```js
p.vx += (-p.x * 14 * retour - p.vx * 3) * dt;   // un ressort tire vers 0 (sa place) et l'air freine
p.x  += p.vx * dt;                               // la vitesse fait avancer
p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg)`;
```

`-p.x * 14` est la force du ressort (plus on est loin, plus ça tire), `-p.vx * 3` le frottement. Juste après le grand impact, `retour` est petit
pour que les éléments aient le temps de voler avant d'être rappelés.


### reality.exe en détail : une corruption qui empire

Tout le sort tient dans **une seule boucle** (`boucle`) d'environ 21 secondes. Une variable `phase` dit où on en est, et un tableau de dates `T` dit quand passer à la suivante : `if (phase === 1 && t >= T.rupture) { phase = 2; … }`. Chaque changement de phase ne s'exécute donc qu'une fois. Une variable `rage = 1 + t / 3` grandit avec le temps : elle multiplie le nombre et la taille des pixels, pour que tout empire.

| Phase | Quand | Ce qui se passe |
|---|---|---|
| 1. Infection | 0 s | À chaque image, des « pixels » carrés de couleurs criardes apparaissent **le long du trajet** du curseur (`avant + (souris − avant) × k` avec `k` au hasard : la traînée reste continue même si la souris va vite). Leurs positions sont arrondies à une grille de 4 px pour l'effet pixelisé. En plus, des blocs corrompus apparaissent n'importe où à l'écran, de plus en plus souvent (la « contagion »). |
| 2. Déni | 5 s | Un `TreeWalker` parcourt **tous les nœuds de texte** de la page et garde leur texte d'origine. Toutes les 0,1 s, `corrompre(force)` remplace des lettres par des symboles (`█▓▒░#@…`), remplace parfois un texte entier par un intrus (`null`, `404`, `it sees you`…), et remet parfois le texte normal (le « déni »). `sauter()` décale quelques éléments de côté pendant 0,1 s, comme une image qui décroche. Les liens et boutons se plaignent (« pourquoi tu me touches »…) au survol, au focus clavier, et tout seuls plusieurs fois par seconde : classe `reality-plainte` + un `::after` en CSS (le vrai texte est juste rendu transparent). |
| 3. Rupture | 11 s | La page tremble fort en continu (`reality-seisme`). Un voile avec `backdrop-filter` inverse les couleurs ou les décale (`hue-rotate`), mais **jamais plus de ~2 fois par seconde** (au-delà de 3 flashs par seconde, un clignotement peut déclencher des crises chez les personnes photosensibles). Toutes les 1,75 s, chaque élément à l'écran reçoit **deux clones** (`cloneNode`) qui tremblent en sens opposés, l'un rose, l'autre cyan ; on leur retire leurs `id` (sinon il y aurait des doublons) et on les rend `inert`. De fines bandes colorées déchirent l'écran. Les textes sont presque illisibles. |
| 4. Effacement | 18 s | Écran noir total. **Sous le noir**, `toutRemettre()` rend chaque texte d'origine, chaque style (`rendre`), retire les plaintes, les clones, le voile et le canvas. Puis le noir s'efface : la page est intacte. |

**Les petits détails :**

- **« Leaving already? :( »** : un écouteur `mouseout` sur le document repère le curseur qui sort **par le haut** de la page (`e.clientY <= 0` et `relatedTarget` vide), c'est-à-dire vers les onglets ou la croix. On affiche alors une petite fenêtre dans la page pendant 2,2 s. Rien n'empêche de fermer : on n'utilise pas `beforeunload`.
- **« You again? » / « I remember you. »** : le nombre de lancers est compté dans `sessionStorage` (clé `reality`), comme le grimoire : il est oublié à la fermeture de l'onglet. La 2ᵉ fois et à partir de la 3ᵉ, la phrase s'écrit sur l'écran noir (qui dure alors 2 secondes de plus pour qu'on ait le temps de la lire).
- **Animations réduites** : le sort se contente d'une notification.
- Si l'onglet est caché pendant le sort, la boucle peut sauter plusieurs phases d'un coup : c'est pour ça que `toutRemettre()` est aussi appelée à la toute fin (elle peut être appelée deux fois sans problème).
- Le mot contient un point : `interface.js` ajoute chaque touche d'un caractère (dont `.`) à `saisie`, donc `"reality.exe"` se tape comme les autres. L'`id` du sort est aussi `"reality.exe"`.

---

## `ailleurs.js` — les clins d'œil à Undertale et Deltarune

Les effets et les textes sont **originaux** : aucun personnage, image ou dialogue des jeux n'est reproduit (pour les droits d'auteur).
Les références passent par les noms des sorts, des couleurs, des formes simples et quelques mimiques très courtes.

### Les outils propres au fichier

| Outil | Rôle |
|---|---|
| `policePixel()` | charge la police pixel **VT323** depuis Google Fonts, une seule fois, au premier sort qui en a besoin (pas de téléchargement si on ne lance jamais ces sorts) |
| `dialogue(texte, { duree, haut })` | la boîte de dialogue noire à bord blanc des RPG, texte tapé lettre par lettre, retirée après `duree` ms |
| `COEUR` + `dessinerCoeur(ctx, x, y, taille, couleur)` | un cœur en pixels décrit par une grille de `0` et de `1` (chaque `1` = un carré dessiné) |
| `fissure()`, `trait()`, `eclatsEcran()` | fissures en zigzag et découpage de l'écran en éclats (utilisés par chara) |
| `grain()` | petit projectile blanc (utilisé par omega) |
| `epee()`, `colonne()` | une épée blanche et une colonne de ténèbres (« fontaine ») : utilisées par knight et roaring |

### Les sorts du grimoire normal

| Sort | Comment c'est fait |
|---|---|
| **sans** | **Mode** (reste actif) : classe `comic` sur `<html>`, tout passe en Comic Sans. Voir « les modes » plus bas. |
| **toby** | Cherche le premier grand titre visible. Un chiot blanc (sprite en pixel art `assets/img/sprites/chien.png`, un chien quelconque et pas celui du jeu) arrive, aboie, part en **emportant le titre** (on applique au titre le même déplacement que le chien), revient et le repose. Le style d'origine du titre est gardé dans `avant` et remis à la fin. |
| **temmie** | **Mode** : `temmifierPage()` parcourt **tous les nœuds de texte** de la page avec un `TreeWalker` (un outil du navigateur qui visite chaque texte un par un), garde chaque texte d'origine, et le remplace par sa version aux majuscules/minuscules au hasard (`temmifier()`). Les titres sont re-mélangés toutes les 700 ms. Désactiver remet tous les textes d'origine. Les zones `IGNORE_TEM` (grimoire, formulaires, code…) ne sont pas touchées. |
| **papyrus** | **Mode** : classe `papyrus` (toute la page en police Papyrus) et un grand « NYEH HEH HEH ! » à l'activation. |
| **mettaton** | Show télévisé : projecteurs qui balayent l'écran, confettis, bandeau d'audience. |
| **noelle** | Beaucoup de neige : 80 % de petits flocons lents, 20 % de gros plus rapides (la vitesse dépend de la taille, ce qui donne de la profondeur) ; la neige s'entasse en bas (`neigeAuSol` grandit jusqu'à 46 px, avec un bord ondulé fait de deux sinus). La guirlande d'ampoules est revenue, et des boules de Noël pendent du haut de l'écran : chacune est un **pendule** (l'angle suit un sinus, la position de la boule se calcule avec `sin` et `cos` de cet angle) avec un dégradé radial pour le reflet. `BLAGUES` est une liste de 20 paires [question, chute] : on en tire une au hasard, la chute arrive 3,9 s après la question, suivie de « Fahahaha ! ». |
| **ralsei** | Voile vert de soin (classe `soigne`), anneau autour du curseur, nombres « +N PV » au-dessus des éléments visibles, un gâteau qui tombe. |
| **berdly** | Des post-it (`.berdly-note`) avec des remarques pédantes se collent près des éléments, un compteur de QI monte (`.berdly-qi`), des plumes bleues tombent, les titres sont soulignés en rouge (classe `pedant`). |
| **susie** | Une vague violette en croissant traverse l'écran à la hauteur du curseur. Chaque élément touché reçoit la classe `choc` (secousse en CSS) et un nombre de dégâts ; bannière « RUDE BUSTER ». |

### Les sorts du grimoire maudit

| Sort | Comment c'est fait |
|---|---|
| **gaster** | Le site « plante » : fausse fenêtre « ne répond pas », bandes de l'écran décalées et blocs de couleur (glitchs), écran noir avec des symboles qui s'écrivent, puis tout « redémarre ». |
| **spamton** | Des fenêtres de publicité envahissent l'écran ; en fermer une en ouvre deux autres. |
| **chara** | Écran noir, texte rouge tapé lentement. Des entailles rouges traversent l'écran de plus en plus vite ; chacune laisse une **fissure** (`fissure()` : zigzag avec branches). Puis l'écran éclate : on dessine le verre fissuré dans un calque (`figer()`), `eclatsEcran()` le découpe en polygones autour du centre (même technique que glacies), et chaque morceau tombe en tournant. Dans le noir, un grand `=)` rouge apparaît. |
| **jevil** | Chaque élément (`prendre`) tourne à sa propre vitesse, des cartes à jouer (♠♥♣♦ dessinées sur des rectangles blancs) tournent autour du centre. |
| **omega** | Fond vert sombre, tuyaux organiques qui poussent depuis les bords (courbes de Bézier quadratiques dessinées comme des anneaux), yeux posés sur les tuyaux qui suivent le curseur et clignent, une télévision au centre avec des **parasites** (une petite image de pixels au hasard, recalculée à chaque image et agrandie), des mâchoires dans les coins, des projectiles tirés vers le curseur et une étiquette « FICHIER SAUVEGARDÉ » qui se corrompt. |
| **knight** | Une épée géante tombe et se plante, une fontaine de ténèbres (`colonne()` : noire au centre, bords blancs) s'élargit pendant que le noir monte du sol, jusqu'à recouvrir l'écran. Une pluie d'épées dans le noir, puis la coupe de lamina : l'écran noir est découpé en **deux polygones** de part et d'autre de la diagonale, qui s'écartent (translation le long de la normale à la coupe) et s'effacent. Des éclats de ténèbres volent. |
| **roaring** | Ciel étoilé, brume rouge. Au fond, des titans (un polygone `TITAN` de points relatifs, agrandi selon la taille de l'écran) se lèvent lentement et s'approchent. Leurs yeux (deux ellipses rouges et blanches) clignent ; deux **rugissements** (`rugissements`) font trembler l'écran, embrasent les yeux, ouvrent la gueule (un zigzag de crocs) et envoient une onde de choc. Les fontaines de ténèbres sont dessinées **après** les titans : elles sont devant eux. |
| **genocide** | Toute la page : d'abord les éléments affichés à l'écran, un par un, puis le reste plus vite. Chaque élément reçoit un coup de lame rouge droit (une ligne qui se trace en 0,1 s puis s'affine) ; 0,26 s plus tard il reçoit la classe `poussiere` (invisible) et, s'il est à l'écran, `poudrer()` le remplace par une grille de grains gris qui s'envolent de gauche à droite. Le compteur « Restants » descend ; à la fin, tout revient. |
| **kris** | Classe `sans-controle` sur `<html>` (le vrai curseur disparaît). Le cœur tremble, est arraché et jeté dans une cage dont la porte se referme. |
| **noelle** (Snowgrave) | Même mot que la Noelle du grimoire normal (voir « Un mot, deux sorts » dans [4-sorts-et-grimoire.md](4-sorts-et-grimoire.md)). Le sort le plus long (15 s), raconté plus bas en détail. |

### Snowgrave en détail : faire ressentir la puissance

Tout est dessiné dans un seul canvas, mais l'écriture change par rapport aux autres sorts : au lieu de tout calculer à partir de `t`,
une liste d'**événements** `[instant, fonction]` déclenche les moments forts une seule fois (`prec < quand && t >= quand`).

| Instant | Ce qui se passe | Comment |
|---|---|---|
| 0 s | « Regarde ce qu'il se passe… », la page s'assombrit, le givre gagne les bords | voile bleu nuit ; `branche()` récursive pour le givre |
| 3,6 s | **la charge** au curseur | des traits filent en **spirale** vers le curseur (on diminue la distance et on augmente l'angle à chaque image) ; un sceau (deux cercles, deux triangles qui tournent en sens contraires, un flocon) ; un cœur lumineux (dégradé radial) grossit ; tout tremble de plus en plus |
| 5,4 s | **la libération** | éclair blanc, onde de choc (un cercle qui grandit et s'affine), « SNOWGRAVE » en grand, puis la neige engloutit l'écran : dégradé gris clair → bleu-violet → indigo et gros flocons, étirés par la rafale |
| 5,7 s | **les colonnes** | la principale sur la cible, puis une rafale de gauche à droite ; chacune fait trembler l'écran et lance des éclats depuis le sol ; un flocon géant tourne derrière la cible |
| 8,5 s | **le gel** | tout devient blanc, la cible est dans un cristal (hexagone pointu en haut et en bas), « 99999 » tombe dessus, et **le temps s'arrête** : pendant 0,9 s, `dt` vaut 0, donc plus rien ne bouge |
| 9,7 s | **l'éclatement** | des fissures partent du centre, puis le cristal se découpe en triangles (centre + 12 points du bord) qui volent avec la gravité ; dernière onde de choc |

- **La secousse** : tout le dessin est décalé au hasard (`ctx.setTransform(1, 0, 0, 1, dx, dy)`) d'une valeur `secousse` qui retombe toute seule
  (`× 0,04^dt` : elle perd 96 % par seconde) ; chaque coup la remonte.
- **Les éléments de la page** sont des **ressorts amortis** : `pousser()` leur donne une vitesse (plus forte s'ils sont proches de l'impact),
  et à chaque image ils sont rappelés vers leur place (`-ox × 40`) et freinés (`-vx × 7`). Ils sont soufflés, puis reviennent en oscillant un peu.

### Les modes (sans, papyrus, temmie)

Ils utilisent `window.Sorts.enregistrerMode()` (expliqué dans le fichier 4). Exemple complet, le sort sans :

```js
window.Sorts.enregistrerMode("sans", {
  exclut: ["papyrus"],
  activer() { racine.classList.add("comic"); },
  desactiver() { racine.classList.remove("comic"); },
});
function sans() {
  if (window.Sorts.basculerMode("sans")) {
    dialogue("* heh. tout le site est en comic sans maintenant…");   // seulement à l'activation
    notifier("heh heh. (retapez « sans » pour revenir à la police normale)");
  } else notifier("La police normale est de retour. heh.");
}
```

Ces sorts ne sont pas entourés de `unique()` : ce ne sont pas des animations qui durent, juste un interrupteur.

---

## Techniques de dessin qui reviennent

- **Chronométrer une scène** : des constantes (`CHUTE = 0.9, OUVRE = 1.5, NOIR = 6.2…`) et des tests `if (t >= OUVRE && t < COUPE)`.
  Pour une apparition douce : `alpha = lisse((t - DEBUT) / DUREE_FONDU)`.
- **Fondu de sortie général** : `const nuit = lisse(t / 1.2) * (1 - lisse((t - (DUREE - 1.2)) / 1.2));`
  monte de 0 à 1 au début, reste à 1, redescend à 0 à la fin. On multiplie toutes les opacités par `nuit`.
- **Lueur** : `ctx.shadowColor = "#ff0022"; ctx.shadowBlur = 20;` avant de dessiner, puis `ctx.shadowBlur = 0` (c'est coûteux, il faut le remettre à 0).
- **Rotation d'un dessin** : `ctx.save(); ctx.translate(x, y); ctx.rotate(angle); … ; ctx.restore();`.
  `save` / `restore` encadrent tout changement de position, d'angle ou d'opacité pour ne pas l'appliquer au dessin suivant.
- **Dégradés** : `ctx.createLinearGradient(...)` / `createRadialGradient(...)` + `addColorStop(position, couleur)`.
- **Supprimer des particules mortes** : on parcourt le tableau **à l'envers** (`for (let i = t.length - 1; i >= 0; i--)`) pour pouvoir utiliser `splice(i, 1)`
  sans sauter d'élément.
