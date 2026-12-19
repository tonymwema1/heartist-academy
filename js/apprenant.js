/* ESPACE APPRENANT — cours en direct, devoirs, suivi, parcours / certificat, profil, notifications + rafraîchissement en direct. */

/* ================= ESPACE APPRENANT ================= */
const L = { ready: false, loading: false, tab: "cours", hw: {}, abs: null };
async function loadLearner() {
  const uid = S.me.id,
    cid = S.enr.class_id;
  L.cid = cid;
  L.ds = S.discs.filter((d) => d.class_id === cid).sort((a, b) => a.position - b.position);
  const dids = L.ds.map((d) => d.id);
  const [se, as, ab, vl, ce, nt] = await Promise.all([
    sb.from("sessions").select("*").in("discipline_id", dids).order("starts_at"),
    sb.from("assignments").select("*").in("discipline_id", dids).order("due_at"),
    sb.from("absences").select("*").eq("learner_id", uid),
    sb.from("phase_validations").select("*").eq("learner_id", uid),
    sb.from("certificates").select("*").eq("learner_id", uid).maybeSingle(),
    sb.from("notifications").select("*").order("created_at", { ascending: false }).limit(50),
  ]);
  L.sessions = se.data || [];
  L.asg = as.data || [];
  L.abs = ab.data || [];
  L.vals = vl.data || [];
  L.cert = ce.data;
  L.notes = nt.data || [];
  const sids = L.sessions.map((x) => x.id),
    aids = L.asg.map((x) => x.id);
  const [ck, su, sp, cd] = await Promise.all([
    sids.length
      ? sb.from("attendance_checks").select("*").eq("learner_id", uid).in("session_id", sids)
      : { data: [] },
    aids.length
      ? sb.from("submissions").select("*").eq("learner_id", uid).in("assignment_id", aids)
      : { data: [] },
    sids.length ? sb.from("supports").select("*").in("session_id", sids).order("created_at") : { data: [] },
    Promise.all(dids.map((d) => sb.rpc("phase_conditions", { p_learner: uid, p_discipline: d }))),
  ]);
  L.checks = ck.data || [];
  L.subs = su.data || [];
  L.sups = sp.data || [];
  L.cond = {};
  dids.forEach((d, i) => {
    if (cd[i].data && cd[i].data[0]) L.cond[d] = cd[i].data[0];
  });
  L.ready = true;
  render();
}
async function pollLearner() {
  if (!L.ready || !S.me || S.me.role !== "apprenant") return;
  const sids = L.sessions.map((x) => x.id);
  const [se, ck] = await Promise.all([
    sb
      .from("sessions")
      .select("*")
      .in(
        "discipline_id",
        L.ds.map((d) => d.id),
      )
      .order("starts_at"),
    sids.length
      ? sb.from("attendance_checks").select("*").eq("learner_id", S.me.id).in("session_id", sids)
      : { data: [] },
  ]);
  if (se.data) L.sessions = se.data;
  if (ck.data) L.checks = ck.data;
}
const LT = [
  ["cours", "Cours"],
  ["hw", "Devoirs"],
  ["suivi", "Suivi"],
  ["path", "Parcours"],
  ["prof", "Profil"],
  ["nt", "Notifications"],
];
function learnerShell() {
  if (!L.ready) {
    if (!L.loading) {
      L.loading = true;
      loadLearner();
    }
    return `<section class="s1"><div class="in"><p class="mut">Chargement…</p></div></section>`;
  }
  const un = L.notes.filter((x) => !x.read).length,
    body = { cours: lCours, hw: lHw, suivi: lSuivi, path: lPath, prof: lProf, nt: lNotes }[L.tab]();
  return (
    `<section class="s1"><div class="in">${learnerHd()}<div class="tabs">${LT.map(([k, l]) => `<button class="chip ${k === L.tab ? "on" : ""}" onclick="L.tab='${k}';render()">${l}${k === "nt" && un ? ` (${un})` : ""}</button>`).join("")}</div>${body}</div></section>` +
    (L.cv ? certModal() : "")
  );
}
const myChecks = (sid) => L.checks.filter((c) => c.session_id === sid).map((c) => c.list_no);
function lCours() {
  const live = L.sessions.filter((s) => s.status === "en_cours"),
    up = L.sessions.filter(
      (s) => s.status === "programmee" && new Date(s.starts_at) > Date.now() - 6 * 3600e3,
    );
  const card = (s) => {
    const st = stageOf(s),
      ck = myChecks(s.id),
      oa = { 1: s.list1_opened_at, 2: s.list2_opens_at, 3: s.list3_opened_at },
      win = (l) =>
        oa[l] &&
        Date.now() >= new Date(oa[l]).getTime() &&
        Date.now() <= new Date(oa[l]).getTime() + s.auto_close_minutes * 60000,
      closedL = (l) => oa[l] && Date.now() > new Date(oa[l]).getTime() + s.auto_close_minutes * 60000;
    const btn = (l, t) =>
      ck.includes(l)
        ? `<span class="pill ok">${t} ✓</span>`
        : win(l)
          ? `<button class="btn fill" onclick="doCheck('${s.id}',${l})">${t}</button>`
          : closedL(l)
            ? `<span class="pill">${t} · fermé</span>`
            : `<button class="btn" disabled>${t}</button>`;
    const m = (u, t) =>
      u
        ? `<a class="btn fill" style="text-decoration:none" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`
        : "";
    const sup = L.sups.filter((x) => x.session_id === s.id && x.visible);
    return `<div class="card"><div class="row sp"><span><b>${esc(s.title)}</b><br><span class="sm mut">${esc(dname(s.discipline_id))} · ${dayL(s.starts_at)} ${hh(s.starts_at)}</span></span><span class="pill hot">${SL[st]}</span></div>
  <div class="row" style="margin-top:12px">${m(s.meet_url_1, "Rejoindre Meet · partie 1")}${st !== "l1" && s.meet_url_2 ? m(s.meet_url_2, "Rejoindre Meet · partie 2") : ""}</div>
  ${st === "pause" ? `<p>Reprise dans <b class="timer" style="font-size:24px">${clock(new Date(s.pause_ends_at) - Date.now())}</b>${s.pause_message ? ` · ${esc(s.pause_message)}` : ""}</p>` : ""}
  <div class="row" style="margin-top:12px">${btn(1, "Appel d’entrée")}${btn(2, "Appel de reprise")}${btn(3, "Appel de sortie")}</div><p class="sm mut">Cochez chaque appel quand il s’ouvre ; l’appel de reprise s’ouvre à la fin de la pause. Un appel se ferme automatiquement après ${s.auto_close_minutes} minutes.</p>
  ${sup.length ? `<h3 style="margin-top:12px">Supports</h3>${sup.map((x) => `<div class="chk"><span>${esc(x.title)}</span>${x.link ? `<a class="btn sq" style="text-decoration:none" href="${esc(x.link)}" target="_blank" rel="noopener">Ouvrir</a>` : `<button class="btn sq" onclick="dlSupport('${x.file_path}')">Télécharger</button>`}</div>`).join("")}` : ""}</div>`;
  };
  const mine = L.abs;
  return `${live.length ? `<h3>Cours en direct</h3>${live.map(card).join("")}` : `${emptyBox("◷", "Aucun cours n’est lancé en ce moment", "La présence ne peut être cochée que lorsque le formateur a lancé le cours. Retrouvez vos prochaines séances ci-dessous.")}`}
 <h3 style="margin-top:20px">Prochaines séances</h3>${up.map((s) => `<div class="card row sp"><span><b>${esc(s.title)}</b><br><span class="sm mut">${esc(dname(s.discipline_id))} · ${dayL(s.starts_at)} ${hh(s.starts_at)}</span></span>${mine.some((a) => a.session_id === s.id) ? `<span class="pill">Absence ${mine.find((a) => a.session_id === s.id).status === "validee" ? "acceptée" : mine.find((a) => a.session_id === s.id).status === "refusee" ? "refusée" : "déclarée"}</span>` : `<button class="btn sq" onclick="L.abs_s='${s.id}';L.tab='suivi';render()">Je serai absent</button>`}</div>`).join("") || "<p class='mut sm'>Aucune séance programmée.</p>"}`;
}
async function doCheck(sid, l) {
  try {
    const { error } = await sb.rpc("check_in", { p_session: sid, p_list: l });
    if (error) throw error;
    toast("Présence enregistrée ✓");
    await pollLearner();
    render();
  } catch (e) {
    toast(e.message);
  }
}
async function dlSupport(p) {
  const u = await signed("supports", p);
  if (u) window.open(u, "_blank", "noopener");
  else toast("Fichier indisponible.");
}
function lHw() {
  return (
    L.ds
      .map((d) => {
        const A = L.asg.filter((a) => a.discipline_id === d.id);
        if (!A.length) return "";
        return `<h3 style="margin-top:16px">${esc(d.name)}</h3>${A.map((a) => {
          const s = L.subs.find((x) => x.assignment_id === a.id),
            late = a.due_at && Date.now() > new Date(a.due_at).getTime();
          const pen = s && s.late_days ? Math.min(3, s.late_days * 0.5) : 0;
          return `<div class="card"><div class="row sp"><span><b>${esc(a.title)}</b>${a.is_final ? ' <span class="pill hot">Projet final · coef ' + nm(a.coef) + "</span>" : ""}<br><span class="sm mut">Échéance ${a.due_at ? fd(a.due_at) : "—"}${late && !s ? " · en retard (−0,5 point par jour)" : ""}</span></span><span class="pill ${s ? (s.grade != null ? "ok" : "") : "hot"}">${s ? (s.grade != null ? "Noté" : "Rendu") : "À rendre"}</span></div>
  ${s ? `<p class="sm">Votre lien : <a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.link.slice(0, 60))}</a>${s.late_days ? ` · ${s.late_days} j de retard (−${nm(pen)} pt)` : ""}</p>` : ""}
  ${s && s.grade != null ? `<p><b>${nm(s.grade)}/10</b>${pen ? ` → ${nm(Math.max(0, s.grade - pen))}/10 après pénalité` : ""}</p>${s.feedback ? `<div class="nt ${s.feedback_read ? "" : "n"}">${esc(s.feedback)}</div>${s.feedback_read ? "" : `<button class="btn sq" onclick="hwRead('${s.id}')">Marquer comme lu</button>`}` : ""}` : ""}
  ${!s || s.grade == null ? `<div class="row" style="margin-top:8px"><input id="lk_${a.id}" placeholder="Lien de votre travail (Drive, WeTransfer…)" value="${esc(s?.link || "")}" style="max-width:420px"><button class="btn sq fill" onclick="hwSend('${a.id}')">${s ? "Mettre à jour" : "Rendre"}</button></div>` : ""}</div>`;
        }).join("")}`;
      })
      .join("") || "<p class='mut'>Aucun devoir pour le moment.</p>"
  );
}
async function hwSend(aid) {
  const v = $("#lk_" + aid).value.trim();
  if (!/^https?:\/\//i.test(v)) return toast("Collez un lien complet commençant par https://");
  const ex = L.subs.find((x) => x.assignment_id === aid);
  run(
    () =>
      ex
        ? sb.from("submissions").update({ link: v }).eq("id", ex.id)
        : sb.from("submissions").insert({ assignment_id: aid, learner_id: S.me.id, link: v }),
    "Devoir rendu.",
    loadLearner,
  );
}
function hwRead(id) {
  run(() => sb.from("submissions").update({ feedback_read: true }).eq("id", id), "", loadLearner);
}
function lSuivi() {
  const sel = L.abs_s;
  return `${L.ds
    .map((d) => {
      const c = L.cond[d.id];
      return `<div class="card"><b>${esc(d.name)}</b>${c ? `<div class="row" style="margin-top:6px"><span>Présence <b>${nm(c.presence)} %</b> <span class="sm mut">(minimum 65 %)</span></span><span>Devoirs <b>${c.submitted}/${c.total}</b></span><span>Moyenne <b>${c.average != null ? nm(c.average) + "/10" : "—"}</b> <span class="sm mut">(minimum 5)</span></span></div><div class="bar"><i style="width:${Math.min(100, c.presence)}%"></i></div>` : `<p class="sm mut">Pas encore de données.</p>`}</div>`;
    })
    .join("")}
 <h3 style="margin-top:18px">Historique des séances</h3>${
   L.sessions
     .filter((s) => s.status === "terminee")
     .reverse()
     .map((s) => {
       const ab = L.abs.find((a) => a.session_id === s.id && a.status === "validee"),
         n = myChecks(s.id),
         ck = ab
           ? "Absence justifiée"
           : n.length === 3
             ? "Présent"
             : n.length === 0
               ? "Absent"
               : !n.includes(1) && n.includes(2) && n.includes(3)
                 ? "Retard"
                 : n.includes(1) && n.includes(2) && !n.includes(3)
                   ? "Parti tôt"
                   : "Partiel";
       return `<div class="chk"><span>${esc(s.title)}<br><span class="sm mut">${dayL(s.starts_at)}</span></span><span class="pill ${ck === "Présent" || ck === "Absence justifiée" ? "ok" : ""}">${ck}</span></div>`;
     })
     .join("") || "<p class='mut sm'>Aucune séance terminée.</p>"
 }
 <h3 style="margin-top:18px">Déclarer une absence</h3><div class="card"><label class="f">Séance</label><select id="ab_s"><option value="">Choisir…</option>${L.sessions
   .filter((s) => s.status === "programmee" && !L.abs.some((a) => a.session_id === s.id))
   .map(
     (s) =>
       `<option value="${s.id}" ${s.id === sel ? "selected" : ""}>${dayL(s.starts_at)} · ${esc(s.title)}</option>`,
   )
   .join(
     "",
   )}</select><label class="f">Motif</label><input id="ab_r"><label class="f">Lien d’un justificatif (facultatif)</label><input id="ab_l" placeholder="https://…"><button class="btn sq fill" style="margin-top:10px" onclick="absSend()">Envoyer</button><p class="sm mut">Une absence acceptée par le formateur compte comme une présence.</p></div>
 ${L.abs.map((a) => `<div class="chk"><span>${esc(L.sessions.find((s) => s.id === a.session_id)?.title || "")}</span><span class="pill ${a.status === "validee" ? "ok" : ""}">${a.status === "validee" ? "Acceptée" : a.status === "refusee" ? "Refusée" : "En attente"}</span></div>`).join("")}`;
}
function absSend() {
  const s = $("#ab_s").value,
    r = $("#ab_r").value.trim(),
    l = $("#ab_l").value.trim();
  if (!s || !r) return toast("Choisissez la séance et indiquez le motif.");
  if (l && !/^https?:\/\//i.test(l)) return toast("Le lien doit commencer par https://");
  L.abs_s = "";
  run(
    () =>
      sb.from("absences").insert({ session_id: s, learner_id: S.me.id, reason: r, proof_link: l || null }),
    "Absence déclarée.",
    loadLearner,
  );
}
function lPath() {
  const c = L.cert;
  return `${L.ds
    .map((d, i) => {
      const v = L.vals.find((x) => x.discipline_id === d.id),
        prev = i === 0 || L.vals.some((x) => x.discipline_id === L.ds[i - 1].id && x.outcome === "validee");
      const st = v
        ? v.outcome === "validee"
          ? ["Validée", "ok"]
          : ["Non validée · pas de certificat", "hot"]
        : prev
          ? ["En cours", "hot"]
          : ["À venir", ""];
      return `<div class="card row sp"><span><span class="sm mut">Cours ${i + 1}</span><br><b>${esc(d.name)}</b></span><span class="pill ${st[1]}">${st[0]}</span></div>`;
    })
    .join("")}
 <div class="card"><h3>Certificat</h3>${c && c.status === "delivre" ? `<p>Votre certificat <b>${esc(c.number)}</b> est disponible.</p><button class="btn fill" onclick="L.cv=true;render()">Voir et imprimer</button>` : c ? `<p class="mut">Tous les cours sont validés. Le certificat est en cours de délivrance par l’administration.</p>` : L.vals.some((v) => v.outcome === "non_validee") ? `<p class="mut">Aucun certificat ne sera délivré pour cette classe.</p>` : `<p class="mut">Il est délivré quand tous les cours de la classe sont validés.</p>`}</div>`;
}
/* Certificat : modèle SVG (img/certificat.svg) rempli avec les données de l’apprenant */
const CERT_DOM = [
  ["visual", "aux arts visuels", "l’art et l’expression visuelle"],
  ["cinematic", "aux arts cinématographiques", "l’image en mouvement et la narration"],
  ["sonic", "aux arts sonores", "le son et la création musicale"],
  ["stage", "à la scénographie et à la conception d’environnements", "la scène et l’espace"],
  ["innovation", "à l’innovation et à la direction artistique", "l’innovation et la production créative"],
];
let CERT_TPL = "";
function certDate(d) {
  const x = new Date(d),
    m = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  return `${x.getDate()} ${m[x.getMonth()]} ${x.getFullYear()}`;
}
function certSvg(c) {
  const cname = cn(L.cid),
    key = String(cname).toLowerCase(),
    dm = CERT_DOM.find((d) => key.includes(d[0])) || ["", "à son domaine", "l’art et la création"],
    nom = String(S.me.full_name || "").toUpperCase(),
    v = {
      NAME: nom,
      NAMESIZE: nom.length > 30 ? 13 : nom.length > 22 ? 16 : 20,
      CLS: cname === "Innovation" ? "School of Innovation" : "Class of " + cname,
      DOM: dm[1],
      ART: dm[2],
      DATE: certDate(c.delivered_at),
      LINE: lab(cname) + (L.ds.length ? " : " + L.ds.map((d) => d.name).join(" / ") : ""),
      NUM: c.number || "",
    };
  return CERT_TPL.replace(/\{\{(\w+)\}\}/g, (_, k) => esc(String(v[k] ?? "")));
}
function certModal() {
  const c = L.cert;
  if (!CERT_TPL) {
    fetch("img/certificat.svg?v=1")
      .then((r) => r.text())
      .then((t) => {
        CERT_TPL = t.replace(/<\?xml.*?\?>/, "").replace(/<!--.*?-->/gs, "");
        if (L.cv) render();
      })
      .catch(() => toast("Certificat indisponible pour le moment."));
  }
  return `<div class="modal certov" onclick="L.cv=false;render()"><div class="certbox" onclick="event.stopPropagation()"><div class="certsvg">${CERT_TPL ? certSvg(c) : '<p class="mut" style="padding:40px;text-align:center">Chargement du certificat…</p>'}</div><div class="row certbtn" style="justify-content:center"><button class="btn fill" onclick="window.print()">Imprimer / enregistrer en PDF</button><button class="btn" onclick="L.cv=false;render()">Fermer</button></div></div></div>`;
}
const lProf = () => profileCard();
function lNotes() {
  const n = L.notes;
  setTimeout(() => markRead(n), 1500);
  return (
    n
      .map(
        (x) =>
          `<div class="nt ${x.read ? "" : "n"}"><div class="sm mut">${fd(x.created_at)}</div>${esc(x.message)}</div>`,
      )
      .join("") || "<p class='mut'>Aucune notification.</p>"
  );
}

/* ---- rafraîchissement en direct ---- */
setInterval(async () => {
  if (S.pg !== "dash" || !S.me || document.hidden) return;
  const ae = document.activeElement,
    typing = ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName);
  if (S.me.role === "formateur" && T.ready && T.tab === "pres") {
    if (!typing) {
      await loadChecks();
      const r = await sb.from("sessions").select("*").in("discipline_id", T.myD).order("starts_at");
      if (r.data) T.sessions = r.data;
      render();
    }
  } else if (S.me.role === "apprenant" && L.ready && L.tab === "cours") {
    if (!typing) {
      const t = Date.now();
      if (!window.__lp || t - window.__lp > 5000) {
        window.__lp = t;
        await pollLearner();
      }
      render();
    }
  }
}, 1000);

function learnerHd() {
  const done = L.vals.filter((v) => v.outcome === "validee").length,
    tot = L.ds.length,
    cs = Object.values(L.cond),
    pres = cs.length ? cs.reduce((s, c) => s + Number(c.presence || 0), 0) / cs.length : null,
    avs = cs.filter((c) => c.average != null && c.average !== ""),
    avg = avs.length ? avs.reduce((s, c) => s + Number(c.average), 0) / avs.length : null,
    live = L.sessions.filter((s) => s.status === "en_cours").length,
    next = L.sessions.find((s) => s.status === "programmee" && new Date(s.starts_at) > Date.now());
  const pct = tot ? Math.round((100 * done) / tot) : 0;
  return (
    welcomeHd("Espace apprenant", esc(cn(L.cid)), [
      ["Cours validés", `${done} / ${tot}`, "pour obtenir le certificat"],
      ["Présence", pres == null ? "—" : nm(Math.round(pres)) + " %", "minimum 65 %"],
      ["Moyenne", avg == null ? "—" : nm(avg.toFixed(1)) + " / 10", "minimum 5 / 10"],
      [
        "Prochain cours",
        live ? "En direct" : next ? hh(next.starts_at) : "—",
        live ? "Rendez-vous dans l’onglet Cours" : next ? dayL(next.starts_at) : "Aucun cours programmé",
      ],
    ]) +
    `<div class="cprog" title="Progression vers le certificat"><div class="bar"><i style="width:${pct}%"></i></div><span class="sm mut">Parcours vers le certificat : ${pct} %</span></div>`
  );
}
