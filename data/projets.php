<?php
/**
 * Les projets du portfolio, rangés dans data/projets.json (dans l'ordre d'affichage).
 * Pour ajouter ou modifier un projet sans toucher au code : admin.php, sur ton PC (voir README).
 *
 * Champs d'un projet : titre, sous_titre, rang (E à S), statut (« En cours » ou « Terminé »),
 * cadre, equipe, annee, couverture (image dans assets/img/<id>/), pixel (image en pixel art),
 * techs (liste), resume, github (lien ou ""), competences (C1… => texte), ac (AC… => texte),
 * et sections (contenu de la page, seulement si contenus/<id>.php n'existe pas).
 */
define('PROJETS', json_decode(file_get_contents(__DIR__ . '/projets.json'), true, 512, JSON_THROW_ON_ERROR));
