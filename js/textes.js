/* CONTENU DU SITE PUBLIC — liste de tous les textes et images modifiables dans Administration → Site.
   Chaque champ : [clé, libellé, valeur d'origine, type]. Types : (rien) ligne, "long" paragraphe, "img" image,
   "on" afficher/masquer, { cols: [...] } liste. La valeur enregistrée est dans la table site_content ; sans elle,
   la valeur d'origine ci-dessous s'affiche. *mot* = mot en rouge. */

const legalList = (L) => L.map(([t, ps]) => [t, ps.join("\n")]);
const EB = "Petit titre",
  TI = "Titre",
  PA = "Texte",
  ON = ["Afficher cette section", true, "on"];
const CARDS = { cols: [["Titre"], ["Texte", "long"]] };
const SITE = [
  {
    id: "home",
    t: "Accueil",
    s: [
      ["Haut de page", [
        ["home.img", "Image de fond", "img/cinematic.jpg?v=3", "img"],
        ["home.eb", EB, "Académie des industries créatives · Goma, RDC"],
        ["home.h", TI, "Formez-vous aux métiers créatifs, *depuis Goma.*"],
        ["home.p", PA, "Heartist Academy est la première académie dédiée aux métiers des industries créatives et du multimédia à Goma. Elle forme les créateurs qui raconteront, imagineront et construiront les récits visuels et sonores de la région.", "long"],
        ["home.b1", "Bouton rouge", "Commencer maintenant"],
        ["home.b2", "Second bouton", "Découvrir les cours"],
        ["home.tags", "Mentions sous les boutons", [["Cours en ligne"], ["{classes} classes · {cours} disciplines"]], { cols: [["Mention"]] }],
      ]],
      ["Chiffres", [["home.stats", "Chiffres", [["500", "Créatifs"], ["30", "Formateurs"], ["10", "Disciplines"], ["6", "Structures"], ["150", "Projets"], ["50", "Masterclasses"]], { cols: [["Nombre"], ["Libellé"]] }]]],
      ["Les classes", [
        ["home.cl.eb", EB, "Les classes"],
        ["home.cl.h", TI, "5 classes, *un métier* à chaque fois."],
        ["home.cl.p", PA, "Chaque classe regroupe les disciplines les plus proches par leur nature, leurs outils et leurs débouchés professionnels.", "long"],
      ]],
      ["Comment ça marche", [
        ["home.how.on", ...ON],
        ["home.how.eb", EB, "Comment ça marche"],
        ["home.how.h", TI, "De l’inscription *au certificat.*"],
        ["home.how.l", "Étapes", [
          ["Inscription", "Choisissez votre classe, envoyez votre photo et la preuve de paiement. L’équipe valide votre dossier."],
          ["Cours en direct", "Les cours se donnent en direct, avec trois appels de présence à cocher à chaque séance."],
          ["Devoirs et notes", "Rendez vos devoirs par lien, recevez votre note sur 10 et les retours de votre formateur."],
          ["Certificat", "Quand tous les cours de votre classe sont validés, votre certificat est délivré et vérifiable en ligne."],
        ], CARDS],
      ]],
      ["Top projets", [
        ["home.proj.on", ...ON],
        ["home.proj.eb", EB, "À la une"],
        ["home.proj.h", TI, "*Top* projets"],
        ["home.proj.v", "Texte quand il n’y a aucun projet", "Les projets d’élèves à la une seront publiés ici."],
      ]],
      ["Les formateurs", [
        ["home.team.on", ...ON],
        ["home.team.eb", EB, "Les formateurs"],
        ["home.team.h", TI, "Des praticiens, *pas des théoriciens.*"],
        ["home.team.p", PA, "Chaque cours est donné par un professionnel du métier, en direct. Cliquez sur un profil pour le découvrir.", "long"],
      ]],
      ["Pourquoi Heartist", [
        ["home.why.on", ...ON],
        ["home.why.eb", EB, "Pourquoi Heartist"],
        ["home.why.h", TI, "Une académie, *et bien plus.*"],
        ["home.why.p", PA, "Nous concevons des expériences d’apprentissage immersives, numériques et hybrides, en partenariat avec des structures de la région, d’ailleurs et des marques qui façonnent la culture locale et globale.", "long"],
        ["home.why.l", "Blocs", [
          ["ACADEMY", "Formation et développement des talents créatifs"],
          ["STUDIOS", "Production de projets professionnels réels"],
          ["LABS", "Recherche, expérimentation et innovation"],
          ["EVENTS", "Conférences, expositions et rencontres"],
        ], { cols: [["Titre"], ["Texte"]] }],
      ]],
      ["Témoignages", [["home.tem.on", ...ON], ["home.tem.eb", EB, "Témoignages"], ["home.tem.h", TI, "Ils en *parlent.*"]]],
      ["Partenaires", [
        ["home.par.on", ...ON],
        ["home.par.eb", EB, "Nos partenaires"],
        ["home.par.h", TI, "Ils *nous accompagnent.*"],
        ["home.par.l", "Logos", ["A6 Studio", "Story Zetu", "GAARJ Organisation", "Musiko na Kipaji", "Inuwa Builders", "Zik+ TV"].map((n, i) => [n, `img/partners/p${i + 1}-dark.svg`]), { cols: [["Nom"], ["Logo", "logo"]] }],
      ]],
      ["Appel final", [
        ["home.cta.eb", EB, "Prochaine promotion"],
        ["home.cta.h", TI, "Prêt à *créer ?*"],
        ["home.cta.p", PA, "Les places sont limitées à {places} par classe. Inscrivez-vous et suivez vos cours en direct, où que vous soyez.", "long"],
        ["home.cta.b1", "Bouton rouge", "Je m’inscris"],
        ["home.cta.b2", "Second bouton", "Voir les masterclasses"],
      ]],
    ],
  },
  {
    id: "courses",
    t: "Cours et classes",
    s: [
      ["Page « Explorer les cours »", [
        ["crs.eb", EB, "Programme"],
        ["crs.h", TI, "Quoi *apprendre ?*"],
        ["crs.p", PA, "Choisissez une classe pour voir ses cours, ses formateurs et les places restantes.", "long"],
      ]],
      ["Images et présentation des classes", [["visual", "Visual Arts"], ["cinematic", "Cinematic Arts"], ["sonic", "Sonic Arts"], ["stage", "Stage & Env. Design"], ["innovation", "Innovation"]].flatMap(([k, n]) => [
        ["cls." + k + ".img", n + " : image", "img/" + k + ".jpg?v=3", "img"],
        ["cls." + k + ".p", n + " : présentation (vide = phrase automatique)", "", "long"],
      ])],
      ["Contenu des cours", Object.entries(DESC).flatMap(([n, [d, l]]) => [
        ["desc." + n, n + " : description", d, "long"],
        ["desc." + n + ".l", n + " : points clés", l.map((x) => [x]), { cols: [["Point"]] }],
      ])],
      ["Page d’une classe", [
        ["cp.b", "Bouton d’inscription", "S’inscrire à cette classe"],
        ["cp.b0", "Bouton quand la classe est fermée", "Inscriptions bientôt ouvertes"],
        ["cp.way.eb", "Parcours : petit titre", "Le parcours"],
        ["cp.way.h", "Parcours : titre", "Vos cours, *dans l’ordre.*"],
        ["cp.ok.eb", "Validation : petit titre", "Certificat"],
        ["cp.ok.h", "Validation : titre", "Comment *valider* un cours ?"],
        ["cp.ok.l", "Validation : étapes", [
          ["Présence ≥ {presence} %", "Trois appels par séance à cocher. Une absence justifiée compte comme présence."],
          ["Devoirs rendus", "Tous les devoirs, par lien. Un retard fait perdre des points sur la note."],
          ["Moyenne ≥ {moyenne} / 10", "Le projet final compte plus que les autres devoirs."],
          ["Certificat", "Quand tous les cours de la classe sont validés. Pas de replay : on suit en direct."],
        ], CARDS],
        ["cp.oth.eb", "Autres classes : petit titre", "À découvrir aussi"],
        ["cp.oth.h", "Autres classes : titre", "Les autres *classes.*"],
      ]],
    ],
  },
  {
    id: "master",
    t: "Masterclasses",
    s: [["Page Masterclasses", [
      ["mc.eb", EB, "Rencontres"],
      ["mc.h", TI, "*Master*classes"],
      ["mc.p", PA, "Sessions thématiques avec des professionnels, ouvertes au public. Réservez votre place et ajoutez la rencontre à votre Google Agenda.", "long"],
      ["mc.up", "Titre des rencontres à venir", "À venir"],
      ["mc.up0", "Texte sans rencontre à venir", "Aucune masterclass programmée pour le moment."],
      ["mc.pa", "Titre des rencontres passées", "Déjà réalisées"],
    ]]],
  },
  {
    id: "about",
    t: "Qui sommes nous",
    s: [
      ["Haut de page", [["ab.eb", EB, "L’académie"], ["ab.h", TI, "Qui sommes *nous*"]]],
      ["Vision et mission", [
        ["ab.v.t", "Premier bloc : titre", "VISION"],
        ["ab.v.p", "Premier bloc : texte", "Faire de Goma un pôle d’excellence en création multimédia, audiovisuelle et design, en formant les talents qui façonneront le monde créatif de la région.", "long"],
        ["ab.m.t", "Second bloc : titre", "MISSION"],
        ["ab.m.p", "Second bloc : texte", "Former des créateurs capables de transformer des idées en projets professionnels, en combinant créativité, maîtrise technique, culture visuelle, esprit entrepreneurial et expérience terrain.", "long"],
      ]],
      ["Nos piliers", [["ab.pil.eb", TI, "Nos piliers"], ["ab.pil.l", "Piliers", [
        ["Pratique avant tout", "Chaque cours est structuré autour de projets concrets."],
        ["Interdisciplinarité", "Les 5 classes coexistent et se croisent."],
        ["Excellence professionnelle", "Formateurs praticiens actifs, jurys issus de l’industrie."],
        ["Portfolio comme finalité", "Chaque apprenant sort avec un portfolio solide."],
        ["Esprit entrepreneurial", "Des professionnels capables de lancer leur carrière."],
      ], CARDS]]],
      ["L’écosystème", [["ab.eco.eb", TI, "L’écosystème"], ["ab.eco.l", "Blocs", [
        ["ACADEMY", "Formation des talents"],
        ["STUDIOS", "Production réelle"],
        ["LABS", "Recherche et innovation"],
        ["EVENTS", "Rencontres et expositions"],
        ["COMMUNITY", "Le réseau des diplômés"],
      ], { cols: [["Titre"], ["Texte"]] }]]],
      ["Questions fréquentes", [["ab.faq.eb", TI, "Questions fréquentes"], ["ab.faq.l", "Questions", FAQ, { cols: [["Question"], ["Réponse", "long"]] }]]],
      ["Certificat et contact", [["ab.ver", "Titre de la vérification", "Vérifier un certificat"], ["ab.contact", "Ligne de contact", "Contact : artistes.a6studios@gmail.com · Goma, RDC"]]],
    ],
  },
  {
    id: "login",
    t: "Connexion",
    s: [["Page de connexion", [
      ["lg.img", "Image", "img/cinematic.jpg?v=3", "img"],
      ["lg.vh", "Titre sur l’image", "Rejoignez *l’académie.*"],
      ["lg.vl", "Points sur l’image", [["Cours en direct avec des praticiens"], ["Devoirs par lien, notes sur 10"], ["Certificat vérifiable en ligne"]], { cols: [["Point"]] }],
      ["lg.h", TI, "Commence *ici*"],
      ["lg.p", PA, "Aucun mot de passe à retenir : vous vous connectez avec votre compte Google ou un code reçu par e-mail. Si c’est votre première visite, vous compléterez ensuite votre inscription.", "long"],
      ["lg.l", "Étapes", [["Connexion avec Google ou par e-mail"], ["Choix de la classe"], ["Validation par l’équipe sous peu"]], { cols: [["Étape"]] }],
    ]]],
  },
  {
    id: "legal",
    t: "Conditions",
    s: [
      ["Haut de page", [["le.h", TI, "Conditions et *confidentialité*"], ["le.maj", "Date de mise à jour", LEGAL_MAJ]]],
      ["Conditions d’utilisation", [["le.cgu.h", TI, "Conditions *d’utilisation*"], ["le.cgu.l", "Rubriques (une ligne par paragraphe, « • » au début pour une liste)", legalList(CGU), CARDS]]],
      ["Politique de confidentialité", [["le.priv.h", TI, "Politique de *confidentialité*"], ["le.priv.l", "Rubriques (une ligne par paragraphe, « • » au début pour une liste)", legalList(PRIV), CARDS]]],
    ],
  },
  {
    id: "all",
    pg: "home",
    t: "Menu et pied de page",
    s: [
      ["Nom et logo", [["br.name", "Nom", "Heartist Academy"], ["br.logo", "Logo", "img/logo.svg?v=5", "logo"]]],
      ["Menu", [["nav.home", "Accueil", "Accueil"], ["nav.courses", "Cours", "Explorer les cours"], ["nav.master", "Masterclasses", "Masterclasses"], ["nav.about", "Qui sommes nous", "Qui sommes nous"], ["nav.login", "Connexion", "Se connecter"]]],
      ["Pied de page", [
        ["ft.sub", "Sous le nom", "Goma · RDC"],
        ["ft.p", PA, "La première académie dédiée aux métiers des industries créatives et du multimédia à Goma.", "long"],
        ["ft.t1", "Titre de la 1re colonne", "Explorer"],
        ["ft.c", "Lien vers les cours", "Les cours"],
        ["ft.t2", "Titre de la 2e colonne", "Contact"],
        ["ft.l", "Liens de contact", [["A6 Studio Inc", "https://www.a6studioinc.com/"]], { cols: [["Texte"], ["Adresse (https://…)"]] }],
        ["ft.r", "Mention en bas à droite", "UN PROJET A6 STUDIO INC"],
      ]],
      ["Boutons flottants", [
        ["wa.q", "Bouton WhatsApp : question", "Une question ?"],
        ["bar.s", "Barre mobile : texte", "Inscriptions ouvertes"],
        ["bar.b", "Barre mobile : bouton", "Commencer"],
      ]],
    ],
  },
];
const FIELD = {};
SITE.forEach((p) => p.s.forEach((s) => s[1].forEach((f) => (FIELD[f[0]] = f))));

/* ---------- lecture (pages publiques) ---------- */
/* valeur brute : brouillon si l'aperçu est actif, sinon valeur enregistrée, sinon valeur d'origine */
function tx(k) {
  const d = S.prev && S.adm.dr;
  if (d && k in d) return d[k];
  return S.txt && k in S.txt ? S.txt[k] : (FIELD[k] || [])[2];
}
/* texte → HTML sûr : *mot* en rouge, retours à la ligne, {variables} */
const hm = (s, v) =>
  esc(String(s ?? "").replace(/\{(\w+)\}/g, (m, n) => (v && n in v ? v[n] : m)))
    .replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br>");
const th = (k, v) => hm(tx(k), v);
const iurl = (p) => (/^content\//.test(p || "") ? spub(p) : p || "");
const ti = (k) => esc(iurl(tx(k)));
