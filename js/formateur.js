/* ESPACE FORMATEUR — présences en direct, programmation, classe, supports, devoirs, notifications. */

/* ================= ESPACE FORMATEUR ================= */
const T = {
  ready: false,
  loading: false,
  tab: "pres",
  sel: "",
  disc: "",
  hw: "",
  sup: "",
  pm: 10,
  pmsg: "",
  reason: "",
  m1: "",
  m2: "",
  ac: 15,
  cond: {},
  checks: [],
  f: {},
};
const stageOf = (s) => {
  if (!s) return "none";
  if (s.status === "annulee") return "annulee";
  if (s.status === "terminee") return "done";
  if (s.status === "programmee") return "idle";
  if (s.list3_opened_at) return "l3";
  if (s.pause_ends_at) {
    return Date.now() < new Date(s.pause_ends_at).getTime() ? "pause" : "p2";
  }
  return "l1";
};
const SL = {
  idle: "Cours pas encore lancé",
  l1: "Appel d’entrée ouvert",
  pause: "Pause en cours",
  p2: "Partie 2 en cours",
  l3: "Appel de sortie ouvert",
  done: "Séance terminée",
  annulee: "Séance annulée",
};
const clock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};
const hh = (d) =>
  new Date(d).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", "h");
const dayL = (d) =>
  new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const dname = (id) => S.discs.find((d) => d.id === id)?.name || "?";
const pname = (id) => (T.P && T.P[id]?.full_name) || (L.P && L.P[id]?.full_name) || "Apprenant";
const run = async (fn, ok, after) => {
  try {
    const r = await fn();
    if (r && r.error) throw r.error;
    if (ok) toast(ok);
    if (after) await after();
  } catch (e) {
    toast(e.message || "Erreur");
  }
};
async function loadTeacher() {
  const uid = S.me.id;
  const { data: td } = await sb.from("teacher_disciplines").select("discipline_id").eq("profile_id", uid);
  T.myD = (td || []).map((x) => x.discipline_id);
  if (!T.myD.length) {
    T.ready = true;
    T.sessions = [];
    T.asg = [];
    T.subs = [];
    T.abs = [];
    T.sups = [];
    T.roster = {};
    T.vals = [];
    T.notes = [];
    T.P = {};
    render();
    return;
  }
  const classes = [...new Set(T.myD.map((d) => S.discs.find((x) => x.id === d)?.class_id))].filter(Boolean);
  const [se, as, ab, vl, nt, ...ro] = await Promise.all([
    sb.from("sessions").select("*").in("discipline_id", T.myD).order("starts_at"),
    sb.from("assignments").select("*").in("discipline_id", T.myD).order("created_at", { ascending: false }),
    sb.from("absences").select("*").order("created_at", { ascending: false }),
    sb.from("phase_validations").select("*").in("discipline_id", T.myD),
    sb.from("notifications").select("*").order("created_at", { ascending: false }).limit(50),
    ...classes.map((c) => sb.rpc("class_roster", { p_class: c })),
  ]);
  T.sessions = se.data || [];
  T.asg = as.data || [];
  T.vals = vl.data || [];
  T.notes = nt.data || [];
  const sids = T.sessions.map((x) => x.id);
  T.abs = (ab.data || []).filter((a) => sids.includes(a.session_id));
  T.roster = {};
  classes.forEach((c, i) => (T.roster[c] = ro[i].data || []));
  T.P = {};
  Object.values(T.roster)
    .flat()
    .forEach((r) => (T.P[r.learner_id] = r));
  const aids = T.asg.map((x) => x.id);
  const [su, sp] = await Promise.all([
    aids.length ? sb.from("submissions").select("*").in("assignment_id", aids) : { data: [] },
    sids.length ? sb.from("supports").select("*").in("session_id", sids).order("created_at") : { data: [] },
  ]);
  T.subs = su.data || [];
  T.sups = sp.data || [];
  if (!T.sel || !T.sessions.some((x) => x.id === T.sel)) {
    const live =
      T.sessions.find((x) => x.status === "en_cours") || T.sessions.find((x) => x.status === "programmee");
    T.sel = live?.id || "";
  }
  if (!T.disc || !T.myD.includes(T.disc)) T.disc = T.myD[0];
  T.ready = true;
  await loadChecks();
  render();
}
async function loadChecks() {
  if (!T.sel) {
    T.checks = [];
    return;
  }
  const { data } = await sb.from("attendance_checks").select("*").eq("session_id", T.sel);
  T.checks = data || [];
}
const rosterOf = (disc) => {
  const c = S.discs.find((d) => d.id === disc)?.class_id;
  return (T.roster && T.roster[c]) || [];
};
const TT = [
  ["pres", "Présences"],
  ["prog", "Programmation"],
  ["classe", "Classe"],
  ["sup", "Supports"],
  ["corr", "Devoirs"],
  ["prof", "Profil"],
  ["nt", "Notifications"],
];
function teacherShell() {
  if (!T.ready) {
    if (!T.loading) {
      T.loading = true;
      loadTeacher();
    }
    return `<section class="s1"><div class="in"><p class="mut">Chargement…</p></div></section>`;
  }
  if (!T.myD.length)
    return `<section class="s1"><div class="in"><div class="card" style="max-width:520px;margin:auto"><h2>Espace <em>formateur</em></h2><p class="mut">Aucune discipline ne vous est encore attribuée. L’administration doit vous en attribuer une.</p></div></div></section>`;
  const un = (T.notes || []).filter((x) => !x.read).length;
  const body = { pres: tPres, prog: tProg, classe: tClasse, sup: tSup, corr: tCorr, prof: profileCard, nt: tNotes }[T.tab]();
  return `<section class="s1"><div class="in">${teacherHd()}<div class="tabs">${TT.map(([k, l]) => `<button class="chip ${k === T.tab ? "on" : ""}" onclick="T.tab='${k}';if(T.tab==='classe')loadCond();render()">${l}${k === "nt" && un ? ` (${un})` : ""}</button>`).join("")}</div>${body}</div></section>`;
}
const discOpts = (sel) =>
  T.myD.map((d) => `<option value="${d}" ${d === sel ? "selected" : ""}>${esc(dname(d))}</option>`).join("");
/* --- programmation --- */
function tProg() {
  const up = T.sessions.filter((s) => s.status === "programmee" || s.status === "en_cours"),
    days = {};
  up.forEach((s) => {
    (days[dayL(s.starts_at)] = days[dayL(s.starts_at)] || []).push(s);
  });
  return `<div class="card"><h3>Nouvelle séance</h3><div class="split"><div><label class="f">Discipline</label><select id="ns_d">${discOpts(T.disc)}</select><label class="f">Titre</label><input id="ns_t"><label class="f">Date et heure</label><input id="ns_h" type="datetime-local"></div><div><label class="f">Lien Google Meet, partie 1</label><input id="ns_1" placeholder="https://meet.google.com/…"><label class="f">Lien Google Meet, partie 2 (après la pause)</label><input id="ns_2" placeholder="https://meet.google.com/…"></div></div><p class="sm mut">Meet gratuit coupe à 60 minutes : pour une séance plus longue, créez deux réunions et collez les deux liens.</p><div class="row"><button class="btn sq" onclick="gMeet('new')">Créer les liens Meet avec Google Agenda</button><button class="btn sq fill" onclick="nsAdd()">Programmer</button></div></div>
 ${
   Object.entries(days)
     .map(
       ([d, L]) =>
         `<h3 style="margin-top:18px;text-transform:capitalize">${d}</h3>${L.map((s) => `<div class="card"><div class="row sp"><span><b>${hh(s.starts_at)}</b> · ${esc(s.title)}<br><span class="sm mut">${esc(dname(s.discipline_id))} · ${SL[stageOf(s)]}</span></span>${s.status === "programmee" ? `<span class="row"><input type="datetime-local" id="pp_${s.id}" style="max-width:210px"><button class="btn sq" onclick="nsPost('${s.id}')">Reporter</button><button class="btn sq" onclick="nsCancel('${s.id}')">Annuler</button><button class="btn sq" onclick="waClass('${s.id}')">WhatsApp</button></span>` : `<span class="pill hot">En cours</span>`}</div></div>`).join("")}`,
     )
     .join("") || "<p class='mut'>Aucune séance programmée.</p>"
 }`;
}
function nsAdd() {
  const t = $("#ns_t").value,
    h = $("#ns_h").value;
  if (!t.trim() || !h) return toast("Titre et date obligatoires.");
  T.disc = $("#ns_d").value;
  run(
    () =>
      sb.rpc("create_session", {
        p_disc: T.disc,
        p_title: t,
        p_starts: new Date(h).toISOString(),
        p_meet1: $("#ns_1").value,
        p_meet2: $("#ns_2").value,
      }),
    "Séance programmée.",
    loadTeacher,
  );
}
function nsCancel(id) {
  if (confirm("Annuler cette séance ? Les apprenants seront prévenus."))
    run(() => sb.rpc("cancel_session", { p_session: id }), "Séance annulée.", loadTeacher);
}
function nsPost(id) {
  const v = $("#pp_" + id).value;
  if (!v) return toast("Choisissez la nouvelle date.");
  run(
    () => sb.rpc("postpone_session", { p_session: id, p_starts: new Date(v).toISOString() }),
    "Séance reportée.",
    loadTeacher,
  );
}
/* --- présences --- */
async function selSession(id) {
  T.sel = id;
  const s = T.sessions.find((x) => x.id === id);
  T.m1 = s?.meet_url_1 || "";
  T.m2 = s?.meet_url_2 || "";
  T.ac = s?.auto_close_minutes || 15;
  await loadChecks();
  render();
}
function tPres() {
  const cand = T.sessions
    .filter((s) => s.status !== "annulee")
    .sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at));
  if (!cand.length) return `<p class="mut">Programmez d’abord une séance dans l’onglet Programmation.</p>`;
  const s = T.sessions.find((x) => x.id === T.sel) || cand[0];
  if (T.sel !== s.id) {
    T.sel = s.id;
    T.m1 = s.meet_url_1 || "";
    T.m2 = s.meet_url_2 || "";
    T.ac = s.auto_close_minutes || 15;
    loadChecks();
  }
  const st = stageOf(s),
    ro = rosterOf(s.discipline_id),
    has = (l, id) => T.checks.some((c) => c.session_id === s.id && c.learner_id === id && c.list_no === l);
  const openAt = { 1: s.list1_opened_at, 2: s.list2_opens_at, 3: s.list3_opened_at },
    closed = (l) => openAt[l] && Date.now() > new Date(openAt[l]).getTime() + s.auto_close_minutes * 60000,
    openL = (l) => openAt[l] && Date.now() >= new Date(openAt[l]).getTime() && !closed(l);
  const ctrl =
    st === "idle"
      ? `<div class="split"><div><label class="f">Lien Meet, partie 1</label><input value="${esc(T.m1)}" oninput="T.m1=this.value"><label class="f">Lien Meet, partie 2</label><input value="${esc(T.m2)}" oninput="T.m2=this.value"></div><div><label class="f">Fermeture automatique de chaque appel (minutes)</label><input type="number" min="1" max="60" value="${T.ac}" oninput="T.ac=this.value"><div class="warnb">Meet gratuit coupe à 60 minutes. Au-delà, utilisez la partie 2 après la pause.</div></div></div><div class="row"><button class="btn sq" onclick="gMeet('${s.id}')">Créer les liens Meet avec Google Agenda</button><button class="btn fill" onclick="tStart('${s.id}')">Lancer le cours</button></div>`
      : st === "l1"
        ? `<p class="sm">L’appel d’entrée est ouvert. Quand vous voulez, lancez la pause :</p><div class="row"><input type="number" min="1" max="60" style="max-width:90px" value="${T.pm}" oninput="T.pm=this.value"><span class="sm">minutes</span><input placeholder="Message (facultatif)" value="${esc(T.pmsg)}" oninput="T.pmsg=this.value" style="max-width:260px"><button class="btn fill" onclick="tPause('${s.id}')">Lancer la pause</button></div>`
        : st === "pause"
          ? `<p>Reprise dans</p><div class="timer">${clock(new Date(s.pause_ends_at) - Date.now())}</div><p class="sm mut">L’appel 2 s’ouvre automatiquement à la fin du compte à rebours.</p>`
          : st === "p2"
            ? `<p class="sm">Partie 2 en cours. Ouvrez l’appel de sortie quand vous terminez.</p><button class="btn fill" onclick="tL3('${s.id}')">Ouvrir l’appel de sortie</button>`
            : st === "l3"
              ? `<p class="sm">L’appel de sortie est ouvert.</p><button class="btn fill" onclick="tEnd('${s.id}')">Terminer la séance</button>`
              : `<p class="mut">${SL[st]}.</p>`;
  return `<div class="card"><div class="row sp"><select id="sesel" style="max-width:380px" onchange="selSession(this.value)">${cand.map((x) => `<option value="${x.id}" ${x.id === s.id ? "selected" : ""}>${new Date(x.starts_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} ${hh(x.starts_at)} · ${esc(x.title)}</option>`).join("")}</select><span class="pill ${st === "l1" || st === "p2" || st === "l3" || st === "pause" ? "hot" : ""}">${SL[st]}</span></div>
 <div style="margin-top:12px">${ctrl}</div></div>
 ${st !== "idle" ? `<div class="card"><div class="row sp"><h3>Liste de présence</h3><input placeholder="Motif de coche manuelle (réseau, téléphone…)" value="${esc(T.reason)}" oninput="T.reason=this.value" style="max-width:340px"></div><div class="wrap"><table><tr><th>Apprenant</th><th>1 · Entrée</th><th>2 · Reprise</th><th>3 · Sortie</th></tr>${ro.map((r) => `<tr><td>${esc(r.full_name)}</td>${[1, 2, 3].map((l) => `<td>${has(l, r.learner_id) ? '<span class="pill ok">✓</span>' : `<button class="btn sq" style="padding:3px 10px" ${openAt[l] ? "" : "disabled"} onclick="tManual('${s.id}','${r.learner_id}',${l})">${closed(l) ? "Fermé" : "·"}</button>`}</td>`).join("")}</tr>`).join("") || "<tr><td colspan=4 class='mut'>Aucun apprenant inscrit.</td></tr>"}</table></div><p class="sm mut">Chaque coche manuelle est enregistrée dans le journal avec son motif.</p></div>` : ""}`;
}
async function tStart(id) {
  const m1 = T.m1.trim();
  if (!m1) return toast("Collez au moins le lien Meet de la partie 1.");
  run(
    async () => {
      let r = await sb.rpc("update_session_links", {
        p_session: id,
        p_meet1: T.m1,
        p_meet2: T.m2,
        p_auto: parseInt(T.ac) || 15,
      });
      if (r.error) return r;
      return sb.rpc("start_session", { p_session: id });
    },
    "Cours lancé : les apprenants peuvent cocher leur présence.",
    loadTeacher,
  );
}
function tPause(id) {
  run(
    () => sb.rpc("start_pause", { p_session: id, p_minutes: parseInt(T.pm), p_msg: T.pmsg }),
    "Pause lancée.",
    loadTeacher,
  );
}
function tL3(id) {
  run(() => sb.rpc("open_list3", { p_session: id }), "Appel de sortie ouvert.", loadTeacher);
}
function tEnd(id) {
  if (confirm("Terminer la séance ?"))
    run(() => sb.rpc("end_session", { p_session: id }), "Séance terminée.", loadTeacher);
}
function tManual(sid, lid, l) {
  if (!T.reason.trim()) return toast("Indiquez d’abord le motif de la coche manuelle.");
  run(
    () => sb.rpc("manual_check", { p_session: sid, p_learner: lid, p_list: l, p_reason: T.reason }),
    "Coche enregistrée.",
    async () => {
      await loadChecks();
      render();
    },
  );
}
/* --- classe --- */
async function loadCond() {
  const ro = rosterOf(T.disc);
  T.cond[T.disc] = T.cond[T.disc] || {};
  await Promise.all(
    ro.map(async (r) => {
      const { data } = await sb.rpc("phase_conditions", { p_learner: r.learner_id, p_discipline: T.disc });
      if (data && data[0]) T.cond[T.disc][r.learner_id] = data[0];
    }),
  );
  render();
}
function tClasse() {
  const ro = rosterOf(T.disc),
    cd = T.cond[T.disc] || {},
    val = (id) => T.vals.find((v) => v.learner_id === id && v.discipline_id === T.disc),
    pend = T.abs.filter((a) => a.status === "en_attente");
  return `<div class="row"><select id="cdisc" style="max-width:340px" onchange="T.disc=this.value;loadCond();render()">${discOpts(T.disc)}</select><button class="btn sq" onclick="loadCond()">Actualiser</button></div>
 <div class="card wrap" style="margin-top:12px"><table><tr><th>Apprenant</th><th>Présence</th><th>Devoirs</th><th>Moyenne</th><th>Cours</th><th></th></tr>${
   ro
     .map((r) => {
       const c = cd[r.learner_id],
         v = val(r.learner_id);
       return `<tr><td>${esc(r.full_name)}</td><td>${c ? nm(c.presence) + " %" : "…"}</td><td>${c ? c.submitted + "/" + c.total : "…"}</td><td>${c && c.average != null ? nm(c.average) + "/10" : "—"}</td><td>${v ? (v.outcome === "validee" ? '<span class="pill ok">Validée</span>' : '<span class="pill hot">Non validée · pas de certificat</span>') : c && c.ok ? '<span class="pill">Prête</span>' : '<span class="pill">Conditions manquantes</span>'}</td><td>${v ? "" : `<span class="row"><button class="btn sq fill" ${c && c.ok ? "" : "disabled"} onclick="tVal('${r.learner_id}')">Valider le cours</button><button class="btn sq" onclick="tFail('${r.learner_id}')">Clôturer sans certificat</button></span>`}</td></tr>`;
     })
     .join("") || "<tr><td colspan=6 class='mut'>Aucun apprenant.</td></tr>"
 }</table></div>
 <p class="sm mut">Conditions : présence ≥ 65 %, tous les devoirs rendus, moyenne ≥ 5/10. Un cours non validé n’est ni redoublé ni rattrapé : l’apprenant ne reçoit pas de certificat pour cette classe.</p>
 <h3 style="margin-top:18px">Absences déclarées</h3>${pend.map((a) => `<div class="card row sp"><span><b>${esc(pname(a.learner_id))}</b> · ${esc(T.sessions.find((s) => s.id === a.session_id)?.title || "")}<br><span class="sm mut">${esc(a.reason || "")} ${a.proof_link ? `· <a href="${esc(a.proof_link)}" target="_blank" rel="noopener">justificatif</a>` : ""}</span></span><span class="row"><button class="btn sq fill" onclick="tAbs('${a.id}',true)">Accepter</button><button class="btn sq" onclick="tAbs('${a.id}',false)">Refuser</button></span></div>`).join("") || "<p class='mut sm'>Aucune absence en attente.</p>"}`;
}
function tVal(l) {
  run(
    () => sb.rpc("validate_phase", { p_learner: l, p_discipline: T.disc }),
    "Cours validé.",
    async () => {
      await loadTeacher();
      await loadCond();
    },
  );
}
function tFail(l) {
  if (
    confirm(
      "Clôturer sans certificat ? Cette décision est définitive : pas de redoublement ni de rattrapage.",
    )
  )
    run(
      () => sb.rpc("fail_phase", { p_learner: l, p_discipline: T.disc }),
      "Cours clôturé sans certificat.",
      async () => {
        await loadTeacher();
        await loadCond();
      },
    );
}
function tAbs(id, ok) {
  run(() => sb.rpc("decide_absence", { p_id: id, p_ok: ok }), "Décision enregistrée.", loadTeacher);
}
/* --- supports --- */
function tSup() {
  const ses = T.sessions
    .filter((s) => s.status !== "annulee")
    .sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at));
  if (!ses.length) return "<p class='mut'>Aucune séance.</p>";
  const sid = T.sup && ses.some((s) => s.id === T.sup) ? T.sup : ses[0].id;
  T.sup = sid;
  const L = T.sups.filter((x) => x.session_id === sid);
  return `<select id="supsel" style="max-width:420px" onchange="T.sup=this.value;render()">${ses.map((s) => `<option value="${s.id}" ${s.id === sid ? "selected" : ""}>${new Date(s.starts_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} · ${esc(s.title)}</option>`).join("")}</select>
 <div class="card" style="margin-top:12px"><h3>Ajouter un support</h3><label class="f">Titre</label><input id="su_t"><div class="split"><div><label class="f">Lien (Drive, WeTransfer…)</label><input id="su_l" placeholder="https://…"></div><div><label class="f">ou fichier (max 25 Mo)</label><input id="su_f" type="file"></div></div><button class="btn sq fill" style="margin-top:10px" onclick="supAdd('${sid}')">Ajouter</button><p class="sm mut">Un support n’est visible des apprenants que si vous le publiez.</p></div>
 ${L.map((x) => `<div class="card row sp"><span><b>${esc(x.title)}</b><br><span class="sm mut">${x.file_path ? "Fichier" : esc(x.link || "")}</span></span><span class="row"><button class="btn sq ${x.visible ? "fill" : ""}" onclick="supVis('${x.id}',${!x.visible})">${x.visible ? "Visible ✓" : "Masqué"}</button><button class="btn sq" onclick="supDel('${x.id}')">Supprimer</button></span></div>`).join("") || "<p class='mut sm'>Aucun support pour cette séance.</p>"}`;
}
async function supAdd(sid) {
  const t = $("#su_t").value.trim(),
    l = $("#su_l").value.trim(),
    f = $("#su_f").files[0];
  if (!t || (!l && !f)) return toast("Titre et lien ou fichier obligatoires.");
  if (l && !/^https?:\/\//i.test(l)) return toast("Le lien doit commencer par https://");
  if (f && f.size > 26214400) return toast("Fichier trop lourd (25 Mo maximum).");
  run(
    async () => {
      let fp = null;
      if (f) {
        fp = `${S.me.id}/${sid}/${Date.now()}-${f.name.replace(/[^\w.\-]+/g, "_")}`;
        const u = await sb.storage.from("supports").upload(fp, f);
        if (u.error) return u;
      }
      return sb
        .from("supports")
        .insert({ session_id: sid, title: t, link: l || null, file_path: fp, visible: false });
    },
    "Support ajouté (masqué : publiez-le quand vous voulez).",
    loadTeacher,
  );
}
function supVis(id, v) {
  run(
    () => sb.from("supports").update({ visible: v }).eq("id", id),
    v ? "Support publié." : "Support masqué.",
    loadTeacher,
  );
}
function supDel(id) {
  if (confirm("Supprimer ce support ?"))
    run(() => sb.from("supports").delete().eq("id", id), "Supprimé.", loadTeacher);
}
/* --- devoirs --- */
function tCorr() {
  const A = T.asg.filter((a) => a.discipline_id === T.disc),
    ro = rosterOf(T.disc),
    aid = T.hw && A.some((a) => a.id === T.hw) ? T.hw : A[0]?.id || "",
    a = A.find((x) => x.id === aid),
    subs = T.subs.filter((s) => s.assignment_id === aid);
  T.hw = aid;
  return `<div class="row"><select id="hdisc" style="max-width:340px" onchange="T.disc=this.value;T.hw='';render()">${discOpts(T.disc)}</select></div>
 <div class="card" style="margin-top:12px"><h3>Nouveau devoir</h3><div class="split"><div><label class="f">Titre</label><input id="hw_t"></div><div><label class="f">Date limite</label><input id="hw_d" type="datetime-local"></div></div><label class="row sm" style="margin-top:8px"><input type="checkbox" id="hw_f" style="width:auto">Projet de fin de cours (coefficient ${S.set.final_coef || 3})</label><button class="btn sq fill" style="margin-top:10px" onclick="hwAdd()">Créer le devoir</button></div>
 ${
   A.length
     ? `<label class="f">Devoir à corriger</label><select id="hwsel" style="max-width:420px" onchange="T.hw=this.value;render()">${A.map((x) => `<option value="${x.id}" ${x.id === aid ? "selected" : ""}>${esc(x.title)}${x.is_final ? " (final)" : ""}</option>`).join("")}</select>
 <div class="card" style="margin-top:12px"><p class="sm mut">Échéance : ${a.due_at ? fd(a.due_at) : "—"} · coefficient ${nm(a.coef)} · ${subs.length}/${ro.length} rendus. Pénalité de retard : −0,5 point par jour (maximum −3).</p>${ro
   .map((r) => {
     const s = subs.find((x) => x.learner_id === r.learner_id);
     return `<div class="chk" style="align-items:flex-start;flex-wrap:wrap"><span style="min-width:180px"><b>${esc(r.full_name)}</b><br>${s ? `<a href="${esc(s.link)}" target="_blank" rel="noopener" class="sm">Ouvrir le rendu</a>${s.late_days ? ` <span class="pill hot">${s.late_days} j de retard</span>` : ""}` : '<span class="sm mut">Pas encore rendu</span>'}</span>${s ? `<span class="row"><input id="g_${s.id}" type="number" min="0" max="10" step="0.5" placeholder="/10" value="${s.grade ?? ""}" style="max-width:80px"><input id="fb_${s.id}" placeholder="Retour pour l’apprenant" value="${esc(s.feedback || "")}" style="min-width:240px"><button class="btn sq fill" onclick="hwGrade('${s.id}')">Noter</button></span>` : ""}</div>`;
   })
   .join("")}</div>`
     : `<p class="mut">Aucun devoir pour cette discipline.</p>`
 }`;
}
function hwAdd() {
  const t = $("#hw_t").value,
    d = $("#hw_d").value;
  if (!t.trim()) return toast("Titre obligatoire.");
  run(
    () =>
      sb.rpc("create_assignment", {
        p_disc: T.disc,
        p_title: t,
        p_due: d ? new Date(d).toISOString() : null,
        p_final: $("#hw_f").checked,
      }),
    "Devoir créé.",
    loadTeacher,
  );
}
function hwGrade(id) {
  const g = parseFloat($("#g_" + id).value.replace(",", "."));
  if (isNaN(g)) return toast("Saisissez une note entre 0 et 10.");
  run(
    () => sb.rpc("grade_submission", { p_id: id, p_grade: g, p_feedback: $("#fb_" + id).value }),
    "Note enregistrée.",
    loadTeacher,
  );
}
async function markRead(list) {
  const ids = list.filter((x) => !x.read).map((x) => x.id);
  if (ids.length) {
    await sb.from("notifications").update({ read: true }).in("id", ids);
    list.forEach((x) => (x.read = true));
  }
}
function tNotes() {
  const n = T.notes;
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

function teacherHd() {
  const up = T.sessions.filter((s) => s.status === "programmee" && new Date(s.starts_at) > Date.now()),
    live = T.sessions.filter((s) => s.status === "en_cours").length,
    tg = (T.subs || []).filter((x) => x.grade == null || x.grade === "").length,
    nx = up[0];
  return welcomeHd("Espace formateur", T.myD.map((d) => esc(dname(d))).join(" · "), [
    ["Séances à venir", up.length, nx ? dayL(nx.starts_at) + " · " + hh(nx.starts_at) : "Aucune programmée"],
    ["En direct", live, live ? "Cours lancé" : "Aucun cours lancé"],
    ["Devoirs à corriger", tg, tg ? "Onglet Devoirs" : "Tout est corrigé"],
    ["Disciplines", T.myD.length, "attribuées par l’administration"],
  ]);
}
