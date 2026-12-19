/* PROFIL — modifier son profil (nom, WhatsApp, photo), supprimer son compte ; l'administration peut faire de même pour n'importe quel compte. */
const PF_BUCKET = (role) => (role === "formateur" ? "teacher-photos" : "avatars");
let PF = null; /* photo choisie, pas encore enregistrée : { blob, url } */

/* Supprime tous les fichiers d'un compte (photos, preuve de paiement, supports) — au mieux, sans bloquer. */
async function purgeFiles(uid) {
  for (const b of ["avatars", "proofs", "teacher-photos", "supports"]) {
    try {
      const { data } = await sb.storage.from(b).list(uid, { limit: 200 });
      if (data && data.length) await sb.storage.from(b).remove(data.map((f) => uid + "/" + f.name));
    } catch (e) {}
  }
}
async function pfPick(inp) {
  const f = inp.files[0];
  if (!f) return;
  try {
    const blob = await compress(f, 600);
    PF = { blob, url: URL.createObjectURL(blob) };
    const im = document.getElementById("pf_prev");
    if (im) im.innerHTML = `<img class="wav" style="width:84px;height:84px" src="${PF.url}" alt="">`;
  } catch (e) {
    toast(e.message);
  }
}
/* Envoie la photo choisie et renvoie le nouveau chemin (ou "" s'il n'y en a pas) */
async function pfUpload(uid, role) {
  if (!PF) return "";
  const b = PF_BUCKET(role),
    path = `${uid}/photo-${Date.now()}.jpg`;
  await up(b, path, PF.blob);
  return b + "/" + path;
}
function pfRemoveOld(old) {
  if (!old) return;
  const [b, ...r] = old.split("/");
  sb.storage.from(b).remove([r.join("/")]).catch(() => {});
}

/* ----- Mon profil (apprenant et formateur) ----- */
function profileCard() {
  const m = S.me,
    ap = m.role === "apprenant";
  PF = null;
  return `<div class="card" style="max-width:560px"><h3 style="margin-top:0">Mes informations</h3>
 <div class="row" style="flex-wrap:nowrap;gap:16px;margin-bottom:6px"><span id="pf_prev">${meAvatar()}</span><span><label class="f" style="margin-top:0">Changer la photo de profil</label><input type="file" id="pf_p" accept="image/*" onchange="pfPick(this)"></span></div>
 <label class="f">Nom complet</label><input id="pf_n" value="${esc(m.full_name)}"><label class="f">WhatsApp</label><input id="pf_w" value="${esc(m.whatsapp)}">
 <label class="f">E-mail du compte Google</label><input value="${esc(m.email || "")}" disabled>
 <label class="row sm" style="margin-top:12px"><input type="checkbox" id="pf_r" style="width:auto" ${m.remind_before_class ? "checked" : ""}>Me rappeler les séances avant le début</label>
 <button class="btn sq fill" style="margin-top:12px" onclick="pfSave()">Enregistrer</button></div>
 <div class="card dzone" style="max-width:560px;margin-top:18px"><h3 style="margin-top:0">Supprimer mon compte</h3>
 <p class="sm mut">${ap ? "Votre inscription, vos présences, vos devoirs, vos notes et votre certificat seront effacés définitivement." : "Votre profil formateur et vos supports seront effacés définitivement. Si vous avez déjà des séances enregistrées, contactez l’administration."} Cette action est irréversible.</p>
 <label class="f">Pour confirmer, écrivez SUPPRIMER</label><input id="pf_del" placeholder="SUPPRIMER" autocomplete="off" style="max-width:240px">
 <button class="btn sq" style="margin-top:10px;border-color:var(--red);color:var(--red)" onclick="pfDelete()">Supprimer définitivement mon compte</button></div>`;
}
async function pfSave() {
  const m = S.me,
    n = $("#pf_n").value.trim(),
    w = $("#pf_w").value.trim();
  if (!n || !w) return toast("Le nom et le numéro WhatsApp sont obligatoires.");
  try {
    const patch = { full_name: n, whatsapp: w, remind_before_class: $("#pf_r").checked },
      old = m.photo_path,
      np = await pfUpload(m.id, m.role);
    if (np) patch.photo_path = np;
    const { error } = await sb.from("profiles").update(patch).eq("id", m.id);
    if (error) throw error;
    if (np) pfRemoveOld(old);
    PF = null;
    S.meUrl = "";
    S.meUrlBusy = false;
    await loadMe();
    if (m.role === "formateur") await loadPublic();
    toast("Profil enregistré.");
    render();
  } catch (e) {
    toast(e.message || "Erreur");
  }
}
async function pfDelete(ask) {
  if (ask) {
    if (!confirm("Supprimer définitivement votre compte et toutes vos données ? Cette action est irréversible.")) return;
  } else if ($("#pf_del").value.trim().toUpperCase() !== "SUPPRIMER") return toast("Écrivez SUPPRIMER pour confirmer.");
  const m = S.me;
  try {
    if (m.role === "formateur") {
      const { data } = await sb.from("sessions").select("id").eq("teacher_id", m.id).limit(1);
      if (data && data.length)
        return toast("Vous avez des séances enregistrées : contactez l’administration pour supprimer votre compte.");
    }
    await purgeFiles(m.id);
    const { error } = await sb.rpc("delete_my_account");
    if (error) throw error;
    await logout();
    toast("Votre compte a été supprimé.");
  } catch (e) {
    toast(e.message || "Erreur");
  }
}

/* ----- Administration : modifier / supprimer le compte d'un autre utilisateur ----- */
function apEdit(id) {
  const p = S.adm.P[id];
  if (!p) return;
  PF = null;
  apClose();
  const el = document.createElement("div");
  el.id = "apmod";
  el.className = "modal";
  el.onclick = (e) => {
    if (e.target === el) apClose();
  };
  const u = S.adm.url["p" + id];
  el.innerHTML = `<div class="card" style="max-width:440px"><h3 style="margin-top:0">${p.role === "formateur" ? "Formateur" : "Apprenant"} · modifier le profil</h3>
 <div class="row" style="flex-wrap:nowrap;gap:14px"><span id="pf_prev">${av(u, p.full_name)}</span><span><label class="f" style="margin-top:0">Changer la photo</label><input type="file" id="pf_p" accept="image/*" onchange="pfPick(this)"></span></div>
 <label class="f">Nom complet</label><input id="ap_n" value="${esc(p.full_name)}"><label class="f">WhatsApp</label><input id="ap_w" value="${esc(p.whatsapp)}">
 <p class="sm mut">${esc(p.email || "")}</p>
 <div class="row sp" style="margin-top:14px"><button class="btn sq fill" onclick="apSave('${id}')">Enregistrer</button><button class="btn sq" onclick="apClose()">Fermer</button></div>
 <hr style="border:0;border-top:1px solid var(--b2);margin:18px 0"><button class="btn sq" style="border-color:var(--red);color:var(--red)" onclick="apDelete('${id}')">Supprimer ce compte</button></div>`;
  document.body.appendChild(el);
}
function apClose() {
  const e = document.getElementById("apmod");
  if (e) e.remove();
  PF = null;
}
async function apSave(id) {
  const p = S.adm.P[id],
    n = $("#ap_n").value.trim(),
    w = $("#ap_w").value.trim();
  if (!n || !w) return toast("Le nom et le numéro WhatsApp sont obligatoires.");
  try {
    const patch = { full_name: n, whatsapp: w },
      old = p.photo_path,
      np = await pfUpload(id, p.role);
    if (np) patch.photo_path = np;
    const { error } = await sb.from("profiles").update(patch).eq("id", id);
    if (error) throw error;
    if (np) pfRemoveOld(old);
    delete S.adm.url["p" + id];
    apClose();
    toast("Profil enregistré.");
    await loadAdmin();
    await loadPublic();
    render();
  } catch (e) {
    toast(e.message || "Erreur");
  }
}
async function apDelete(id) {
  const p = S.adm.P[id];
  if (!confirm(`Supprimer définitivement le compte de ${p.full_name} ? Toutes ses données seront effacées. Cette action est irréversible.`))
    return;
  try {
    await purgeFiles(id);
    const { error } = await sb.rpc("admin_delete_user", { p_id: id });
    if (error) throw error;
    apClose();
    toast("Compte supprimé.");
    await loadAdmin();
    await loadPublic();
    render();
  } catch (e) {
    toast(e.message || "Erreur");
  }
}
