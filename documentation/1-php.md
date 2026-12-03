# 1. Le PHP : pages, données et version statique

Le PHP sert à **fabriquer le HTML** des pages. Il ne gère ni base de données, ni comptes :
toutes les informations (projets, compétences…) sont écrites directement dans des fichiers PHP du dossier `data/`.

---

## `includes/config.php` — le fichier inclus en premier

Chaque page commence par `require __DIR__ . '/includes/config.php';`. Ce fichier :

1. déclare `strict_types=1` : PHP refuse alors de convertir les types en silence (passer un nombre là où on attend un texte lève une erreur) ;
2. définit la constante `SITE` (nom, formation, école, lien GitHub, adresse Formspree du formulaire) ;
3. inclut les données (`data/competences.php`, `data/projets.php`) et les composants (`includes/composants.php`) ;
4. définit des petites fonctions utilitaires.

### Les fonctions utilitaires

| Fonction | Rôle |
|---|---|
| `e($texte)` | **Échappe** un texte avant de l'afficher dans le HTML (`<` devient `&lt;`…). Toujours l'utiliser pour afficher une donnée : sinon un `<` dans un texte casserait la page. |
| `est_statique()` | Vrai quand la page est générée par `outils/build.php` (la constante `VERSION_STATIQUE` existe). |
| `lien_accueil($ancre)` | `index.php#projets` en PHP, `index.html#projets` en version statique. |
| `lien_projet($id)` | `projet.php?id=latice` en PHP, `projet-latice.html` en version statique. |
| `image($projet, $fichier)` | Chemin d'une image : `assets/img/<projet>/<fichier>`. |
| `ressource($chemin)` | Ajoute `?v=<date de modification>` au CSS/JS pour que le navigateur ne garde pas une vieille version en cache. |
| `competence_de_ac('AC21.03')` | Renvoie `C1` : le 4ᵉ caractère du code AC est le numéro de compétence. |
| `niveau_ac('AC21.03')` | Renvoie `2` : le 3ᵉ caractère est l'année du BUT. |
| `projets_pour_competence('C1')` | Les projets qui ont au moins un AC de C1, ou qui citent C1 dans leurs compétences. |
| `projets_pour_ac('AC11.01')` | Les projets qui démontrent cet AC. |
| `ac_demontres()` | Tous les AC présents dans les projets, triés par compétence puis par code. |
| `rang_competence('C1')` | Compte les preuves (projets + `autres_preuves`) et donne un rang E, D, C, B, A ou S, plus un pourcentage pour la barre. |
| `statistiques()` | Les chiffres de la carte de profil : nombre de projets, d'AC différents, de compétences, de technologies. |
| `classe_rang('A')` | `rang-a` : la classe CSS qui donne la couleur du badge. |

Le point important : **rien n'est compté à la main**. Les liens « projet ↔ compétence ↔ AC » de la page d'accueil
et de la partie enseignants sont recalculés à partir de `data/projets.php`. Ajouter un AC à un projet suffit
pour qu'il apparaisse partout.

Exemple, le tri des AC :

```php
usort($liste, fn($a, $b) => [competence_de_ac($a), $a] <=> [competence_de_ac($b), $b]);
```

`<=>` (l'opérateur « vaisseau spatial ») compare deux valeurs et renvoie -1, 0 ou 1.
En comparant des tableaux `[compétence, code]`, on trie d'abord par compétence, puis par code en cas d'égalité.

---

## `data/` — les données

### `data/projets.php`

Une seule constante `PROJETS` : un tableau dont chaque clé est l'**identifiant** du projet (`motrilem`, `lacosina`, `sae`, `latice`, `minijeux`).
Cet identifiant sert partout : nom du fichier de contenu (`contenus/latice.php`), dossier d'images (`assets/img/latice/`), lien (`projet-latice.html`).

```php
'latice' => [
    'titre'      => 'Latice',
    'sous_titre' => 'Jeu de plateau en JavaFX',
    'rang'       => 'C',                  // couleur de la carte (E à S)
    'statut'     => 'Terminé',            // ou 'En cours' (pastille verte animée)
    'cadre'      => 'SAE — BUT 1',
    'equipe'     => '3 personnes',
    'annee'      => '2025',
    'couverture' => 'couverture.webp',    // image dans assets/img/latice/
    'pixel'      => false,                // true = image en pixel art (pas lissée)
    'techs'      => ['Java', 'JavaFX', 'Git'],
    'resume'     => '…',
    'github'     => '…',                  // '' si pas de lien
    'competences' => [ 'C1' => 'phrase qui explique', … ],
    'ac'          => [ 'AC11.01' => 'ce que le projet démontre', … ],
],
```

L'ordre des projets dans ce tableau est l'ordre d'affichage, et aussi l'ordre des liens « projet précédent / suivant ».

### `data/competences.php`

Trois constantes :

- `AC_LIBELLES` : le nom officiel de chaque AC (`'AC11.01' => 'Implémenter des conceptions simples'`).
- `COMPETENCES` : les 6 compétences C1 à C6, avec un nom, une rune (symbole affiché), un élément (`feu`, `foudre`, `glace`, `ombre` : donne la couleur),
  un résumé, la liste de leurs AC et `autres_preuves` (travaux hors portfolio, comme « TP Linux », comptés dans le rang).
- `INVENTAIRE` : les technologies de la section « Technologies », avec une **rareté** (`commun`, `rare`, `epique`, `legendaire`)
  qui donne la couleur de la case, comme dans un jeu.

---

## `includes/` — les morceaux communs

### `haut.php`

Tout le début de page : `<head>`, fond de particules, en-tête et menu. Il attend deux variables définies par la page :
`$titrePage` et (facultatif) `$description`.

Points à remarquer :

- **Le petit script en ligne dans `<head>`** s'exécute *avant* l'affichage. Il lit `sessionStorage` et remet tout de suite les classes
  sur `<html>` : thème (`monarque`, `monika`, `neant`, `enfer`), grimoire maudit, polices de `papyrus` / `sans`, transition entre pages.
  Sans lui, la page s'afficherait une fraction de seconde avec les couleurs normales avant de changer (un « flash »).
  Il récupère aussi la sauvegarde du grimoire dans `localStorage` si le visiteur l'a acceptée (voir le bandeau cookies, fichier 3).
- Les polices **Cinzel** (titres) et **Rajdhani** (texte) viennent de Google Fonts.
- `performance.js` et `consentement.js` sont chargés dans le `<head>` (sans `defer`) parce qu'ils doivent agir avant l'affichage.
- Le `<main id="contenu">` s'ouvre ici et se ferme dans `bas.php`.

### `bas.php`

Ferme `<main>`, affiche le pied de page (avec les boutons « Données et cookies » et « Animations : complètes / légères »),
crée les zones utilisées par le JavaScript (notifications, transition, visionneuse d'images) et charge les scripts avec `defer`.

`defer` veut dire : télécharger le script tout de suite, mais ne l'exécuter qu'une fois toute la page lue, dans l'ordre d'écriture.

### `composants.php`

Des fonctions qui renvoient du HTML tout fait, pour ne pas le recopier :

| Fonction | Ce qu'elle fabrique |
|---|---|
| `cercle_magique($classe)` | Le cercle magique en SVG (anneaux, runes sur un cercle, triangles). Les anneaux tournent grâce au CSS. `static $n` donne un identifiant différent à chaque cercle de la page (le texte des runes suit un chemin qui doit avoir un id unique). |
| `badge_rang($rang)` | Le petit badge de rang. |
| `carte_projet($id, $p)` | La carte d'un projet sur l'accueil (le « portail »). `data-portail` sur le lien déclenche la transition animée. |
| `sprite_anime(...)` | Un sprite animé à partir d'une planche d'images côte à côte : le CSS fait défiler `background-position` avec `steps()` pour passer d'une image à l'autre sans glisser. Utilisé sur la page Motrilem. |
| `titre_section($etiquette, $titre, $id)` | Les titres de section avec l'effet glitch (`data-glitch`). |

---

## Les pages

### `index.php` — l'accueil

1. inclut `config.php`, calcule `$stats = statistiques()`, inclut `haut.php` ;
2. affiche les sections : accueil + carte de profil, projets (`carte_projet()` pour chaque projet), compétences, partie enseignants, technologies, à propos, contact ;
3. inclut `bas.php`.

Quelques attributs sont des « crochets » pour le JavaScript, qui les cherche et les anime :

| Attribut / classe | Ce que fait interface.js |
|---|---|
| `data-ecrire="> texte"` | écrit le texte lettre par lettre (machine à écrire) |
| `data-compteur="5"` | fait défiler le nombre de 0 à 5 |
| `data-glitch="texte"` | effet glitch ponctuel sur le titre |
| `class="apparition"` | l'élément apparaît en fondu quand on arrive dessus en défilant |
| `data-portail` | transition en mosaïque au clic sur le lien |
| `data-agrandir` | l'image s'ouvre en grand au clic |

Les **compétences** sont des boutons dépliables : `<button class="competence-entete" aria-expanded="false">`.
`aria-expanded` indique aux lecteurs d'écran si la partie est ouverte ; le JavaScript le passe à `true` au clic, et le CSS ouvre le détail.

### `projet.php` — la page d'un projet

```php
$id = $id ?? ($_GET['id'] ?? '');
if (!isset(PROJETS[$id])) { … page « Ce projet n'existe pas » avec le code 404 … }
```

- L'identifiant vient de l'adresse (`projet.php?id=latice`) ou de `$id` déjà défini (cas de la génération statique).
- Un identifiant inconnu donne une page 404 propre.
- La page affiche l'en-tête du projet, la fiche (cadre, équipe, statut…), puis **inclut `contenus/<id>.php`** : c'est là qu'est le texte détaillé.
- La partie « Pour les enseignants » est générée automatiquement à partir de `competences` et `ac` du projet.
- Projet précédent / suivant : on cherche la position du projet dans la liste, et `% count($ids)` fait boucler (après le dernier, on revient au premier).

### `contenus/<id>.php` — le texte d'un projet

Du HTML presque pur, découpé en `<section class="fenetre apparition">` (les cadres façon fenêtre de jeu).
C'est le seul endroit à modifier pour changer la description d'un projet. On y utilise `image('latice', 'fichier.webp')` pour les images.
`contenus/latice.php` contient aussi `<div id="latice-jeu">`, la zone où `latice.js` installe la partie jouable.

---

## `outils/build.php` — la version statique

```
php outils/build.php
```

1. copie tout `assets/` dans `docs/assets/` ;
2. pour chaque page (l'accueil, puis chaque projet), lance **un autre processus PHP** :
   `php outils/build.php --rendu latice`.
   Ce processus définit `VERSION_STATIQUE` (donc les liens deviennent `.html`), exécute `projet.php` et affiche le HTML ;
3. récupère ce HTML avec `shell_exec`, retire les `?v=…` des liens CSS/JS (inutiles en statique) et l'écrit dans `docs/projet-latice.html` ;
4. crée `docs/.nojekyll` (fichier vide qui empêche GitHub Pages de transformer le site).

Pourquoi un processus séparé par page ? Parce que chaque page définit des constantes (`SITE`, `PROJETS`…),
et qu'en PHP on ne peut pas redéfinir une constante dans le même processus.

### `netlify.toml`

```toml
[build]
  publish = "docs"
  command = ""
```

Netlify publie simplement le dossier `docs/` tel qu'il est dans le dépôt GitHub, sans rien exécuter.
Donc : modifier → `php outils/build.php` → commit → push.
