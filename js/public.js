/* PAGES PUBLIQUES — accueil, explorer les cours, qui sommes nous, mentions légales,
   page de connexion, pied de page et animations d'apparition. */

async function verif() {
  const v = $("#vc").value.trim();
  if (!v) return;
  const { data, error } = await sb.rpc("verify_certificate", { p_number: v });
  S.vr = error
    ? error.message
    : data && data[0]
      ? `Certificat valide : ${data[0].full_name}, ${lab(data[0].class_name)}, délivré le ${new Date(data[0].delivered_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.`
      : "Aucun certificat avec ce numéro.";
  render();
}
function legal() {
  const bloc = (id, titre, items) =>
    `<div class="card legalbox" id="${id}"><h2 style="font-size:clamp(24px,3vw,34px)">${titre}</h2>${items
      .map(([h, t]) => [h, String(t).split("\n").filter((x) => x.trim())])
      .map(
        ([h, ps]) =>
          `<h3>${esc(h)}</h3>${(() => {
            let out = "",
              ul = false;
            ps.forEach((t) => {
              const li = t.startsWith("•");
              if (li && !ul) out += "<ul>";
              if (!li && ul) out += "</ul>";
              ul = li;
              out += li ? `<li>${esc(t.slice(1).trim())}</li>` : `<p>${esc(t)}</p>`;
            });
            return out + (ul ? "</ul>" : "");
          })()}`,
      )
      .join("")}</div>`;
  return `<section class="s1"><div class="in"><p class="eb">Informations légales</p><h2>${th("le.h")}</h2><p class="sm mut">Dernière mise à jour : ${th("le.maj")}</p>
 <div class="row" style="margin:14px 0 22px"><button class="chip" onclick="document.getElementById('cgu').scrollIntoView({behavior:'smooth'})">Conditions d’utilisation</button><button class="chip" onclick="document.getElementById('priv').scrollIntoView({behavior:'smooth'})">Politique de confidentialité</button></div>
 ${bloc("cgu", th("le.cgu.h"), tx("le.cgu.l"))}${bloc("priv", th("le.priv.h"), tx("le.priv.l"))}</div></section>`;
}
/* Connexion par e-mail : on envoie un code, la personne le saisit (aucun mot de passe) */
function mailBox() {
  const m = S.ml || {};
  if (!m.sent)
    return `<div class="lor"><span>ou</span></div><form onsubmit="mlSend(event)"><label class="f" for="ml_e">Adresse e-mail</label><input id="ml_e" type="email" required maxlength="200" autocomplete="email" placeholder="vous@exemple.com" value="${esc(m.e || "")}" oninput="(S.ml=S.ml||{}).e=this.value"><p class="mcerr" role="alert">${esc(m.x || "")}</p><button class="btn lmail" ${m.busy ? "disabled" : ""}>${m.busy ? "Envoi…" : "Recevoir un code par e-mail"}</button></form>`;
  const w = Math.ceil((m.at + 60000 - Date.now()) / 1000);
  return `<div class="lor"><span>ou</span></div><form onsubmit="mlCheck(event)"><label class="f" for="ml_c">Code reçu à ${esc(m.sent)}</label><input id="ml_c" required inputmode="numeric" autocomplete="one-time-code" maxlength="10" pattern="[0-9 ]{6,10}" title="Les chiffres reçus par e-mail" value="${esc(m.c || "")}" oninput="S.ml.c=this.value"><p class="mcerr" role="alert">${esc(m.x || "")}</p><button class="btn lmail" ${m.busy ? "disabled" : ""}>${m.busy ? "Vérification…" : "Me connecter"}</button><p class="sm mut">Rien reçu ? Regardez dans les spams. <a href="#" onclick="mlSend();return false">Renvoyer le code</a>${w > 0 ? " (après 1 minute)" : ""} · <a href="#" onclick="S.ml={e:S.ml.sent};render();return false">Changer d’adresse</a></p></form>`;
}
const mlErr = (e) =>
  /rate limit|security purposes|too many/i.test(e.message)
    ? "Trop de demandes. Patientez une minute, puis réessayez."
    : /expired|invalid/i.test(e.message) && S.ml.sent
      ? "Code incorrect ou expiré. Vérifiez-le ou demandez-en un nouveau."
      : /invalid/i.test(e.message)
        ? "Adresse e-mail invalide."
        : "L’envoi n’a pas abouti. Réessayez dans un instant.";
async function mlSend(ev) {
  if (ev) ev.preventDefault();
  const m = (S.ml = S.ml || {}),
    e = (m.sent || m.e || "").trim().toLowerCase();
  if (m.busy || !e) return;
  if (m.sent && Date.now() - m.at < 60000) {
    m.x = "Patientez une minute avant de redemander un code.";
    return render();
  }
  Object.assign(m, { busy: true, x: "" });
  render();
  const { error } = await sb.auth.signInWithOtp({
    email: e,
    options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname },
  });
  m.busy = false;
  if (error) m.x = mlErr(error);
  else Object.assign(m, { sent: e, at: Date.now(), c: "" });
  render();
  if (!error && $("#ml_c")) $("#ml_c").focus();
}
async function mlCheck(ev) {
  ev.preventDefault();
  const m = S.ml;
  if (m.busy) return;
  Object.assign(m, { busy: true, x: "" });
  render();
  const { error } = await sb.auth.verifyOtp({ email: m.sent, token: (m.c || "").replace(/\D/g, ""), type: "email" });
  if (error) {
    m.busy = false;
    m.x = mlErr(error);
    return render();
  }
  S.ml = null;
  await loadMe();
  if (S.me?.role === "admin") loadAdmin();
  go("dash");
}
function loginPg() {
  const c = S.classes.find((x) => x.id === S.reg.cls),
    img = c ? cimg(c) : ti("lg.img");
  const G = `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>`;
  return `<section class="s1 lg"><div class="in"><div class="lgrid">
  <div class="lvis" style="background-image:url('${img}')"><div class="lov"><p class="eb" style="color:#fff">${th("br.name")}</p><h2 style="color:#fff;margin:0 0 18px">${c ? esc(lab(c.name)) : th("lg.vh")}</h2><ul>${tx("lg.vl").map(([x]) => `<li>${hm(x)}</li>`).join("")}</ul></div></div>
  <div class="card lcard"><h2>${th("lg.h")}</h2>${c ? `<p class="lchip">Vous vous inscrivez à <b>${esc(lab(c.name))}</b> · ${FEES(c)}</p>` : ""}<p class="sm mut">${th("lg.p")}</p><button class="btn fill gbtn" onclick="login()">${G}<span>Continuer avec Google</span></button>${MAIL_LOGIN ? mailBox() : ""}<ol class="lsteps">${tx("lg.l").map(([x]) => `<li>${hm(x)}</li>`).join("")}</ol></div></div></div></section>`;
}

/* ===================== Interface A6 : accueil, cours, pied de page ===================== */
const CIMG = ["visual", "cinematic", "sonic", "stage", "innovation"];
const cslug = (c) => {
  const n = lab(c.name).toLowerCase();
  return /visual/.test(n)
    ? "visual"
    : /cinema/.test(n)
      ? "cinematic"
      : /sonic/.test(n)
        ? "sonic"
        : /stage|env/.test(n)
          ? "stage"
          : /innov/.test(n)
            ? "innovation"
            : String(c.position || c.id);
};
const cimg = (c, i) => ti("cls." + (CIMG.includes(cslug(c)) ? cslug(c) : CIMG[(i || 0) % 5]) + ".img");
function goClass(slug) {
  S.cur = slug;
  go("classe");
}
const stLab = (c) =>
  c.status === "ouverte" ? ["Ouverte", "ok"] : c.status === "fermee" ? ["Complet", ""] : ["Bientôt", ""];
const rv = (d) => (window.__revPg === S.pg ? "" : `rv${d ? " d" + d : ""}`);
/* Ligne de cartes qui défile de gauche à droite (flèches sur ordinateur, doigt sur téléphone) */
const hrow = (cls) =>
  `<div class="hnav"><button onclick="hgo(this,-1)" aria-label="Cartes précédentes">←</button><button onclick="hgo(this,1)" aria-label="Cartes suivantes">→</button></div><div class="${cls} hrow ${rv(2)}">`;
function hgo(b, d) {
  const r = b.parentNode.nextElementSibling;
  r.scrollBy({ left: d * r.clientWidth * 0.8, behavior: "smooth" });
}
function hnavs() {
  document.querySelectorAll(".hrow").forEach((r) => {
    r.previousElementSibling.style.display = r.scrollWidth > r.clientWidth + 4 ? "" : "none";
  });
}
window.addEventListener("resize", hnavs);
function home() {
  const cl = S.classes,
    nd = S.discs.length,
    v = {
      classes: cl.length || 5,
      cours: nd || 10,
      places: (cl.find((c) => c.status === "ouverte") || cl[0] || {}).capacity || 50,
    },
    marq = S.discs.map((d) => `<span>${esc(d.name)}</span>`).join("");
  /* sections dans l'ordre : [visible ?, contenu(numéro)] ; les numéros et les fonds alternés suivent */
  const hd = (k, n, st = "") => `<p class="eb ${rv()}"><b>${n}</b> ${th(k + ".eb")}</p><h2 class="${rv(1)}"${st}>${th(k + ".h")}</h2>`,
    on = (k) => tx(k + ".on");
  const secs = [
    [true, (n) => `${hd("home.cl", n)}<p class="lead ${rv(2)}">${th("home.cl.p")}</p>
 ${hrow("cgrid")}${cl
   .map((c, i) => {
     const [t, k] = stLab(c),
       n = S.discs.filter((d) => d.class_id === c.id).length;
     return `<button class="ccard" onclick="goClass('${cslug(c)}')"><span class="im" style="background-image:url('${cimg(c, i)}')"></span><span class="cpan"><h3>${esc(lab(c.name))}</h3><span class="crow"><span class="cn"><i></i>${n} cours</span><span class="cst ${k}">${t}</span></span></span></button>`;
   })
   .join("")}</div>`],
    [on("home.how"), (n) => `${hd("home.how", n)}<div class="steps">${stepsHtml(tx("home.how.l"), true)}</div>`],
    [on("home.proj"), (n) => `${hd("home.proj", n)}${S.proj.length ? `<div class="pgrid">${S.proj.map((p, i) => pjCard(p, i)).join("")}</div>` : `<p class="mut ${rv()}">${th("home.proj.v")}</p>`}`],
    [on("home.team") && S.teachers.length, (n) => hd("home.team", n) + teamHtml()],
    [on("home.why"), (n) => `${hd("home.why", n, ' style="max-width:20ch"')}<p class="lead ${rv(2)}">${th("home.why.p")}</p>
 <div class="why2">${tx("home.why.l").map(([a, b], i) => `<div class="${rv((i % 4) + 1)}"><b>0${i + 1} · ${hm(a)}</b><span>${hm(b)}</span></div>`).join("")}</div>`],
    [on("home.tem") && S.testi.length, (n) => hd("home.tem", n) + temoHtml()],
    [on("home.par"), (n) => `${hd("home.par", n)}<div class="plogos">${tx("home.par.l").map(partHtml).join("")}</div>`, " partners"],
  ];
  return `<section class="hero2"><img class="hbg" src="${ti("home.img")}" alt="" fetchpriority="high"><div class="hin"><div class="htxt">
 <p class="eb">${th("home.eb")}</p>
 <h1 class="dx">${th("home.h")}</h1>
 <p class="lead">${th("home.p")}</p>
 <div class="ctas2"><button class="btn fill" onclick="go('login')">${th("home.b1")}</button><button class="btn" onclick="go('courses')">${th("home.b2")}</button></div>
 <p class="htags">${tx("home.tags").map(([x]) => `<span>${hm(x, v)}</span>`).join("")}</p></div>
 <div class="hstats">${tx("home.stats").map(([n, l]) => `<div><b>${hm(n)}</b><span>${hm(l)}</span></div>`).join("")}</div></div></section>
 <div class="mq" aria-hidden="true"><div class="mq-track">${marq}${marq}</div></div>
 ${secs
   .filter((x) => x[0])
   .map(([, f, k], i) => `<section class="s${i % 2}${k || ""}"><div class="in">${f(String(i + 1).padStart(2, "0"))}</div></section>`)
   .join("")}
 <section class="cta2"><div class="in"><p class="eb ${rv()}" style="justify-content:center">${th("home.cta.eb")}</p><h2 class="dx ${rv(1)}">${th("home.cta.h")}</h2><p class="lead ${rv(2)}" style="margin:0 auto">${th("home.cta.p", v)}</p><div class="ctas2 ${rv(3)}" style="justify-content:center"><button class="btn fill" onclick="go('login')">${th("home.cta.b1")}</button><button class="btn" onclick="go('master')">${th("home.cta.b2")}</button></div></div></section>`;
}
const stepsHtml = (L, anim, v) =>
  L.map(([t, p], i) => `<div class="step ${anim ? rv((i % 4) + 1) : ""}"><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${hm(t, v)}</h3><p>${hm(p, v)}</p></div>`).join("");
/* Logo partenaire : les logos envoyés depuis l'administration gardent leurs couleurs */
function partHtml([n, src], i) {
  const dk = document.documentElement.dataset.theme === "dark",
    up = /^content\//.test(src || ""),
    p3 = /p3-dark/.test(src || "");
  if (!src) return `<span class="${rv((i % 4) + 1)}"><b>${esc(n)}</b></span>`;
  return `<span class="${rv((i % 4) + 1)}${up ? " up" : ""}"><img src="${esc(iurl(p3 && dk ? src.replace("dark", "light") : src))}" alt="${esc(n)}"${up || p3 ? ' class="keep"' : ""}></span>`;
}
function courses() {
  return `<section class="s1"><div class="in"><p class="eb">${th("crs.eb")}</p><h2>${th("crs.h")}</h2><p class="lead">${th("crs.p")}</p>
 <div class="hlist">${S.classes
   .map((c, ci) => {
     const n = S.discs.filter((d) => d.class_id === c.id).length,
       [t, k] = stLab(c);
     return `<button class="ccard hcard" onclick="goClass('${cslug(c)}')"><span class="im" style="background-image:url('${cimg(c, ci)}')"></span><span class="cpan"><h3>${esc(lab(c.name))}</h3><span class="crow"><span class="cn"><i></i>${n} cours · ${FEES(c)}</span><span class="cst ${k}">${t}</span></span></span></button>`;
   })
   .join("")}</div></div></section>`;
}
function footHtml() {
  const wa = (S.set.whatsapp || "").replace(/\D/g, "");
  return `<div class="fgrid"><div><a class="brand" href="#home" onclick="go('home');return false" style="margin-bottom:14px"><img class="blogo" src="${ti("br.logo")}" alt=""><span><b>${th("br.name")}</b><small>${th("ft.sub")}</small></span></a><p class="sm" style="max-width:42ch;margin:0">${th("ft.p")}</p></div>
 <div><b>${th("ft.t1")}</b><a href="#courses" onclick="go('courses');return false">${th("ft.c")}</a><a href="#master" onclick="go('master');return false">${th("nav.master")}</a><a href="#about" onclick="go('about');return false">${th("nav.about")}</a><a href="#login" onclick="go('login');return false">${th("nav.login")}</a></div>
 <div><b>${th("ft.t2")}</b>${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}${tx("ft.l").map(([l, u]) => (/^(https:\/\/|mailto:|tel:)/i.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${hm(l)}</a>` : "")).join("")}<a href="#legal" onclick="go('legal');return false">Confidentialité et conditions</a></div></div>
 <div class="fbot"><span>© ${new Date().getFullYear()} ${th("br.name").toUpperCase()}</span><span>${th("ft.r")}</span></div>`;
}
let _io = null;
function reveal() {
  window.__revPg = S.pg;
  const els = [...document.querySelectorAll(".rv:not(.in2)")];
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) {
    els.forEach((e) => e.classList.add("in2"));
    return;
  }
  if (!_io)
    _io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in2");
            _io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
  els.forEach((e) => _io.observe(e));
}
/* ---- Qui sommes nous ---- */
function about() {
  return `<section class="s1"><div class="in"><p class="eb">${th("ab.eb")}</p><h2>${th("ab.h")}</h2>
 <div class="vm"><div class="card"><span class="mono" style="color:var(--red);font-size:11px;letter-spacing:.2em">${th("ab.v.t")}</span><p style="font:500 clamp(20px,2.4vw,28px)/1.25 'Instrument Sans',sans-serif;letter-spacing:-.01em;margin:14px 0 0">${th("ab.v.p")}</p></div><div class="card"><span class="mono" style="color:var(--red);font-size:11px;letter-spacing:.2em">${th("ab.m.t")}</span><p style="font:500 clamp(20px,2.4vw,28px)/1.25 'Instrument Sans',sans-serif;letter-spacing:-.01em;margin:14px 0 0">${th("ab.m.p")}</p></div></div>
 <p class="eb" style="margin-top:56px"><b>01</b> ${th("ab.pil.eb")}</p><div class="steps">${stepsHtml(tx("ab.pil.l"))}</div>
 <p class="eb" style="margin-top:56px"><b>02</b> ${th("ab.eco.eb")}</p><div class="ecogrid">${tx("ab.eco.l").map(([a, b], i) => `<div class="eco"><span class="en">0${i + 1}</span><b>${hm(a)}</b><span>${hm(b)}</span></div>`).join("")}</div>
 <p class="eb" style="margin-top:56px"><b>03</b> ${th("ab.faq.eb")}</p><div class="card faqbox">${tx("ab.faq.l").map(([q, a]) => `<details class="faq"><summary><b>${hm(q)}</b></summary><p class="mut" style="margin:12px 0 0">${hm(a)}</p></details>`).join("")}</div>
 <p class="eb" style="margin-top:56px"><b>04</b> ${th("ab.ver")}</p><div class="card row"><input id="vc" placeholder="HA-2026-0001" style="max-width:260px" aria-label="Numéro du certificat"><button class="btn fill" onclick="verif()">Vérifier</button><span class="sm">${esc(S.vr)}</span></div><p class="sm mut" style="margin-top:30px">${th("ab.contact")}</p></div></section>`;
}

/* ---------- Formateurs et témoignages (accueil) ---------- */
function teamList() {
  const by = {};
  S.teachers.forEach((t) => {
    const x = (by[t.id] = by[t.id] || { ...t, ds: [], cl: [] });
    const d = S.discs.find((d) => d.id === t.discipline_id);
    if (d && !x.ds.includes(d.name)) x.ds.push(d.name);
    const c = d && S.classes.find((c) => c.id === d.class_id);
    if (c && !x.cl.includes(c.name)) x.cl.push(c.name);
  });
  return Object.values(by);
}
function tmPhoto(t, big) {
  return t.photo_path
    ? `<img src="${esc(pub(t.photo_path))}" alt="${esc(t.full_name)}"${big ? "" : ' loading="lazy"'}>`
    : `<span>${esc(ini(t.full_name))}</span>`;
}
function teamHtml() {
  return `<p class="lead ${rv(2)}">${th("home.team.p")}</p>${hrow("tgrid")}${teamList()
    .map(
      (t) =>
        `<button class="tcard" onclick="tmOpen('${esc(t.id)}')" aria-label="Voir le profil de ${esc(t.full_name)}"><div class="tph">${tmPhoto(t)}</div><h3>${esc(t.full_name)}</h3><div class="tcl">Formateur${t.cl.length ? " en " + t.cl.map((c) => esc(lab(c))).join(" · ") : ""}</div></button>`,
    )
    .join("")}</div>`;
}
function tmOpen(id) {
  const t = teamList().find((x) => x.id === id);
  if (!t) return;
  tmClose();
  const el = document.createElement("div");
  el.id = "tmod";
  el.className = "tmod";
  el.onclick = (e) => {
    if (e.target === el) tmClose();
  };
  el.innerHTML = `<div class="tbox" role="dialog" aria-label="${esc(t.full_name)}"><button class="tx" onclick="tmClose()" aria-label="Fermer">×</button><div class="tmph">${tmPhoto(t, 1)}</div><div class="tmbd"><div class="tcl">Formateur${t.cl.length ? " en " + t.cl.map((c) => esc(lab(c))).join(" · ") : ""}</div><h3>${esc(t.full_name)}</h3>${t.ds.length ? `<div class="tmk">Cours enseignés</div><div class="tds">${t.ds.map((d) => `<span>${esc(d)}</span>`).join("")}</div>` : ""}${t.bio ? `<div class="tmk">À propos</div><p>${esc(t.bio).replace(/\n/g, "<br>")}</p>` : ""}${t.cl.length ? `<button class="btn fill" onclick="tmClose();goClass('${esc(cslug(S.classes.find((c) => c.name === t.cl[0])))}')">Voir la classe</button>` : ""}</div></div>`;
  document.body.appendChild(el);
  document.body.style.overflow = "hidden";
}
function tmClose() {
  const e = document.getElementById("tmod");
  if (e) e.remove();
  document.body.style.overflow = "";
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") tmClose();
});
function temoHtml() {
  return `<div class="qgrid">${S.testi
    .map(
      (q, i) =>
        `<figure class="qcard ${rv((i % 3) + 1)}"><blockquote>${esc(q.quote)}</blockquote><figcaption>${q.photo_path ? `<img src="${esc(spub(q.photo_path))}" alt="" loading="lazy">` : `<span class="av">${esc(ini(q.name))}</span>`}<span><b>${esc(q.name)}</b><small>${esc(q.role || "")}</small></span></figcaption></figure>`,
    )
    .join("")}</div>`;
}

/* ---------- Page d'une classe ---------- */
function classePg() {
  const c = S.classes.find((x) => cslug(x) === S.cur);
  if (!c)
    return `<section class="s1"><div class="in"><p class="mut">${S.loaded ? "Classe introuvable." : "Chargement…"}</p><button class="btn" onclick="go('courses')">← Toutes les classes</button></div></section>`;
  const idx = S.classes.indexOf(c),
    ds = S.discs.filter((d) => d.class_id === c.id),
    [t, k] = stLab(c),
    cap = c.capacity || 50,
    left = Math.max(0, cap - ((S.seats || {})[c.id] || 0)),
    open = c.status === "ouverte",
    pr = S.set.min_presence || 65,
    av2 = S.set.min_average || 5,
    others = S.classes.filter((x) => x.id !== c.id);
  const cta = open
    ? `<button class="btn fill" onclick="go('login','${c.id}')">${th("cp.b")}</button>`
    : `<button class="btn" disabled>${th("cp.b0")}</button>`;
  return `<section class="clhero"><span class="bg" style="background-image:url('${cimg(c, idx)}')"></span><div class="in">
   <button class="back" onclick="go('courses')">← Toutes les classes</button>
   <p class="eb"><b>0${idx + 1}</b> Classe</p><h1 class="dx" style="font-size:clamp(2.2rem,6vw,5rem)">${esc(lab(c.name))}</h1>
   <p class="lead">${tx("cls." + cslug(c) + ".p") ? th("cls." + cslug(c) + ".p") : `${ds.length} cours${ds.length > 1 ? `, de ${esc(ds[0].name)} à ${esc(ds[ds.length - 1].name)}` : `: ${esc((ds[0] || {}).name || "")}`}. En direct, avec des praticiens.`}</p>
   <div class="ctas2"><span class="pill st ${k}" style="align-self:center">${t === "Ouverte" ? "Inscriptions ouvertes" : t}</span>${cta}</div></div></section>
  <section class="s0"><div class="in" style="padding-top:28px;padding-bottom:12px"><div class="facts">
   <div><span>Frais d’inscription</span><b>${FEES(c)}</b></div>
   <div><span>Places restantes</span><b>${open ? left + " / " + cap : "—"}</b></div>
   <div><span>Cours</span><b>${ds.length}</b></div>
   <div><span>Format</span><b>En direct</b></div></div></div></section>
  <section class="s0"><div class="in"><p class="eb">${th("cp.way.eb")}</p><h2>${th("cp.way.h")}</h2>
   <div class="tl">${ds
     .map((d, i) => {
       const info = FIELD["desc." + d.name] ? [tx("desc." + d.name), tx("desc." + d.name + ".l").map((x) => x[0])] : [d.description || "", []],
         fs = S.teachers.filter((x) => x.discipline_id === d.id);
       return `<div class="tli"><span class="tn">${String(i + 1).padStart(2, "0")}</span><div><h3>${esc(d.name)}</h3><p class="mut">${hm(info[0])}</p>${info[1].length ? `<ul class="sm">${info[1].map((x) => `<li>${hm(x)}</li>`).join("")}</ul>` : ""}<div class="mono mut" style="font-size:10px;letter-spacing:.2em;margin-top:12px;text-transform:uppercase">Formateur${fs.length > 1 ? "s" : ""}</div>${fs.length ? fs.map((f) => `<span class="tchip">${av(f.photo_path ? pub(f.photo_path) : "", f.full_name)}<b>${esc(f.full_name)}</b></span>`).join("") : "<div class='sm mut' style='margin-top:6px'>À venir</div>"}</div></div>`;
     })
     .join("")}</div></div></section>
  <section class="s1"><div class="in"><p class="eb">${th("cp.ok.eb")}</p><h2>${th("cp.ok.h")}</h2>
   <div class="steps">${stepsHtml(tx("cp.ok.l"), false, { presence: pr, moyenne: av2 })}</div>
   <div class="ctas2" style="margin-top:34px">${cta}<button class="btn" onclick="go('about')">Questions fréquentes</button></div></div></section>
  <section class="s0"><div class="in"><p class="eb">${th("cp.oth.eb")}</p><h2>${th("cp.oth.h")}</h2><div class="cgrid c${others.length}">${others
    .map((o, i) => {
      const [t2, k2] = stLab(o);
      const n2 = S.discs.filter((d) => d.class_id === o.id).length;
      return `<button class="ccard" onclick="goClass('${cslug(o)}')"><span class="im" style="background-image:url('${cimg(o, i)}')"></span><span class="cpan"><h3>${esc(lab(o.name))}</h3><span class="crow"><span class="cn"><i></i>${n2} cours</span><span class="cst ${k2}">${t2}</span></span></span></button>`;
    })
    .join("")}</div></div></section>`;
}

/* ---------- Barre « S'inscrire » fixe sur mobile ---------- */
function ctaBar() {
  let b = document.getElementById("ctabar");
  const show =
    !S.session && ["home", "courses", "master", "about", "classe"].includes(S.pg) && !DEMO.on && S.loaded;
  if (!show) {
    if (b) b.remove();
    document.body.classList.remove("hasbar");
    return;
  }
  const c = S.pg === "classe" ? S.classes.find((x) => cslug(x) === S.cur) : null,
    ok = c && c.status === "ouverte";
  if (!b) {
    b = document.createElement("div");
    b.id = "ctabar";
    document.body.appendChild(b);
  }
  b.innerHTML = ok
    ? `<span><b>${esc(lab(c.name))}</b><small>${FEES(c)} · ${Math.max(0, (c.capacity || 50) - ((S.seats || {})[c.id] || 0))} places</small></span><button class="btn fill" onclick="go('login','${c.id}')">S’inscrire</button>`
    : `<span><b>${th("br.name")}</b><small>${th("bar.s")}</small></span><button class="btn fill" onclick="go('login')">${th("bar.b")}</button>`;
  document.body.classList.add("hasbar");
}
