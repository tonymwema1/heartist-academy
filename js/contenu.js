/* TEXTES ÉDITABLES — descriptions des disciplines (page « Explorer les cours ») et questions fréquentes (FAQ). */

const DESC = {
  "Graphic Design & Illustration": [
    "Voir avant de faire : typographie, couleur, composition, identité visuelle.",
    [
      "Outils Adobe, Figma et Procreate",
      "Branding et design éditorial",
      "Projet : identité de marque complète",
    ],
  ],
  Photography: [
    "Un regard avant une technique : exposition, lumière et genres photographiques.",
    ["Maîtrise de l’appareil", "Lumière naturelle et studio", "Série photographique finale"],
  ],
  Videography: [
    "Caméra, lumière, son et récit dans un seul flux de travail.",
    ["Langage cinématographique", "Prise de son et production terrain", "Montage, étalonnage et film final"],
  ],
  "Motion Design & VFX": [
    "La discipline au croisement du design, de la vidéo, du son et de la 3D.",
    ["Principes d’animation", "After Effects et typographie animée", "Film de motion final"],
  ],
  "3D Design & VR": [
    "Construire des mondes, de l’objet isolé à l’environnement immersif.",
    ["Blender : modélisation et matériaux", "Éclairage et rendu", "Animation et expérience VR"],
  ],
  "Sound Design": [
    "Réapprendre à écouter pour habiller les médias en son.",
    [
      "Écoute analytique et acoustique",
      "Création sonore, foley, mixage",
      "Identité sonore et son pour vidéo",
    ],
  ],
  "Music Creation": [
    "Composer et produire pour tous les formats, de l’image aux projets indépendants.",
    ["Théorie musicale appliquée", "Production et arrangement", "EP ou bande originale finalisée"],
  ],
  "Acting & Scenography": [
    "Le corps, la voix et l’espace scénique.",
    ["Présence et expression", "Jeu d’acteur, jeu caméra", "Mise en scène et spectacle final"],
  ],
  "Set Design": [
    "Concevoir des espaces pour le cinéma, la photo, le théâtre et l’événementiel.",
    ["Plans et matériaux", "Direction artistique d’un plateau", "Décor complet pour une production"],
  ],
  "Art Direction & Production": [
    "La discipline qui orchestre toutes les autres : concept, pitch et campagne 360°.",
    ["Culture visuelle et moodboard", "Concept et pitch créatif", "Campagne complète"],
  ],
};
const FAQ = [
  [
    "Combien coûtent les frais d’inscription ?",
    "Les frais dépendent de la classe choisie. Le montant s’affiche pendant l’inscription.",
  ],
  [
    "Combien de temps dure une formation ?",
    "Il n’y a pas de durée fixe : un cours se termine quand ses conditions sont remplies, et le certificat est délivré quand tous les cours de la classe sont validés.",
  ],
  [
    "Comment se déroulent les cours ?",
    "En direct, avec trois appels de présence par séance. Les séances ne sont pas enregistrées.",
  ],
  [
    "De quel matériel ai-je besoin ?",
    "Un téléphone ou un ordinateur avec une bonne connexion. Le formateur précise les logiciels éventuels de sa discipline.",
  ],
  [
    "Que se passe-t-il si je rate une séance ?",
    "Elle est perdue, mais vous pouvez déclarer une absence à l’avance, et les supports publiés par le formateur restent accessibles.",
  ],
];

/* TEXTES JURIDIQUES — « Conditions d'utilisation » (CGU) et « Politique de confidentialité » (PRIV).
   Chaque rubrique : ["Titre", ["paragraphe", "• élément de liste", …]]. Les lignes qui commencent par « • » deviennent une liste.
   À faire relire par un juriste avant d'ouvrir largement les inscriptions. */
const LEGAL_MAJ = "28 décembre 2026";
const CGU = [
  [
    "1. Qui sommes-nous",
    [
      "Heartist Academy est une académie des industries créatives basée à Goma (République démocratique du Congo). C’est un projet de A6 Studio Inc. Le présent site permet de découvrir les classes, de s’inscrire, de suivre les cours en direct et d’obtenir un certificat.",
      "En créant un compte ou en utilisant le site, vous acceptez les présentes conditions. Si vous n’êtes pas d’accord, merci de ne pas utiliser le site.",
    ],
  ],
  [
    "2. Votre compte",
    [
      "• La connexion se fait avec un compte Google ou avec un code envoyé à votre adresse e-mail. Heartist Academy ne vous demande aucun mot de passe et ne connaît pas votre mot de passe Google.",
      "• Vous devez fournir des informations exactes (nom, photo de profil, preuve de paiement pour les apprenants).",
      "• Votre compte est personnel : ne le partagez pas. Vous êtes responsable de ce qui est fait depuis votre compte.",
      "• Les formateurs choisissent leurs classes ; l’administration valide leur compte, leur attribue des disciplines et rédige leur présentation publique.",
    ],
  ],
  [
    "3. Inscription, frais et places",
    [
      "• L’apprenant choisit une classe ouverte, envoie sa photo de profil et la photo de sa preuve de paiement. L’inscription n’est valide qu’après vérification par l’administration.",
      "• Les frais d’inscription et le nombre de places sont affichés sur la page de chaque classe. Pour la première promotion, le nombre de places est limité (50 par classe). Une classe peut être ouverte ou fermée par l’administration.",
      "• Toute demande de remboursement ou de changement de classe est examinée par l’équipe, qui répond par écrit.",
    ],
  ],
  [
    "4. Cours en direct, présence et devoirs",
    [
      "• Les cours se donnent en direct, en ligne. Ils ne sont ni enregistrés, ni rediffusés : il n’y a pas de rattrapage.",
      "• Chaque séance comporte trois appels de présence (entrée, reprise après la pause, sortie), cochés par l’apprenant pendant le cours. Une absence justifiée et validée par l’administration compte comme une présence.",
      "• Les devoirs se rendent sous forme de lien et sont notés sur 10. Un retard retire des points (0,5 point par jour, dans la limite de 3 points).",
      "• Les supports de cours ne sont visibles que si le formateur les publie.",
      "• Les masterclasses sont ouvertes au public sur réservation. Le lien est transmis aux personnes inscrites : merci de ne pas le diffuser.",
    ],
  ],
  [
    "5. Validation d’un cours et certificat",
    [
      "• Un cours est validé si l’apprenant atteint au moins 65 % de présence et une moyenne d’au moins 5 sur 10 (valeurs actuelles, que l’académie peut ajuster).",
      "• Le certificat est délivré uniquement lorsque tous les cours de la classe sont validés. Il porte un numéro et peut être vérifié en ligne sur la page « Qui sommes nous ».",
      "• Un cours non validé n’est ni redoublé ni rattrapé : le parcours est alors clôturé sans certificat.",
    ],
  ],
  [
    "6. Comportement attendu",
    [
      "Vous vous engagez à respecter les formateurs et les autres apprenants. Il est interdit de :",
      "• enregistrer, filmer ou partager les cours en direct et les supports sans l’accord du formateur ;",
      "• envoyer de faux documents, de fausses preuves de paiement ou des travaux qui ne sont pas les vôtres ;",
      "• perturber les cours, harceler ou insulter, ou chercher à accéder aux données d’autrui ;",
      "• utiliser le site pour un usage illégal.",
      "En cas de manquement, l’administration peut avertir, suspendre ou clôturer un compte.",
    ],
  ],
  [
    "7. Propriété intellectuelle",
    [
      "Les textes, images, logos, supports et contenus du site appartiennent à Heartist Academy, à A6 Studio Inc ou à leurs auteurs. Vous ne pouvez pas les copier ou les réutiliser sans autorisation. Les travaux que vous rendez restent les vôtres ; vous autorisez l’académie à les consulter pour les noter et, avec votre accord, à les présenter comme exemples.",
    ],
  ],
  [
    "8. Disponibilité et responsabilité",
    [
      "Nous faisons de notre mieux pour que le site fonctionne en continu, mais il peut être interrompu (maintenance, panne de connexion, incident chez nos prestataires). Les cours en direct dépendent aussi de votre connexion internet et de Google Meet. Heartist Academy ne peut être tenue responsable des interruptions indépendantes de sa volonté.",
    ],
  ],
  [
    "9. Modifications et droit applicable",
    [
      "Ces conditions peuvent évoluer ; la date de mise à jour figure en haut de la page. Continuer à utiliser le site après une modification vaut acceptation. Les présentes conditions sont soumises au droit congolais. En cas de litige, nous cherchons d’abord une solution à l’amiable ; à défaut, les juridictions compétentes de Goma sont saisies.",
    ],
  ],
  [
    "10. Nous contacter",
    ["Pour toute question : artistes.a6studios@gmail.com, ou le bouton WhatsApp « Une question ? » du site."],
  ],
];
const PRIV = [
  [
    "1. L’essentiel",
    [
      "Nous collectons uniquement ce qui est nécessaire pour gérer les inscriptions, les cours et les certificats. Nous ne vendons pas vos données, nous n’affichons pas de publicité et nous n’utilisons pas d’outil de suivi publicitaire.",
    ],
  ],
  [
    "2. Les données que nous collectons",
    [
      "• Si vous vous connectez par e-mail : votre adresse e-mail.",
      "• Via votre compte Google : votre nom, votre adresse e-mail et, selon votre compte, votre photo.",
      "• Que vous nous donnez : photo de profil, numéro WhatsApp, classe choisie, photo de la preuve de paiement (apprenants) ; classes, biographie et photo (formateurs).",
      "• Si vous réservez une masterclass, même sans compte : votre nom, votre adresse e-mail et votre choix de recevoir ou non nos annonces.",
      "• Créées par votre activité : présences aux séances, absences déclarées, liens de devoirs rendus, notes et retours, validations de cours, certificat, notifications.",
      "• Techniques : une session de connexion et quelques préférences enregistrées dans votre navigateur (voir « Cookies et stockage local »).",
    ],
  ],
  [
    "3. Pourquoi nous les utilisons",
    [
      "• créer et gérer votre compte ;",
      "• vérifier votre inscription et votre paiement ;",
      "• organiser les cours en direct, les présences, les devoirs et les notes ;",
      "• délivrer et permettre de vérifier les certificats ;",
      "• vous contacter au sujet de votre inscription, de vos cours ou d’une masterclass réservée ;",
      "• vous annoncer les prochaines masterclasses, uniquement si vous l’avez accepté (un lien dans chaque annonce permet d’arrêter) ;",
      "• protéger le site contre les abus.",
    ],
  ],
  [
    "4. Qui peut voir vos données",
    [
      "• Vous voyez vos propres données.",
      "• Vos formateurs voient les apprenants de leurs classes (nom, présences, devoirs, notes).",
      "• L’administration voit l’ensemble, y compris la preuve de paiement.",
      "• Le public voit seulement ce qui est publié : présentation des formateurs validés, projets, témoignages et vérification d’un numéro de certificat.",
      "Vos preuves de paiement et photos de profil sont stockées dans des espaces privés, accessibles aux seules personnes autorisées.",
    ],
  ],
  [
    "5. Nos prestataires",
    [
      "Pour faire fonctionner le site, nous faisons appel à des services extérieurs, qui traitent des données pour notre compte :",
      "• Supabase : base de données, authentification et stockage des fichiers (serveurs en Europe) ;",
      "• Google : connexion avec votre compte Google ; pour les formateurs, création de séances dans Google Agenda avec un lien Google Meet ;",
      "• Resend : envoi des e-mails du site, comme les codes de connexion, les annonces et les rappels de masterclasses (serveurs en Europe) ;",
      "• GitHub Pages : hébergement des pages du site ;",
      "• jsDelivr et Google Fonts : chargement d’une bibliothèque et des polices du site.",
      "Ces prestataires appliquent leurs propres politiques de confidentialité. Vos données peuvent donc être traitées hors de la RDC.",
    ],
  ],
  [
    "6. Accès à Google Agenda (formateurs)",
    [
      "Lorsqu’un formateur programme une séance, il autorise Heartist Academy à créer des événements dans son Google Agenda afin de générer le lien Google Meet. Nous n’utilisons cette autorisation que pour cela : nous ne lisons pas le reste de votre agenda, et vous pouvez retirer l’accès à tout moment dans les paramètres de votre compte Google.",
    ],
  ],
  [
    "7. Cookies et stockage local",
    [
      "Le site n’utilise pas de cookies publicitaires. Il enregistre dans votre navigateur uniquement :",
      "• votre session de connexion ;",
      "• une copie de certaines données publiques (classes, projets) pour s’afficher plus vite ;",
      "• vos réservations de masterclasses faites sur cet appareil (nom et e-mail) ;",
      "• votre choix de thème clair ou sombre.",
      "Vous pouvez effacer ces données dans les réglages de votre navigateur ; vous devrez alors vous reconnecter.",
    ],
  ],
  [
    "8. Durée de conservation",
    [
      "Nous conservons vos données le temps de votre parcours, puis le temps nécessaire pour vérifier un certificat et répondre à nos obligations. Vous pouvez demander la suppression de votre compte ; certaines informations (par exemple le numéro et la validité d’un certificat délivré) peuvent être gardées pour que la vérification reste possible.",
    ],
  ],
  [
    "9. Vos droits",
    [
      "Vous pouvez demander à :",
      "• savoir quelles données nous avons sur vous et en obtenir une copie ;",
      "• corriger des données inexactes ;",
      "• supprimer votre compte et vos données ;",
      "• vous opposer à un usage ou retirer un accord donné.",
      "Écrivez-nous à artistes.a6studios@gmail.com depuis l’adresse de votre compte. Nous répondons dans un délai raisonnable.",
    ],
  ],
  [
    "10. Sécurité",
    [
      "Les accès sont protégés par des règles qui limitent chaque compte à ses propres données, et les fichiers sensibles sont stockés dans des espaces privés. Aucun système n’est infaillible : en cas d’incident touchant vos données, nous vous en informerons.",
    ],
  ],
  [
    "11. Mineurs",
    [
      "Le site s’adresse aux personnes d’au moins 18 ans. Une personne plus jeune doit être inscrite avec l’accord de son parent ou tuteur.",
    ],
  ],
  [
    "12. Changements",
    [
      "Nous pouvons modifier cette politique. La date de mise à jour figure en haut de la page ; en cas de changement important, nous vous en informerons sur le site.",
    ],
  ],
];
