<?php
/**
 * Début de page : <head>, fond magique et barre de navigation.
 * Variables attendues : $titrePage (string), $description et $apercu (image de partage), facultatifs.
 */
$titrePage   = $titrePage ?? 'Portfolio';
$description = $description ?? 'Portfolio d\'' . SITE['nom'] . ', étudiant en ' . SITE['annee'] . 'ᵉ année de ' . SITE['formation']
    . ' : applications web, logiciels et jeux vidéo, compétences du BUT et contact.';
$premier     = array_key_first(PROJETS);
$apercu      = $apercu ?? image($premier, PROJETS[$premier]['couverture']);
?>
<!DOCTYPE html>
<html lang="fr"<?= est_statique() ? ' data-statique="1"' : '' ?>>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($titrePage) ?> — <?= e(SITE['nom']) ?></title>
  <meta name="description" content="<?= e($description) ?>">
  <meta name="theme-color" content="#05060f">
  <!-- Aperçu quand on partage un lien (LinkedIn, Discord, messageries…) -->
  <meta property="og:type" content="website">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:title" content="<?= e($titrePage) ?> — <?= e(SITE['nom']) ?>">
  <meta property="og:description" content="<?= e($description) ?>">
  <?php if (SITE['url'] !== ''): ?>
  <meta property="og:image" content="<?= e(SITE['url'] . '/' . $apercu) ?>">
  <meta name="twitter:card" content="summary_large_image">
  <?php endif; ?>
  <?php /* Avant l'affichage : reprend la sauvegarde acceptée (une fois par onglet), puis applique thème (Noël en décembre, Halloween en octobre si rien n'est choisi), mode clair et sorts actifs sans clignotement. */ ?>
  <script>document.documentElement.classList.add("js");try{if(localStorage.getItem("consentement-stockage")==="oui"&&!sessionStorage.getItem("reprise")){sessionStorage.setItem("reprise","1");["grimoire","grimoire-maudit","theme","mode","oeufs"].forEach(function(k){var v=localStorage.getItem(k);if(v)sessionStorage.setItem(k,v);});}}catch(e){}try{if(sessionStorage.getItem("transition"))document.documentElement.classList.add("arrivee");var t=sessionStorage.getItem("theme");if(t===null){var mo=new Date().getMonth();t=mo===11?"noel":mo===9?"halloween":null;}if(["monarque","neant","enfer","emeraude","rose","ambre","noel","halloween","paques"].indexOf(t)>-1)document.documentElement.classList.add(t);if(sessionStorage.getItem("mode")==="clair")document.documentElement.classList.add("clair");if(sessionStorage.getItem("grimoire-maudit"))document.documentElement.classList.add("maudit");var m=JSON.parse(sessionStorage.getItem("modes")||"[]");if(m.indexOf("papyrus")>-1)document.documentElement.classList.add("papyrus");if(m.indexOf("sans")>-1)document.documentElement.classList.add("comic");}catch(e){}</script>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>✦</text></svg>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Rajdhani:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="<?= e(ressource('assets/css/style.css')) ?>">
  <link rel="stylesheet" href="<?= e(ressource('assets/css/consentement.css')) ?>">
  <script src="<?= e(ressource('assets/js/performance.js')) ?>"></script>
  <script src="<?= e(ressource('assets/js/consentement.js')) ?>"></script>
</head>
<body>

<!-- Fond : particules de mana (dessinées par assets/js/magie.js) -->
<canvas id="mana" aria-hidden="true"></canvas>
<div class="voile" aria-hidden="true"></div>

<a class="evitement" href="#contenu">Aller au contenu</a>

<header class="entete">
  <a class="logo" href="<?= e(lien_accueil()) ?>" aria-label="Accueil">
    <span class="logo-rune"><span>E</span></span>
    <span class="logo-texte">
      <strong><?= e(SITE['nom']) ?></strong>
      <small><?= e(SITE['formation']) ?> · <?= SITE['annee'] ?>ᵉ année</small>
    </span>
  </a>

  <button class="burger" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="menu">
    <span></span><span></span><span></span>
  </button>

  <nav id="menu" class="menu">
    <a href="<?= e(lien_accueil()) ?>">Accueil</a>
    <a href="<?= e(lien_accueil('projets')) ?>">Projets</a>
    <a href="<?= e(lien_accueil('competences')) ?>">Compétences</a>
    <a href="<?= e(lien_accueil('technologies')) ?>">Technologies</a>
    <a href="<?= e(lien_accueil('a-propos')) ?>">À propos</a>
    <a href="<?= e(lien_accueil('enseignants')) ?>">Enseignants</a>
    <a href="<?= e(lien_accueil('contact')) ?>" class="menu-cta">Contact</a>
  </nav>

  <!-- Paramètres d'affichage : thème et mode clair (panneau construit par assets/js/interface.js) -->
  <button class="bouton-parametres" type="button" aria-label="Paramètres d'affichage" aria-expanded="false" aria-controls="parametres">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2.2"/><circle cx="16" cy="12" r="2.2"/><circle cx="10" cy="18" r="2.2"/></svg>
  </button>

  <!-- Barre de progression : se remplit en faisant défiler la page -->
  <div class="barre-mp" aria-hidden="true"><span class="barre-mp-label">MP</span><div class="barre-mp-fond"><div class="barre-mp-remplie"></div></div></div>
</header>

<main id="contenu">
