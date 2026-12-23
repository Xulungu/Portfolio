# Portfolio — Arranga Evan

Portfolio d'étudiant en 2ᵉ année de BUT Informatique (IUT du Limousin), avec une interface sombre et des effets de particules de mana.

Le fonctionnement de tout le code est expliqué en détail dans le dossier [`documentation/`](documentation/README.md).

## Structure

```
index.php              Page d'accueil (profil, projets, compétences, technologies, à propos, contact)
projet.php             Page d'un projet : projet.php?id=motrilem
admin.php              Administration des projets (seulement sur ton PC, jamais en ligne)
admin.bat              Lance l'admin (double-clic, Windows)
includes/
  config.php           Infos du site + fonctions (liens, rangs calculés, statistiques)
  composants.php       Composants réutilisés (cercle magique, carte projet, badge de rang…)
  haut.php / bas.php   Début et fin de chaque page
data/
  projets.json         Les projets (infos, technos, compétences, AC, sections), modifiés par admin.php
  projets.php          Lit projets.json et en fait la constante PROJETS
  competences.php      Les 6 compétences du BUT, les AC, l'inventaire des technos
contenus/              Contenu détaillé de chaque projet
assets/
  css/style.css        Thème complet
  js/magie.js          Fond animé : particules de mana, traînée du curseur, explosions
  js/interface.js      Apparitions, notifications, compteurs, menu, transitions, visionneuse
  js/contact.js        Envoi du formulaire (Formspree)
  img/<projet>/        Images de chaque projet
  img/sprites/         Sprites en pixel art du décor (citrouille, fantôme, traîneau…) et du chien de toby
  audio/               La musique du sort oneforall
  video/souvenirs.mp4  Les « souvenirs » des sorts (leur moment le plus fort) montrés pendant oneforall
outils/build.php       Génère la version statique dans docs/
docs/                  Version statique (HTML) publiée par Netlify
```

## Ajouter ou modifier un projet (admin)

Sur ton PC : double-clic sur **`admin.bat`** (dans le dossier du portfolio). Il lance PHP et ouvre http://localhost:8000/admin.php.
Pour l'arrêter, fermer la fenêtre noire. Sans `admin.bat`, depuis le dossier du portfolio :

```
php -d upload_max_filesize=64M -d post_max_size=256M -S localhost:8000
```

Les `-d` montent les limites d'envoi de PHP : par défaut, il refuse les images de plus de 2 Mo. On peut y ajouter, modifier, ranger (↑ ↓) et retirer les projets,
envoyer leurs images, choisir la couverture, remplir la partie enseignants (compétences, AC) et écrire le contenu
de la page en sections. Le bouton « Régénérer le site » refait `docs/` ; il reste à envoyer sur GitHub :

```
git add data assets contenus docs
git commit -m "Projets"
git push
```

L'admin n'existe pas en ligne : Netlify ne publie que `docs/` et n'exécute pas le PHP.
Elle refuse aussi toute connexion qui ne vient pas de ce PC.

Les projets déjà là gardent leur page écrite à la main (`contenus/<id>.php`), modifiable en HTML depuis l'admin.

Le nombre de preuves par compétence, les statistiques et les liens entre AC et projets se mettent à jour tout seuls.

## Lancer en local

```
php -S localhost:8000
```

puis ouvrir http://localhost:8000.

## Mettre en ligne

- **Netlify** (utilisé actuellement, pas de PHP) : lancer `php outils/build.php`, committer le dossier `docs/`
  et pousser sur GitHub. Netlify publie `docs/` (voir `netlify.toml`), y compris la page `404.html`.
- **Hébergeur PHP** (serveur de l'IUT, AlwaysData, InfinityFree…) : envoyer le dossier tel quel.

Pour que les liens partagés (LinkedIn, Discord…) affichent une image d'aperçu, renseigner l'adresse
publique du site dans `SITE['url']` (`includes/config.php`), puis relancer le build.


## Easter eggs

Taper au clavier, n'importe où sur le site (hors formulaire).

### Grimoire à quatre feuilles (par défaut)

| Mot | Effet |
|---|---|
| `arise` | tout le site passe au violet (retaper pour revenir au bleu) |
| `ignis` | explosions de flammes en chaîne |
| `glacies` | l'écran gèle, se fissure puis vole en éclats |
| `fulgur` | l'orage : le curseur se charge, la foudre frappe toute la page de plus en plus vite, puis une décharge balaie l'écran |
| `zephyr` | une tornade aspire l'interface, la fait tourner puis la remet en place |
| `terra` | le séisme : des rochers tournent autour du curseur, des piliers de roche jaillissent, un bloc géant s'écrase |
| `umbra` | une ombre du curseur le suit avec quelques secondes de retard |
| `overdrive` | mode cybernétique : scanlines, glitchs, pluie de caractères, terminal |
| `void` | une faille aspire l'interface, qui revient dans une dimension alternative (retaper pour revenir) |
| `chronos` | le temps s'arrête puis remonte en arrière : annule toutes les modifications du site (thèmes, polices, Temmie, lévitation…) |
| `levitas` | antigravité : tous les éléments flottent, on les attrape et on les lance à la souris (retaper ou Échap pour que tout retombe à sa place) |
| `sans` | tout le site passe en Comic Sans (reste jusqu'à ce qu'on retape le mot) |
| `toby` | un petit chien traverse la page et vole le titre, puis le rapporte |
| `temmie` | tout le texte du site est « temmifié » (lEttRes aU HasArD), les titres tremblent ; reste jusqu'à ce qu'on retape le mot |
| `papyrus` | tout le site passe en police Papyrus, jusqu'à ce qu'on retape le mot. Nyeh heh heh ! |
| `mettaton` | show télévisé : projecteurs, confettis, bandeau « en direct » et audience |
| `noelle` | il neige à gros flocons (la neige s'entasse en bas), guirlande et boules de Noël, et Noelle tente une blague de Noël au hasard… Fahahaha ! |
| `aqua` | une averse, puis l'eau monte et inonde le portfolio (vagues, bulles, éléments qui flottent) avant de se retirer |
| `ralsei` | soins pour toute la page, et un gâteau |
| `berdly` | notes pédantes, QI qui grimpe, plumes bleues |
| `susie` | Rude Buster : une vague violette frappe la page |
| code Konami (↑ ↑ ↓ ↓ ← → ← → B A) | surcharge de mana (emplacement mystérieux) |

### Grimoire maudit (après `diabolus`)

| Mot | Effet |
|---|---|
| `sanguis` | du sang coule du haut de l'écran, puis le site passe au rouge sang (retaper pour l'effacer) |
| `inferno` | un mur de flammes infernales monte du bas de l'écran |
| `catena` | des chaînes enchaînent la page autour d'un sceau, puis se brisent |
| `oculus` | un œil démoniaque s'ouvre au centre et suit le curseur |
| `lamina` | une lame noire tranche l'écran |
| `spiritus` | des esprits traversent l'écran et fuient le curseur |
| `possessio` | la page est possédée : les textes se retournent, des voix murmurent |
| `ruina` | une pluie de météores s'abat sur la page, puis un météore géant s'écrase : flash, onde de choc, crevasses en fusion, toute la page est soufflée puis revient |
| `omega` | forme ultime de la fleur : tuyaux, yeux qui suivent le curseur, télé qui grésille, mâchoires, sauvegarde écrasée |
| `knight` | l'épée du Chevalier ouvre une fontaine de ténèbres qui engloutit tout l'écran, puis une lame le fend en deux et brise la fontaine |
| `roaring` | des fontaines de ténèbres jaillissent devant des titans immenses qui se lèvent au loin et rugissent |
| `genocide` | chaque élément reçoit un coup de lame rouge puis tombe en poussière grise (compteur « Restants »), puis tout revient |
| `kris` | l'âme est arrachée et enfermée dans une cage, le curseur disparaît |
| `gaster` | le site « plante » : glitchs, fenêtre qui ne répond pas, symboles sur écran noir, redémarrage |
| `chara` | des entailles rouges fissurent l'écran une à une, l'écran éclate en morceaux, puis un sourire rouge « =) » apparaît dans le noir |
| `spamton` | des publicités [[Incroyables]] envahissent l'écran (en fermer une en ouvre deux) |
| `jevil` | le chaos : les éléments tournent sur eux-mêmes, des cartes volent |
| `noelle` | Snowgrave : « Regarde ce qu'il se passe… », le froid se concentre en spirale sur le curseur, puis tout se libère (éclair, onde de choc, « SNOWGRAVE ») : la neige engloutit l'écran, des colonnes de glace s'abattent, l'élément visé est gelé dans un cristal (99999), le temps se fige, puis le cristal vole en éclats |
| code Konami | le sceau du démon (emplacement mystérieux) |

Les modifications d'arise, void, sanguis, sans, papyrus et temmie restent d'une page à l'autre jusqu'à ce qu'on retape le mot ; `chronos` les annule toutes.
Le mot `noelle` existe dans les deux grimoires : le grimoire maudit lance sa propre version (Snowgrave).
Le nom d'un sort maudit ne s'affiche en grand au lancement que pour les plus spectaculaires : omega, knight, roaring, reality.exe et le sceau du démon.

Chaque grimoire refuse les sorts de l'autre. Les clins d'œil à Undertale et Deltarune sont répartis entre les deux.

### Le sort ultime

`oneforall` ne répond qu'une fois **tous** les sorts des deux grimoires découverts (avant, taper le mot ne fait rien). Il marche avec
les deux grimoires ; il n'est dans aucune liste, mais une page s'ajoute alors à la fin de chaque grimoire, avec un bouton « One For All ». Un montage plein écran fait défiler les 42 sorts un par un, chacun dans sa couleur avec son moment le plus fort qui se rejoue, en souvenir flou
(1 % à 100 %), en volant vers le fond de l'écran derrière un trait blanc continu qui file de sort en sort, sort de l'écran
et revient, et finit dans le curseur ; puis le vent est aspiré vers le curseur,
« Au-delà des limites… PLUS ULTRA !!!! », le temps s'arrête, et un coup souffle toute la page dans une déflagration
d'anneaux de lumière avant que l'écran se brise. Une musique (`assets/audio/oneforall.mp3`) l'accompagne du début à la fin. Un bouton « Skip » s'affiche en bas à gauche… et relance le sort depuis le début.

| Mot | Effet |
|---|---|
| `spellbook` | ouvre le grimoire : les sorts découverts, les autres restent verrouillés (nom et indice visibles). On le feuillette avec les flèches ‹ › ou celles du clavier |
| `diabolus` | une cinquième feuille pousse : le grimoire devient maudit. Retapé en mode maudit : une bénédiction fait flétrir la cinquième feuille et le grimoire retrouve ses quatre feuilles |

Les mots se règlent dans `assets/js/interface.js` (liste `MOTS`). Les effets sont dans `assets/js/ignis.js`,
`assets/js/glacies.js`, `assets/js/sorts.js` (sorts, grimoire : listes `SORTS` et `DEMONS`), `assets/js/demons.js` et `assets/js/ailleurs.js`.
Le grimoire garde les sorts découverts et son état maudit le temps de la session (onglet ouvert).

## Données

Le site ne dépose aucun cookie. Le bandeau « Données et cookies » demande si l'on peut garder les préférences
(thème, mode clair) et la progression d'une visite à l'autre (`localStorage`). Sinon, elles ne durent que le temps de l'onglet
(`sessionStorage`). Les textes du bandeau ne parlent pas des sorts, pour qu'ils restent secrets.

## Paramètres d'affichage

Le bouton à droite de l'en-tête ouvre les paramètres : mode sombre ou clair, et thème de couleur
(Mana, Émeraude, Rose, Ambre, Noël, Halloween, Pâques, et les thèmes des sorts arise, void et sanguis, bloqués tant que le sort n'a pas été découvert).

- **Noël** : neige en fond, et un traîneau du père Noël passe derrière le contenu de temps en temps.
- **Halloween** : des citrouilles et des bougies devant le contenu, en bas de l'écran, et des fantômes qui errent sur la page.
- **Pâques** : des œufs sont cachés dans les pages ; un clic sur un œuf l'ouvre et affiche un fun fact (informatique, jeux vidéo, Pâques).
- En **décembre**, le thème Noël se met tout seul, en **octobre** Halloween, tant que le visiteur n'a pas choisi un autre thème.
