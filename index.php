<?php
require __DIR__ . '/includes/config.php';

$titrePage = 'Portfolio';
$stats = statistiques();
require __DIR__ . '/includes/haut.php';
?>

<!-- ============================================================ ACCUEIL -->
<section class="eveil" id="statut">
  <?= cercle_magique('eveil-cercle') ?>

  <div class="eveil-texte">
    <p class="systeme-ligne" data-ecrire="> Bienvenue sur mon portfolio."></p>
    <h1 class="eveil-nom">
      <span class="eveil-salut">Bonjour, je suis</span>
      <span class="lueur" data-glitch="<?= e(SITE['nom']) ?>"><?= e(SITE['nom']) ?></span>
    </h1>
    <p class="eveil-intro">
      Étudiant en <?= SITE['annee'] ?>ᵉ année de <?= e(SITE['formation']) ?> à l'<?= e(SITE['ecole']) ?>,
      je développe des applications web en PHP et JavaScript, des logiciels en Java et des jeux vidéo sous Unity.
      Je soigne autant l'interface que le code qui la fait tourner.
    </p>
    <div class="boutons">
      <a href="#donjons" class="bouton bouton-principal"><span>Voir mes projets</span></a>
      <a href="#contact" class="bouton"><span>Me contacter</span></a>
    </div>
  </div>

  <!-- Carte de profil -->
  <aside class="fenetre statut apparition" aria-label="Profil">
    <div class="fenetre-titre"><span>i</span> PROFIL</div>
    <dl class="statut-infos">
      <div><dt>Nom</dt><dd><?= e(SITE['nom']) ?></dd></div>
      <div><dt>Spécialité</dt><dd><?= e(SITE['classe']) ?></dd></div>
      <div><dt>Formation</dt><dd><?= e(SITE['formation']) ?></dd></div>
      <div><dt>Établissement</dt><dd><?= e(SITE['ecole']) ?></dd></div>
    </dl>

    <div class="jauge jauge-mp"><span>BUT</span><div><i style="--valeur:<?= round(SITE['annee'] / 3 * 100) ?>%"></i></div><b><?= SITE['annee'] ?>ᵉ / 3 ans</b></div>

    <ul class="statut-chiffres">
      <li><strong data-compteur="<?= $stats['projets'] ?>">0</strong><span>Projets</span></li>
      <li><strong data-compteur="<?= $stats['ac'] ?>">0</strong><span>AC validés</span></li>
      <li><strong data-compteur="<?= $stats['competences'] ?>">0</strong><span>Compétences</span></li>
      <li><strong data-compteur="<?= $stats['techs'] ?>">0</strong><span>Technologies</span></li>
    </ul>
  </aside>
</section>

<!-- ============================================================ PROJETS -->
<section class="bloc" id="projets">
  <?= titre_section('Réalisations', 'Projets') ?>
  <p class="bloc-intro apparition">Projets universitaires et personnels : applications web en PHP et JavaScript, logiciels en Java et en Python, et un jeu vidéo en C# sous Unity.</p>
  <div class="portails">
    <?php foreach (PROJETS as $id => $p): ?>
      <?= carte_projet($id, $p) ?>
    <?php endforeach; ?>
  </div>
</section>

<!-- ============================================================ COMPÉTENCES -->
<section class="bloc" id="competences">
  <?= titre_section('Référentiel', 'Compétences du BUT') ?>
  <p class="bloc-intro apparition">
    Les 6 compétences du BUT Informatique et les projets qui les illustrent.
    Cliquez sur une compétence pour afficher ses Apprentissages Critiques (AC).
  </p>

  <div class="competences">
    <?php foreach (COMPETENCES as $code => $c):
        $r = rang_competence($code);
        $projets = projets_pour_competence($code); ?>
      <article class="competence apparition element-<?= e($c['element']) ?>" style="--progression:<?= $r['pourcentage'] ?>%">
        <button class="competence-entete" aria-expanded="false">
          <span class="competence-rune" aria-hidden="true"><?= e($c['rune']) ?></span>
          <span class="competence-noms">
            <small>Compétence <?= e($code) ?></small>
            <strong><?= e($c['nom']) ?></strong>
          </span>
          <span class="badge-rang <?= classe_rang($r['rang']) ?>"><small><?= $r['preuves'] > 1 ? 'Preuves' : 'Preuve' ?></small><?= $r['preuves'] ?></span>
        </button>

        <div class="competence-barre"><i></i></div>
        <p class="competence-resume"><?= e($c['resume']) ?></p>

        <div class="competence-detail"><div>
          <ul class="liste-ac">
            <?php foreach ($c['ac'] as $ac):
                $preuves = projets_pour_ac($ac); ?>
              <li class="<?= $preuves ? 'ac-valide' : '' ?>">
                <strong><?= e($ac) ?></strong> <?= e(AC_LIBELLES[$ac] ?? '') ?>
                <?php if ($preuves): ?>
                  <span class="ac-preuves">
                    <?php foreach ($preuves as $pid => $p): ?>
                      <a href="<?= e(lien_projet($pid)) ?>" data-portail><?= e($p['titre']) ?></a>
                    <?php endforeach; ?>
                  </span>
                <?php endif; ?>
              </li>
            <?php endforeach; ?>
          </ul>
          <p class="competence-preuves">
            <em>Projets associés :</em>
            <?php
            $noms = array_map(fn($p) => $p['titre'], $projets);
            echo e(implode(', ', array_merge($noms, $c['autres_preuves'])) ?: '—');
            ?>
          </p>
        </div></div>
      </article>
    <?php endforeach; ?>
  </div>
</section>

<!-- ============================================================ ENSEIGNANTS -->
<section class="bloc" id="enseignants">
  <?= titre_section('Évaluation', 'Pour les enseignants') ?>
  <div class="espace-prof apparition">
    <header class="espace-prof-entete">
      <span class="espace-prof-badge">Espace enseignants</span>
      <p>
        Récapitulatif des apprentissages critiques (AC) démontrés dans le portfolio, projet par projet.
        Chaque page projet contient aussi une partie « Pour les enseignants » avec le détail des preuves.
      </p>
    </header>
    <div class="espace-prof-corps">
      <div class="tableau-defile">
        <table class="tableau-ac tableau-recap">
          <thead>
            <tr>
              <th scope="col">AC</th>
              <th scope="col">Apprentissage critique</th>
              <th scope="col">Niveau</th>
              <?php foreach (PROJETS as $id => $p): ?>
                <th scope="col" class="col-projet"><a href="<?= e(lien_projet($id)) ?>#enseignants"><?= e($p['titre']) ?></a></th>
              <?php endforeach; ?>
            </tr>
          </thead>
          <tbody>
            <?php $courante = '';
            foreach (ac_demontres() as $ac):
                $comp = competence_de_ac($ac);
                if ($comp !== $courante): $courante = $comp; ?>
                  <tr class="ligne-competence element-<?= e(COMPETENCES[$comp]['element']) ?>">
                    <th colspan="<?= 3 + count(PROJETS) ?>" scope="rowgroup"><?= e($comp) ?> — <?= e(COMPETENCES[$comp]['nom']) ?></th>
                  </tr>
                <?php endif; ?>
              <tr class="element-<?= e(COMPETENCES[$comp]['element']) ?>">
                <th scope="row"><?= e($ac) ?></th>
                <td><?= e(AC_LIBELLES[$ac] ?? '') ?></td>
                <td>BUT <?= niveau_ac($ac) ?></td>
                <?php foreach (PROJETS as $id => $p): ?>
                  <td class="col-projet">
                    <?php if (isset($p['ac'][$ac])): ?>
                      <span class="coche" title="<?= e($p['ac'][$ac]) ?>">✓<span class="sr-only"> <?= e($p['ac'][$ac]) ?></span></span>
                    <?php endif; ?>
                  </td>
                <?php endforeach; ?>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
      <p class="note-prof">Survolez une coche pour voir ce que le projet démontre. Les compétences C3 (TP Linux) et C4 (SAE SQL) sont aussi travaillées hors de ces projets.</p>
    </div>
  </div>
</section>

<!-- ============================================================ TECHNOLOGIES -->
<section class="bloc" id="technologies">
  <?= titre_section('Outils', 'Technologies') ?>
  <ul class="inventaire">
    <?php foreach (INVENTAIRE as $objet): ?>
      <li class="objet apparition rarete-<?= e($objet['rarete']) ?>">
        <span class="objet-icone" aria-hidden="true"><b><?= $objet['icone'] ?></b></span>
        <strong><?= e($objet['nom']) ?></strong>
        <small><?= e($objet['type']) ?></small>
      </li>
    <?php endforeach; ?>
  </ul>
</section>

<!-- ============================================================ À PROPOS -->
<section class="bloc" id="a-propos">
  <?= titre_section('Profil', 'À propos') ?>
  <div class="journal">
    <article class="fenetre apparition">
      <h3>Parcours</h3>
      <p>
        En <?= SITE['annee'] ?>ᵉ année de <?= e(SITE['formation']) ?> à l'<?= e(SITE['ecole']) ?>, j'ai mené des projets très différents :
        un jeu de plateau en JavaFX à trois, une application web de questionnaires à cinq, un site de recettes en PHP (MVC),
        et un metroidvania que je développe seul sous Unity.
      </p>
    </article>
    <article class="fenetre apparition">
      <h3>Ce qui me motive</h3>
      <p>
        Comprendre un projet dans sa globalité, de l'analyse du besoin jusqu'aux finitions. J'accorde autant d'importance
        à la cohérence visuelle et à la fluidité d'un parcours qu'à la qualité du code. J'aime explorer de nouvelles
        technologies, expérimenter, corriger et améliorer jusqu'à ce que le résultat tienne la route.
      </p>
    </article>
    <article class="fenetre apparition">
      <h3>Objectif</h3>
      <p>
        Devenir un développeur polyvalent, capable de mener un projet complet, immersif et bien construit
        de bout en bout, en continuant à apprendre à chaque nouveau projet.
      </p>
    </article>
  </div>
</section>

<!-- ============================================================ CONTACT -->
<section class="bloc" id="contact">
  <?= titre_section('Contact', 'Me contacter') ?>
  <div class="contact">
    <?= cercle_magique('contact-cercle') ?>
    <form id="formulaire-contact" class="fenetre apparition" action="<?= e(SITE['formspree']) ?>" method="POST" novalidate>
      <p>Une question sur un projet, une proposition de stage ou de collaboration ? Écrivez-moi.
        Mon code est aussi sur <a href="<?= e(SITE['github']) ?>" target="_blank" rel="noopener">GitHub ↗</a>.</p>
      <label>Nom
        <input type="text" id="nom" name="name" autocomplete="name" required>
      </label>
      <label>Email
        <input type="email" id="email" name="email" autocomplete="email" required>
      </label>
      <label>Message
        <textarea id="message" name="message" rows="5" required></textarea>
      </label>
      <!-- Piège anti-robots : ce champ doit rester vide -->
      <input type="text" name="_gotcha" class="piege" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button type="submit" class="bouton bouton-principal"><span>Envoyer le message</span></button>
    </form>
  </div>
</section>

<?php require __DIR__ . '/includes/bas.php'; ?>
