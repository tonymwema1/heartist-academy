/* CONFIGURATION — adresse et clé publique de la base Supabase.
   (La clé « publishable » est faite pour être visible dans le navigateur : la sécurité est dans la base.) */

const SB_URL = "https://kxonxfsswmeafhpuoylg.supabase.co",
  SB_KEY = "sb_publishable_3_lloYzVieLyeRlEU3KGpQ_VZDkWYFx";
let sb = supabase.createClient(SB_URL, SB_KEY);
/* Connexion par e-mail (code) : true = visible sur la page de connexion. Nécessite l'envoi d'e-mails (Resend) branché dans Supabase. */
const MAIL_LOGIN = true;
