# Heartist Academy — guide du code

Plateforme de l'académie : site public, inscription, espaces **apprenant**, **formateur** et **administration**.
Site en ligne : https://heartistacademy.com/
Essai sans compte (données fictives) : https://heartistacademy.com/#demo

Il n'y a **rien à installer ni à compiler**. On modifie un fichier directement sur GitHub, on enregistre ("Commit changes"), et le site se met à jour en 1 à 2 minutes.

---

## 1. Comment modifier quelque chose (la méthode simple)

**Textes et images du site public : pas besoin du code.** Administration → **Site** → choisir la page → modifier → **Aperçu** → **Publier**. Ce qui est publié là passe avant les textes du code. Les étapes ci-dessous servent pour tout le reste.

1. Sur GitHub, ouvrez le fichier (voir le tableau du §3).
2. Cliquez sur le **crayon** (Edit this file) en haut à droite du fichier.
3. Modifiez le texte, puis **Commit changes**.
4. **Important :** ouvrez `index.html`, et augmentez le numéro après `?v=` des lignes du fichier que vous avez modifié (ex. `js/public.js?v=1` → `js/public.js?v=2`). Sans cela, les visiteurs peuvent garder l'ancienne version en mémoire pendant un moment.
5. Attendez 1 à 2 minutes, puis rechargez le site (ajoutez `?v=2` à l'adresse si l'ancienne version s'affiche encore).

> Avant de modifier, copiez le contenu du fichier quelque part : en cas d'erreur, GitHub garde aussi tout l'historique (onglet **History** du fichier → on peut revenir en arrière).

---

## 2. Organisation du dossier

```
index.html          Squelette de la page (en-tête, zone centrale, liste des fichiers à charger)
README.md           Ce guide
css/
  base.css          Styles de base (boutons, formulaires, tableaux, espaces connectés)
  theme.css         Thème blanc et rouge : COULEURS, accueil, cartes, projets, pied de page
js/                 Le code, un fichier par partie du site (ordre de chargement ci-dessous)
img/                Photos des 5 classes (visual, cinematic, sonic, stage, innovation .jpg)
img/partners/       Logos des partenaires (p1-dark.svg … p6-dark.svg)
```

### Les fichiers `js/` (dans l'ordre où ils se chargent)

| Fichier | Rôle |
|---|---|
| `config.js` | Adresse et clé publique de la base Supabase |
| `core.js` | État global, petits outils, chargement des données, connexion/déconnexion Google |
| `contenu.js` | **Textes éditables** : descriptions des disciplines, FAQ |
| `textes.js` | **Liste de tous les textes et images modifiables** dans Administration → Site, avec leur valeur d'origine ; fonctions `tx()`, `th()`, `ti()` |
| `public.js` | Pages publiques : accueil, cours, qui sommes nous, mentions légales, connexion, pied de page |
| `masterclass.js` | Masterclasses : page publique (réservation, Google Agenda) et onglet admin (planification, inscrits, contacts, e-mails envoyés par la fonction Supabase `masterclass-mail`) |
| `projets.js` | Top projets : cartes + galerie plein écran, et formulaire admin (onglet Site) |
| `inscription.js` | Formulaire d'inscription, page d'attente, aiguillage vers le bon espace |
| `admin.js` | Espace administration (tableau de bord, inscriptions, formateurs, certificats, masterclasses, classes) |
| `editeur.js` | Éditeur du site (Administration → Site) : brouillon, aperçu, publication |
| `equipe.js` | Onglet Équipe : liste des admins, ajout et retrait par l'admin principal |
| `formateur.js` | Espace formateur (présences en direct, programmation, classe, supports, devoirs) |
| `apprenant.js` | Espace apprenant (cours, devoirs, suivi, parcours, profil) |
| `google.js` | Liens Google Meet via Google Agenda + rappels WhatsApp |
| `demo.js` | Mode démo : faux serveur en mémoire avec données fictives |
| `main.js` | `render()` redessine la page, `boot()` démarre le site (toujours en dernier) |

---

## 3. « Je veux changer… » → où aller

> Les textes et images des pages publiques se changent d'abord dans Administration → **Site** (enregistrés dans la table `site_content`). Leurs valeurs d'origine sont dans `js/textes.js` et `js/contenu.js`. Le tableau ci-dessous concerne la mise en page et le fonctionnement.

| Je veux changer | Où |
|---|---|
| Le **rouge** ou les couleurs du site | `css/theme.css`, tout en haut, bloc `:root` (`--red`, `--ink`, `--b1`…) |
| Le titre, le texte ou les boutons de la **page d'accueil** | **Administration → Site → Accueil** (mise en page : `home()` dans `js/public.js`) |
| Les **4 étapes** « De l'inscription au certificat », les blocs « Pourquoi » | **Administration → Site → Accueil** |
| Les **chiffres** de l'accueil (500 créatifs, 30 formateurs…) | **Administration → Site → Accueil → Chiffres** |
| La **photo** d'accueil | **Administration → Site → Accueil → Haut de page** |
| Les **photos des classes** | **Administration → Site → Cours et classes** |
| Les **logos partenaires** | **Administration → Site → Accueil → Partenaires** |
| Le texte du **pied de page** | **Administration → Site → Menu et pied de page** |
| Les **descriptions des disciplines** | **Administration → Site → Cours et classes** |
| Les **questions fréquentes** | **Administration → Site → Qui sommes nous** |
| La page **Qui sommes nous** (vision, mission, piliers) | **Administration → Site → Qui sommes nous** |
| Les **conditions d'utilisation / politique de confidentialité** | **Administration → Site → Conditions** |
| Les **espaces entre les sections** | `css/theme.css`, règle `.in{… padding …}` |
| La **taille d'un logo** partenaire | `css/theme.css`, fin du fichier (`.plogos …`) |
| La **page d'une classe** (frise des cours, places restantes) | `js/public.js`, fonction `classePg()` ; adresse `#classe-visual`, `#classe-cinematic`… (`cslug()`) |
| Les **témoignages** de l'accueil | **Pas dans le code** : Administration → onglet Site → Témoignages (ajout, modification, ordre, suppression) |
| La section **Les formateurs** de l'accueil | Automatique : apparaît dès qu'un formateur est validé avec une discipline (`teamHtml()` dans `js/public.js`) |
| L'**aperçu WhatsApp / Google** (image, titre) | `index.html` (balises `og:`) et l'image `img/og.jpg` ; WhatsApp garde l'ancien aperçu quelques heures |
| Le **logo / favicon** | `img/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png` |
| Le **bouton S'inscrire fixe** sur mobile | `js/public.js`, fonction `ctaBar()` ; style `#ctabar` dans `css/theme.css` |
| L'**en-tête de bienvenue** des espaces connectés | `welcomeHd()` dans `js/core.js` ; chiffres dans `learnerHd()`, `teacherHd()`, `adminHd()` |
| La **page de connexion** | `js/public.js`, fonction `loginPg()` |
| Le **certificat** (modèle SVG) | `img/certificat.svg` pour le dessin (champs `{{NAME}}`, `{{CLS}}`, `{{DATE}}`, `{{NUM}}`…) ; le remplissage et les textes par classe sont dans `js/apprenant.js` (`CERT_DOM`, `certSvg()`) |
| Le **profil** (modifier / supprimer un compte, par l’utilisateur ou l’admin) | `js/profil.js` ; fonctions SQL `delete_my_account` et `admin_delete_user` |
| Le menu du haut | `js/main.js`, fonction `render()` |
| Les **règles de présence / notes** côté affichage | `js/formateur.js`, `js/apprenant.js` (les règles de calcul sont dans la base, voir §5) |
| Le numéro WhatsApp, les **Top projets**, les masterclasses, les classes (prix, places, ouverture) | **Pas dans le code** : espace Administration du site |

---

## 4. Ce qui se gère sans toucher au code (espace Administration)

**Tous les textes et images des pages publiques**, l'affichage des sections de l'accueil, inscriptions (valider / refuser), formateurs (valider + disciplines + bio), classes (ouvrir / fermer, prix, places), masterclasses (planification, places, lien, inscrits, base de contacts, annonces et rappels par e-mail), certificats, **Top projets (images)**, numéro WhatsApp.

---

## 5. La base de données (Supabase)

Projet Supabase **« Heartist Academy »** — région Europe centrale.

- **Connexion** : Google, ou code reçu par e-mail (Supabase → Authentication ; e-mails envoyés par Resend depuis inscription@heartistacademy.com ; textes dans Emails → Templates). `MAIL_LOGIN` dans `js/config.js` affiche ou masque la connexion par e-mail.
- **Tables** : `profiles`, `classes`, `disciplines`, `enrollments`, `sessions`, `attendance_checks`, `absences`, `supports`, `assignments`, `submissions`, `phase_validations` (= validation d'un cours), `certificates`, `masterclasses`, `masterclass_registrations` (réservations et contacts), `masterclass_mails` (journal des envois), `notifications`, `site_projects`, `site_content` (textes et images modifiés), `site_testimonials`, `app_settings`, `admin_team` (admins et admin principal), `teacher_classes`, `teacher_disciplines`, `audit_log`.
- **Règles métier** (calculs de présence, validation d'un cours, pénalités de retard, ouverture des appels…) : fonctions SQL dans Supabase (`check_in`, `validate_phase`, `fail_phase`, `presence_rate`, `average_grade`, `phase_conditions`, `class_roster`, `deliver_certificate`…). Les **seuils** sont dans la table `app_settings` : `min_presence` (65), `min_average` (5), `late_penalty_per_day` (0,5), `late_penalty_cap` (3), `final_coef` (3), `default_auto_close` (15 min), `whatsapp`.
- **Sécurité** : chaque table a des règles RLS (un apprenant ne voit que ses données, un formateur que ses classes, l'admin tout). La clé dans `js/config.js` est publique par conception.
- **Fichiers** (Storage) : `proofs`, `avatars`, `supports` (privés) · `teacher-photos`, `site` (publics, dont les images des Top projets).
- **E-mails de masterclass** : fonction `masterclass-mail` (Edge Functions), clé dans le secret `RESEND_API_KEY`. Rappels automatiques (24 h avant, puis dans l'heure avant) : tâche planifiée `masterclass-rappels`, toutes les 10 minutes, seulement si le lien Meet est renseigné ; réglage `mc_auto` dans `app_settings`.
- Les modifications de la base se font dans Supabase (SQL editor), pas dans ce dépôt. Gardez une copie de tout SQL que vous exécutez.

---

## 6. Google Agenda / Meet

Les boutons « Créer les liens Meet » utilisent l'API Google Calendar (projet Google Cloud `heartist-academy`). Tant que l'écran de consentement Google est en mode **Test**, seuls les comptes ajoutés comme « utilisateurs test » peuvent se connecter. Pour ouvrir au public il faudra **publier l'application** dans Google Cloud (et faire valider la portée Calendar).

---

## 7. Tester sans risque

- Ouvrez `…/#demo` : tout est fictif, on peut tout cliquer, rien n'est enregistré.
- Les textes modifiés se vérifient directement sur le site après le commit (1 à 2 minutes).

## 8. En cas de problème

- **Page blanche après une modification** : un fichier a une faute de frappe. Ouvrez le fichier modifié → **History** → ouvrez le dernier commit → bouton **… → Revert** (ou recopiez l'ancienne version).
- **Ancienne version qui reste affichée** : augmentez `?v=` dans `index.html` (§1, étape 4) et rechargez avec `Ctrl+Maj+R`.
- Dans le navigateur, **F12 → Console** affiche l'erreur exacte (nom du fichier et ligne).
