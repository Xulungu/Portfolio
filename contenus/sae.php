<?php /* Contenu de la page du projet SAE Questionnaires IUT (inclus par projet.php) */ ?>

<section class="fenetre apparition">
  <h2>Contexte</h2>
  <p>
    SAE de 2ᵉ année du BUT Informatique (2025-2026), réalisée à cinq.
    Après les soutenances de stage, l'IUT du Limousin fait remplir aux étudiants de BUT 2 et BUT 3
    des questionnaires <strong>sur papier</strong> : difficiles à lire, coûteux à imprimer et longs à exploiter.
    Nous avons conçu une <strong>application web</strong> pour les remplacer.
  </p>
</section>

<section class="fenetre apparition">
  <h2>Analyse du problème</h2>
  <p>
    Le sujet ne donnait pas de technologie : <em>« la technologie sert le projet et pas l'inverse »</em>.
    Avant de coder, nous avons donc étudié le processus actuel : un questionnaire papier rempli par
    l'étudiant pendant la délibération du jury, après sa soutenance de stage.
  </p>
  <div class="cartes">
    <div class="carte">
      <h3>Problèmes du papier</h3>
      <ul>
        <li>Réponses difficiles à relire.</li>
        <li>Champs laissés vides.</li>
        <li>Données longues à exploiter.</li>
        <li>Questionnaire pénible à mettre à jour (Word puis impression).</li>
      </ul>
    </div>
    <div class="carte">
      <h3>Avantages à conserver</h3>
      <ul>
        <li>Le rendu est obligatoire et facile à suivre.</li>
        <li>L'étudiant le remplit en attendant la délibération.</li>
      </ul>
    </div>
    <div class="carte">
      <h3>Contraintes</h3>
      <ul>
        <li>Respect de la politique de sécurité de l'Université et des choix de la DSI.</li>
        <li>Application mobile exclue.</li>
        <li>Données personnelles d'étudiants (RGPD).</li>
      </ul>
    </div>
  </div>
</section>

<section class="fenetre apparition">
  <h2>Site, application ou autre ?</h2>
  <p>Trois pistes étaient à étudier :</p>
  <ul>
    <li><strong>Retenue</strong> : un outil en ligne pour créer, personnaliser, diffuser et exploiter les questionnaires.</li>
    <li><strong>Écartée</strong> : garder le papier et lire l'écriture avec une IA. La reconnaissance n'est pas assez fiable et aurait demandé des corrections à la main.</li>
    <li><strong>Écartée</strong> : une proposition libre, moins réaliste dans le temps imparti.</li>
  </ul>
  <p>
    L'application mobile étant exclue, nous avons choisi un <strong>site web responsive</strong> :
    il fonctionne sur ordinateur, tablette et téléphone, sans installation, et peut être hébergé par l'Université.
    Les besoins ont été formalisés en <strong>user stories</strong>, priorisés avec une
    <strong>matrice MoSCoW</strong> et comparés aux outils de formulaire existants,
    puis rassemblés dans un cahier des charges (besoins fonctionnels et non fonctionnels).
  </p>
  <div class="galerie">
    <figure><img src="<?= e(image('sae', 'gantt.webp')) ?>" alt="Diagramme de Gantt du projet" data-agrandir loading="lazy"><figcaption>Planning du projet (Gantt)</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'maquette_admin.webp')) ?>" alt="Maquette de la page d'administration des utilisateurs" data-agrandir loading="lazy"><figcaption>Maquette de l'administration</figcaption></figure>
  </div>
</section>

<section class="fenetre apparition">
  <h2>Base de données</h2>
  <p>
    Une base <strong>MySQL</strong> stocke les comptes, les questionnaires et les réponses.
    Une première version à quatre tables (utilisateurs, questionnaires, questions, réponses)
    a été tirée du cahier des charges, puis <strong>refaite</strong> quand les besoins se sont précisés :
  </p>
  <ul>
    <li>les <strong>choix</strong> des QCM ont leur propre table ;</li>
    <li>une réponse est découpée en <strong>détails</strong> (un par question), pour exploiter chaque réponse dans les statistiques ;</li>
    <li>un questionnaire a un <strong>état</strong> (brouillon ou envoyé), un lien d'accès et une limite de temps ;</li>
    <li>un questionnaire peut partir d'un <strong>modèle</strong> existant, pour être réutilisé d'une année sur l'autre ;</li>
    <li>chaque utilisateur a un <strong>rôle</strong> (étudiant, enseignant, administrateur) et un mot de passe haché.</li>
  </ul>
  <div class="galerie">
    <figure><img src="<?= e(image('sae', 'schema_bdd.webp')) ?>" alt="Schéma de la base de données" data-agrandir loading="lazy"><figcaption>Modèle de données final</figcaption></figure>
  </div>
</section>

<section class="fenetre apparition">
  <h2>Fonctionnalités de l'application</h2>
  <div class="cartes">
    <div class="carte">
      <h3>Enseignants</h3>
      <ul>
        <li>Création de questionnaires : QCM, texte libre, échelle de notation.</li>
        <li>Questions obligatoires, sous-questions, groupe ciblé.</li>
        <li>Brouillon, envoi, import et export.</li>
        <li>Suivi des réponses et statistiques.</li>
      </ul>
    </div>
    <div class="carte">
      <h3>Étudiants</h3>
      <ul>
        <li>Accès à un questionnaire par code ou QR code.</li>
        <li>Vérification des champs obligatoires avant l'envoi.</li>
      </ul>
    </div>
    <div class="carte">
      <h3>Administration</h3>
      <ul>
        <li>Gestion des utilisateurs (ajout, suppression).</li>
        <li>Vue sur tous les questionnaires.</li>
        <li>Journal d'activité, connexion en deux étapes.</li>
      </ul>
    </div>
  </div>
</section>

<section class="fenetre apparition">
  <h2>Mon rôle</h2>
  <p>Dans l'équipe, j'ai surtout travaillé sur l'interface et sur la conformité :</p>
  <ul>
    <li>les premières pages HTML/CSS du questionnaire, puis la vue enseignant ;</li>
    <li>les trois pages d'administration (utilisateurs, questionnaires, journal), reprises pour correspondre aux maquettes ;</li>
    <li>les boutons de retour et de déconnexion ;</li>
    <li>l'affichage des QCM dans le questionnaire ;</li>
    <li>la version <strong>responsive</strong> de toutes les pages (téléphone et tablette) ;</li>
    <li>la réorganisation des fichiers du projet et le renommage du CSS pour plus de clarté ;</li>
    <li>la rédaction du document <strong>RGPD</strong> de l'application.</li>
  </ul>
  <div class="galerie">
    <figure><img src="<?= e(image('sae', 'vue_prof.webp')) ?>" alt="Vue enseignant : liste des questionnaires" data-agrandir loading="lazy"><figcaption>Vue enseignant : mes questionnaires</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'creation.webp')) ?>" alt="Création d'un questionnaire avec trois types de questions" data-agrandir loading="lazy"><figcaption>Création d'un questionnaire</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'admin_utilisateurs.webp')) ?>" alt="Administration : gestion des utilisateurs" data-agrandir loading="lazy"><figcaption>Administration des utilisateurs (d'après la maquette)</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'reponse_etudiant.webp')) ?>" alt="Questionnaire à remplir côté étudiant" data-agrandir loading="lazy"><figcaption>Questionnaire côté étudiant</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'code_etudiant.webp')) ?>" alt="Accès étudiant par code" data-agrandir loading="lazy"><figcaption>Accès étudiant par code</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'connexion.webp')) ?>" alt="Page de connexion avec choix du type de compte" data-agrandir loading="lazy"><figcaption>Connexion</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'rgpd.webp')) ?>" alt="Page de politique de confidentialité et RGPD" data-agrandir loading="lazy"><figcaption>Politique de confidentialité</figcaption></figure>
  </div>
  <p class="note">Captures de l'interface ; les comptes et questionnaires affichés sont des exemples.</p>
</section>

<section class="fenetre apparition">
  <h2>Travail en équipe</h2>
  <p>
    Le projet a été mené à cinq sur un dépôt GitHub commun, avec plus de 200 commits.
    Travailler à plusieurs sur les mêmes fichiers CSS et HTML a demandé de l'organisation :
    fusions régulières, résolution de conflits et récupération de fichiers oubliés lors des envois.
  </p>
</section>

<section class="fenetre apparition" id="analyse">
  <h2>Analyse réflexive</h2>
  <p>
    Cette SAE m'a montré qu'un projet commence bien avant le code : analyser le processus existant,
    vérifier ce qui est faisable avec les contraintes de l'Université, comparer des solutions et dessiner
    des maquettes évite de refaire les pages ensuite. Revoir la base de données en cours de route m'a aussi
    appris qu'un modèle se construit à partir de l'usage réel des données.
    Côté technique, j'ai progressé en CSS et en responsive design, et j'ai appris à garder une
    arborescence claire quand plusieurs personnes modifient les mêmes fichiers.
    La rédaction du document RGPD m'a fait réfléchir aux données réellement nécessaires
    et à leur durée de conservation. Mon principal axe de progrès reste Git : mieux découper
    mes commits et synchroniser plus souvent pour limiter les conflits.
  </p>
</section>
