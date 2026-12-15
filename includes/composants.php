<?php
/**
 * Petits composants réutilisés sur plusieurs pages.
 */

/** Cercle magique animé (SVG). Les anneaux tournent grâce au CSS. */
function cercle_magique(string $classe = ''): string
{
    static $n = 0;
    $id = 'runes' . (++$n);
    $runes = 'ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ ᛇ ᛈ ᛉ ᛊ ᛏ ᛒ ᛖ ᛗ ᛚ ᛜ ᛞ ᛟ ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ';
    return <<<SVG
<svg class="cercle-magique {$classe}" viewBox="0 0 400 400" aria-hidden="true">
  <defs>
    <path id="{$id}" d="M200,200 m-168,0 a168,168 0 1,1 336,0 a168,168 0 1,1 -336,0"/>
  </defs>
  <g class="anneau anneau-1">
    <circle cx="200" cy="200" r="190"/>
    <circle cx="200" cy="200" r="182" class="fin"/>
    <text><textPath href="#{$id}">{$runes}</textPath></text>
    <circle cx="200" cy="200" r="150" class="fin"/>
  </g>
  <g class="anneau anneau-2">
    <polygon points="200,58 323,271 77,271"/>
    <polygon points="200,342 77,129 323,129"/>
    <circle cx="200" cy="200" r="142" class="tirets"/>
  </g>
  <g class="anneau anneau-3">
    <circle cx="200" cy="200" r="88"/>
    <rect x="138" y="138" width="124" height="124" transform="rotate(45 200 200)"/>
    <rect x="138" y="138" width="124" height="124"/>
    <circle cx="200" cy="200" r="30" class="coeur"/>
  </g>
</svg>
SVG;
}

/** Carte d'un projet pour la page d'accueil. */
function carte_projet(string $id, array $p): string
{
    $techs = implode('', array_map(fn($t) => '<li>' . e($t) . '</li>', $p['techs']));
    // version réduite de la couverture (720 px de large), si elle existe : la carte est petite
    $couverture = image($id, $p['couverture']);
    $miniature = preg_replace('/\.webp$/', '-carte.webp', $couverture);
    if (!is_file(__DIR__ . '/../' . $miniature)) $miniature = $couverture;
    $pixel = $p['pixel'] ? ' pixel' : '';
    $statut = $p['statut'] === 'En cours' ? 'statut-actif' : 'statut-fini';
    return '
<article class="portail apparition ' . classe_rang($p['rang']) . '">
  <a href="' . e(lien_projet($id)) . '" class="portail-lien" data-portail>
    <div class="portail-image">
      <img src="' . e($miniature) . '"' . dimensions($miniature) . ' alt="Aperçu du projet ' . e($p['titre']) . '" class="' . $pixel . '" loading="lazy">
      <div class="portail-vortex" aria-hidden="true"></div>
      <span class="portail-statut ' . $statut . '">' . e($p['statut']) . '</span>
    </div>
    <div class="portail-corps">
      <p class="portail-cadre">' . e($p['cadre']) . ' · ' . e($p['equipe']) . '</p>
      <h3>' . e($p['titre']) . '</h3>
      <p class="portail-sous">' . e($p['sous_titre']) . '</p>
      <p>' . e($p['resume']) . '</p>
      <ul class="puces-tech">' . $techs . '</ul>
      <span class="portail-entrer">Voir le projet <span aria-hidden="true">→</span></span>
    </div>
  </a>
</article>';
}

/**
 * Sprite animé à partir d'une planche horizontale (toutes les images côte à côte).
 * $l et $h : taille d'une image en pixels ; $echelle : agrandissement (pixel art net).
 */
function sprite_anime(string $src, int $images, int $l, int $h, float $echelle, float $duree, string $alt): string
{
    $style = sprintf(
        'background-image:url(%s);width:%dpx;height:%dpx;background-size:%d%% 100%%;animation-duration:%.2fs;animation-timing-function:steps(%d,jump-none)',
        e($src), (int) round($l * $echelle), (int) round($h * $echelle), $images * 100, $duree, $images
    );
    return '<div class="sprite-anime" role="img" aria-label="' . e($alt) . '" data-l="' . $l . '" data-h="' . $h . '" style="' . $style . '"></div>';
}

/** Titre de section. */
function titre_section(string $etiquette, string $titre): string
{
    return '<header class="titre-section apparition">
  <span class="titre-etiquette">[ ' . e($etiquette) . ' ]</span>
  <h2 data-glitch="' . e($titre) . '">' . e($titre) . '</h2>
  <span class="titre-trait" aria-hidden="true"></span>
</header>';
}

/**
 * Contenu d'une page projet saisi dans admin.php : une fenêtre par section.
 * Dans le texte : une ligne vide sépare deux paragraphes, une ligne « - … » est une puce,
 * **mot** met en gras. Les images de la section s'affichent en galerie.
 */
function sections_projet(string $id, array $sections): string
{
    $html = '';
    $fort = fn($t) => preg_replace('/\*\*(.+?)\*\*/', '<strong>$1</strong>', e($t));
    foreach ($sections as $s) {
        $ancre = stripos($s['titre'], 'analyse') === 0 ? ' id="analyse"' : ''; // lien « Analyse réflexive » de l'espace enseignants
        $html .= '<section class="fenetre apparition"' . $ancre . '>' . "\n  <h2>" . e($s['titre']) . "</h2>\n";
        foreach (preg_split('/\R\s*\R/', trim($s['texte'] ?? '')) as $bloc) {
            if (trim($bloc) === '') continue;
            $lignes = preg_split('/\R/', trim($bloc));
            if (count(array_filter($lignes, fn($l) => !str_starts_with(ltrim($l), '- '))) === 0) {
                $html .= '  <ul class="liste-quete">' . implode('', array_map(fn($l) => '<li>' . $fort(substr(ltrim($l), 2)) . '</li>', $lignes)) . "</ul>\n";
            } else {
                $html .= '  <p>' . implode('<br>', array_map($fort, $lignes)) . "</p>\n";
            }
        }
        if (!empty($s['images'])) {
            $html .= '  <div class="galerie">';
            foreach ($s['images'] as $img) {
                $src = image($id, $img['fichier']);
                $html .= '<figure><img src="' . e($src) . '" alt="' . e($img['legende']) . '" data-agrandir loading="lazy">'
                       . ($img['legende'] !== '' ? '<figcaption>' . e($img['legende']) . '</figcaption>' : '') . '</figure>';
            }
            $html .= "</div>\n";
        }
        $html .= "</section>\n";
    }
    return $html;
}
