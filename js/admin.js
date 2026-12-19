/* ESPACE ADMINISTRATION — tableau de bord, inscriptions, apprenants, formateurs, certificats, masterclasses, classes. */

/* ---------- administration ---------- */
const AT = [
  ["home", "Tableau de bord"],
  ["ins", "Inscriptions"],
  ["ap", "Apprenants"],
  ["fo", "Formateurs"],
  ["cert", "Certificats"],
  ["mc", "Masterclasses"],
  ["cl", "Classes"],
  ["site", "Site"],
];
function adminShell() {
  if (!AT.some((x) => x[0] === S.tab)) S.tab = "home";
  const B = S.adm,
    body = !B.ready
      ? "<p class='mut'>Chargement…</p>"
      : { home: adHome, ins: adIns, ap: adAp, fo: adFo, cert: adCert, mc: adMc, cl: adCl, site: adSite }[
          S.tab
        ]();
  return (
    `<section class="s1"><div class="in">${adminHd()}<div class="tabs">${AT.map(([k, l]) => `<button class="chip ${k === S.tab ? "on" : ""}" onclick="admTab('${k}')">${l}</button>`).join("")}</div>${body}</div></section>` +
    (S.zoom
      ? `<div class="modal" role="dialog" onclick="S.zoom='';render()"><img src="${esc(S.zoom)}" alt="Preuve de paiement agrandie" style="max-width:100%;max-height:90vh;border-radius:10px"></div>`
      : "")
  );
}
function admTab(t) {
  S.tab = t;
  render();
}
async function loadAdmin() {
  const [e, p, tc, td, ce, mc] = await Promise.all([
    sb.from("enrollments").select("*").order("created_at", { ascending: false }),
    sb.from("profiles").select("*").order("created_at", { ascending: false }),
    sb.from("teacher_classes").select("*"),
    sb.from("teacher_disciplines").select("*"),
    sb.from("certificates").select("*").order("delivered_at", { ascending: false, nullsFirst: true }),
    sb.from("masterclasses").select("*").order("starts_at"),
  ]);
  const A = S.adm;
  A.enr = e.data || [];
  A.prof = p.data || [];
  A.tc = tc.data || [];
  A.td = td.data || [];
  A.cert = ce.data || [];
  A.mc = mc.data || [];
  A.P = Object.fromEntries(A.prof.map((x) => [x.id, x]));
  A.url = A.url || {};
  const need = [];
  A.enr
    .filter((x) => x.status === "en_attente" && x.proof_path && !A.url[x.id])
    .forEach((x) => need.push(signed("proofs", x.proof_path).then((u) => (A.url[x.id] = u))));
  A.prof
    .filter((x) => x.photo_path && !A.url["p" + x.id])
    .forEach((x) => {
      const [b, ...r] = x.photo_path.split("/");
      need.push(
        b === "teacher-photos"
          ? Promise.resolve((A.url["p" + x.id] = pub(x.photo_path)))
          : signed(b, r.join("/")).then((u) => (A.url["p" + x.id] = u)),
      );
    });
  await Promise.all(need);
  A.ready = true;
  render();
}
const cn = (id) => S.classes.find((c) => c.id === id)?.name || "?";
function adHome() {
  const A = S.adm,
    pe = A.enr.filter((x) => x.status === "en_attente").length,
    pf = A.prof.filter((x) => x.role === "formateur" && x.status === "en_attente" && x.registered).length,
    cr = A.cert.filter((x) => x.status === "a_confirmer").length;
  return `<div class="grid"><div class="card"><h3>Inscriptions à vérifier</h3><div class="timer">${pe}</div><button class="btn sq" onclick="admTab('ins')">Ouvrir</button></div><div class="card"><h3>Formateurs à valider</h3><div class="timer">${pf}</div><button class="btn sq" onclick="admTab('fo')">Ouvrir</button></div><div class="card"><h3>Certificats à délivrer</h3><div class="timer">${cr}</div><button class="btn sq" onclick="admTab('cert')">Ouvrir</button></div></div><h3 style="margin-top:20px">Remplissage des classes</h3>${S.classes
    .map((c) => {
      const n = A.enr.filter((x) => x.class_id === c.id && x.status === "valide").length;
      return `<div class="card"><div class="row sp"><b>${esc(c.name)}</b><span class="sm mut">${n} / ${c.capacity}</span></div><div class="bar"><i style="width:${Math.min(100, (100 * n) / c.capacity)}%"></i></div></div>`;
    })
    .join("")}`;
}
function adIns() {
  const A = S.adm,
    L = A.enr.filter((x) => x.status === "en_attente" || x.status === "refuse");
  return `<h3>Dossiers à traiter</h3>${
    L.map((e) => {
      const p = A.P[e.learner_id] || {},
        c = S.classes.find((x) => x.id === e.class_id);
      return `<div class="card"><div class="row sp"><span class="row" style="flex-wrap:nowrap">${av(A.url["p" + p.id], p.full_name)}<span><b>${esc(p.full_name)}</b> ${e.resubmitted ? '<span class="pill hot">Renvoyé</span>' : ""} ${e.status === "refuse" ? '<span class="pill">Refusé</span>' : ""}<br><span class="sm mut">${esc(p.email)} · ${esc(p.whatsapp)}</span></span></span><span class="pill">${esc(c?.name || "")} · ${c ? FEES(c) : ""}</span></div>
 ${A.url[e.id] ? `<img class="pr" src="${esc(A.url[e.id])}" alt="Preuve de paiement" onclick="S.zoom=S.adm.url['${e.id}'];render()"> <span class="sm mut">Cliquez pour agrandir</span>` : ""}
 ${e.reject_reason ? `<div class="warnb">Refus : ${esc(e.reject_reason)}</div>` : ""}
 <div class="split"><div><label class="f">Nom</label><input id="n_${e.id}" value="${esc(p.full_name)}"><label class="f">WhatsApp</label><input id="w_${e.id}" value="${esc(p.whatsapp)}"></div><div><label class="f">Montant reçu ($)</label><input id="m_${e.id}" type="number" step="0.5" value="${e.amount_paid ?? e.amount_expected ?? ""}"><label class="f">Note interne</label><input id="i_${e.id}" value="${esc(p.internal_note || "")}"></div></div>
 <div class="row" style="margin-top:10px"><button class="btn sq fill" onclick="insOk('${e.id}',false)">Valider</button><button class="btn sq" onclick="insSave('${e.id}')">Enregistrer les infos</button><input id="r_${e.id}" placeholder="Motif du refus" style="max-width:260px"><button class="btn sq red" onclick="insNo('${e.id}')">Refuser</button></div></div>`;
    }).join("") || "<p class='mut'>Aucun dossier en attente.</p>"
  }`;
}
async function admRun(fn, ok) {
  try {
    const { error } = await fn();
    if (error) throw error;
    if (ok) toast(ok);
    await loadAdmin();
  } catch (e) {
    toast(e.message || "Erreur");
  }
}
function insSave(id) {
  const e = S.adm.enr.find((x) => x.id === id);
  admRun(
    () =>
      sb
        .from("profiles")
        .update({
          full_name: $("#n_" + id).value.trim(),
          whatsapp: $("#w_" + id).value.trim(),
          internal_note: $("#i_" + id).value,
        })
        .eq("id", e.learner_id),
    "Informations enregistrées.",
  );
}
async function insOk(id, force) {
  const v = parseFloat($("#m_" + id).value);
  if (!(v > 0)) return toast("Saisissez le montant reçu.");
  insSave(id);
  const { error } = await sb.rpc("validate_enrollment", { p_id: id, p_paid: v, p_force: force });
  if (error) {
    if (!force && /incomplet|complète/i.test(error.message)) {
      if (confirm(error.message + ". Valider quand même ?")) return insOk(id, true);
      return;
    }
    return toast(error.message);
  }
  toast("Apprenant validé.");
  loadAdmin();
}
function insNo(id) {
  const r = $("#r_" + id).value.trim();
  if (!r) return toast("Indiquez le motif du refus.");
  admRun(() => sb.rpc("reject_enrollment", { p_id: id, p_reason: r }), "Dossier refusé.");
}
function adAp() {
  const A = S.adm,
    q = (A.q || "").toLowerCase(),
    L = A.enr
      .filter((x) => x.status === "valide")
      .filter((e) => !q || (A.P[e.learner_id]?.full_name || "").toLowerCase().includes(q));
  return `<input id="aq" placeholder="Rechercher un apprenant" value="${esc(A.q || "")}" oninput="S.adm.q=this.value;render();this.focus()" style="max-width:300px;margin-bottom:12px"><div class="wrap card"><table><tr><th>Apprenant</th><th>Classe</th><th>WhatsApp</th><th>Payé</th><th>Inscrit le</th><th></th></tr>${
    L.map((e) => {
      const p = A.P[e.learner_id] || {};
      return `<tr><td><span class="row" style="flex-wrap:nowrap">${av(A.url["p" + p.id], p.full_name)} ${esc(p.full_name)}</span></td><td>${esc(cn(e.class_id))}</td><td>${esc(p.whatsapp)}</td><td>${e.amount_paid ?? "—"} $</td><td>${new Date(e.validated_at || e.created_at).toLocaleDateString("fr-FR")}</td><td><button class="btn sq" onclick="apEdit('${p.id}')">Modifier</button></td></tr>`;
    }).join("") || "<tr><td colspan=6 class='mut'>Aucun apprenant validé.</td></tr>"
  }</table></div>`;
}
function adFo() {
  const A = S.adm,
    L = A.prof.filter((x) => x.role === "formateur" && x.registered);
  return (
    L.map((f) => {
      const cls = A.tc.filter((x) => x.profile_id === f.id).map((x) => x.class_id),
        mine = A.td.filter((x) => x.profile_id === f.id).map((x) => x.discipline_id),
        ds = S.discs.filter((d) => cls.includes(d.class_id));
      return `<div class="card"><div class="row sp"><span class="row" style="flex-wrap:nowrap">${av(A.url["p" + f.id], f.full_name)}<span><b>${esc(f.full_name)}</b> <span class="pill ${f.status === "valide" ? "ok" : ""}">${f.status === "valide" ? "Validé" : "En attente"}</span><br><span class="sm mut">${esc(f.email)} · ${esc(f.whatsapp)}</span></span></span><span class="sm mut">${cls.map(cn).map(esc).join(", ")}</span></div>
 <label class="f">Disciplines attribuées</label>${ds.map((d) => `<label class="row sm" style="margin:3px 0"><input type="checkbox" style="width:auto" class="d_${f.id}" value="${d.id}" ${mine.includes(d.id) ? "checked" : ""}>${esc(cn(d.class_id))} · ${esc(d.name)}</label>`).join("")}
 <label class="f">Courte présentation (affichée avec sa photo sur « Quoi apprendre »)</label><textarea id="b_${f.id}" rows="2">${esc(f.bio || "")}</textarea>
 <div class="row" style="margin-top:8px"><button class="btn sq fill" onclick="foOk('${f.id}')">${f.status === "valide" ? "Enregistrer" : "Valider le formateur"}</button><button class="btn sq" onclick="apEdit('${f.id}')">Modifier le profil</button></div></div>`;
    }).join("") || "<p class='mut'>Aucun formateur inscrit.</p>"
  );
}
function foOk(id) {
  const ds = [...document.querySelectorAll(".d_" + id + ":checked")].map((x) => x.value);
  admRun(
    () => sb.rpc("validate_teacher", { p_id: id, p_disciplines: ds, p_bio: $("#b_" + id).value }),
    "Formateur enregistré.",
  )
    .then(loadPublic)
    .then(render);
}
function adCert() {
  const A = S.adm;
  return `<h3>À délivrer</h3>${
    A.cert
      .filter((x) => x.status === "a_confirmer")
      .map(
        (c) =>
          `<div class="card row sp"><span><b>${esc(A.P[c.learner_id]?.full_name)}</b><br><span class="sm mut">${esc(cn(c.class_id))} · moyenne ${c.average != null ? nm(c.average) : "—"}/10</span></span><button class="btn sq fill" onclick="admRun(()=>sb.rpc('deliver_certificate',{p_id:'${c.id}'}),'Certificat délivré.')">Délivrer</button></div>`,
      )
      .join("") || "<p class='mut'>Aucun.</p>"
  }<h3 style="margin-top:20px">Délivrés</h3>${
    A.cert
      .filter((x) => x.status === "delivre")
      .map(
        (c) =>
          `<div class="card row sp"><span><b>${esc(A.P[c.learner_id]?.full_name)}</b><br><span class="sm mut">${esc(cn(c.class_id))}</span></span><span class="pill ok">${esc(c.number)}</span></div>`,
      )
      .join("") || "<p class='mut sm'>Aucun.</p>"
  }`;
}
function adMc() {
  const A = S.adm;
  return `<div class="card"><h3>Nouvelle masterclass</h3><div class="split"><div><label class="f">Titre</label><input id="mt"><label class="f">Intervenant</label><input id="ms"></div><div><label class="f">Date et heure</label><input id="md" type="datetime-local"><label class="f">Lien Google Meet</label><input id="ml" placeholder="https://meet.google.com/…"></div></div><button class="btn sq fill" style="margin-top:10px" onclick="mcAdd()">Ajouter</button></div>${A.mc.map((m) => `<div class="card"><div class="row sp"><span><b>${esc(m.title)}</b><br><span class="sm mut">${fd(m.starts_at)} · ${esc(m.speaker || "")}</span></span><button class="btn sq" onclick="mcDel('${m.id}')">Supprimer</button></div><div class="row" style="margin-top:8px"><input id="l_${m.id}" value="${esc(m.link || "")}" placeholder="Lien Meet" style="max-width:420px"><button class="btn sq" onclick="mcLinkSave('${m.id}')">Enregistrer le lien</button></div></div>`).join("")}`;
}
function mcAdd() {
  const t = $("#mt").value.trim(),
    d = $("#md").value;
  if (!t || !d) return toast("Titre et date obligatoires.");
  admRun(
    () =>
      sb.from("masterclasses").insert({
        title: t,
        speaker: $("#ms").value.trim() || null,
        starts_at: new Date(d).toISOString(),
        link: $("#ml").value.trim() || null,
      }),
    "Masterclass ajoutée.",
  )
    .then(loadPublic)
    .then(render);
}
function mcDel(id) {
  if (!confirm("Supprimer cette masterclass ?")) return;
  admRun(() => sb.from("masterclasses").delete().eq("id", id), "Supprimée.")
    .then(loadPublic)
    .then(render);
}
function mcLinkSave(id) {
  admRun(
    () =>
      sb
        .from("masterclasses")
        .update({ link: $("#l_" + id).value.trim() || null })
        .eq("id", id),
    "Lien enregistré.",
  );
}
function adCl() {
  return S.classes
    .map(
      (c) =>
        `<div class="card"><b>${esc(c.name)}</b><div class="split"><div><label class="f">Statut</label><select id="s_${c.id}">${[
          ["ouverte", "Inscriptions ouvertes"],
          ["fermee", "Fermée (complet)"],
          ["inactive", "Inactive (bientôt)"],
        ]
          .map(([v, l]) => `<option value="${v}" ${c.status === v ? "selected" : ""}>${l}</option>`)
          .join(
            "",
          )}</select></div><div class="row"><div><label class="f">Frais ($)</label><input id="f_${c.id}" type="number" value="${c.fee_usd ?? ""}" style="max-width:110px"></div><div><label class="f">Places</label><input id="c_${c.id}" type="number" value="${c.capacity}" style="max-width:110px"></div></div></div><button class="btn sq fill" style="margin-top:8px" onclick="clSave('${c.id}')">Enregistrer</button></div>`,
    )
    .join("");
}
function clSave(id) {
  const f = $("#f_" + id).value;
  admRun(
    () =>
      sb
        .from("classes")
        .update({
          status: $("#s_" + id).value,
          fee_usd: f === "" ? null : parseFloat(f),
          capacity: parseInt($("#c_" + id).value) || 50,
        })
        .eq("id", id),
    "Classe mise à jour.",
  )
    .then(loadPublic)
    .then(render);
}

function adminHd() {
  const B = S.adm;
  if (!B.ready) return welcomeHd("Administration", "Chargement…", []);
  const pe = B.enr.filter((x) => x.status === "en_attente").length,
    pf = B.prof.filter((x) => x.role === "formateur" && x.status === "en_attente" && x.registered).length,
    cr = B.cert.filter((x) => x.status === "a_confirmer").length,
    ok = B.enr.filter((x) => x.status === "valide").length;
  return welcomeHd("Administration", "Heartist Academy", [
    ["Inscriptions à vérifier", pe, pe ? "Onglet Inscriptions" : "À jour"],
    ["Formateurs à valider", pf, pf ? "Onglet Formateurs" : "À jour"],
    ["Certificats à délivrer", cr, cr ? "Onglet Certificats" : "À jour"],
    ["Apprenants inscrits", ok, "inscriptions validées"],
  ]);
}
