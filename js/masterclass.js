/* MASTERCLASSES — page publique (réserver sa place, Google Agenda) et onglet Administration
   (planification, inscrits, base de contacts, e-mails préparés dans Gmail). */

const SITE_URL = "https://tonymwema1.github.io/heartist-academy/";
const MC_TZ = "Africa/Lubumbashi"; // heure de Goma

/* ---------- outils ---------- */
const mcEnd = (m) => new Date(new Date(m.starts_at).getTime() + (m.duration_min || 90) * 60000);
const mcOver = (m) => mcEnd(m) < new Date();
const mcTaken = (id) => (S.mcSeats || {})[id] || 0;
const mcWhen = (m) => {
  const d = new Date(m.starts_at);
  return (
    d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: MC_TZ }) +
    " à " +
    d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: MC_TZ }).replace(":", "h") +
    " (heure de Goma)"
  );
};
function mcModal(html) {
  tmClose();
  const el = document.createElement("div");
  el.id = "tmod";
  el.className = "tmod";
  el.onclick = (e) => {
    if (e.target === el) tmClose();
  };
  el.innerHTML = `<div class="tbox mcbox" role="dialog" aria-modal="true"><button class="tx" onclick="tmClose()" aria-label="Fermer">×</button><div id="mcb">${html}</div></div>`;
  document.body.appendChild(el);
  document.body.style.overflow = "hidden";
}
/* Réservations faites depuis ce navigateur : { idMasterclass: { n: nom, e: e-mail } } */
function mcMine() {
  if (DEMO.on) return (DEMO.mine = DEMO.mine || {});
  try {
    return JSON.parse(localStorage.getItem("hamc") || "{}");
  } catch (e) {
    return {};
  }
}
function mcRemember(id, n, e) {
  const o = mcMine();
  o[id] = { n, e };
  if (DEMO.on) return;
  try {
    localStorage.setItem("hamc", JSON.stringify(o));
  } catch (x) {}
}
function gcalUrl(m, link) {
  const z = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const det = [
    m.description,
    m.speaker && "Intervenant : " + m.speaker,
    link ? "Lien Google Meet : " + link : "Le lien Google Meet vous sera envoyé par e-mail.",
    SITE_URL + "#master",
  ];
  return (
    "https://calendar.google.com/calendar/render?" +
    new URLSearchParams({
      action: "TEMPLATE",
      text: "Masterclass Heartist Academy · " + m.title,
      dates: z(m.starts_at) + "/" + z(mcEnd(m)),
      details: det.filter(Boolean).join("\n\n"),
      location: link || "En ligne",
      ctz: MC_TZ,
    })
  );
}

/* ---------- page publique ---------- */
function master() {
  const up = S.mcs.filter((m) => !mcOver(m)),
    pa = S.mcs.filter(mcOver).reverse(),
    mine = mcMine();
  const dt = (m) => {
    const d = new Date(m.starts_at);
    return `<div class="dt"><b>${d.getDate()}</b><span>${d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "")}</span><small>${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", "h")}</small></div>`;
  };
  const jb = (m) => {
    if (mine[m.id]) return `<button class="btn sq" onclick="mcAgain('${m.id}')">✓ Ma réservation</button>`;
    if (m.capacity && mcTaken(m.id) >= m.capacity) return `<button class="btn sq" disabled>Complet</button>`;
    return `<button class="btn sq fill" onclick="mcBook('${m.id}')">Réserver ma place</button>`;
  };
  const left = (m) => {
    const n = m.capacity ? Math.max(0, m.capacity - mcTaken(m.id)) : 0;
    return n ? ` · ${n} place${n > 1 ? "s" : ""} restante${n > 1 ? "s" : ""}` : "";
  };
  return `<section class="s1"><div class="in"><p class="eb">Rencontres</p><h2><em>Master</em>classes</h2><p class="lead">Sessions thématiques avec des professionnels, ouvertes au public. Réservez votre place et ajoutez la rencontre à votre Google Agenda.</p>
 <p class="eb" style="margin-top:44px"><b>01</b> À venir</p>${up.map((m) => `<div class="mc">${dt(m)}<div><h3>${esc(m.title)}</h3><span class="mut">${esc(m.speaker || "Intervenant à confirmer")}${left(m)}</span>${m.description ? `<p class="sm mut mcd">${esc(m.description)}</p>` : ""}</div>${jb(m)}</div>`).join("") || "<p class='mut'>Aucune masterclass programmée pour le moment.</p>"}
 <p class="eb" style="margin-top:44px"><b>02</b> Déjà réalisées</p>${pa.map((m) => `<div class="mc past">${dt(m)}<div><h3>${esc(m.title)}</h3><span class="mut">${esc(m.speaker || "")}</span></div><span class="pill">Terminée</span></div>`).join("") || "<p class='mut sm'>Aucune pour le moment.</p>"}</div></section>`;
}
function mcBook(id) {
  const m = S.mcs.find((x) => x.id === id);
  if (!m) return;
  const p = S.me || {};
  mcModal(`<p class="eb">Réserver ma place</p><h3>${esc(m.title)}</h3><p class="sm mut">${esc(mcWhen(m))}</p>
 <form onsubmit="mcSend(event,'${m.id}')"><label class="f" for="rv_n">Nom complet</label><input id="rv_n" required minlength="2" maxlength="120" autocomplete="name" value="${esc(p.full_name || "")}"><label class="f" for="rv_e">Adresse e-mail</label><input id="rv_e" type="email" required maxlength="200" autocomplete="email" value="${esc(p.email || "")}">
 <label class="mcchk"><input type="checkbox" id="rv_c"><span>Me prévenir par e-mail des prochaines masterclasses</span></label>
 <p class="mcerr" id="rv_x" role="alert"></p><button class="btn fill" id="rv_b">Réserver ma place</button>
 <p class="sm mut">Votre e-mail sert à gérer cette réservation. <a href="#legal" onclick="tmClose();go('legal');return false">Confidentialité</a></p></form>`);
  $(p.full_name ? "#rv_b" : "#rv_n").focus();
}
async function mcReserve(id, n, e, notify) {
  const { data, error } = await sb.rpc("reserve_masterclass", { p_id: id, p_name: n, p_email: e, p_notify: notify });
  if (error) throw error;
  mcRemember(id, n, e);
  if (!data.already) (S.mcSeats = S.mcSeats || {})[id] = mcTaken(id) + 1;
  return data;
}
async function mcSend(ev, id) {
  ev.preventDefault();
  const b = $("#rv_b"),
    n = $("#rv_n").value.trim(),
    e = $("#rv_e").value.trim().toLowerCase();
  b.disabled = true;
  $("#rv_x").textContent = "";
  try {
    const r = await mcReserve(id, n, e, $("#rv_c").checked);
    render();
    if ($("#rv_b") === b) mcDone(id, r.link, e);
  } catch (x) {
    $("#rv_x").textContent = x.message || "La réservation n’a pas abouti. Réessayez.";
    b.disabled = false;
  }
}
async function mcAgain(id) {
  const me = mcMine()[id];
  try {
    const r = await mcReserve(id, me.n, me.e, false);
    mcDone(id, r.link, me.e);
  } catch (x) {
    toast(x.message || "Réservation introuvable.");
  }
}
function mcDone(id, link, e) {
  const m = S.mcs.find((x) => x.id === id),
    ok = /^https:\/\//i.test(link || "");
  mcModal(`<p class="eb">Place réservée</p><h3>${esc(m.title)}</h3><p class="sm mut">${esc(mcWhen(m))}<br>Réservé avec ${esc(e)}</p>
 <p>${ok ? "Ajoutez la rencontre à votre agenda : le lien Google Meet y est déjà." : "Ajoutez la rencontre à votre agenda. Le lien Google Meet sera disponible ici et envoyé par e-mail avant le début."}</p>
 <div class="row"><a class="btn fill" target="_blank" rel="noopener" href="${esc(gcalUrl(m, ok ? link : ""))}">Ajouter à Google Agenda</a>${ok ? `<a class="btn" target="_blank" rel="noopener" href="${esc(link)}">Ouvrir Google Meet</a>` : ""}</div>`);
}

/* ---------- administration ---------- */
const mcRegs = (id) => (S.adm.reg || []).filter((r) => r.masterclass_id === id);
/* Une ligne par e-mail ; ok = a accepté de recevoir les annonces */
function mcContacts() {
  const by = {};
  (S.adm.reg || []).forEach((r) => {
    const x = (by[r.email] = by[r.email] || { email: r.email, name: r.full_name, n: 0, ok: false, ids: [] });
    x.n++;
    x.ok = x.ok || r.notify;
    x.ids.push(r.masterclass_id);
  });
  return Object.values(by);
}
function adMc() {
  const A = S.adm,
    C = mcContacts(),
    ok = C.filter((c) => c.ok).length,
    up = A.mc.filter((m) => !mcOver(m)),
    pa = A.mc.filter(mcOver).reverse();
  const card = (m) => {
    const n = mcRegs(m.id).length,
      old = mcOver(m);
    return `<div class="card"><div class="row sp"><span><b>${esc(m.title)}</b><br><span class="sm mut">${esc(mcWhen(m))} · ${esc(m.speaker || "Intervenant à confirmer")}</span></span><span class="pill ${n ? "ok" : ""}">${n}${m.capacity ? " / " + m.capacity : ""} inscrit${n > 1 ? "s" : ""}</span></div>${!old && !m.link ? `<div class="warnb">Lien Google Meet manquant : ajoutez-le avec « Modifier ».</div>` : ""}<div class="row" style="margin-top:12px">${n ? `<button class="btn sq" onclick="mcList('${m.id}')">Voir les inscrits</button>` : ""}${old ? "" : `${n ? `<button class="btn sq" onclick="mcMail('${m.id}','rappel')">Écrire aux inscrits</button>` : ""}<button class="btn sq fill" onclick="mcMail('${m.id}','annonce')">Annoncer aux contacts</button><button class="btn sq" onclick="mcForm('${m.id}')">Modifier</button>`}<button class="btn sq" onclick="mcDel('${m.id}')">Supprimer</button></div></div>`;
  };
  return `<div class="row sp" style="margin-bottom:14px"><h3 style="margin:0">À venir</h3><button class="btn sq fill" onclick="mcForm()">Planifier une masterclass</button></div>${up.map(card).join("") || "<p class='mut'>Aucune masterclass à venir.</p>"}
 <div class="row sp" style="margin:26px 0 12px"><span><h3 style="margin:0">Base de contacts</h3><span class="sm mut">${C.length} personne${C.length > 1 ? "s" : ""}, dont ${ok} d’accord pour recevoir les annonces</span></span>${C.length ? `<button class="btn sq" onclick="mcCsv()">Exporter (CSV)</button>` : ""}</div>
 ${C.length ? `<div class="wrap card"><table><tr><th>Nom</th><th>E-mail</th><th>Réservations</th><th>Annonces</th><th></th></tr>${C.map((c) => `<tr><td>${esc(c.name)}</td><td>${esc(c.email)}</td><td>${c.n}</td><td>${c.ok ? '<span class="pill ok">Oui</span>' : '<span class="pill">Non</span>'}</td><td>${c.ok ? `<button class="btn sq" data-e="${esc(c.email)}" onclick="mcStop(this.dataset.e)">Désabonner</button> ` : ""}<button class="btn sq" data-e="${esc(c.email)}" onclick="mcForget(this.dataset.e)">Effacer</button></td></tr>`).join("")}</table></div>` : "<p class='mut'>Les personnes qui réservent une place apparaîtront ici.</p>"}
 <h3 style="margin:26px 0 12px">Déjà réalisées</h3>${pa.map(card).join("") || "<p class='mut sm'>Aucune.</p>"}`;
}
function mcForm(id) {
  const m = S.adm.mc.find((x) => x.id === id) || {};
  const loc = m.starts_at
    ? new Date(new Date(m.starts_at) - new Date(m.starts_at).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
    : "";
  mcModal(`<p class="eb">Masterclass</p><h3>${id ? "Modifier" : "Planifier une masterclass"}</h3><form onsubmit="mcSave(event,'${id || ""}')">
 <label class="f" for="mt">Titre</label><input id="mt" required value="${esc(m.title || "")}"><label class="f" for="ms">Intervenant</label><input id="ms" value="${esc(m.speaker || "")}"><label class="f" for="mx">Présentation (facultatif)</label><textarea id="mx" rows="3">${esc(m.description || "")}</textarea>
 <label class="f" for="md">Date et heure</label><input id="md" type="datetime-local" required value="${loc}"><div class="split"><div><label class="f" for="mu">Durée (minutes)</label><input id="mu" type="number" min="15" max="600" required value="${m.duration_min || 90}"></div><div><label class="f" for="mp">Places (vide = illimité)</label><input id="mp" type="number" min="1" value="${m.capacity || ""}"></div></div>
 <label class="f" for="ml">Lien Google Meet</label><input id="ml" type="url" pattern="https://.*" placeholder="https://meet.google.com/…" value="${esc(m.link || "")}"><p class="mcerr" id="mc_x" role="alert"></p><button class="btn fill" id="mc_b">${id ? "Enregistrer" : "Planifier"}</button></form>`);
}
async function mcSave(ev, id) {
  ev.preventDefault();
  const row = {
    title: $("#mt").value.trim(),
    speaker: $("#ms").value.trim() || null,
    description: $("#mx").value.trim() || null,
    starts_at: new Date($("#md").value).toISOString(),
    duration_min: parseInt($("#mu").value) || 90,
    capacity: parseInt($("#mp").value) || null,
    link: $("#ml").value.trim() || null,
  };
  $("#mc_b").disabled = true;
  const t = sb.from("masterclasses");
  const { error } = await (id ? t.update(row).eq("id", id) : t.insert(row));
  if (error) {
    $("#mc_x").textContent = error.message;
    $("#mc_b").disabled = false;
    return;
  }
  tmClose();
  toast(id ? "Masterclass modifiée." : "Masterclass planifiée.");
  await Promise.all([loadAdmin(), loadPublic()]);
  render();
}
function mcDel(id) {
  if (!confirm("Supprimer cette masterclass ? Les contacts restent dans la base.")) return;
  admRun(() => sb.from("masterclasses").delete().eq("id", id), "Supprimée.")
    .then(loadPublic)
    .then(render);
}
function mcList(id) {
  const m = S.adm.mc.find((x) => x.id === id);
  mcModal(
    `<p class="eb">Inscrits</p><h3>${esc(m.title)}</h3><div class="wrap"><table><tr><th>Nom</th><th>E-mail</th><th>Réservé le</th></tr>${mcRegs(id)
      .map((r) => `<tr><td>${esc(r.full_name)}</td><td>${esc(r.email)}</td><td>${new Date(r.created_at).toLocaleDateString("fr-FR")}</td></tr>`)
      .join("")}</table></div>`,
  );
}
function mcStop(e) {
  admRun(() => sb.from("masterclass_registrations").update({ notify: false }).eq("email", e), "Contact désabonné.");
}
function mcForget(e) {
  if (!confirm("Effacer " + e + " et toutes ses réservations ?")) return;
  admRun(() => sb.from("masterclass_registrations").delete().eq("email", e), "Contact effacé.")
    .then(loadPublic)
    .then(render);
}
function mcCsv() {
  const q = (v) => '"' + String(v).replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""') + '"';
  const rows = [["Nom", "E-mail", "Réservations", "Annonces acceptées"]].concat(
    mcContacts().map((c) => [c.name, c.email, c.n, c.ok ? "oui" : "non"]),
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + rows.map((r) => r.map(q).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "contacts-masterclasses.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
/* Prépare le message dans Gmail, destinataires en copie cachée, par groupes de 50 */
function mcMail(id, kind) {
  const m = S.adm.mc.find((x) => x.id === id),
    an = kind === "annonce";
  const to = an
    ? mcContacts().filter((c) => c.ok && !c.ids.includes(id)).map((c) => c.email)
    : mcRegs(id).map((r) => r.email);
  const su = (an ? "Nouvelle masterclass : " : "Rappel : ") + m.title;
  const body = [
    "Bonjour,",
    an
      ? `Heartist Academy vous invite à sa prochaine masterclass : « ${m.title} »${m.speaker ? ", avec " + m.speaker : ""}.`
      : `Votre place est réservée pour la masterclass « ${m.title} »${m.speaker ? ", avec " + m.speaker : ""}.`,
    "Date : " + mcWhen(m),
    an ? m.description : m.link ? "Lien Google Meet : " + m.link : "",
    an ? "Réservez votre place : " + SITE_URL + "#master" : "",
    "À bientôt,\nHeartist Academy",
    an ? "Vous recevez ce message car vous avez accepté d’être prévenu(e) de nos masterclasses. Répondez STOP pour ne plus en recevoir." : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  const G = [];
  for (let i = 0; i < to.length; i += 50) G.push(to.slice(i, i + 50));
  const url = (g) =>
    "https://mail.google.com/mail/?view=cm&fs=1&bcc=" + encodeURIComponent(g.join(",")) + "&su=" + encodeURIComponent(su) + "&body=" + encodeURIComponent(body);
  mcModal(`<p class="eb">${an ? "Annoncer aux contacts" : "Écrire aux inscrits"}</p><h3>${esc(m.title)}</h3>${
    to.length
      ? `<p class="sm mut">${to.length} destinataire${to.length > 1 ? "s" : ""} en copie cachée. Gmail s’ouvre avec le message prêt : relisez, puis envoyez.</p>${!an && !m.link ? `<div class="warnb">Cette masterclass n’a pas encore de lien Google Meet.</div>` : ""}<pre class="mcpre">${esc(body)}</pre><div class="row">${G.map((g, i) => `<a class="btn fill" target="_blank" rel="noopener" href="${esc(url(g))}">Ouvrir dans Gmail${G.length > 1 ? ` (groupe ${i + 1} / ${G.length})` : ""}</a>`).join("")}</div>`
      : `<p class="mut">${an ? "Aucun contact à prévenir : personne n’a encore accepté les annonces, ou tous sont déjà inscrits." : "Aucun inscrit."}</p>`
  }`);
}
