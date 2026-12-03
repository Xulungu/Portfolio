# 6. `latice.js` : la partie de Latice jouable

Sur la page du projet Latice, `contenus/latice.php` contient une zone vide :

```html
<div id="latice-jeu" class="latice" data-images="<?= e(image('latice', 'jeu/')) ?>">
```

`latice.js` cherche cette zone au démarrage. Si elle n'existe pas (autres pages), il s'arrête tout de suite :

```js
const racine = document.getElementById("latice-jeu");
if (!racine) return;
```

Les règles sont les mêmes que dans la version JavaFX de l'équipe.

---

## Les données

### Les constantes

| Constante | Rôle |
|---|---|
| `FORMES`, `COULEURS` | 6 formes × 6 couleurs |
| `TAILLE = 9` | plateau de 9 × 9 cases |
| `CENTRE = "4,4"` | la Lune, case obligatoire de la première tuile |
| `SOLEILS` | les cases soleil (+2 points), dans un `Set` pour tester vite avec `SOLEILS.has(k)` |
| `TOURS_MAX = 10`, `TAILLE_RACK = 5` | 10 tours chacun, 5 tuiles en main |

### Une case = une clé texte

Les cases sont repérées par une chaîne `"colonne,ligne"` (`cle(c, l)`), par exemple `"4,4"`.
Le plateau est une **`Map`** : `clé de la case → tuile posée`. Une case vide n'est simplement pas dans la Map :
`etat.plateau.has("4,5")` dit si elle est occupée.

`voisines(k)` renvoie les clés des 4 cases autour (haut, bas, gauche, droite) en enlevant celles qui sortent du plateau.

### L'état de la partie

Tout ce qui change pendant la partie est dans un seul objet `etat` :

```js
etat = {
  mode,                       // "ia" (contre l'ordinateur) ou "duo" (deux joueurs sur le même écran)
  plateau: new Map(),
  joueurs: [ { nom, points, actions, pioche, rack, ia }, { … } ],
  courant: 0 ou 1,            // le joueur dont c'est le tour
  tours, fini, dernier,       // nombre de tours joués, partie finie ?, dernière case jouée
};
```

Une tuile est un objet `{ forme, couleur }`. Avoir **un seul objet d'état** rend le jeu simple à raisonner :
les fonctions de règles modifient `etat`, puis `afficherJeu()` redessine tout à partir de lui.

---

## Les règles (fonctions pures de logique)

| Fonction | Rôle |
|---|---|
| `nouvellePartie(mode)` | crée les 72 tuiles (chaque forme × chaque couleur, en double), les **mélange** (`melanger`, algorithme de Fisher-Yates : on échange chaque case avec une case au hasard avant elle), en donne 36 à chacun, remplit les racks, tire au sort qui commence |
| `posable(tuile, k)` | première tuile : seulement sur la Lune. Sinon : case vide, au moins une voisine, et **chaque** voisine a la même forme **ou** la même couleur |
| `gain(k)` | les points d'un placement : soleil +2, 2 voisines (double) +1, 3 (triple) +2, 4 (Latice) +4. Renvoie le détail `[["Soleil", 2], …]` pour l'afficher |
| `coups(j)` | toutes les poses possibles du joueur : pour chaque tuile du rack et chaque case, si c'est posable, avec les points gagnés |
| `poser(i, k)` | pose la tuile n°`i` du rack sur la case `k` : vérifie, ajoute les points, retire la tuile, enlève une action, et finit la partie si le joueur n'a plus de tuiles |
| `acheterAction()` | 2 points contre une action de plus (refusé s'il n'y a plus d'autre placement possible) |
| `echangerRack()` | 2 points : on remet son rack dans sa pioche, on mélange, on repioche 5 tuiles, et le tour passe |
| `passer()` / `tourSuivant()` | change de joueur, lui redonne 1 action, complète son rack, lance l'ordinateur si c'est son tour |
| `finDePartie()` | gagnant = celui à qui il reste **le moins de tuiles** ; en cas d'égalité, le plus de points. Affiche le tableau de fin et le bouton « Rejouer » |

`total(j)` = tuiles en pioche + tuiles en main : c'est ce qui décide du gagnant.

---

## L'ordinateur (`jouerIA`)

C'est une fonction **`async`** : elle peut faire des pauses avec `await pause(800)` pour que le joueur voie les coups un par un,
sans bloquer la page.

```js
const pause = (ms) => new Promise((ok) => setTimeout(ok, reduit ? 0 : ms));
```

Sa stratégie, simple et efficace :

1. premier coup de la partie : sur la Lune ;
2. s'il ne peut rien poser et a 2 points : il échange son rack ;
3. sinon, tant qu'il peut poser :
   - s'il n'a plus d'action, il en achète une seulement si le meilleur coup rapporte au moins 2 points, ou s'il a beaucoup de points d'avance (6 ou plus) ;
   - il choisit au hasard parmi **les coups qui rapportent le plus** (`max` puis `filter`) ;
4. il passe son tour.

Pendant qu'il joue, `iaEnCours` est vrai : les boutons du joueur humain sont ignorés.

---

## L'affichage

- `afficherAccueil()` : l'écran de départ avec le choix « contre l'ordinateur » ou « à deux ».
- `afficherJeu()` : **reconstruit tout** le jeu (plateau, scores, rack, boutons) à partir de `etat`, puis rebranche les événements.
  C'est plus simple que de modifier chaque case à la main, et le jeu est assez petit pour que ce soit instantané.
- `tuileHTML(t)` : une tuile est un `<span>` dont l'image de fond est **une planche de 6 × 6 tuiles** (`tuiles.webp`).
  `background-position` choisit la bonne case : colonne = couleur, ligne = forme, par pas de 20 % (avec 6 images, les positions vont de 0 % à 100 % par pas de 100/5 = 20 %).
- Jouer : on clique une tuile du rack (`selection`), puis une case (`clicCase`). Le **glisser-déposer** marche aussi :
  `dragstart` sur la tuile, `dragover` + `drop` sur la case (`e.preventDefault()` dans `dragover` est obligatoire pour autoriser le dépôt).
- `annoncer(texte, type)` : la ligne de message sous le plateau (en rouge pour une erreur).
- `bulle(k, texte)` : la petite bulle « Soleil +2 · Double +1 » au-dessus de la case jouée.

Le style est dans `style.css`, bloc « Latice jouable ». Les images sont dans `assets/img/latice/jeu/` (`plateau.webp`, `tuiles.webp`, `rack.webp`).
