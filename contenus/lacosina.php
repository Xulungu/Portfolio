<?php /* Contenu de la page du projet La Cosina (inclus par projet.php) */ ?>

<section class="fenetre apparition">
  <h2>Contexte</h2>
  <p>
    Projet construit au fil des TP de la ressource <strong>R3.01 Développement web</strong>, en 2ᵉ année du BUT Informatique.
    Objectif : réaliser <strong>La Cosina</strong>, un site de recettes de cuisine en PHP orienté objet,
    sur une architecture <strong>MVC</strong> avec une base MySQL, puis l'enrichir TP après TP
    (comptes, favoris, commentaires, filtres, recherche, modération).
    Le projet est terminé : la dernière étape ajoute un circuit de validation des contenus proposés par les utilisateurs.
  </p>
</section>

<section class="fenetre apparition">
  <h2>Objectifs</h2>
  <ul class="liste-quete">
    <li>Structurer une application web en modèles, vues et contrôleurs.</li>
    <li>Gérer les recettes en base de données (ajout, modification, suppression).</li>
    <li>Mettre en place des comptes utilisateurs et un rôle administrateur.</li>
    <li>Ajouter des interactions en JavaScript sans recharger la page.</li>
    <li>Sécuriser les formulaires, les sessions et les téléversements.</li>
    <li>Faire valider par l'administrateur les recettes et commentaires proposés.</li>
  </ul>
</section>

<section class="fenetre apparition">
  <h2>Architecture</h2>
  <div class="cartes">
    <div class="carte">
      <h3>Routeur</h3>
      <p>
        Un point d'entrée unique, <code>index.php</code>, lit le contrôleur et l'action dans l'URL
        (<code>?c=Recette&amp;a=detail&amp;id=2</code>) et appelle la bonne méthode.
        Toute route inconnue renvoie vers l'accueil avec un message.
      </p>
    </div>
    <div class="carte">
      <h3>Modèles</h3>
      <p>
        Une classe par table (<code>Recette</code>, <code>User</code>, <code>Favori</code>,
        <code>Commentaire</code>, <code>Contact</code>) qui passe par PDO
        avec des requêtes préparées. La recherche par critères n'accepte que des champs autorisés.
      </p>
    </div>
    <div class="carte">
      <h3>Contrôleurs et vues</h3>
      <p>
        Six contrôleurs portent la logique et les contrôles d'accès ; les vues ne font qu'afficher,
        avec un échappement systématique des données. Mise en page avec Bootstrap 5.
      </p>
    </div>
    <div class="carte">
      <h3>Outillage</h3>
      <p>
        Chargement automatique des classes par <strong>Composer</strong> (PSR-4) et journal des
        actions sensibles (connexion, création, modification, suppression) avec <strong>Monolog</strong>.
      </p>
    </div>
  </div>
</section>

<section class="fenetre apparition">
  <h2>Fonctionnalités</h2>
  <div class="cartes">
    <div class="carte">
      <h3>Recettes</h3>
      <ul>
        <li>Liste en cartes, page de détail.</li>
        <li>Filtre par type de plat (entrée, plat, dessert) chargé en <code>fetch</code>.</li>
        <li>Recherche instantanée par titre à partir d'une liste JSON.</li>
      </ul>
    </div>
    <div class="carte">
      <h3>Comptes</h3>
      <ul>
        <li>Inscription, connexion, déconnexion.</li>
        <li>Profil modifiable (le bouton n'apparaît qu'en cas de changement).</li>
        <li>Recettes favorites marquées d'un cœur.</li>
        <li>Proposition de recettes, suivies dans « Mes recettes en cours de validation ».</li>
      </ul>
    </div>
    <div class="carte">
      <h3>Administration</h3>
      <ul>
        <li>Ajout, modification et suppression des recettes avec image.</li>
        <li>Suppression en cascade des favoris et commentaires liés.</li>
        <li>Liste et suppression des commentaires.</li>
      </ul>
    </div>
  </div>

  <div class="galerie">
    <figure><img src="<?= e(image('lacosina', 'couverture.webp')) ?>" alt="Liste des recettes" data-agrandir loading="lazy"><figcaption>Liste des recettes</figcaption></figure>
    <figure><img src="<?= e(image('lacosina', 'admin.webp')) ?>" alt="Liste des recettes vue par l'administrateur" data-agrandir loading="lazy"><figcaption>Vue administrateur : modifier, supprimer, favoris</figcaption></figure>
    <figure><img src="<?= e(image('lacosina', 'filtre.webp')) ?>" alt="Recettes filtrées sur les entrées" data-agrandir loading="lazy"><figcaption>Filtre par type de plat</figcaption></figure>
    <figure><img src="<?= e(image('lacosina', 'detail.webp')) ?>" alt="Détail d'une recette avec ses commentaires" data-agrandir loading="lazy"><figcaption>Détail et commentaires</figcaption></figure>
    <figure><img src="<?= e(image('lacosina', 'favoris.webp')) ?>" alt="Page des recettes favorites" data-agrandir loading="lazy"><figcaption>Recettes favorites</figcaption></figure>
    <figure><img src="<?= e(image('lacosina', 'recherche.webp')) ?>" alt="Résultats de la recherche" data-agrandir loading="lazy"><figcaption>Recherche instantanée</figcaption></figure>
  </div>
  <p class="note">Captures réalisées avec les recettes du site ; les comptes et les commentaires sont des données de test.</p>
</section>

<section class="fenetre apparition">
  <h2>Modération</h2>
  <p>
    Dernière étape du projet : un utilisateur peut proposer une recette ou un commentaire,
    mais rien n'est publié tant que l'administrateur ne l'a pas validé.
  </p>
  <div class="cartes">
    <div class="carte">
      <h3>Base de données</h3>
      <p>
        Une colonne <code>isApproved</code> ajoutée aux recettes et aux commentaires.
        Ce que crée l'administrateur est approuvé d'office, le reste attend sa validation.
      </p>
    </div>
    <div class="carte">
      <h3>Côté visiteur</h3>
      <p>
        Les listes, la recherche, les filtres et le détail ne montrent que les contenus approuvés.
        L'auteur garde accès à ses propres recettes en attente.
      </p>
    </div>
    <div class="carte">
      <h3>Côté administrateur</h3>
      <p>
        Deux pages « à approuver » avec un bouton Valider, et une pastille rouge dans le menu
        qui affiche le nombre d'éléments en attente, chargé en <code>fetch</code> depuis des réponses JSON.
      </p>
    </div>
  </div>

  <div class="galerie">
    <figure><img src="<?= e(image('lacosina', 'menu-admin.webp')) ?>" alt="Menu administrateur avec le nombre de recettes et de commentaires à approuver" data-agrandir loading="lazy"><figcaption>Pastilles du menu administrateur</figcaption></figure>
    <figure><img src="<?= e(image('lacosina', 'approuver-recettes.webp')) ?>" alt="Liste des recettes à approuver" data-agrandir loading="lazy"><figcaption>Recettes à approuver</figcaption></figure>
    <figure><img src="<?= e(image('lacosina', 'approuver-commentaires.webp')) ?>" alt="Liste des commentaires à approuver" data-agrandir loading="lazy"><figcaption>Commentaires à approuver</figcaption></figure>
    <figure><img src="<?= e(image('lacosina', 'en-attente.webp')) ?>" alt="Recettes d'un utilisateur en attente de validation" data-agrandir loading="lazy"><figcaption>Côté utilisateur : recettes en attente</figcaption></figure>
  </div>
</section>

<section class="fenetre apparition">
  <h2>Sécurité</h2>
  <ul>
    <li>Mots de passe hachés avec <code>password_hash</code> et vérifiés avec <code>password_verify</code>.</li>
    <li>Cookie de session <code>httponly</code> et <code>SameSite</code>, identifiant régénéré à la connexion.</li>
    <li>Actions d'administration vérifiées côté serveur (codes 401 / 403), y compris la validation.</li>
    <li>Une recette non approuvée n'est visible que par son auteur et l'administrateur, même avec son adresse directe.</li>
    <li>Images téléversées contrôlées par leur type réel (JPEG, PNG, GIF, WebP) et renommées aléatoirement.</li>
    <li>Identifiants d'URL validés, données affichées avec <code>htmlspecialchars</code>.</li>
  </ul>
</section>

<section class="fenetre apparition" id="analyse">
  <h2>Analyse réflexive</h2>
  <p>
    La Cosina m'a appris à organiser une vraie application web : séparer les responsabilités entre
    modèles, vues et contrôleurs rend chaque nouveau TP plus simple à intégrer.
    La partie la plus délicate a été la sécurité : vérifier chaque entrée, protéger les sessions,
    réserver les actions sensibles à l'administrateur et contrôler les fichiers envoyés.
    J'ai aussi découvert Composer et Monolog, et la façon de faire dialoguer PHP et JavaScript
    avec des réponses JSON.
    La modération, ajoutée en dernier, m'a montré l'intérêt d'une bonne architecture :
    une seule méthode du contrôleur filtre la liste, les filtres et la recherche, sans toucher aux vues.
  </p>
</section>
