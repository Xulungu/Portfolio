# 2. Le CSS : `style.css`

Tout le style du site est dans **`assets/css/style.css`** (environ 1 400 lignes).

Le fichier est découpé en blocs séparés par des commentaires repérables :

```css
/* ---------------------------------------------------------------- cartes projets */
```

Pour trouver le style d'un élément : chercher sa classe (`Ctrl+F` « .portail ») ou le titre du bloc.

---

## Les variables (`:root`)

Tout en haut, `:root { … }` définit des **variables CSS** (`--nom: valeur`) réutilisées partout avec `var(--nom)` :

| Variable | Utilisation |
|---|---|
| `--fond`, `--fond-2` | fond de page (bleu nuit presque noir) |
| `--panneau`, `--panneau-plein`, `--bord` | fond et bordure des cadres « fenêtre » |
| `--cyan`, `--bleu`, `--violet`, `--or` | couleurs d'accent |
| `--texte`, `--texte-doux` | couleur du texte normal et secondaire |
| `--feu`, `--foudre`, `--glace`, `--ombre` | couleurs des « éléments » des compétences |
| `--rang-e` … `--rang-s` | couleurs des rangs E à S |
| `--titre`, `--ui` | polices : Cinzel pour les titres, Rajdhani pour le reste |
| `--haut-entete` | hauteur de la barre du haut (sert aussi à décaler le contenu) |
| `--largeur` | largeur maximale du contenu |

**Pourquoi c'est pratique :** les thèmes des sorts changent juste ces variables. Par exemple « arise » :

```css
html.monarque {
  --cyan: #b794ff;
  --bleu: #6d3bd8;
  --texte: #e6dcff;
}
```

Tous les éléments qui utilisent `var(--cyan)` deviennent violets d'un coup, sans réécrire leur style.

---

## Les blocs dans l'ordre du fichier

| Bloc | Contenu |
|---|---|
| fond | le `<canvas id="mana">` en plein écran derrière tout (`z-index: -1`) et le voile sombre sur les bords |
| entête | barre du haut fixe, logo, menu, menu burger (mobile), barre de progression « MP » |
| mise en page, panneaux | sections `.bloc`, cadres `.fenetre` (bord lumineux et coins) |
| boutons | `.bouton`, `.bouton-principal` |
| cercle magique | rotation des anneaux du SVG (`animation: tourne …`) |
| accueil | la section d'arrivée, le nom en grand (`.lueur`), la carte de profil, les jauges |
| rangs | `.rang-e` … `.rang-s` : chaque rang choisit sa couleur (`--rang`) |
| cartes projets | les « portails » de la page d'accueil, l'effet vortex au survol, la pastille de statut |
| compétences | les cartes dépliables, la barre de progression, la liste des AC |
| inventaire | les cases des technologies, couleur selon la rareté |
| contact, pied de page, notifications | formulaire, bas de page, notifications en haut à droite |
| transition entre les pages | la mosaïque de tuiles qui couvre l'écran au changement de page |
| visionneuse d'images | l'image agrandie au clic |
| page projet | en-tête du projet, fiche, galeries, tableau des AC |
| apparition au défilement | `.js .apparition` (invisible et décalé) → `.visible` (affiché) |
| animations | les `@keyframes` partagées (`tourne`, `clignote`, `tremblement`…) |
| responsive | adaptations pour les petits écrans (`@media (max-width: …)`) |
| sprites du jeu, fiches des cartes | page Motrilem |
| easter eggs : monarque, surcharge | thèmes et effets des premiers easter eggs |
| espace enseignants | la partie « Pour les enseignants » |
| animations légères | ce qu'on coupe en mode léger |
| sorts | tout ce qui sert aux sorts (`sorts.js`, `demons.js`, `ailleurs.js`) et au grimoire |
| Latice jouable | plateau, tuiles, rack, boutons de la partie |

---

## Techniques à connaître

### `.js` : rien ne disparaît si JavaScript est désactivé

```css
.js .apparition { opacity: 0; transform: translateY(34px); transition: … }
.js .apparition.visible { opacity: 1; transform: none; }
```

La classe `js` est posée sur `<html>` par le tout premier script de `haut.php`.
Sans JavaScript, la classe n'existe pas, donc les éléments `.apparition` ne sont jamais cachés.
Avec JavaScript, ils sont cachés puis `interface.js` ajoute `.visible` quand on arrive dessus.

### Les `@keyframes`

Une animation CSS se déclare une fois puis s'utilise sur n'importe quel élément :

```css
@keyframes clignote { 50% { opacity: 0; } }
span.statut-actif::before { content: "● "; animation: clignote 1.4s steps(1) infinite; }
```

`steps(1)` fait sauter d'un état à l'autre sans transition (clignotement net).

### `::before` et `::after`

Des « faux éléments » créés en CSS, avant ou après le contenu d'un élément. Le site s'en sert beaucoup pour la décoration
(coins des cadres, lueurs, pastilles) sans ajouter de HTML. Ils ont besoin de `content: ""` pour exister.

### Les calques et `z-index`

Plus le `z-index` est grand, plus l'élément est devant. Les grands repères du site :

| z-index | Élément |
|---|---|
| -1 | particules du fond (`#mana`) |
| 900 | particules devant le contenu (`#mana-avant`) |
| 950 | voile des thèmes (`.voile-theme`) |
| 1000 | barre du haut |
| 1400 | voile du void (inverse les couleurs de tout ce qui est en dessous) |
| 1500 | notifications |
| 2500 | canvas des sorts (`.sort-canvas`) |
| 2600 et plus | boîtes de dialogue, grimoire (~3500) |

`pointer-events: none` est mis sur tous les calques d'effets : la souris passe au travers et on peut continuer à cliquer sur la page.

### Le mode clair et les variables de couleur

Pour que le mode clair et les thèmes changent **tout** le site, les couleurs écrites en dur ont été remplacées par des variables :

- `color-mix(in srgb, var(--cyan) 35%, transparent)` remplace `rgba(79, 216, 255, 0.35)` : c'est la même couleur à 35 %,
  mais elle suit `--cyan`, donc le thème. Même chose pour `--azur`, `--bleu`, `--violet` et `--violet-clair`.
- `--blanc` : les titres et textes forts (blanc en sombre, bleu nuit en clair).
- `--nuit-1` à `--nuit-7` : les fonds des panneaux, des cartes et de l'en-tête (presque noirs en sombre, blancs en clair).
- `--reflet` : les voiles très légers des jauges et des tableaux.

Le bloc `html.clair` est **à la fin du fichier** : à force égale, la dernière règle gagne, donc il l'emporte sur les thèmes
pour le fond et le texte. Les règles `html.clair.emeraude`, `html.clair.monarque`… (deux classes, donc plus fortes)
foncent la couleur de chaque thème pour qu'elle reste lisible sur fond clair. Les lueurs (`text-shadow`) sont retirées
en clair : elles sont faites pour un fond noir.

### Rien ne se sélectionne : `user-select: none`

`body { user-select: none; }` empêche de surligner le texte du site en cliquant-glissant, en double-cliquant ou avec Ctrl + A.
Les champs du formulaire (`input`, `textarea`) remettent `user-select: text`, sinon on ne pourrait plus sélectionner ce qu'on y a tapé.
Le préfixe `-webkit-` sert à Safari, qui ne connaît pas encore la propriété sans préfixe.

### Pourquoi `isolation: isolate` sur `body`

Le fond de particules (`#mana`), le voile et le décor des thèmes de saison sont en `z-index: -1` : ils doivent passer **derrière** le contenu.
Mais `<html>` a lui-même un fond : dans ce cas, le fond dégradé du `body` est peint **par-dessus** tout ce qui est en `z-index: -1`, qui devient invisible.
`isolation: isolate` fait du `body` un calque à part : ses enfants en `-1` sont alors peints juste au-dessus de son fond, et toujours sous le contenu.

### Les thèmes de saison (Noël, Halloween, Pâques)

`html.noel` et `html.halloween` changent les variables et le fond, comme les autres thèmes. En plus, `interface.js` crée un décor
(`.decor-saison`) avec deux calques, affichés seulement avec la bonne classe :

- `.decor-neige` : des flocons dessinés avec six `radial-gradient` (un petit rond blanc chacun) dans une tuile de 300 × 300 px répétée ;
  l'animation `neige-fond` décale la tuile vers le bas (`background-position`), donc toute la neige descend.
- `.decor-citrouilles` : trois citrouilles et trois bougies posées en bas de l'écran, **devant** le contenu (`z-index: 880`) ;
  `pointer-events: none` laisse passer les clics vers ce qu'il y a dessous. Leur lueur (`drop-shadow` orange) vacille par à-coups :
  l'animation `lueur` change l'ombre avec `steps(6)`, et chaque bougie a une durée différente pour qu'elles ne vacillent pas en même temps.
- `.decor-fantomes` : la boîte des fantômes, devant le contenu elle aussi. Leur position est calculée en JavaScript.
- `.oeuf` (Pâques) : les œufs sont dans la page tout le temps, mais `display: none` sauf avec `html.paques`. Un œuf ouvert joue `oeuf-ouvert`
  (il grossit, tourne et disparaît) ; `.oeuf-bulle` est la bulle d'info.
- `.pere-noel` : le traîneau traverse l'écran de droite à gauche (`traineau`, 16 s) pendant que l'image monte et descend (`hoche`).

Les dessins (citrouille, bougie, fantôme, traîneau, œuf, et le chien du sort toby) sont des **sprites en pixel art** dans
`assets/img/sprites/`, générés avec SpriteCook. `image-rendering: pixelated` les agrandit sans les flouter (chaque pixel reste un carré net) ;
leurs largeurs sont des multiples de la taille d'origine (× 1, × 1,5 ou × 2) pour que les pixels restent réguliers.
Un seul sprite d'œuf (rose) sert pour toutes les couleurs : `interface.js` lui applique `filter: hue-rotate(…)` (rotation de la teinte).
Les identifiants SpriteCook, pour régénérer ou retoucher un sprite :

| Fichier | Asset SpriteCook |
|---|---|
| `fantome.png` (64 × 71) | `509d3877-05cc-4723-9346-8a84dd8ca1a2` (le haut de la tête, coupé à la génération, a été redessiné à la main) |
| `traineau.png` (128 × 48) | `ea520bb9-7b2c-46e7-bcc3-e3feb353f849` |
| `chien.png` (64 × 48) | `810683d9-2d3f-4496-9041-1a020210271d` (pelage recoloré en blanc ensuite, à la main) |
| `citrouille.png` (64 × 56) | `30407611-3c3a-4cd8-b7ba-26a171301710` |
| `bougie.png` (24 × 64) | `8d04f3eb-8b43-49ed-a3dd-6e283f3d5ef3` |
| `oeuf.png` (32 × 40) | `3a51b2c6-7f19-4dcf-b072-c0ae0abe97e9` |

### Les thèmes de couleur

Trois thèmes peuvent être posés sur `<html>` : `monarque` (arise, violet), `neant` (void), `enfer` (sanguis, rouge sang).
Deux mécanismes :

1. on change les variables (`--cyan`, `--texte`…) et le fond du `body` ;
2. le **voile** `.voile-theme` : un calque de couleur en `mix-blend-mode: hue`. Ce mode de fusion garde la luminosité de ce qui est dessous
   mais remplace la teinte : toutes les couleurs vives deviennent violettes (ou vertes), les gris restent gris.
   Il s'ouvre en cercle depuis le centre grâce à `clip-path: circle(0%)` → `circle(150%)` avec une transition.

Le **void** (`neant`) est différent : il inverse toutes les couleurs. Un pseudo-élément `body::after` couvre l'écran avec
`backdrop-filter: invert(1) hue-rotate(180deg)` : il inverse tout ce qui est affiché **sous** lui (z-index 1400).
Les images reçoivent d'avance la même inversion (`filter: invert(1) …`), donc après la double inversion elles retrouvent leurs vraies couleurs.
Les sorts et le grimoire sont au-dessus du voile, ils ne sont pas touchés.

### Le tremblement d'écran

```css
html.tremblement main, html.tremblement .entete { animation: tremblement 0.5s linear 1; }
```

La fonction `trembler()` des sorts ajoute la classe `tremblement` sur `<html>` puis la retire après un délai.

### Le mode « animations légères »

Bloc `.anim-legeres …` : la classe est posée par `performance.js`. On y coupe les animations coûteuses
(rotation des cercles, lueurs, flous, vortex) avec `animation: none !important`.

### `prefers-reduced-motion`

```css
@media (prefers-reduced-motion: reduce) { … }
```

Ce bloc s'applique seulement si le visiteur a demandé « moins d'animations » dans son système. Les apparitions sont affichées directement, les rotations arrêtées.

### Le responsive

Quelques `@media (max-width: 1180px)`, `960px`, `560px`… à la fin des grands blocs : les grilles passent en une colonne, le menu devient un menu burger,
les tailles de texte baissent. Le grimoire passe aussi en une seule colonne qui défile (`@media (max-width: 760px)`).
Le menu complet s'affiche jusqu'à 1 180 px de large (la plupart des ordinateurs portables) ; en dessous, il passe dans le menu burger.
Sur téléphone, la colonne des codes AC du tableau des enseignants reste collée à gauche (`position: sticky; left: 0`) pendant qu'on fait défiler le tableau.
Les chiffres du profil utilisent `repeat(4, minmax(0, 1fr))` : quatre colonnes vraiment égales, même quand un mot est long (`minmax(0, …)` autorise la colonne à être plus étroite que son texte, et `hyphens: auto` coupe le mot proprement).

---

## Le grimoire en CSS

C'est la plus grosse partie « sorts » du fichier (bloc `grimoire (« spellbook »)`).

- `.grimoire` : le livre, centré à l'écran. `.grimoire-pages` : les deux pages (une grille de 2 colonnes).
- `.grimoire-couverture` : la couverture, posée par-dessus les pages tant que le livre est fermé.
  Elle tourne autour de son bord gauche (`transform-origin: left center`) pendant l'ouverture, pilotée par le JavaScript (fichier 4).
- `.grimoire.maudit …` : la version maudite (cuir noir usé, trèfle à cinq feuilles gravé, pages en parchemin brûlé).
  Le cuir est fait avec deux **bruits SVG** (`feTurbulence`) encodés directement dans l'URL du `background` : ils dessinent des taches et du grain sans aucune image.
- `.grimoire-tourne`, `.face.recto`, `.face.verso` : la feuille qui tourne quand on change de page.
  `backface-visibility: hidden` cache la face arrière d'un élément retourné ; le verso est pré-tourné de 180° pour apparaître quand la feuille passe de l'autre côté.
- États pendant les animations : `.eveil` (livre fermé), `.ouvert`, `.trouble`, `.pousse` (la cinquième feuille pousse), `.benediction`, `.fletrit`.

