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
| `dimensions($chemin)` | Lit la taille réelle d'une image (`getimagesize`) et renvoie ` width="…" height="…"`. Le navigateur réserve ainsi la place de l'image avant qu'elle ne charge : la page ne « saute » pas. |
| `ressource($chemin)` | Ajoute `?v=<date de modification>` au CSS/JS pour que le navigateur ne garde pas une vieille version en cache. |
| `competence_de_ac('AC21.03')` | Renvoie `C1` : le 4ᵉ caractère du code AC est le numéro de compétence. |
| `niveau_ac('AC21.03')` | Renvoie `2` : le 3ᵉ caractère est l'année du BUT. |
| `projets_pour_competence('C1')` | Les projets qui ont au moins un AC de C1, ou qui citent C1 dans leurs compétences. |
| `projets_pour_ac('AC11.01')` | Les projets qui démontrent cet AC. |
| `ac_demontres()` | Tous les AC présents dans les projets, triés par compétence puis par code. |
| `rang_competence('C1')` | Compte les preuves (projets + `autres_preuves`) et donne un rang E, D, C, B, A ou S, plus un pourcentage pour la barre. |
| `statistiques()` | Les chiffres de la carte de profil : nombre de projets, d'AC différents (`ac_demontres()`), de compétences, et de technologies (les entrées de `INVENTAIRE`, donc exactement ce qu'affiche la section « Technologies »). |
| `classe_rang('A')` | `rang-a` : la classe CSS qui donne la couleur du badge. |

Le point important : **rien n'est compté à la main**. Les liens « projet ↔ compétence ↔ AC » de la page d'accueil
et de la partie enseignants sont recalculés à partir de `data/projets.json`. Ajouter un AC à un projet suffit
pour qu'il apparaisse partout.

Exemple, le tri des AC :

```php
usort($liste, fn($a, $b) => [competence_de_ac($a), $a] <=> [competence_de_ac($b), $b]);
```

`<=>` (l'opérateur « vaisseau spatial ») compare deux valeurs et renvoie -1, 0 ou 1.
En comparant des tableaux `[compétence, code]`, on trie d'abord par compétence, puis par code en cas d'égalité.

---

## `data/` — les données

### `data/projets.json` et `data/projets.php`

Les projets sont rangés dans **`data/projets.json`** (un fichier de données, pas du code : c'est ce qu'écrit `admin.php`).
`data/projets.php` le lit et en fait la constante `PROJETS` :

```php
define('PROJETS', json_decode(file_get_contents(__DIR__ . '/projets.json'), true, 512, JSON_THROW_ON_ERROR));
```

- `json_decode(…, true)` rend des **tableaux** PHP (et pas des objets) : le reste du code n'a pas changé, `PROJETS['motrilem']['titre']` marche comme avant.
- `define()` et pas `const` : `const` n'accepte qu'une valeur écrite en dur, `define()` accepte le résultat d'une fonction.
- `JSON_THROW_ON_ERROR` : si le JSON est cassé, PHP s'arrête avec un message clair au lieu de continuer avec `null`.

Un projet ajouté avec l'admin a en plus une clé `sections` : le contenu de sa page (voir `sections_projet()` plus bas).

Ce qui suit décrit les champs d'un projet (ils sont les mêmes dans le JSON) :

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

Tout le début de page : `<head>`, fond de particules, en-tête et menu. Il attend des variables définies par la page :
`$titrePage`, et (facultatifs) `$description` et `$apercu` (l'image d'aperçu ; par défaut la couverture du premier projet).

Points à remarquer :

- **Le petit script en ligne dans `<head>`** s'exécute *avant* l'affichage. Il lit `sessionStorage` et remet tout de suite les classes
  sur `<html>` : thème (`monarque`, `neant`, `enfer`), grimoire maudit, polices de `papyrus` / `sans`, transition entre pages.
  Sans lui, la page s'afficherait une fraction de seconde avec les couleurs normales avant de changer (un « flash »).
  Il efface aussi l'ancienne sauvegarde du grimoire dans `localStorage`, laissée chez les visiteurs qui avaient accepté l'ancien bandeau cookies (retiré pour garder les sorts secrets).
- Les polices **Cinzel** (titres) et **Rajdhani** (texte) viennent de Google Fonts.
- Les balises `og:…` (Open Graph) décrivent la page quand on partage un lien sur LinkedIn, Discord ou une messagerie :
  titre, description, et image si `SITE['url']` est rempli dans `config.php` (une image d'aperçu doit avoir une adresse complète, `https://…`).
- `performance.js` est chargé dans le `<head>` (sans `defer`) parce qu'il doit agir avant l'affichage.
- Le `<main id="contenu">` s'ouvre ici et se ferme dans `bas.php`.

### `bas.php`

Ferme `<main>`, affiche le pied de page (lien GitHub, bouton « Animations : complètes / légères »),
crée les zones utilisées par le JavaScript (notifications, transition, visionneuse d'images) et charge les scripts avec `defer`.

`defer` veut dire : télécharger le script tout de suite, mais ne l'exécuter qu'une fois toute la page lue, dans l'ordre d'écriture.

### `composants.php`

Des fonctions qui renvoient du HTML tout fait, pour ne pas le recopier :

| Fonction | Ce qu'elle fabrique |
|---|---|
| `cercle_magique($classe)` | Le cercle magique en SVG (anneaux, runes sur un cercle, triangles). Les anneaux tournent grâce au CSS. `static $n` donne un identifiant différent à chaque cercle de la page (le texte des runes suit un chemin qui doit avoir un id unique). |
| `carte_projet($id, $p)` | La carte d'un projet sur l'accueil (le « portail »). `data-portail` sur le lien déclenche la transition animée. Si une version réduite de la couverture existe (`couverture-carte.webp`, 720 px de large), elle est utilisée à la place de l'originale : la carte est petite, inutile de charger une image de 1 300 px. |
| `sprite_anime(...)` | Un sprite animé à partir d'une planche d'images côte à côte : le CSS fait défiler `background-position` avec `steps()` pour passer d'une image à l'autre sans glisser. Utilisé sur la page Motrilem. |
| `titre_section($etiquette, $titre)` | Les titres de section avec l'effet glitch (`data-glitch`). |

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
if (!isset(PROJETS[$id])) { … page « Cette page n'existe pas » avec le code 404 … }
```

- L'identifiant vient de l'adresse (`projet.php?id=latice`) ou de `$id` déjà défini (cas de la génération statique).
- Un identifiant inconnu donne une page 404 propre, avec un petit chien qui applaudit en boucle (`assets/img/chien-404.webp`).
  C'est une vidéo de hakimdoski10 (Instagram, trouvée sur Giphy) dont le fond a été retiré image par image : WebP animé avec transparence.
  Le crédit (« vidéo : IG hakimdoski10 ») est affiché sous l'image, puisque le texte d'origine est parti avec le fond.
- La page affiche l'en-tête du projet, la fiche (cadre, équipe, statut…), puis **inclut `contenus/<id>.php`** : c'est là qu'est le texte détaillé.
- La partie « Pour les enseignants » est générée automatiquement à partir de `competences` et `ac` du projet.
- Projet précédent / suivant : on cherche la position du projet dans la liste, et `% count($ids)` fait boucler (après le dernier, on revient au premier).

### `contenus/<id>.php` — le texte d'un projet

`projet.php` inclut ce fichier s'il existe. Sinon (projet ajouté avec l'admin), il affiche les sections du projet avec
`sections_projet()` (`includes/composants.php`) : une `<section class="fenetre">` par section ; dans le texte, une ligne vide
sépare deux paragraphes, les lignes qui commencent par « - » deviennent une liste, `**mot**` passe en gras, et les images
de la section forment une galerie. Tout le texte passe par `e()` avant d'être affiché : on ne peut pas glisser de HTML dedans.
La section dont le titre commence par « Analyse » reçoit `id="analyse"`, pour le lien de l'espace enseignants.

Du HTML presque pur, découpé en `<section class="fenetre apparition">` (les cadres façon fenêtre de jeu).
C'est le seul endroit à modifier pour changer la description d'un projet. On y utilise `image('latice', 'fichier.webp')` pour les images.
`contenus/latice.php` contient aussi `<div id="latice-jeu">`, la zone où `latice.js` installe la partie jouable.

---

## `admin.php` — l'administration des projets

Une seule page, qui ne marche **que sur ton PC**. On la lance avec `admin.bat` (double-clic), qui démarre
`php -d upload_max_filesize=64M -d post_max_size=256M -S localhost:8000` et ouvre `/admin.php`.

**Sécurité**, en deux barrières :
1. `$_SERVER['REMOTE_ADDR']` doit valoir `127.0.0.1` ou `::1` (la machine elle-même). Sinon : erreur 403.
2. Un **jeton** aléatoire (`random_bytes`) est rangé dans la session et recopié en champ caché dans chaque formulaire.
   À l'envoi, `hash_equals()` compare les deux. Pourquoi ? Un site malveillant ouvert dans ton navigateur pourrait
   envoyer un formulaire vers `localhost:8000` (attaque **CSRF**) ; sans le jeton, que lui ne connaît pas, c'est refusé.

**Le schéma « POST puis redirection »** : chaque action (`enregistrer`, `supprimer`, `monter`, `descendre`) modifie
`$projets`, appelle `sauver()`, puis `revenir()` renvoie vers `admin.php?id=…` avec un message en session.
Recharger la page ne renvoie donc pas le formulaire une deuxième fois.

**`sauver()`** écrit le JSON dans `projets.json.tmp` puis le **renomme** : si l'écriture plante en route,
l'ancien fichier reste intact (on ne perd jamais tous les projets).

**Les images** (`televerser()`) : l'extension doit être png, jpg, webp ou gif, et `getimagesize()` doit reconnaître
une vraie image ; le nom est nettoyé (minuscules, pas d'espaces ni d'accents) puis `move_uploaded_file()` la range
dans `assets/img/<id>/`.

- **Les limites de PHP** : `upload_max_filesize` (2 Mo par fichier par défaut) et `post_max_size` (8 Mo pour tout le formulaire).
  Une image trop lourde arrive avec le code d'erreur `UPLOAD_ERR_INI_SIZE` : l'admin l'annonce (« trop lourde pour PHP »).
  Si tout le formulaire dépasse `post_max_size`, PHP **jette tout** : `$_POST` arrive vide alors que `CONTENT_LENGTH` ne l'est pas ;
  l'admin le détecte et le dit, au lieu de répondre « jeton invalide ». Ces limites ne peuvent pas être changées par le code
  (`ini_set` n'a pas le droit) : on les donne au lancement avec `-d`, d'où `admin.bat`.
- **Choisir plusieurs images** : un champ fichier remplace sa liste à chaque nouveau choix. Le JavaScript en bas de la page garde les choix
  dans un `DataTransfer` (une liste de fichiers modifiable), la recopie dans le champ (`champ.files = choisies.files`) et affiche un aperçu
  de chaque image (`URL.createObjectURL`) avec un bouton « Retirer » et un avertissement si elle dépasse la limite.

**Les sections** : chaque champ s'appelle `sections[n][titre]`, `sections[n][texte]` et, pour chaque image du projet,
`sections[n][images][j][fichier]` (caché), `[garder]` (la case à cocher) et `[legende]`. Avec ces noms entre crochets, PHP reçoit
directement un tableau de sections. `lire_sections()` ne garde que les images cochées **et** présentes dans le dossier du projet.
Les boutons de chaque section (↑, ↓, Retirer) déplacent ou retirent le bloc dans la page, puis `renumeroter()` remet les numéros
dans l'ordre affiché (`sections[0]`, `sections[1]`…) : PHP reçoit les sections dans cet ordre. « + Ajouter une section » copie
la dernière section, la vide et renumérote aussi (sinon deux sections auraient le même numéro et la seconde écraserait la première).
On garde toujours au moins une section : c'est le modèle qu'on copie. Rien n'est enregistré avant « Enregistrer ».

**Supprimer un projet** (cadre rouge en bas de la page du projet) : le projet est retiré de `projets.json`. Si la case est cochée,
`supprimer_dossier()` efface aussi `assets/img/<id>/` (fichier par fichier, puis le dossier) et `contenus/<id>.php` : c'est définitif,
d'où la confirmation. Par sécurité, on n'efface rien si l'identifiant n'est pas fait que de minuscules, chiffres et tirets.
Au build suivant, `build.php` retire aussi la page `docs/projet-<id>.html` et refait `docs/assets/` de zéro : rien du projet ne reste en ligne.

**Les AC** se tapent une ligne par AC (`AC11.01 = …`) : `lire_ac()` découpe avec une expression régulière et
refuse un code qui n'est pas dans `AC_LIBELLES`. En cas d'erreur, tout ce qui a été saisi est réaffiché.

**« Régénérer le site »** lance `outils/build.php` avec `shell_exec()` et affiche ce qu'il écrit.
`PHP_BINARY` est le chemin du PHP qui fait tourner l'admin : on relance le même.

L'admin n'est jamais publiée : `build.php` ne génère que l'accueil, les projets et la 404, et Netlify ne publie que `docs/`.

## `outils/build.php` — la version statique

```
php outils/build.php
```

1. copie tout `assets/` dans `docs/assets/` ;
2. pour chaque page (l'accueil, chaque projet, puis la page 404), lance **un autre processus PHP** :
   `php outils/build.php --rendu latice`.
   Ce processus définit `VERSION_STATIQUE` (donc les liens deviennent `.html`), exécute `projet.php` et affiche le HTML ;
3. récupère ce HTML avec `shell_exec`, retire les `?v=…` des liens CSS/JS (inutiles en statique) et l'écrit dans `docs/projet-latice.html` ;
4. pour `404.html` seulement, transforme les liens relatifs (`assets/…`, `index.html`) en liens depuis la racine (`/assets/…`) :
   Netlify affiche cette page à **n'importe quelle** adresse inconnue, même `/un/dossier/inconnu`, où un lien relatif ne trouverait plus le CSS.
   La page elle-même est celle de `projet.php` pour un identifiant inconnu (`--rendu introuvable`) ;
5. crée `docs/.nojekyll` (fichier vide, utile seulement si le site est un jour publié sur GitHub Pages).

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
