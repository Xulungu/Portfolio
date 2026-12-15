<?php
/**
 * Génère une version statique (HTML) du portfolio dans le dossier docs/,
 * publiée par Netlify (qui n'exécute pas le PHP, voir netlify.toml).
 *
 * Utilisation (depuis le dossier du portfolio) :
 *     php outils/build.php
 */

$racine = dirname(__DIR__);

// Mode « rendu d'une page » : appelé par ce même script pour chaque page
if (($argv[1] ?? '') === '--rendu') {
    define('VERSION_STATIQUE', true);
    chdir($racine);
    if ($argv[2] === 'index') {
        require $racine . '/' . $argv[2] . '.php';
    } else {
        $id = $argv[2];
        require $racine . '/projet.php';
    }
    exit;
}

$sortie = $racine . '/docs';
require $racine . '/data/projets.php';

/** Copie récursive d'un dossier. */
function copier(string $de, string $vers): void
{
    @mkdir($vers, 0777, true);
    foreach (scandir($de) as $f) {
        if ($f === '.' || $f === '..') continue;
        is_dir("$de/$f") ? copier("$de/$f", "$vers/$f") : copy("$de/$f", "$vers/$f");
    }
}

/** Rend une page dans un processus PHP séparé (chaque page redéfinit ses constantes). */
function rendre(string $page): string
{
    $cmd = escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg(__FILE__) . ' --rendu ' . escapeshellarg($page);
    return shell_exec($cmd) ?? '';
}

/** Efface un dossier et son contenu (seulement dans docs/, qui est entièrement régénéré). */
function vider(string $dossier): void
{
    if (!is_dir($dossier)) return;
    foreach (scandir($dossier) as $f) {
        if ($f === '.' || $f === '..') continue;
        is_dir("$dossier/$f") ? vider("$dossier/$f") : unlink("$dossier/$f");
    }
    rmdir($dossier);
}

@mkdir($sortie, 0777, true);
// docs/assets est refait de zéro : les images d'un projet supprimé ne restent pas en ligne
vider($sortie . '/assets');
copier($racine . '/assets', $sortie . '/assets');

$pages = ['index' => 'index.html'];
foreach (array_keys(PROJETS) as $id) {
    $pages[$id] = 'projet-' . $id . '.html';
}
$pages['introuvable'] = '404.html'; // page servie par Netlify pour une adresse inconnue

// la page d'un projet supprimé ne doit pas rester en ligne
foreach (glob($sortie . '/projet-*.html') as $ancienne) {
    if (!in_array(basename($ancienne), $pages, true)) unlink($ancienne);
}

foreach ($pages as $page => $fichier) {
    $html = rendre($page);
    // les paramètres ?v=... ne servent qu'en PHP
    $html = preg_replace('/(\.(?:css|js))\?v=\d+/', '$1', $html);
    // la page 404 peut s'afficher à n'importe quelle adresse (/un/dossier/inconnu) :
    // ses liens doivent partir de la racine du site, sinon le CSS et les images ne se chargent pas
    if ($fichier === '404.html') {
        $html = preg_replace('#\b(href|src)="(?!https?:|//|/|\#|data:|mailto:)#', '$1="/', $html);
    }
    file_put_contents($sortie . '/' . $fichier, $html);
    echo "✓ docs/$fichier\n";
}
file_put_contents($sortie . '/.nojekyll', '');
echo "Version statique prête dans docs/\n";
