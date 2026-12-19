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
    "En direct sur Google Meet, avec trois appels de présence par séance. Les séances ne sont pas enregistrées.",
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

/* TÉMOIGNAGES — la section n'apparaît sur l'accueil que lorsque cette liste n'est pas vide.
   Ajoutez un bloc par témoignage, séparé par une virgule. Exemple :
   { nom: "Aline M.", role: "Apprenante, Visual Arts", texte: "Une phrase de témoignage.", photo: "img/temoignages/aline.jpg" },
   (photo est facultative : sans photo, ses initiales s'affichent.) */
const TEMOIGNAGES = [];
