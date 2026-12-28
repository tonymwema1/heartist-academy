/* NOYAU — état global (S), petits outils (toast, go, compress…), chargement des données publiques,
   connexion / déconnexion Google. */

const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const nm = (n) => String(n).replace(".", ",");
const lab = (n) => (n === "Innovation" ? "SCHOOL OF INNOVATION" : "CLASS OF " + String(n).toUpperCase());
const pencil =
  '<svg viewBox="0 0 40 70" width="46" aria-hidden="true"><g transform="rotate(18 20 35)"><rect x="9" y="12" width="22" height="40" fill="#ff1414"/><path d="M9 12l11-11 11 11z" fill="#fff"/><path d="M9 52l11 16 11-16z" fill="#fff"/><circle cx="15" cy="30" r="3" fill="#fff"/><circle cx="25" cy="30" r="3" fill="#fff"/></g></svg>';
const FEES = (c) => (c.fee_usd ? c.fee_usd + " $" : "—");
const S = {
  pg: "home",
  tab: "",
  menu: false,
  open: {},
  toast: "",
  session: null,
  me: null,
  enr: null,
  classes: [],
  discs: [],
  teachers: [],
  mcs: [],
  proj: [],
  testi: [],
  seats: {},
  txt: {},
  prev: false,
  cur: "",
  set: {},
  loaded: false,
  vr: "",
  su: "ap",
  reg: { n: "", w: "", cls: "", cl: [], ph: null, pf: null, acc: false },
  busy: false,
  zoom: "",
  adm: {},
};
/* ---------- utilitaires ---------- */
function toast(m) {
  S.toast = m;
  render();
  clearTimeout(toast.t);
  toast.t = setTimeout(() => {
    S.toast = "";
    render();
  }, 4000);
}
function go(p, x) {
  if (p === "dash") S.prev = false;
  S.pg = p;
  S.menu = false;
  if (x !== undefined) S.reg.cls = x;
  history.replaceState(null, "", "#" + (p === "classe" && S.cur ? "classe-" + S.cur : p));
  render();
  scrollTo(0, 0);
}
function tab(t) {
  S.tab = t;
  render();
}
function compress(f, max = 900, q = 0.72) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const im = new Image();
      im.onerror = () => rej(new Error("Image illisible"));
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height)),
          c = document.createElement("canvas");
        c.width = Math.round(im.width * k);
        c.height = Math.round(im.height * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        c.toBlob((b) => (b ? res(b) : rej(new Error("Compression impossible"))), "image/jpeg", q);
      };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  });
}
async function pickImg(inp, key) {
  const f = inp.files[0];
  if (!f) return;
  try {
    const b = await compress(f);
    S.reg[key] = { blob: b, url: URL.createObjectURL(b) };
    render();
  } catch (e) {
    toast(e.message);
  }
}
const pub = (p) =>
  p ? sb.storage.from("teacher-photos").getPublicUrl(p.replace(/^teacher-photos\//, "")).data.publicUrl : "";
const signed = async (bucket, path) => {
  const { data } = await sb.storage.from(bucket).createSignedUrl(path, 3600);
  return data?.signedUrl || "";
};
const ini = (n) =>
  String(n || "?")
    .split(" ")
    .map((x) => x[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
const av = (p, n) =>
  p ? `<img class="av" src="${esc(p)}" alt="">` : `<span class="av">${esc(ini(n))}</span>`;
const fd = (d) =>
  new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) +
  " à " +
  new Date(d).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", "h");
/* ---------- données ---------- */
async function loadPublic() {
  const [c, d, t, m, p, s, k, q, ms, tc] = await Promise.all([
    sb.from("classes").select("*").order("position"),
    sb.from("disciplines").select("*").order("position"),
    sb.from("public_teachers").select("*"),
    sb.from("masterclasses").select("id,title,speaker,starts_at,description,duration_min,capacity").order("starts_at"),
    sb.from("site_projects").select("*").order("position"),
    sb.from("app_settings").select("*"),
    sb.rpc("public_seats"),
    sb.from("site_testimonials").select("*").order("position"),
    sb.rpc("masterclass_seats"),
    sb.from("site_content").select("key,value"),
  ]);
  S.classes = c.data || [];
  S.discs = d.data || [];
  S.teachers = t.data || [];
  S.mcs = m.data || [];
  S.proj = p.data || [];
  S.testi = q.data || [];
  S.set = Object.fromEntries((s.data || []).map((x) => [x.key, x.value]));
  S.seats = Object.fromEntries((k.data || []).map((x) => [x.class_id, x.taken]));
  S.mcSeats = Object.fromEntries((ms.data || []).map((x) => [x.masterclass_id, Number(x.taken)]));
  if (tc.data) S.txt = Object.fromEntries(tc.data.filter((x) => FIELD[x.key]).map((x) => [x.key, x.value]));
  S.loaded = true;
  try {
    localStorage.setItem(
      "hapub",
      JSON.stringify({
        c: S.classes,
        d: S.discs,
        t: S.teachers,
        m: S.mcs,
        p: S.proj,
        s: S.set,
        k: S.seats,
        q: S.testi,
        x: S.txt,
      }),
    );
  } catch (e) {}
}
async function loadMe() {
  const {
    data: { session },
  } = await sb.auth.getSession();
  S.session = session;
  if (session && session.provider_token) {
    try {
      sessionStorage.setItem("gtok", JSON.stringify({ t: session.provider_token, e: Date.now() + 3300000 }));
    } catch (e) {}
  }
  S.me = null;
  S.enr = null;
  if (!session) return;
  const { data: p } = await sb.from("profiles").select("*").eq("id", session.user.id).single();
  S.me = p;
  if (p && p.role === "apprenant" && p.registered) {
    const { data: e } = await sb.from("enrollments").select("*").eq("learner_id", p.id).maybeSingle();
    S.enr = e;
  }
}
async function login() {
  const { error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: location.origin + location.pathname },
  });
  if (error) toast(error.message);
}
async function logout() {
  resetAll();
  go("home");
  try {
    await Promise.race([sb.auth.signOut(), new Promise((r) => setTimeout(r, 2500))]);
  } catch (e) {}
  try {
    Object.keys(localStorage)
      .filter((k) => /^sb-.*-auth-token/.test(k))
      .forEach((k) => localStorage.removeItem(k));
  } catch (e) {}
  resetAll();
  render();
}
function resetAll() {
  S.prev = false;
  S.session = null;
  S.me = null;
  S.enr = null;
  S.adm = {};
  if (typeof T !== "undefined") {
    T.ready = false;
    T.loading = false;
  }
  if (typeof L !== "undefined") {
    L.ready = false;
    L.loading = false;
  }
}

/* ---------- En-tête de bienvenue et cartes de chiffres (espaces connectés) ---------- */
function meAvatar() {
  const m = S.me || {};
  if (m.photo_path && m.photo_path.startsWith("teacher-photos/"))
    return `<img class="wav" src="${esc(pub(m.photo_path))}" alt="">`;
  if (m.photo_path && S.meUrl) return `<img class="wav" src="${esc(S.meUrl)}" alt="">`;
  if (m.photo_path && !S.meUrlBusy) {
    S.meUrlBusy = true;
    const [b, ...r] = m.photo_path.split("/");
    signed(b, r.join("/")).then((u) => {
      if (u) {
        S.meUrl = u;
        render();
      }
    });
  }
  return `<span class="wav">${esc(ini(m.full_name || m.email))}</span>`;
}
/* kicker = « ESPACE APPRENANT », sub = ligne grise, stats = [[libellé, valeur, aide?], …] */
function welcomeHd(kicker, sub, stats) {
  const first = String((S.me && (S.me.full_name || S.me.email)) || "").split(" ")[0];
  return `<div class="whd"><div class="who">${meAvatar()}<div><p class="eb" style="margin-bottom:8px">${kicker}</p><h2 style="margin:0">Bonjour, <em>${esc(first)}</em></h2><span class="mut sm">${sub}</span></div></div>${
    stats && stats.length
      ? `<div class="wstats">${stats.map(([l, v, h]) => `<div><span>${l}</span><b>${v}</b>${h ? `<small>${h}</small>` : ""}</div>`).join("")}</div>`
      : ""
  }</div>`;
}
function emptyBox(icon, titre, texte) {
  return `<div class="empty"><span>${icon}</span><b>${titre}</b><p>${texte}</p></div>`;
}

/* ---------- Thème clair / sombre (mémorisé dans le navigateur) ---------- */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = t === "dark" ? "#0d0e11" : "#ffffff";
}
function toggleTheme() {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(t);
  try {
    localStorage.setItem("hatheme", t);
  } catch (e) {}
  render();
}
