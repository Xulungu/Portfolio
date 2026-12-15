# 7. Recettes : modifier le site pas à pas

Chaque recette dit **quels fichiers toucher** et dans quel ordre. Après chaque modification, voir « Publier » en bas.

---

## Voir le site en local pendant qu'on travaille

Deux possibilités :

- **WAMP** : mettre (ou lier) le dossier du portfolio dans `C:\wamp64\www\`, puis ouvrir `http://localhost/Portfolio/`.
- **Le serveur intégré de PHP** : dans un terminal ouvert dans le dossier du portfolio :
  ```
  php -S localhost:8000
  ```
  puis ouvrir `http://localhost:8000`. `Ctrl+C` pour l'arrêter.

Pour vérifier la version qui sera en ligne : `php outils/build.php`, puis ouvrir `docs/index.html`.

**Si une modification CSS ou JS n'apparaît pas** : `Ctrl+F5` (recharge sans le cache).

---

## Changer un texte

| Texte | Fichier |
|---|---|
| Nom, formation, école, lien GitHub | `includes/config.php`, constante `SITE` |
| Accueil, « À propos », contact | `index.php` |
| Titre, résumé, technos, statut d'un projet | `admin.php` (ou `data/projets.json`) |
| Texte détaillé d'un projet | `contenus/<id>.php` |
| Compétences, AC, technologies | `data/competences.php` |
| Description ou indice d'un sort dans le grimoire | `assets/js/sorts.js`, listes `SORTS` / `DEMONS` |

Dans les textes PHP entre apostrophes `'…'`, une apostrophe s'écrit `\'` : `'Développeur d\'applications'`.

---

## Ajouter un projet

Le plus simple : **l'admin**. Dans le dossier du portfolio, `php -S localhost:8000`, puis http://localhost:8000/admin.php.

1. **+ Nouveau projet** : choisir l'identifiant (en minuscules sans espace, par exemple `monjeu` : il donne l'adresse `projet-monjeu.html`
   et le dossier `assets/img/monjeu/`), remplir la fiche, envoyer les images (la première sert de couverture si on n'en choisit pas).
   Préférer le format `.webp` (plus léger) ; cocher « pixel art » pour des images en pixels.
2. **Pour les enseignants** : une phrase par compétence mobilisée, et une ligne par AC (`AC11.01 = ce que le projet démontre`).
   Si un AC n'existe pas encore dans `data/competences.php`, l'ajouter dans `AC_LIBELLES` **et** dans la liste `ac` de sa compétence.
3. **Contenu de la page** : une section par fenêtre. Pour mettre des images dans une section, coche-les (avec une légende si tu veux) :
   les images envoyées n'apparaissent dans les sections qu'après un premier « Enregistrer ».
   Garder une section « Analyse réflexive » : la partie enseignants y renvoie.
4. **Enregistrer**, puis **Régénérer le site**, puis publier (voir en bas).
5. Les flèches ↑ ↓ à gauche rangent les projets (l'ordre de l'accueil). Dans la page d'un projet, les ↑ ↓ et « Retirer » de chaque section
   rangent ou retirent les sections (pris en compte à l'enregistrement).

## Supprimer un projet

Dans l'admin, page du projet, cadre rouge en bas : « Supprimer ». Coche la case pour effacer aussi ses images et sa page (définitif),
sinon elles restent dans le dossier. Puis « Régénérer le site » : sa page disparaît aussi de `docs/`.

À la main, c'est la même chose dans `data/projets.json` (un objet par projet, dans l'ordre d'affichage) ;
pour une page très personnalisée, on peut aussi écrire `contenus/monjeu.php` en HTML (copier `contenus/latice.php`) :
s'il existe, il remplace les sections.

## Marquer un projet comme terminé

Dans l'admin : Statut → « Terminé ». La pastille passe du vert clignotant au style « fini ».

## Ajouter une technologie

`data/competences.php`, constante `INVENTAIRE` : une ligne `['nom' => 'Rust', 'icone' => 'Rs', 'rarete' => 'rare', 'type' => 'Langage']`.
Raretés possibles : `commun`, `rare`, `epique`, `legendaire`.

---

## Ajouter un sort au grimoire normal

Exemple : un sort `aqua` qui fait pleuvoir.

**1. La fiche du grimoire** — `assets/js/sorts.js`, dans la liste `SORTS`, avant la ligne `surcharge` (qui doit rester la dernière) :

```js
{ id: "aqua", nom: "Aqua", mot: "aqua", element: "Eau", couleur: "#4fa8ff", desc: "Une averse tombe sur la page.", indice: "L'eau, dans la langue des anciens." },
```

**2. Le mot au clavier** — `assets/js/interface.js`, ajouter `"aqua"` dans la liste `MOTS`.
Attention : un mot ne doit pas être la **fin** d'un autre mot de la liste (par exemple `ra` et `aura`) : le code prend le premier mot de la liste qui correspond, donc le mauvais sort pourrait se lancer.

**3. L'effet** — dans `assets/js/sorts.js`, à côté des autres sorts (par exemple avant le bloc `GRIMOIRE`) :

```js
// ==================================================================
// AQUA : une averse
// ==================================================================
const aqua = unique("aqua", (fini) => {
  if (reduit) { notifier("Il pleut… (animations réduites)"); fini(); return; }
  const DUREE = 6;
  const [cv, ctx] = toile();
  const L = cv.width, H = cv.height;
  const gouttes = Array.from({ length: leger() ? 150 : 400 }, () => ({ x: alea(0, L), y: alea(-H, 0), v: alea(600, 900) }));
  boucle((t, dt) => {
    ctx.clearRect(0, 0, L, H);
    const vis = lisse(t / 0.5) * (1 - lisse((t - (DUREE - 1)) / 1)); // fondu d'entrée et de sortie
    ctx.strokeStyle = `rgba(150, 200, 255, ${0.6 * vis})`;
    ctx.lineWidth = 1.5;
    for (const g of gouttes) {
      g.y += g.v * dt;
      if (g.y > H) g.y = alea(-60, 0);                // la goutte remonte en haut
      ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - 2, g.y + 14); ctx.stroke();
    }
  }, DUREE, () => { cv.remove(); fini(); });          // nettoyage, puis fini() (obligatoire)
});
```

**4. Le brancher** — toujours dans `sorts.js`, ajouter `aqua` dans `const ACTIONS = { overdrive, umbra, …, levitas, aqua };`.

**5.** Mettre à jour le commentaire en haut de `sorts.js` et le tableau du `README.md` du dépôt. Publier.

### Ajouter un sort au grimoire maudit

Même chose, mais :
- la fiche va dans la liste **`DEMONS`** (avant `sigillum`, qui reste le dernier) ;
- le code va dans **`assets/js/demons.js`** (même structure, les outils sont déjà récupérés en haut du fichier) ;
- on l'ajoute dans `window.Sorts.enregistrerDemons({ … })` à la fin de `demons.js`.

### Ajouter un sort qui reste actif (comme papyrus)

Dans `ailleurs.js` (ou `sorts.js`) : un `enregistrerMode` + une fonction qui appelle `basculerMode`.
Le modèle complet est le sort `sans` dans [5-sorts-demons-et-ailleurs.md](5-sorts-demons-et-ailleurs.md).
Si le mode change l'apparence (une classe CSS), ajouter aussi sa remise en place dans le petit script du `<head>` de `includes/haut.php`
(comme `papyrus` et `comic`) pour éviter un flash au chargement des pages.
Chronos l'annulera automatiquement.

### Retirer un sort

Enlever : sa ligne dans `SORTS`/`DEMONS`, son mot dans `MOTS`, son nom dans `ACTIONS` (ou dans l'appel `enregistrer…`), son code, et son CSS s'il en a.
Chercher son nom dans tout le projet pour ne rien oublier (dans VS Code : `Ctrl+Shift+F`).

---

## Quand quelque chose ne marche pas

1. Ouvrir la **console** du navigateur (`F12`, onglet « Console ») et recharger : une erreur en rouge donne le fichier et la ligne.
2. Un sort qui ne se relance plus : une erreur a arrêté sa boucle avant `fini()` (voir `unique()` dans le fichier 4). La console montre l'erreur.
3. Taper un mot ne fait rien : vérifier qu'il est dans `MOTS` (interface.js), dans `SORTS` ou `DEMONS`, et dans `ACTIONS` / `enregistrer…`.
   Vérifier aussi le grimoire actif : un sort démoniaque ne marche qu'après `diabolus`, un sort normal qu'avant.
4. Pour repartir de zéro (grimoire, thème, modes) : fermer l'onglet, ou dans la console `sessionStorage.clear()` puis recharger.

---

## Publier

```
php outils/build.php
git add -A
git commit -m "ce que j'ai changé"
git push
```

1. `build.php` régénère `docs/` (sans ça, le site en ligne ne change pas) ;
2. le commit enregistre la modification ;
3. le push l'envoie sur GitHub, et Netlify republie `docs/` automatiquement.

Ne jamais modifier les fichiers de `docs/` à la main : ils sont écrasés à chaque `build`.
