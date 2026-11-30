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
  <h2>Analyse et choix de la solution</h2>
  <p>Trois pistes ont été étudiées :</p>
  <ul class="liste-quete">
    <li><strong>Retenue</strong> : un outil en ligne pour créer, personnaliser, diffuser et exploiter les questionnaires.</li>
    <li><strong>Écartée</strong> : générer des questionnaires papier puis lire l'écriture avec une IA, jugée trop peu fiable.</li>
    <li><strong>Écartée</strong> : une proposition libre, moins réaliste dans le temps imparti.</li>
  </ul>
  <p>
    Le cahier des charges distingue les besoins fonctionnels (types de questions, champs obligatoires,
    accès par code, statistiques, exports) et non fonctionnels (sécurité, accès sur téléphone et tablette).
  </p>
  <div class="galerie">
    <figure><img src="<?= e(image('sae', 'schema_bdd.webp')) ?>" alt="Schéma de la base de données" data-agrandir loading="lazy"><figcaption>Modèle de données conçu en équipe</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'maquette_admin.webp')) ?>" alt="Maquette de la page d'administration des utilisateurs" data-agrandir loading="lazy"><figcaption>Maquette de l'administration</figcaption></figure>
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
    <figure><img src="<?= e(image('sae', 'creation.webp')) ?>" alt="Création d'un questionnaire avec trois types de questions" data-agrandir loading="lazy"><figcaption>Création d'un questionnaire</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'vue_prof.webp')) ?>" alt="Vue enseignant : liste des questionnaires" data-agrandir loading="lazy"><figcaption>Vue enseignant</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'connexion.webp')) ?>" alt="Page de connexion avec choix du type de compte" data-agrandir loading="lazy"><figcaption>Connexion</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'code_etudiant.webp')) ?>" alt="Accès étudiant par code" data-agrandir loading="lazy"><figcaption>Accès étudiant par code</figcaption></figure>
    <figure><img src="<?= e(image('sae', 'rgpd.webp')) ?>" alt="Page de politique de confidentialité et RGPD" data-agrandir loading="lazy"><figcaption>Politique de confidentialité</figcaption></figure>
  </div>
  <p class="note">Captures de l'interface sans serveur : les listes apparaissent donc vides.</p>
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
    Cette SAE m'a montré qu'un projet commence bien avant le code : analyser le besoin,
    comparer des solutions et dessiner des maquettes évite de refaire les pages ensuite.
    Côté technique, j'ai progressé en CSS et en responsive design, et j'ai appris à garder une
    arborescence claire quand plusieurs personnes modifient les mêmes fichiers.
    La rédaction du document RGPD m'a fait réfléchir aux données réellement nécessaires
    et à leur durée de conservation. Mon principal axe de progrès reste Git : mieux découper
    mes commits et synchroniser plus souvent pour limiter les conflits.
  </p>
</section>
