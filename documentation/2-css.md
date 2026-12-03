# 2. Le CSS : `style.css` et `consentement.css`

Tout le style du site est dans **`assets/css/style.css`** (environ 1 400 lignes).
`assets/css/consentement.css` ne contient que le bandeau et le panneau « Données et cookies ».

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
| easter eggs : monarque, monika, surcharge | thèmes et effets des premiers easter eggs |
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
| 2600 et plus | boîtes de dialogue, grimoire (~3500), bandeau cookies (3600) |

`pointer-events: none` est mis sur tous les calques d'effets : la souris passe au travers et on peut continuer à cliquer sur la page.

### Les thèmes de couleur

Quatre thèmes peuvent être posés sur `<html>` : `monarque` (arise, violet), `monika` (vert), `neant` (void), `enfer` (sanguis, rouge sang).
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

Quelques `@media (max-width: 960px)`, `560px`… à la fin des grands blocs : les grilles passent en une colonne, le menu devient un menu burger,
les tailles de texte baissent. Le grimoire passe aussi en une seule colonne qui défile (`@media (max-width: 760px)`).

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

---

## `consentement.css`

Le bandeau du bas (`.consentement-bandeau`), le panneau détaillé (`.consentement-panneau`) et son fond sombre.
Les couleurs y sont écrites en dur (et pas avec `var(--cyan)`), pour que le bandeau garde le même aspect quel que soit le thème actif.
