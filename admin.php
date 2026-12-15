<?php
/**
 * Administration des projets : ajouter, modifier, ranger et supprimer des projets (et leurs sections) sans toucher au code.
 *
 * UNIQUEMENT SUR TON PC. Double-clic sur admin.bat (Windows), ou depuis le dossier du portfolio :
 *     php -d upload_max_filesize=64M -d post_max_size=256M -S localhost:8000
 * puis ouvrir http://localhost:8000/admin.php
 * (les -d montent les limites d'envoi : par défaut, PHP refuse les images de plus de 2 Mo)
 *
 * En ligne, Netlify ne publie que docs/ et n'exécute pas le PHP : cette page n'existe pas sur le site.
 * Les projets sont enregistrés dans data/projets.json, les images dans assets/img/<id>/.
 * Le bouton « Régénérer le site » relance outils/build.php ; il reste à envoyer sur GitHub (git push).
 */
declare(strict_types=1);

// --- Sécurité ----------------------------------------------------------------
// 1. Seulement depuis ce PC (le serveur de php -S écoute sur localhost).
if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    http_response_code(403);
    exit('Accès réservé à ce PC.');
}
// 2. Un jeton secret dans chaque formulaire : un autre site ouvert dans ton navigateur
//    ne peut pas envoyer de formulaire à localhost à ta place (attaque CSRF).
session_start();
$_SESSION['jeton'] ??= bin2hex(random_bytes(16));

require __DIR__ . '/includes/config.php'; // PROJETS, COMPETENCES, AC_LIBELLES, e(), image()

const FICHIER_PROJETS = __DIR__ . '/data/projets.json';
const EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'gif'];

$projets = PROJETS;

// --- Outils ------------------------------------------------------------------

/** Enregistre tous les projets. Écrit d'abord un fichier temporaire puis le renomme :
    si quelque chose plante en route, l'ancien fichier reste intact. */
function sauver(array $projets): void
{
    $json = json_encode($projets, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR) . "\n";
    $tmp = FICHIER_PROJETS . '.tmp';
    if (file_put_contents($tmp, $json, LOCK_EX) === false || !rename($tmp, FICHIER_PROJETS)) {
        throw new RuntimeException('Impossible d\'écrire data/projets.json.');
    }
}

/** Images déjà présentes dans assets/img/<id>/ (sans les miniatures -carte). */
function images_du_projet(string $id): array
{
    $dossier = __DIR__ . '/assets/img/' . $id;
    if (!is_dir($dossier)) return [];
    $liste = array_filter(scandir($dossier), fn($f) => in_array(strtolower(pathinfo($f, PATHINFO_EXTENSION)), EXTENSIONS, true)
        && !str_contains($f, '-carte.'));
    return array_values($liste);
}

/** Range les images envoyées dans assets/img/<id>/ et renvoie leurs noms. Refuse ce qui n'est pas une image. */
function televerser(array $fichiers, string $id): array
{
    $noms = [];
    $dossier = __DIR__ . '/assets/img/' . $id;
    foreach ((array) $fichiers['name'] as $i => $nom) {
        $tmp = ((array) $fichiers['tmp_name'])[$i];
        $erreurEnvoi = ((array) $fichiers['error'])[$i];
        if ($erreurEnvoi === UPLOAD_ERR_NO_FILE) continue; // champ vide
        if ($erreurEnvoi !== UPLOAD_ERR_OK) {
            // avant, ces cas étaient ignorés sans rien dire : l'image « disparaissait » à l'enregistrement
            $raisons = [
                UPLOAD_ERR_INI_SIZE => 'est trop lourde pour PHP (' . ini_get('upload_max_filesize') . ' maximum par image). Lance l\'admin avec admin.bat : la limite passe à 64 Mo',
                UPLOAD_ERR_PARTIAL => 'n\'a été envoyée qu\'en partie : réessaie',
                UPLOAD_ERR_NO_TMP_DIR => 'n\'a pas pu être reçue (PHP n\'a pas de dossier temporaire)',
                UPLOAD_ERR_CANT_WRITE => 'n\'a pas pu être écrite sur le disque',
            ];
            throw new InvalidArgumentException('« ' . $nom . ' » ' . ($raisons[$erreurEnvoi] ?? 'n\'a pas pu être envoyée') . '.');
        }
        $ext = strtolower(pathinfo($nom, PATHINFO_EXTENSION));
        if (!in_array($ext, EXTENSIONS, true) || @getimagesize($tmp) === false) {
            throw new InvalidArgumentException('« ' . $nom . ' » n\'est pas une image (png, jpg, webp ou gif).');
        }
        // nom de fichier sans espaces ni accents : il sert dans les adresses des images
        $base = trim(preg_replace('/[^a-z0-9_-]+/', '-', strtolower(pathinfo($nom, PATHINFO_FILENAME))), '-') ?: 'image';
        if (!is_dir($dossier)) mkdir($dossier, 0777, true);
        if (!move_uploaded_file($tmp, $dossier . '/' . $base . '.' . $ext)) throw new RuntimeException('Impossible d\'enregistrer ' . $nom . '.');
        $noms[] = $base . '.' . $ext;
    }
    return $noms;
}

/** « 2M », « 512K »… (réglages de php.ini) -> nombre d'octets. */
function octets(string $valeur): int
{
    $n = (int) $valeur;
    return match (strtoupper(substr(trim($valeur), -1))) { 'G' => $n << 30, 'M' => $n << 20, 'K' => $n << 10, default => $n };
}

/** Texte « AC11.01 = ce que le projet démontre » (une ligne par AC) -> tableau AC => texte. */
function lire_ac(string $texte): array
{
    $ac = [];
    foreach (preg_split('/\R/', trim($texte)) as $n => $ligne) {
        if (trim($ligne) === '') continue;
        if (!preg_match('/^\s*(AC\d\d\.\d\d)\s*[=:]\s*(.+)$/u', $ligne, $m)) {
            throw new InvalidArgumentException('AC, ligne ' . ($n + 1) . ' : écris « AC11.01 = ce que le projet démontre ».');
        }
        if (!isset(AC_LIBELLES[$m[1]])) throw new InvalidArgumentException($m[1] . ' n\'existe pas dans data/competences.php.');
        $ac[$m[1]] = trim($m[2]);
    }
    return $ac;
}

/** Sections envoyées par le formulaire (sections[n][titre], [texte], [images][j][fichier|garder|legende]).
    Les images cochées doivent être dans le dossier du projet ; une section sans titre ou vide est ignorée. */
function lire_sections(array $envoi, array $disponibles): array
{
    $sections = [];
    foreach ($envoi as $sec) {
        $titre = trim((string) ($sec['titre'] ?? ''));
        $texte = str_replace("\r\n", "\n", trim((string) ($sec['texte'] ?? '')));
        $images = [];
        foreach ($sec['images'] ?? [] as $im) {
            if (empty($im['garder']) || !in_array($im['fichier'] ?? '', $disponibles, true)) continue;
            $images[] = ['fichier' => $im['fichier'], 'legende' => trim((string) ($im['legende'] ?? ''))];
        }
        if ($titre === '' || ($texte === '' && !$images)) continue;
        $sections[] = ['titre' => $titre, 'texte' => $texte, 'images' => $images];
    }
    return $sections;
}

/** Efface un dossier et tout ce qu'il contient (définitif). */
function supprimer_dossier(string $dossier): void
{
    if (!is_dir($dossier)) return;
    foreach (scandir($dossier) as $f) {
        if ($f === '.' || $f === '..') continue;
        $chemin = $dossier . '/' . $f;
        is_dir($chemin) && !is_link($chemin) ? supprimer_dossier($chemin) : unlink($chemin);
    }
    rmdir($dossier);
}

function revenir(string $message, string $id = ''): void
{
    $_SESSION['message'] = $message;
    header('Location: admin.php' . ($id !== '' ? '?id=' . urlencode($id) : ''));
    exit;
}

// --- Actions (formulaires envoyés) --------------------------------------------
$erreur = '';
$sortieBuild = '';
// Si l'ensemble des images dépasse post_max_size, PHP jette TOUT le formulaire : $_POST arrive vide.
$envoiTropLourd = $_SERVER['REQUEST_METHOD'] === 'POST' && !$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0;
if ($envoiTropLourd) {
    $erreur = 'Les images envoyées ensemble sont trop lourdes pour PHP (' . ini_get('post_max_size') . ' maximum). Rien n\'a été enregistré : lance l\'admin avec admin.bat, ou envoie les images en plusieurs fois.';
}
if ($_SERVER['REQUEST_METHOD'] === 'POST' && !$envoiTropLourd) {
    if (!is_string($_POST['jeton'] ?? null) || !hash_equals($_SESSION['jeton'], $_POST['jeton'])) {
        http_response_code(400);
        exit('Jeton invalide : recharge la page.');
    }
    $action = $_POST['action'] ?? '';
    $id = $_POST['id'] ?? '';
    try {
        if ($action === 'enregistrer') {
            $nouveau = !isset($projets[$id]);
            if (!preg_match('/^[a-z0-9-]{2,40}$/', $id)) throw new InvalidArgumentException('Identifiant : 2 à 40 caractères, lettres minuscules, chiffres et tirets.');
            if (trim($_POST['titre'] ?? '') === '') throw new InvalidArgumentException('Le titre est obligatoire.');

            $envoyees = isset($_FILES['images']) ? televerser($_FILES['images'], $id) : [];
            $disponibles = images_du_projet($id);
            $couverture = $_POST['couverture'] ?? '';
            if (!in_array($couverture, $disponibles, true)) $couverture = $envoyees[0] ?? ($disponibles[0] ?? '');
            if ($couverture === '') throw new InvalidArgumentException('Ajoute au moins une image : elle sert de couverture.');

            $competences = [];
            foreach (array_keys(COMPETENCES) as $code) {
                $t = trim($_POST['competences'][$code] ?? '');
                if ($t !== '') $competences[$code] = $t;
            }
            $p = [
                'titre'       => trim($_POST['titre']),
                'sous_titre'  => trim($_POST['sous_titre'] ?? ''),
                'rang'        => in_array($_POST['rang'] ?? '', ['E', 'D', 'C', 'B', 'A', 'S'], true) ? $_POST['rang'] : 'C',
                'statut'      => ($_POST['statut'] ?? '') === 'En cours' ? 'En cours' : 'Terminé',
                'cadre'       => trim($_POST['cadre'] ?? ''),
                'equipe'      => trim($_POST['equipe'] ?? ''),
                'annee'       => trim($_POST['annee'] ?? ''),
                'couverture'  => $couverture,
                'pixel'       => isset($_POST['pixel']),
                'techs'       => array_values(array_filter(array_map('trim', explode(',', $_POST['techs'] ?? '')))),
                'resume'      => trim($_POST['resume'] ?? ''),
                'github'      => trim($_POST['github'] ?? ''),
                'competences' => $competences,
                'ac'          => lire_ac($_POST['ac'] ?? ''),
            ];
            if ($p['github'] !== '' && !preg_match('#^https://#', $p['github'])) throw new InvalidArgumentException('Le lien GitHub doit commencer par https://');

            $fichierContenu = __DIR__ . '/contenus/' . $id . '.php';
            if (is_file($fichierContenu)) {
                // page faite à la main : on enregistre le code tel quel
                if (isset($_POST['contenu'])) file_put_contents($fichierContenu, str_replace("\r\n", "\n", $_POST['contenu']), LOCK_EX);
            } else {
                $p['sections'] = lire_sections($_POST['sections'] ?? [], $disponibles);
            }
            $projets[$id] = $p; // un projet existant garde sa place, un nouveau va à la fin
            sauver($projets);
            revenir(($nouveau ? 'Projet ajouté' : 'Projet enregistré') . ($envoyees ? ' (' . count($envoyees) . ' image(s) ajoutée(s))' : '') . '. Pense à régénérer le site.', $id);
        }
        if ($action === 'supprimer' && isset($projets[$id])) {
            unset($projets[$id]);
            sauver($projets);
            $message = 'Projet « ' . $id . ' » supprimé du portfolio.';
            // on n'efface des fichiers qu'avec un identifiant propre (jamais « .. » ou un chemin)
            if (!empty($_POST['fichiers']) && preg_match('/^[a-z0-9-]{2,40}$/', $id)) {
                supprimer_dossier(__DIR__ . '/assets/img/' . $id);
                if (is_file(__DIR__ . '/contenus/' . $id . '.php')) unlink(__DIR__ . '/contenus/' . $id . '.php');
                $message .= ' Ses images et sa page ont été effacées.';
            } else {
                $message .= ' Ses images restent dans assets/img/' . $id . '/.';
            }
            revenir($message . ' Pense à régénérer le site.');
        }
        if (($action === 'monter' || $action === 'descendre') && isset($projets[$id])) {
            $ids = array_keys($projets);
            $i = array_search($id, $ids, true);
            $j = $action === 'monter' ? $i - 1 : $i + 1;
            if ($j >= 0 && $j < count($ids)) {
                [$ids[$i], $ids[$j]] = [$ids[$j], $ids[$i]];
                sauver(array_combine($ids, array_map(fn($k) => $projets[$k], $ids)));
            }
            revenir('Ordre des projets mis à jour.', $id);
        }
        if ($action === 'publier') {
            // la version en ligne (docs/) est refaite à partir des projets enregistrés
            $sortieBuild = (string) shell_exec(escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg(__DIR__ . '/outils/build.php') . ' 2>&1');
        }
    } catch (Throwable $ex) {
        $erreur = $ex->getMessage();
    }
}

// --- Page ----------------------------------------------------------------------
$message = $_SESSION['message'] ?? '';
unset($_SESSION['message']);
$id = $_POST['id'] ?? $_GET['id'] ?? '';
$enregistrement = ($_POST['action'] ?? '') === 'enregistrer';
$creation = isset($_GET['nouveau']) || ($erreur !== '' && $enregistrement && !isset($projets[$id]));
$defaut = ['titre' => '', 'sous_titre' => '', 'rang' => 'C', 'statut' => 'En cours', 'cadre' => '', 'equipe' => 'Solo', 'annee' => date('Y'),
           'couverture' => '', 'pixel' => false, 'techs' => [], 'resume' => '', 'github' => '', 'competences' => [], 'ac' => [],
           'sections' => array_map(fn($t) => ['titre' => $t, 'texte' => '', 'images' => []], ['Contexte', 'Objectifs', 'Mon rôle', 'Fonctionnalités', 'Analyse réflexive'])];
$p = $projets[$id] ?? ($creation ? $defaut : null);
if ($erreur !== '' && $enregistrement) {
    // en cas d'erreur, on réaffiche tout ce qui a été saisi pour ne rien perdre
    $p = array_merge($defaut, $p ?? [], array_intersect_key($_POST, array_flip(['titre', 'sous_titre', 'rang', 'statut', 'cadre', 'equipe', 'annee', 'resume', 'github', 'couverture'])));
    $p['pixel'] = isset($_POST['pixel']);
    $p['techs'] = explode(',', $_POST['techs'] ?? '');
    $p['competences'] = $_POST['competences'] ?? [];
    // les sections saisies (même vides, pour ne rien perdre), avec les images cochées
    $p['sections'] = array_map(fn($sec) => ['titre' => (string) ($sec['titre'] ?? ''), 'texte' => (string) ($sec['texte'] ?? ''),
        'images' => array_values(array_map(fn($im) => ['fichier' => $im['fichier'] ?? '', 'legende' => $im['legende'] ?? ''], array_filter($sec['images'] ?? [], fn($im) => !empty($im['garder']))))],
        array_values($_POST['sections'] ?? []));
    $saisieAc = $_POST['ac'] ?? '';
    $saisieContenu = $_POST['contenu'] ?? null;
}
$fait_main = $p && $id !== '' && is_file(__DIR__ . '/contenus/' . $id . '.php');
$images = $id !== '' ? images_du_projet($id) : [];
$texteAc = $saisieAc ?? implode("\n", array_map(fn($k, $v) => "$k = $v", array_keys($p['ac'] ?? []), $p['ac'] ?? []));
$jeton = '<input type="hidden" name="jeton" value="' . e($_SESSION['jeton']) . '">';
?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Admin — projets du portfolio</title>
<style>
  :root { --fond: #0b1020; --carte: #121a33; --bord: #2a3a66; --texte: #e6edff; --doux: #9aabcf; --cyan: #4fd8ff; --rouge: #ff6b7a; --vert: #4ade80; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 16px/1.5 "Segoe UI", system-ui, sans-serif; background: var(--fond); color: var(--texte); }
  a { color: var(--cyan); }
  .cadre { display: grid; grid-template-columns: 290px 1fr; min-height: 100vh; }
  nav { padding: 20px; border-right: 1px solid var(--bord); background: #0d1428; }
  nav h1 { margin: 0 0 4px; font-size: 20px; }
  nav p { margin: 0 0 16px; color: var(--doux); font-size: 14px; }
  .liste { list-style: none; margin: 0 0 16px; padding: 0; }
  .liste li { display: flex; align-items: center; gap: 4px; padding: 4px 0; }
  .liste a { flex: 1; padding: 6px 10px; border-radius: 6px; text-decoration: none; color: var(--texte); }
  .liste a.actif, .liste a:hover { background: var(--carte); }
  .liste form { margin: 0; }
  main { padding: 24px 32px 60px; max-width: 980px; }
  button, .bouton { font: inherit; padding: 8px 14px; border-radius: 6px; border: 1px solid var(--bord); background: var(--carte); color: var(--texte); cursor: pointer; text-decoration: none; display: inline-block; }
  button:hover, .bouton:hover { border-color: var(--cyan); }
  .principal { background: #1d4ed8; border-color: #1d4ed8; font-weight: 600; }
  .danger { color: var(--rouge); }
  .petit { padding: 2px 8px; }
  .message, .erreur { padding: 10px 14px; border-radius: 6px; margin-bottom: 16px; }
  .message { background: rgba(74, 222, 128, 0.12); border: 1px solid var(--vert); }
  .erreur { background: rgba(255, 107, 122, 0.12); border: 1px solid var(--rouge); }
  fieldset { margin: 0 0 18px; padding: 14px 18px; border: 1px solid var(--bord); border-radius: 8px; background: var(--carte); }
  legend { padding: 0 6px; font-weight: 700; }
  label { display: block; margin: 10px 0 4px; font-weight: 600; }
  .aide { color: var(--doux); font-size: 14px; font-weight: 400; }
  input[type=text], input[type=url], select, textarea { width: 100%; padding: 8px 10px; font: inherit; color: var(--texte); background: #0b1226; border: 1px solid var(--bord); border-radius: 6px; }
  textarea { min-height: 90px; resize: vertical; }
  textarea.code { min-height: 420px; font: 13px/1.5 Consolas, monospace; }
  .grille { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0 16px; }
  .images { display: flex; flex-wrap: wrap; gap: 10px; }
  .images figure { margin: 0; width: 120px; font-size: 12px; color: var(--doux); word-break: break-all; }
  .images img { width: 120px; height: 75px; object-fit: cover; border-radius: 4px; background: #000; }
  .etiquette { margin: 10px 0 4px; font-weight: 600; }
  .section-outils { display: flex; align-items: center; gap: 6px; }
  .section-outils strong { flex: 1; color: var(--doux); }
  .zone-danger { margin-top: 30px; padding: 14px 18px; border: 1px solid var(--rouge); border-radius: 8px; }
  .zone-danger h3 { margin: 0 0 6px; color: var(--rouge); }
  .choix-images { display: flex; flex-wrap: wrap; gap: 10px; }
  .choix-image { width: 150px; padding: 6px; border: 1px solid var(--bord); border-radius: 6px; font-size: 12px; }
  .choix-image label { margin: 0; font-weight: 400; display: flex; flex-direction: column; gap: 4px; word-break: break-all; cursor: pointer; }
  .choix-image img { width: 100%; height: 80px; object-fit: cover; border-radius: 4px; background: #000; }
  .choix-image:has(input:checked) { border-color: var(--cyan); background: rgba(79, 216, 255, 0.08); }
  .choix-image input[type=text] { margin-top: 4px; padding: 4px 6px; font-size: 13px; }
  #images-choisies { margin-top: 10px; }
  #images-choisies .trop { color: var(--rouge); }
  .section { padding: 10px 14px; margin-bottom: 10px; border: 1px dashed var(--bord); border-radius: 6px; }
  pre { white-space: pre-wrap; background: #0b1226; padding: 12px; border-radius: 6px; }
  :focus-visible { outline: 2px solid var(--cyan); outline-offset: 2px; }
  @media (max-width: 800px) { .cadre { grid-template-columns: 1fr; } .grille { grid-template-columns: 1fr; } nav { border-right: 0; border-bottom: 1px solid var(--bord); } }
</style>
</head>
<body>
<div class="cadre">
  <nav aria-label="Projets">
    <h1>Projets</h1>
    <p>Dans l'ordre d'affichage du portfolio.</p>
    <ul class="liste">
      <?php foreach ($projets as $pid => $pp): ?>
        <li>
          <a href="?id=<?= e($pid) ?>" class="<?= $pid === $id ? 'actif' : '' ?>"><?= e($pp['titre']) ?></a>
          <form method="post"><?= $jeton ?><input type="hidden" name="id" value="<?= e($pid) ?>"><button class="petit" name="action" value="monter" aria-label="Monter <?= e($pp['titre']) ?>">↑</button></form>
          <form method="post"><?= $jeton ?><input type="hidden" name="id" value="<?= e($pid) ?>"><button class="petit" name="action" value="descendre" aria-label="Descendre <?= e($pp['titre']) ?>">↓</button></form>
        </li>
      <?php endforeach; ?>
    </ul>
    <p><a class="bouton" href="?nouveau=1">+ Nouveau projet</a></p>
    <form method="post"><?= $jeton ?><button class="principal" name="action" value="publier">Régénérer le site (docs/)</button></form>
    <p style="margin-top:10px">Puis, pour mettre en ligne :<br><code>git add data assets contenus docs</code><br><code>git commit -m "Projets"</code><br><code>git push</code></p>
    <p><a href="index.php" target="_blank">Voir le portfolio ↗</a></p>
  </nav>

  <main>
    <?php if ($message): ?><p class="message" role="status"><?= e($message) ?></p><?php endif; ?>
    <?php if ($erreur): ?><p class="erreur" role="alert"><?= e($erreur) ?></p><?php endif; ?>
    <?php if ($sortieBuild !== ''): ?><h2>Site régénéré</h2><pre><?= e($sortieBuild) ?></pre><?php endif; ?>

    <?php if (!$p): ?>
      <h2>Administration du portfolio</h2>
      <p>Choisis un projet à gauche pour le modifier, ou crée-en un nouveau.</p>
    <?php else: ?>
    <form method="post" enctype="multipart/form-data">
      <?= $jeton ?>
      <input type="hidden" name="action" value="enregistrer">
      <h2><?= $creation ? 'Nouveau projet' : 'Modifier « ' . e($p['titre']) . ' »' ?></h2>
      <?php if (!$creation): ?><p><a class="bouton danger" href="#supprimer">Supprimer ce projet ↓</a></p><?php endif; ?>

      <fieldset>
        <legend>Fiche du projet</legend>
        <?php if ($creation): ?>
          <label for="id">Identifiant <span class="aide">— dans l'adresse (projet-<b>identifiant</b>.html) et le dossier des images ; minuscules, chiffres, tirets</span></label>
          <input type="text" id="id" name="id" value="<?= e($id) ?>" pattern="[a-z0-9\-]{2,40}" required>
        <?php else: ?>
          <input type="hidden" name="id" value="<?= e($id) ?>">
          <p class="aide">Identifiant : <code><?= e($id) ?></code> · page <a href="projet.php?id=<?= e($id) ?>" target="_blank">projet.php?id=<?= e($id) ?> ↗</a></p>
        <?php endif; ?>
        <div class="grille">
          <div><label for="titre">Titre</label><input type="text" id="titre" name="titre" value="<?= e($p['titre']) ?>" required></div>
          <div><label for="sous_titre">Sous-titre</label><input type="text" id="sous_titre" name="sous_titre" value="<?= e($p['sous_titre']) ?>"></div>
          <div><label for="annee">Année</label><input type="text" id="annee" name="annee" value="<?= e($p['annee']) ?>"></div>
          <div><label for="cadre">Cadre <span class="aide">(SAE — BUT 2…)</span></label><input type="text" id="cadre" name="cadre" value="<?= e($p['cadre']) ?>"></div>
          <div><label for="equipe">Équipe</label><input type="text" id="equipe" name="equipe" value="<?= e($p['equipe']) ?>"></div>
          <div><label for="rang">Rang <span class="aide">(couleur de la carte)</span></label>
            <select id="rang" name="rang"><?php foreach (['S', 'A', 'B', 'C', 'D', 'E'] as $r): ?><option <?= $p['rang'] === $r ? 'selected' : '' ?>><?= $r ?></option><?php endforeach; ?></select></div>
          <div><label for="statut">Statut</label>
            <select id="statut" name="statut"><?php foreach (['En cours', 'Terminé'] as $s): ?><option <?= $p['statut'] === $s ? 'selected' : '' ?>><?= $s ?></option><?php endforeach; ?></select></div>
          <div><label for="techs">Technologies <span class="aide">(séparées par des virgules)</span></label><input type="text" id="techs" name="techs" value="<?= e(implode(', ', $p['techs'])) ?>"></div>
          <div><label for="github">Lien GitHub <span class="aide">(facultatif)</span></label><input type="url" id="github" name="github" value="<?= e($p['github']) ?>" placeholder="https://github.com/…"></div>
        </div>
        <label for="resume">Résumé <span class="aide">(sur la carte de l'accueil)</span></label>
        <textarea id="resume" name="resume"><?= e($p['resume']) ?></textarea>
      </fieldset>

      <fieldset>
        <legend>Images</legend>
        <?php if ($images): ?>
          <div class="images">
            <?php foreach ($images as $img): ?><figure><img src="<?= e(image($id, $img)) ?>" alt=""><figcaption><?= e($img) ?></figcaption></figure><?php endforeach; ?>
          </div>
          <label for="couverture">Image de couverture</label>
          <select id="couverture" name="couverture"><?php foreach ($images as $img): ?><option <?= $p['couverture'] === $img ? 'selected' : '' ?>><?= e($img) ?></option><?php endforeach; ?></select>
        <?php else: ?>
          <p class="aide">Aucune image pour l'instant : la première image ajoutée servira de couverture.</p>
        <?php endif; ?>
        <label for="images">Ajouter des images <span class="aide">(png, jpg, webp, gif ; <?= e(ini_get('upload_max_filesize')) ?> maximum par image ; elles vont dans assets/img/<?= e($id ?: 'identifiant') ?>/)</span></label>
        <p class="aide">Tu peux en choisir plusieurs d'un coup (Ctrl + clic) ou les ajouter une par une : chaque choix s'ajoute aux précédents.</p>
        <input type="file" id="images" name="images[]" accept=".png,.jpg,.jpeg,.webp,.gif" multiple data-max="<?= octets(ini_get('upload_max_filesize')) ?>">
        <div class="images" id="images-choisies" aria-live="polite"></div>
        <label><input type="checkbox" name="pixel" <?= $p['pixel'] ? 'checked' : '' ?>> Images en pixel art <span class="aide">(agrandies sans flou)</span></label>
      </fieldset>

      <fieldset>
        <legend>Pour les enseignants</legend>
        <p class="aide">Compétences : laisse vide celles que le projet ne mobilise pas.</p>
        <?php foreach (COMPETENCES as $code => $c): ?>
          <label for="comp-<?= e($code) ?>"><?= e($code) ?> — <?= e($c['nom']) ?></label>
          <input type="text" id="comp-<?= e($code) ?>" name="competences[<?= e($code) ?>]" value="<?= e($p['competences'][$code] ?? '') ?>">
        <?php endforeach; ?>
        <label for="ac">Apprentissages critiques <span class="aide">— une ligne par AC : <code>AC11.01 = ce que le projet démontre</code></span></label>
        <textarea id="ac" name="ac" rows="8"><?= e($texteAc) ?></textarea>
        <details><summary class="aide">Liste des AC</summary><p class="aide"><?php foreach (AC_LIBELLES as $code => $lib): ?><?= e($code) ?> : <?= e($lib) ?><br><?php endforeach; ?></p></details>
      </fieldset>

      <fieldset>
        <legend>Contenu de la page</legend>
        <?php if ($fait_main): ?>
          <p class="aide">Cette page a été écrite à la main dans <code>contenus/<?= e($id) ?>.php</code> (HTML). Tu peux la modifier ici ; attention, c'est du code.</p>
          <textarea class="code" name="contenu" aria-label="Code de la page" spellcheck="false"><?= e($saisieContenu ?? file_get_contents(__DIR__ . '/contenus/' . $id . '.php')) ?></textarea>
        <?php else: ?>
          <p class="aide">Une section = une fenêtre de la page. Dans le texte : une ligne vide entre deux paragraphes, « - » en début de ligne pour une puce, **mot** pour du gras.
            Coche les images à montrer dans la section, avec une légende si tu veux. Une section sans titre ou vide n'est pas affichée.</p>
          <div id="sections">
            <?php foreach (array_merge($p['sections'] ?? [], [['titre' => '', 'texte' => '', 'images' => []]]) as $n => $s):
              $dansSection = array_column($s['images'], 'legende', 'fichier'); // fichier => légende ?>
              <div class="section">
                <div class="section-outils">
                  <strong class="section-numero">Section <?= $n + 1 ?></strong>
                  <button type="button" class="petit" data-section="monter" aria-label="Monter la section">↑</button>
                  <button type="button" class="petit" data-section="descendre" aria-label="Descendre la section">↓</button>
                  <button type="button" class="petit danger" data-section="retirer">Retirer</button>
                </div>
                <label>Titre de la section <input type="text" name="sections[<?= $n ?>][titre]" value="<?= e($s['titre']) ?>"></label>
                <label>Texte <textarea name="sections[<?= $n ?>][texte]" rows="5"><?= e($s['texte']) ?></textarea></label>
                <p class="etiquette">Images de la section</p>
                <?php if (!$images): ?>
                  <p class="aide">Ajoute des images plus haut puis enregistre : elles apparaîtront ici pour être cochées.</p>
                <?php else: ?>
                  <div class="choix-images">
                    <?php foreach ($images as $j => $img): ?>
                      <div class="choix-image">
                        <input type="hidden" name="sections[<?= $n ?>][images][<?= $j ?>][fichier]" value="<?= e($img) ?>">
                        <label><input type="checkbox" name="sections[<?= $n ?>][images][<?= $j ?>][garder]" value="1" <?= isset($dansSection[$img]) ? 'checked' : '' ?>>
                          <img src="<?= e(image($id, $img)) ?>" alt=""> <span><?= e($img) ?></span></label>
                        <input type="text" name="sections[<?= $n ?>][images][<?= $j ?>][legende]" value="<?= e($dansSection[$img] ?? '') ?>" placeholder="Légende" aria-label="Légende de <?= e($img) ?>">
                      </div>
                    <?php endforeach; ?>
                  </div>
                <?php endif; ?>
              </div>
            <?php endforeach; ?>
          </div>
          <button type="button" id="ajouter-section">+ Ajouter une section</button>
        <?php endif; ?>
      </fieldset>

      <p><button class="principal" type="submit">Enregistrer</button></p>
    </form>

    <?php if (!$creation): ?>
      <form method="post" id="supprimer" class="zone-danger" data-titre="<?= e($p['titre']) ?>">
        <?= $jeton ?><input type="hidden" name="id" value="<?= e($id) ?>">
        <h3>Supprimer ce projet</h3>
        <label><input type="checkbox" name="fichiers" value="1"> Effacer aussi ses images (assets/img/<?= e($id) ?>/) et sa page<?= $fait_main ? ' (contenus/' . e($id) . '.php)' : '' ?> — définitif</label>
        <p><button class="danger" name="action" value="supprimer">Supprimer « <?= e($p['titre']) ?> »</button></p>
      </form>
    <?php endif; ?>
    <?php endif; ?>
  </main>
</div>
<script>
  // Images : chaque nouveau choix s'ajoute aux précédents (un champ fichier, seul, remplace tout à chaque fois),
  // avec un aperçu, un bouton pour retirer, et un avertissement si une image dépasse la limite de PHP.
  const champ = document.getElementById("images");
  if (champ && window.DataTransfer) {
    const zone = document.getElementById("images-choisies");
    const max = Number(champ.dataset.max);
    const choisies = new DataTransfer(); // une liste de fichiers qu'on peut remplir à la main
    let liens = [];
    const afficher = () => {
      liens.forEach((l) => URL.revokeObjectURL(l));
      liens = [];
      zone.innerHTML = "";
      [...choisies.files].forEach((f, i) => {
        const fig = document.createElement("figure");
        const img = document.createElement("img");
        img.src = URL.createObjectURL(f); img.alt = ""; liens.push(img.src);
        const legende = document.createElement("figcaption");
        legende.textContent = `${f.name} (${(f.size / 1048576).toFixed(1)} Mo)` + (f.size > max ? " : trop lourde !" : "");
        if (f.size > max) legende.className = "trop";
        const retirer = document.createElement("button");
        retirer.type = "button"; retirer.className = "petit"; retirer.textContent = "Retirer";
        retirer.addEventListener("click", () => { choisies.items.remove(i); champ.files = choisies.files; afficher(); });
        fig.append(img, legende, retirer);
        zone.append(fig);
      });
    };
    champ.addEventListener("change", () => {
      for (const f of champ.files) if (![...choisies.files].some((g) => g.name === f.name && g.size === f.size)) choisies.items.add(f);
      champ.files = choisies.files; // le champ envoie toute la liste, pas seulement le dernier choix
      afficher();
    });
  }

  // Sections : ajouter, retirer, déplacer. Rien n'est enregistré avant « Enregistrer ».
  const zoneSections = document.getElementById("sections");
  /** Remet les numéros dans l'ordre affiché : sections[0], sections[1]… (c'est cet ordre que PHP reçoit). */
  function renumeroter() {
    [...zoneSections.children].forEach((sec, n) => {
      sec.querySelector(".section-numero").textContent = "Section " + (n + 1);
      sec.querySelectorAll("[name]").forEach((c) => { c.name = c.name.replace(/^sections\[\d+\]/, `sections[${n}]`); });
    });
  }
  /** Vide une section : textes effacés, cases décochées (le champ caché garde le nom du fichier). */
  function vider(sec) {
    sec.querySelectorAll("[name]").forEach((c) => { if (c.type === "checkbox") c.checked = false; else if (c.type !== "hidden") c.value = ""; });
  }
  if (zoneSections) {
    document.getElementById("ajouter-section").addEventListener("click", () => {
      const copie = zoneSections.lastElementChild.cloneNode(true);
      vider(copie);
      zoneSections.append(copie);
      renumeroter();
      copie.querySelector("input[type=text]").focus();
    });
    zoneSections.addEventListener("click", (e) => {
      const b = e.target.closest("[data-section]");
      if (!b) return;
      const sec = b.closest(".section");
      const titre = sec.querySelector("input[type=text]").value.trim();
      if (b.dataset.section === "monter" && sec.previousElementSibling) sec.previousElementSibling.before(sec);
      if (b.dataset.section === "descendre" && sec.nextElementSibling) sec.nextElementSibling.after(sec);
      if (b.dataset.section === "retirer") {
        if (titre && !confirm(`Retirer la section « ${titre} » ? (effectif à l'enregistrement)`)) return;
        if (zoneSections.children.length > 1) sec.remove(); else vider(sec); // on garde toujours une section, qui sert de modèle
      }
      renumeroter();
      if (b.isConnected) b.focus(); // déplacer un élément lui fait perdre le focus
    });
  }

  // Supprimer un projet : confirmation, plus insistante si les fichiers sont effacés aussi
  const formSupprimer = document.getElementById("supprimer");
  if (formSupprimer) formSupprimer.addEventListener("submit", (e) => {
    const titre = formSupprimer.dataset.titre;
    const fichiers = formSupprimer.elements.fichiers.checked;
    const texte = fichiers ? `Supprimer « ${titre} » ET effacer ses images et sa page ? C'est définitif.` : `Supprimer « ${titre} » du portfolio ? Ses images restent dans le dossier.`;
    if (!confirm(texte)) e.preventDefault();
  });
</script>
</body>
</html>
