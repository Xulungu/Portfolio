# Portfolio — Arranga Evan

Portfolio d'étudiant en 2ᵉ année de BUT Informatique (IUT du Limousin), avec une interface sombre et des effets de particules de mana.

Le fonctionnement de tout le code est expliqué en détail dans le dossier [`documentation/`](documentation/README.md).

## Structure

```
index.php              Page d'accueil (profil, projets, compétences, technologies, à propos, contact)
projet.php             Page d'un projet : projet.php?id=motrilem
includes/
  config.php           Infos du site + fonctions (liens, rangs calculés, statistiques)
  composants.php       Composants réutilisés (cercle magique, carte projet, badge de rang…)
  haut.php / bas.php   Début et fin de chaque page
data/
  projets.php          Liste des projets (infos, technos, compétences, AC)
  competences.php      Les 6 compétences du BUT, les AC, l'inventaire des technos
contenus/              Contenu détaillé de chaque projet
assets/
  css/style.css        Thème complet
  js/magie.js          Fond animé : particules de mana, traînée du curseur, explosions
  js/interface.js      Apparitions, notifications, compteurs, menu, transitions, visionneuse
  js/contact.js        Envoi du formulaire (Formspree)
  img/<projet>/        Images de chaque projet
outils/build.php       Génère la version statique dans docs/
docs/                  Version statique (HTML) pour GitHub Pages
```

## Ajouter un projet

1. Ajouter une entrée dans `data/projets.php` (titre, technos, compétences, AC…).
2. Mettre ses images dans `assets/img/<id>/`.
3. Écrire son contenu dans `contenus/<id>.php`.

Le nombre de preuves par compétence, les statistiques et les liens entre AC et projets se mettent à jour tout seuls.

## Lancer en local

```
php -S localhost:8000
```

puis ouvrir http://localhost:8000.

## Mettre en ligne

- **Hébergeur PHP** (serveur de l'IUT, AlwaysData, InfinityFree…) : envoyer le dossier tel quel.
- **GitHub Pages** (pas de PHP) : lancer `php outils/build.php`, committer le dossier `docs/`,
  puis dans *Settings → Pages* choisir la branche `main` et le dossier `/docs`.


## Easter eggs

Taper au clavier, n'importe où sur le site (hors formulaire).

### Grimoire à quatre feuilles (par défaut)

| Mot | Effet |
|---|---|
| `arise` | tout le site passe au violet (retaper pour revenir au bleu) |
| `monika` | boîte de dialogue « Just Monika » et thème vert émeraude |
| `ignis` | explosions de flammes en chaîne |
| `glacies` | l'écran gèle, se fissure puis vole en éclats |
| `fulgur` | le curseur se charge, la foudre frappe, puis une décharge traverse la page |
| `zephyr` | une tornade aspire l'interface, la fait tourner puis la remet en place |
| `terra` | le sol se fissure, des rochers flottent autour du curseur |
| `umbra` | une ombre du curseur le suit avec quelques secondes de retard |
| `overdrive` | mode cybernétique : scanlines, glitchs, pluie de caractères, terminal |
| `void` | une faille aspire l'interface, qui revient dans une dimension alternative (retaper pour revenir) |
| `chronos` | le temps s'arrête puis remonte en arrière : annule toutes les modifications du site (thèmes, polices, Temmie, lévitation…) |
| `levitas` | antigravité : tous les éléments flottent, on les attrape et on les lance à la souris (retaper ou Échap pour que tout retombe à sa place) |
| `determination` | l'âme se brise (GAME OVER), se reforme, puis le portfolio est sauvegardé |
| `sans` | tout le site passe en Comic Sans (reste jusqu'à ce qu'on retape le mot) |
| `toby` | un petit chien traverse la page et vole le titre, puis le rapporte |
| `temmie` | tout le texte du site est « temmifié » (lEttRes aU HasArD), les titres tremblent ; reste jusqu'à ce qu'on retape le mot |
| `papyrus` | tout le site passe en police Papyrus, jusqu'à ce qu'on retape le mot. Nyeh heh heh ! |
| `mettaton` | show télévisé : projecteurs, confettis, bandeau « en direct » et audience |
| `noelle` | neige et guirlandes ; un clic lance un éclat de glace |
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
| code Konami | le sceau du démon (emplacement mystérieux) |

Les modifications d'arise, monika, void, sanguis, sans, papyrus et temmie restent d'une page à l'autre jusqu'à ce qu'on retape le mot ; `chronos` les annule toutes.

Chaque grimoire refuse les sorts de l'autre. Les clins d'œil à Undertale et Deltarune sont répartis entre les deux.

| Mot | Effet |
|---|---|
| `spellbook` | ouvre le grimoire : les sorts découverts, les autres restent verrouillés (nom et indice visibles). On le feuillette avec les flèches ‹ › ou celles du clavier |
| `diabolus` | une cinquième feuille pousse : le grimoire devient maudit. Retapé en mode maudit : une bénédiction fait flétrir la cinquième feuille et le grimoire retrouve ses quatre feuilles |

Les mots se règlent dans `assets/js/interface.js` (liste `MOTS`). Les effets sont dans `assets/js/ignis.js`,
`assets/js/glacies.js`, `assets/js/sorts.js` (sorts, grimoire : listes `SORTS` et `DEMONS`), `assets/js/demons.js` et `assets/js/ailleurs.js`.
Le grimoire garde les sorts découverts et son état maudit le temps de la session (onglet ouvert).

## Données et cookies

Le site ne dépose aucun cookie. À la première visite, un bandeau propose de garder le grimoire
(sorts découverts, état maudit) d'une visite à l'autre dans le navigateur (`localStorage`).
Refusé, il n'est gardé que le temps de l'onglet. Le choix se change à tout moment avec le lien
« Données et cookies » du pied de page (`assets/js/consentement.js`). Le réglage des animations
est aussi gardé dans le navigateur s'il est modifié.
