<?php
/**
 * Les 6 compétences du BUT Informatique.
 * Les AC sont rangés par compétence ; les projets qui les démontrent
 * sont retrouvés automatiquement à partir de data/projets.php.
 */

const AC_LIBELLES = [
    'AC11.01' => 'Implémenter des conceptions simples',
    'AC11.02' => 'Élaborer des conceptions simples',
    'AC11.03' => 'Tester et évaluer les résultats',
    'AC11.04' => 'Développer des interfaces utilisateurs',
    'AC21.01' => 'Élaborer des spécifications',
    'AC21.02' => 'Appliquer des principes d\'accessibilité et d\'ergonomie',
    'AC21.03' => 'Adopter de bonnes pratiques',
    'AC21.04' => 'Valider par les tests',
    'AC31.02' => 'Faire évoluer une application',
    'AC12.01' => 'Analyser un problème',
    'AC12.02' => 'Comparer des algorithmes',
    'AC22.01' => 'Choisir des structures de données',
    'AC22.03' => 'Sécuriser les données et le code',
    'AC13.01' => 'Identifier les composants d\'un système',
    'AC13.03' => 'Installer et configurer un système',
    'AC14.01' => 'Interroger une base de données',
    'AC14.03' => 'Concevoir une base de données',
    'AC24.01' => 'Optimiser les modèles de données',
    'AC24.02' => 'Assurer la confidentialité des données',
    'AC24.03' => 'Restituer des données par la programmation',
    'AC15.01' => 'Comprendre les besoins',
    'AC15.02' => 'Utiliser des outils de gestion',
    'AC15.03' => 'Identifier les phases d\'un cycle de développement',
    'AC25.01' => 'Identifier les processus d\'une organisation',
    'AC25.02' => 'Formaliser les besoins du client et de l\'utilisateur',
    'AC25.03' => 'Identifier les critères de faisabilité d\'un projet',
    'AC16.03' => 'Comprendre les rôles en équipe',
    'AC16.04' => 'Travailler en équipe',
    'AC26.03' => 'Collaborer efficacement',
];

const COMPETENCES = [
    'C1' => [
        'nom'     => 'Réaliser un développement d\'application',
        'rune'    => '✦',
        'element' => 'feu',
        'resume'  => 'Java, Python, C#, JavaFX, Unity, PHP, JavaScript, HTML/CSS.',
        'ac'      => ['AC11.01', 'AC11.02', 'AC11.03', 'AC11.04', 'AC21.01', 'AC21.02', 'AC21.03', 'AC21.04', 'AC31.02'],
        'autres_preuves' => [],
    ],
    'C2' => [
        'nom'     => 'Optimiser des applications',
        'rune'    => '⚡',
        'element' => 'foudre',
        'resume'  => 'Structures de données, logique algorithmique, IA d\'ennemis, sécurité du code.',
        'ac'      => ['AC12.01', 'AC12.02', 'AC22.01', 'AC22.03'],
        'autres_preuves' => [],
    ],
    'C3' => [
        'nom'     => 'Administrer des systèmes',
        'rune'    => '⬡',
        'element' => 'glace',
        'resume'  => 'Linux, configuration système, scripts.',
        'ac'      => ['AC13.01', 'AC13.03'],
        'autres_preuves' => ['TP Linux'],
    ],
    'C4' => [
        'nom'     => 'Gérer des données',
        'rune'    => '◈',
        'element' => 'glace',
        'resume'  => 'SQL, MySQL et PDO, requêtes préparées, échanges JSON.',
        'ac'      => ['AC14.01', 'AC14.03', 'AC24.01', 'AC24.02', 'AC24.03'],
        'autres_preuves' => ['SAE SQL'],
    ],
    'C5' => [
        'nom'     => 'Conduire un projet',
        'rune'    => '◎',
        'element' => 'ombre',
        'resume'  => 'Organisation, planification, suivi des étapes.',
        'ac'      => ['AC15.01', 'AC15.02', 'AC15.03', 'AC25.01', 'AC25.02', 'AC25.03'],
        'autres_preuves' => [],
    ],
    'C6' => [
        'nom'     => 'Collaborer au sein d\'une équipe',
        'rune'    => '⇄',
        'element' => 'ombre',
        'resume'  => 'Git, communication, coordination en équipe.',
        'ac'      => ['AC16.03', 'AC16.04', 'AC26.03'],
        'autres_preuves' => [],
    ],
];

// Technologies utilisées ; la « rareté » donne la couleur selon le niveau d'expérience
const INVENTAIRE = [
    ['nom' => 'Java', 'icone' => 'J',       'rarete' => 'epique',     'type' => 'Langage'],
    ['nom' => 'JavaFX', 'icone' => 'FX',     'rarete' => 'rare',       'type' => 'Interface'],
    ['nom' => 'Python', 'icone' => 'Py',     'rarete' => 'epique',     'type' => 'Langage'],
    ['nom' => 'C#', 'icone' => 'C#',         'rarete' => 'legendaire', 'type' => 'Langage'],
    ['nom' => 'Unity', 'icone' => 'U',      'rarete' => 'legendaire', 'type' => 'Moteur'],
    ['nom' => 'SQL', 'icone' => 'DB',        'rarete' => 'rare',       'type' => 'Données'],
    ['nom' => 'PHP', 'icone' => 'php',        'rarete' => 'rare',       'type' => 'Web'],
    ['nom' => 'JavaScript', 'icone' => 'JS', 'rarete' => 'rare',       'type' => 'Web'],
    ['nom' => 'HTML / CSS', 'icone' => '&lt;/&gt;', 'rarete' => 'epique',     'type' => 'Web'],
    ['nom' => 'Git', 'icone' => '⎇',        'rarete' => 'epique',     'type' => 'Outil'],
    ['nom' => 'Linux', 'icone' => '$_',      'rarete' => 'commun',     'type' => 'Système'],
];
