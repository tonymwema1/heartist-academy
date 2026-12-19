/* PAGES PUBLIQUES — accueil, explorer les cours, masterclasses, qui sommes nous, mentions légales,
   page de connexion, pied de page et animations d'apparition. */

async function mcLink(id) {
  const { data, error } = await sb.rpc("masterclass_link", { p_id: id });
  if (error) return toast(error.message);
  if (!S.session) return toast("Connectez-vous pour rejoindre.");
  if (!data) return toast("Le lien n’est pas encore disponible.");
  window.open(data, "_blank", "noopener");
}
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
      .map(
        ([h, ps]) =>
          `<h3>${esc(h)}</h3>${(() => {
            let out = "",
              ul = false;
            ps.forEach((t) => {
              const li = t.startsWith("• ");
              if (li && !ul) out += "<ul>";
              if (!li && ul) out += "</ul>";
              ul = li;
              out += li ? `<li>${esc(t.slice(2))}</li>` : `<p>${esc(t)}</p>`;
            });
            return out + (ul ? "</ul>" : "");
          })()}`,
      )
      .join("")}</div>`;
  return `<section class="s1"><div class="in"><p class="eb"><b>●</b> Informations légales</p><h2>Conditions et <em>confidentialité</em></h2><p class="sm mut">Dernière mise à jour : ${LEGAL_MAJ}</p>
 <div class="row" style="margin:14px 0 22px"><button class="chip" onclick="document.getElementById('cgu').scrollIntoView({behavior:'smooth'})">Conditions d’utilisation</button><button class="chip" onclick="document.getElementById('priv').scrollIntoView({behavior:'smooth'})">Politique de confidentialité</button></div>
 ${bloc("cgu", "Conditions <em>d’utilisation</em>", CGU)}${bloc("priv", "Politique de <em>confidentialité</em>", PRIV)}</div></section>`;
}
function loginPg() {
  const c = S.classes.find((x) => x.id === S.reg.cls),
    img = c ? cimg(c) : "img/cinematic.jpg?v=3";
  const G = `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>`;
  return `<section class="s1 lg"><div class="in"><div class="lgrid">
  <div class="lvis" style="background-image:url('${img}')"><div class="lov"><p class="eb" style="color:#fff"><b>●</b> Heartist Academy</p><h2 style="color:#fff;margin:0 0 18px">${c ? esc(lab(c.name)) : "Rejoignez <em>l’académie.</em>"}</h2><ul><li>Cours en direct avec des praticiens</li><li>Devoirs par lien, notes sur 10</li><li>Certificat vérifiable en ligne</li></ul></div></div>
  <div class="card lcard"><h2>Commence <em>ici</em></h2>${c ? `<p class="lchip">Vous vous inscrivez à <b>${esc(lab(c.name))}</b> · ${FEES(c)}</p>` : ""}<p class="sm mut">Aucun mot de passe à retenir : vous vous connectez avec votre compte Google. Si c’est votre première visite, vous compléterez ensuite votre inscription.</p><button class="btn fill gbtn" onclick="login()">${G}<span>Continuer avec Google</span></button><ol class="lsteps"><li>Connexion avec Google</li><li>Choix de la classe</li><li>Validation par l’équipe sous peu</li></ol></div></div></div></section>`;
}

/* ===================== Interface A6 : accueil, cours, pied de page ===================== */
const A6 = "https://www.a6studioinc.com/";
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
const cimg = (c, i) => "img/" + (CIMG.includes(cslug(c)) ? cslug(c) : CIMG[(i || 0) % 5]) + ".jpg?v=3";
function goClass(slug) {
  S.cur = slug;
  go("classe");
}
const stLab = (c) =>
  c.status === "ouverte" ? ["Ouverte", "ok"] : c.status === "fermee" ? ["Complet", ""] : ["Bientôt", ""];
const rv = (d) => (window.__revPg === S.pg ? "" : `rv${d ? " d" + d : ""}`);
function home() {
  const hasT = new Set(S.teachers.map((t) => t.id)).size > 0,
    hasM = S.testi.length > 0,
    ord = ["team", "why", "tem", "par"].filter((k) => (k === "team" ? hasT : k === "tem" ? hasM : true)),
    N = {},
    sc = {};
  ord.forEach((k, i) => {
    N[k] = String(4 + i).padStart(2, "0");
    sc[k] = i % 2 ? "s0" : "s1";
  });
  const cl = S.classes,
    nd = S.discs.length,
    cap = (cl.find((c) => c.status === "ouverte") || cl[0] || {}).capacity || 50;
  const marq = S.discs.map((d) => `<span>${esc(d.name)}</span>`).join("");
  return `<section class="hero2"><div class="hin"><div class="htxt">
 <p class="eb"><b>●</b> Académie des industries créatives · Goma, RDC</p>
 <h1 class="dx">Formez-vous aux métiers créatifs, <em>depuis Goma.</em></h1>
 <p class="lead">Heartist Academy est la première académie dédiée aux métiers des industries créatives et du multimédia à Goma. Elle forme les créateurs qui raconteront, imagineront et construiront les récits visuels et sonores de la région.</p>
 <div class="ctas2"><button class="btn fill" onclick="go('login')">Commencer maintenant</button><button class="btn" onclick="go('courses')">Découvrir les cours</button></div></div>
 <div class="himg"><img src="img/cinematic.jpg?v=3" alt="Étudiante en cinéma avec un clap sur un plateau de tournage" fetchpriority="high"><span class="tag">Cours en ligne</span><span class="tag2">${cl.length || 5} classes · ${nd || 10} disciplines</span></div>
 <div class="hstats">${[
   ["500", "Créatifs"],
   ["30", "Formateurs"],
   ["10", "Disciplines"],
   ["6", "Structures"],
   ["150", "Projets"],
   ["50", "Masterclasses"],
 ]
   .map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`)
   .join("")}</div></div>
 </div></section>
 <div class="mq" aria-hidden="true"><div class="mq-track">${marq}${marq}</div></div>
 <section class="s0"><div class="in"><p class="eb ${rv()}"><b>01</b> Les classes</p><h2 class="${rv(1)}">5 classes, <em>un métier</em> à chaque fois.</h2><p class="lead ${rv(2)}">Chaque classe regroupe les disciplines les plus proches par leur nature, leurs outils et leurs débouchés professionnels.</p>
 <div class="cgrid">${cl
   .map((c, i) => {
     const [t, k] = stLab(c),
       n = S.discs.filter((d) => d.class_id === c.id).length;
     return `<button class="ccard ${rv((i % 4) + 1)}" onclick="goClass('${cslug(c)}')"><span class="im" style="background-image:url('${cimg(c, i)}')"></span><span class="cpan"><h3>${esc(lab(c.name))}</h3><span class="crow"><span class="cn"><i></i>${n} cours</span><span class="cst ${k}">${t}</span></span></span></button>`;
   })
   .join("")}</div></div></section>
 <section class="s1"><div class="in"><p class="eb ${rv()}"><b>02</b> Comment ça marche</p><h2 class="${rv(1)}">De l’inscription <em>au certificat.</em></h2>
 <div class="steps">${[
   [
     "Inscription",
     "Choisissez votre classe, envoyez votre photo et la preuve de paiement. L’équipe valide votre dossier.",
   ],
   [
     "Cours en direct",
     "Les cours se donnent en direct, avec trois appels de présence à cocher à chaque séance.",
   ],
   [
     "Devoirs et notes",
     "Rendez vos devoirs par lien, recevez votre note sur 10 et les retours de votre formateur.",
   ],
   [
     "Certificat",
     "Quand tous les cours de votre classe sont validés, votre certificat est délivré et vérifiable en ligne.",
   ],
 ]
   .map(
     ([t, p], i) =>
       `<div class="step ${rv(i + 1)}"><span class="num">0${i + 1}</span><h3>${t}</h3><p>${p}</p></div>`,
   )
   .join("")}</div></div></section>
 <section class="s0"><div class="in"><p class="eb ${rv()}"><b>03</b> À la une</p><h2 class="${rv(1)}"><em>Top</em> projets</h2>${S.proj.length ? `<div class="pgrid">${S.proj.map((p, i) => pjCard(p, i)).join("")}</div>` : `<p class="mut ${rv()}">Les projets d’élèves à la une seront publiés ici.</p>`}</div></section>
 ${teamHtml(N.team, sc.team)}
 <section class="${sc.why}"><div class="in"><p class="eb ${rv()}"><b>${N.why}</b> Pourquoi Heartist</p><h2 class="${rv(1)}" style="max-width:20ch">Une académie, <em>et bien plus.</em></h2><p class="lead ${rv(2)}">Nous concevons des expériences d’apprentissage immersives, numériques et hybrides, en partenariat avec des structures de la région, d’ailleurs et des marques qui façonnent la culture locale et globale.</p>
 <div class="why2">${[
   ["ACADEMY", "Formation et développement des talents créatifs"],
   ["STUDIOS", "Production de projets professionnels réels"],
   ["LABS", "Recherche, expérimentation et innovation"],
   ["EVENTS", "Conférences, expositions et rencontres"],
 ]
   .map(([a, b], i) => `<div class="${rv(i + 1)}"><b>0${i + 1} · ${a}</b><span>${b}</span></div>`)
   .join("")}</div></div></section>
 ${temoHtml(N.tem, sc.tem)}<section class="${sc.par} partners"><div class="in"><p class="eb ${rv()}"><b>${N.par}</b> Nos partenaires</p><h2 class="${rv(1)}">Ils <em>nous accompagnent.</em></h2>
 <div class="plogos">${["A6 Studio", "Story Zetu", "GAARJ Organisation", "Musiko na Kipaji", "Inuwa Builders", "Zik+ TV"].map((n, i) => `<span class="${rv((i % 4) + 1)}"><img src="img/partners/p${i + 1}-${i === 2 && document.documentElement.dataset.theme === "dark" ? "light" : "dark"}.svg" alt="${n}"${i === 2 ? ' class="keep"' : ""}></span>`).join("")}</div></div></section>
 <section class="cta2"><div class="in"><p class="eb ${rv()}" style="justify-content:center"><b>●</b> Prochaine promotion</p><h2 class="dx ${rv(1)}">Prêt à <em>créer ?</em></h2><p class="lead ${rv(2)}" style="margin:0 auto">Les places sont limitées à ${cap} par classe. Inscrivez-vous et suivez vos cours en direct, où que vous soyez.</p><div class="ctas2 ${rv(3)}" style="justify-content:center"><button class="btn fill" onclick="go('login')">Je m’inscris</button><button class="btn" onclick="go('master')">Voir les masterclasses</button></div></div></section>`;
}
function courses() {
  return `<section class="s1"><div class="in"><p class="eb"><b>●</b> Programme</p><h2>Quoi <em>apprendre ?</em></h2><p class="lead">Choisissez une classe pour voir ses cours, ses formateurs et les places restantes.</p>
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
  return `<div class="fgrid"><div><a class="brand" href="#home" onclick="go('home');return false" style="margin-bottom:14px"><img class="blogo" src="img/logo.svg?v=4" alt=""><span><b>Heartist Academy</b><small>Goma · RDC</small></span></a><p class="sm" style="max-width:42ch;margin:0">La première académie dédiée aux métiers des industries créatives et du multimédia à Goma.</p></div>
 <div><b>Explorer</b><a href="#courses" onclick="go('courses');return false">Les cours</a><a href="#master" onclick="go('master');return false">Masterclasses</a><a href="#about" onclick="go('about');return false">Qui sommes nous</a><a href="#login" onclick="go('login');return false">Se connecter</a></div>
 <div><b>Contact</b>${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}<a href="${A6}" target="_blank" rel="noopener">A6 Studio Inc</a><a href="#legal" onclick="go('legal');return false">Confidentialité et conditions</a></div></div>
 <div class="fbot"><span>© ${new Date().getFullYear()} HEARTIST ACADEMY</span><span>UN PROJET A6 STUDIO INC</span></div>`;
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
/* ---- Masterclasses ---- */
function master() {
  const up = S.mcs.filter((m) => new Date(m.starts_at) >= new Date(Date.now() - 6 * 3600e3)),
    pa = S.mcs.filter((m) => !up.includes(m)).reverse();
  const jb = (m) => {
    const t = new Date(m.starts_at).getTime();
    if (Date.now() < t - 300000) {
      const o = new Date(t - 300000);
      return `<button class="btn sq" disabled>Ouvre le ${o.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} à ${o.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", "h")}</button>`;
    }
    return `<button class="btn sq fill" onclick="mcLink('${m.id}')">Rejoindre</button>`;
  };
  const dt = (m) => {
    const d = new Date(m.starts_at);
    return `<div class="dt"><b>${d.getDate()}</b><span>${d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "")}</span><small>${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", "h")}</small></div>`;
  };
  return `<section class="s1"><div class="in"><p class="eb"><b>●</b> Rencontres</p><h2><em>Master</em>classes</h2><p class="lead">Sessions thématiques avec des professionnels, ouvertes au public. Le lien devient actif 5 minutes avant le début.</p>
 <p class="eb" style="margin-top:44px"><b>01</b> À venir</p>${up.map((m) => `<div class="mc">${dt(m)}<div><h3>${esc(m.title)}</h3><span class="mut">${esc(m.speaker || "Intervenant à confirmer")}</span></div>${jb(m)}</div>`).join("") || "<p class='mut'>Aucune masterclass programmée pour le moment.</p>"}
 <p class="eb" style="margin-top:44px"><b>02</b> Déjà réalisées</p>${pa.map((m) => `<div class="mc past">${dt(m)}<div><h3>${esc(m.title)}</h3><span class="mut">${esc(m.speaker || "")}</span></div><span class="pill">Terminée</span></div>`).join("") || "<p class='mut sm'>Aucune pour le moment.</p>"}</div></section>`;
}
/* ---- Qui sommes nous ---- */
function about() {
  return `<section class="s1"><div class="in"><p class="eb"><b>●</b> L’académie</p><h2>Qui sommes <em>nous</em></h2>
 <div class="vm"><div class="card"><span class="mono" style="color:var(--red);font-size:11px;letter-spacing:.2em">VISION</span><p style="font:500 clamp(20px,2.4vw,28px)/1.25 'Instrument Sans',sans-serif;letter-spacing:-.01em;margin:14px 0 0">Faire de Goma un pôle d’excellence en création multimédia, audiovisuelle et design, en formant les talents qui façonneront le monde créatif de la région.</p></div><div class="card"><span class="mono" style="color:var(--red);font-size:11px;letter-spacing:.2em">MISSION</span><p style="font:500 clamp(20px,2.4vw,28px)/1.25 'Instrument Sans',sans-serif;letter-spacing:-.01em;margin:14px 0 0">Former des créateurs capables de transformer des idées en projets professionnels, en combinant créativité, maîtrise technique, culture visuelle, esprit entrepreneurial et expérience terrain.</p></div></div>
 <p class="eb" style="margin-top:56px"><b>01</b> Nos piliers</p><div class="steps">${[
   ["Pratique avant tout", "Chaque cours est structuré autour de projets concrets."],
   ["Interdisciplinarité", "Les 5 classes coexistent et se croisent."],
   ["Excellence professionnelle", "Formateurs praticiens actifs, jurys issus de l’industrie."],
   ["Portfolio comme finalité", "Chaque apprenant sort avec un portfolio solide."],
   ["Esprit entrepreneurial", "Des professionnels capables de lancer leur carrière."],
 ]
   .map(([a, b], i) => `<div class="step"><span class="num">0${i + 1}</span><h3>${a}</h3><p>${b}</p></div>`)
   .join("")}</div>
 <p class="eb" style="margin-top:56px"><b>02</b> L’écosystème</p><div class="ecogrid">${[
   ["ACADEMY", "Formation des talents"],
   ["STUDIOS", "Production réelle"],
   ["LABS", "Recherche et innovation"],
   ["EVENTS", "Rencontres et expositions"],
   ["COMMUNITY", "Le réseau des diplômés"],
 ]
   .map(([a, b], i) => `<div class="eco"><span class="en">0${i + 1}</span><b>${a}</b><span>${b}</span></div>`)
   .join("")}</div>
 <p class="eb" style="margin-top:56px"><b>03</b> Questions fréquentes</p><div class="card faqbox">${FAQ.map(([q, a]) => `<details class="faq"><summary><b>${q}</b></summary><p class="mut" style="margin:12px 0 0">${a}</p></details>`).join("")}</div>
 <p class="eb" style="margin-top:56px"><b>04</b> Vérifier un certificat</p><div class="card row"><input id="vc" placeholder="HA-2026-0001" style="max-width:260px" aria-label="Numéro du certificat"><button class="btn fill" onclick="verif()">Vérifier</button><span class="sm">${esc(S.vr)}</span></div><p class="sm mut" style="margin-top:30px">Contact : artistes.a6studios@gmail.com · Goma, RDC</p></div></section>`;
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
function teamHtml(n, cls) {
  const T = teamList();
  if (!T.length) return "";
  return `<section class="${cls}"><div class="in"><p class="eb ${rv()}"><b>${n}</b> Les formateurs</p><h2 class="${rv(1)}">Des praticiens, <em>pas des théoriciens.</em></h2><p class="lead ${rv(2)}">Chaque cours est donné par un professionnel du métier, en direct. Cliquez sur un profil pour le découvrir.</p>
  <div class="tgrid">${T.map(
    (t, i) =>
      `<button class="tcard ${rv((i % 4) + 1)}" onclick="tmOpen('${esc(t.id)}')" aria-label="Voir le profil de ${esc(t.full_name)}"><div class="tph">${tmPhoto(t)}</div><h3>${esc(t.full_name)}</h3><div class="tcl">Formateur${t.cl.length ? " en " + t.cl.map((c) => esc(lab(c))).join(" · ") : ""}</div></button>`,
  ).join("")}</div></div></section>`;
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
function temoHtml(n, cls) {
  if (!S.testi.length) return "";
  return `<section class="${cls}"><div class="in"><p class="eb ${rv()}"><b>${n}</b> Témoignages</p><h2 class="${rv(1)}">Ils en <em>parlent.</em></h2>
  <div class="qgrid">${S.testi
    .map(
      (q, i) =>
        `<figure class="qcard ${rv((i % 3) + 1)}"><blockquote>${esc(q.quote)}</blockquote><figcaption>${q.photo_path ? `<img src="${esc(spub(q.photo_path))}" alt="" loading="lazy">` : `<span class="av">${esc(ini(q.name))}</span>`}<span><b>${esc(q.name)}</b><small>${esc(q.role || "")}</small></span></figcaption></figure>`,
    )
    .join("")}</div></div></section>`;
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
    ? `<button class="btn fill" onclick="go('login','${c.id}')">S’inscrire à cette classe</button>`
    : `<button class="btn" disabled>Inscriptions bientôt ouvertes</button>`;
  return `<section class="clhero"><span class="bg" style="background-image:url('${cimg(c, idx)}')"></span><div class="in">
   <button class="back" onclick="go('courses')">← Toutes les classes</button>
   <p class="eb"><b>0${idx + 1}</b> Classe</p><h1 class="dx" style="font-size:clamp(2.2rem,6vw,5rem)">${esc(lab(c.name))}</h1>
   <p class="lead">${ds.length} cours${ds.length > 1 ? `, de ${esc(ds[0].name)} à ${esc(ds[ds.length - 1].name)}` : `: ${esc((ds[0] || {}).name || "")}`}. En direct, avec des praticiens.</p>
   <div class="ctas2"><span class="pill st ${k}" style="align-self:center">${t === "Ouverte" ? "Inscriptions ouvertes" : t}</span>${cta}</div></div></section>
  <section class="s0"><div class="in" style="padding-top:28px;padding-bottom:12px"><div class="facts">
   <div><span>Frais d’inscription</span><b>${FEES(c)}</b></div>
   <div><span>Places restantes</span><b>${open ? left + " / " + cap : "—"}</b></div>
   <div><span>Cours</span><b>${ds.length}</b></div>
   <div><span>Format</span><b>En direct</b></div></div></div></section>
  <section class="s0"><div class="in"><p class="eb"><b>●</b> Le parcours</p><h2>Vos cours, <em>dans l’ordre.</em></h2>
   <div class="tl">${ds
     .map((d, i) => {
       const info = DESC[d.name] || [d.description || "", []],
         fs = S.teachers.filter((x) => x.discipline_id === d.id);
       return `<div class="tli"><span class="tn">${String(i + 1).padStart(2, "0")}</span><div><h3>${esc(d.name)}</h3><p class="mut">${esc(info[0])}</p>${info[1].length ? `<ul class="sm">${info[1].map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}<div class="mono mut" style="font-size:10px;letter-spacing:.2em;margin-top:12px;text-transform:uppercase">Formateur${fs.length > 1 ? "s" : ""}</div>${fs.length ? fs.map((f) => `<span class="tchip">${av(f.photo_path ? pub(f.photo_path) : "", f.full_name)}<span><b>${esc(f.full_name)}</b><small>${esc(f.bio || "")}</small></span></span>`).join("") : "<div class='sm mut' style='margin-top:6px'>À venir</div>"}</div></div>`;
     })
     .join("")}</div></div></section>
  <section class="s1"><div class="in"><p class="eb"><b>●</b> Certificat</p><h2>Comment <em>valider</em> un cours ?</h2>
   <div class="steps"><div class="step"><span class="num">01</span><h3>Présence ≥ ${pr} %</h3><p>Trois appels par séance à cocher. Une absence justifiée compte comme présence.</p></div><div class="step"><span class="num">02</span><h3>Devoirs rendus</h3><p>Tous les devoirs, par lien. Un retard fait perdre des points sur la note.</p></div><div class="step"><span class="num">03</span><h3>Moyenne ≥ ${av2} / 10</h3><p>Le projet final compte plus que les autres devoirs.</p></div><div class="step"><span class="num">04</span><h3>Certificat</h3><p>Quand tous les cours de la classe sont validés. Pas de replay : on suit en direct.</p></div></div>
   <div class="ctas2" style="margin-top:34px">${cta}<button class="btn" onclick="go('about')">Questions fréquentes</button></div></div></section>
  <section class="s0"><div class="in"><p class="eb"><b>●</b> À découvrir aussi</p><h2>Les autres <em>classes.</em></h2><div class="cgrid c${others.length}">${others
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
    : `<span><b>Heartist Academy</b><small>Inscriptions ouvertes</small></span><button class="btn fill" onclick="go('login')">Commencer</button>`;
  document.body.classList.add("hasbar");
}
