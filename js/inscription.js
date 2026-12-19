/* INSCRIPTION ET SUIVI DE DOSSIER — formulaire apprenant / formateur, envoi, page d'attente, aiguillage vers l'espace. */

/* ---------- inscription ---------- */
function regForm() {
  const R = S.reg,
    me = S.me,
    c = S.classes.find((x) => x.id === R.cls);
  if (R.n === "" && me) R.n = me.full_name || "";
  const pv = (o) =>
    o
      ? `<div class="row" style="margin-top:6px"><img class="av" src="${o.url}" alt="Aperçu"><span class="sm" style="color:#2fd37c">Photo prête ✓</span></div>`
      : "";
  return `<section class="s1"><div class="in"><div class="card" style="max-width:520px;margin:auto"><h2>Terminer mon <em>inscription</em></h2><p class="sm mut">Connecté avec ${esc(S.session.user.email)}</p><div class="row"><button class="chip ${S.su === "ap" ? "on" : ""}" onclick="S.su='ap';render()">Apprenant</button><button class="chip ${S.su === "fo" ? "on" : ""}" onclick="S.su='fo';render()">Formateur</button></div>
<label class="f">Nom complet</label><input value="${esc(R.n)}" oninput="S.reg.n=this.value"><label class="f">Numéro WhatsApp</label><input value="${esc(R.w)}" inputmode="tel" oninput="S.reg.w=this.value">
<label class="f">Photo de profil (obligatoire, compressée automatiquement)</label><input type="file" accept="image/*" onchange="pickImg(this,'ph')">${pv(R.ph)}
${
  S.su === "ap"
    ? `<label class="f">Classe</label><select onchange="S.reg.cls=this.value;render()"><option value="">Choisir…</option>${S.classes
        .filter((x) => x.status === "ouverte")
        .map((x) => `<option value="${x.id}" ${x.id === R.cls ? "selected" : ""}>${esc(x.name)}</option>`)
        .join(
          "",
        )}</select><h3 style="margin-top:16px">Paiement</h3>${c ? `<p class="sm">Frais : <b>${FEES(c)}</b>. Payez par mobile money, puis ajoutez la photo de la preuve.</p>` : `<p class="sm mut">Choisissez une classe pour voir le montant.</p>`}<label class="f">Photo de la preuve de paiement</label><input type="file" accept="image/*" onchange="pickImg(this,'pf')">${pv(R.pf)}`
    : `<label class="f">Classe(s) où vous souhaitez enseigner</label>${S.classes.map((x) => `<label class="row sm" style="margin:4px 0"><input type="checkbox" style="width:auto" ${R.cl.includes(x.id) ? "checked" : ""} onchange="togCl('${x.id}',this.checked)">${esc(x.name)}</label>`).join("")}<p class="sm mut">Après validation, l’administration vous attribuera vos disciplines.</p>`
}
<label class="row sm" style="margin-top:14px;align-items:flex-start;flex-wrap:nowrap"><input type="checkbox" style="width:auto;margin-top:3px" ${R.acc ? "checked" : ""} onchange="S.reg.acc=this.checked"><span>J’accepte la <a href="#legal" onclick="go('legal');return false">politique de confidentialité</a> et les conditions d’utilisation.</span></label>
<button class="btn fill" style="width:100%;margin-top:16px" ${S.busy ? "disabled" : ""} onclick="sendReg()">${S.busy ? "Envoi…" : "Envoyer"}</button></div></div></section>`;
}
function togCl(id, v) {
  const a = S.reg.cl;
  if (v && !a.includes(id)) a.push(id);
  if (!v) S.reg.cl = a.filter((x) => x !== id);
}
async function up(bucket, path, blob) {
  const { error } = await sb.storage
    .from(bucket)
    .upload(path, blob, { contentType: "image/jpeg", upsert: true });
  if (error) throw error;
}
async function sendReg() {
  const R = S.reg,
    uid = S.session.user.id,
    ap = S.su === "ap";
  if (!R.n.trim() || !R.w.trim() || !R.ph)
    return toast("Complétez vos informations et ajoutez une photo de profil.");
  if (ap && (!R.cls || !R.pf))
    return toast("Choisissez une classe et ajoutez la photo de la preuve de paiement.");
  if (!ap && !R.cl.length) return toast("Choisissez au moins une classe.");
  if (!R.acc) return toast("Acceptez la politique de confidentialité et les conditions.");
  S.busy = true;
  render();
  try {
    const bucket = ap ? "avatars" : "teacher-photos",
      ph = `${uid}/photo.jpg`;
    await up(bucket, ph, R.ph.blob);
    let pf = "";
    if (ap) {
      pf = `${uid}/proof-${Date.now()}.jpg`;
      await up("proofs", pf, R.pf.blob);
    }
    const { error } = await sb.rpc("complete_registration", {
      p_role: ap ? "apprenant" : "formateur",
      p_name: R.n,
      p_whatsapp: R.w,
      p_photo: (ap ? "avatars/" : "teacher-photos/") + ph,
      p_classes: ap ? [R.cls] : R.cl,
      p_proof: pf,
    });
    if (error) throw error;
    await loadMe();
    S.reg = { n: "", w: "", cls: "", cl: [], ph: null, pf: null, acc: false };
    S.pg = "dash";
  } catch (e) {
    toast(e.message || "Erreur d’envoi");
  }
  S.busy = false;
  render();
}
/* ---------- espaces connectés ---------- */
function waiting() {
  const me = S.me,
    ap = me.role === "apprenant",
    rej = (ap && S.enr && S.enr.status === "refuse") || (!ap && me.status === "refuse");
  if (rej)
    return `<section class="s1"><div class="in"><div class="card" style="max-width:520px;margin:auto"><h2>Dossier <em>refusé</em></h2>${S.enr?.reject_reason ? `<div class="warnb">Motif : ${esc(S.enr.reject_reason)}</div>` : ""}<p class="sm mut">Vous pouvez renvoyer une nouvelle preuve de paiement lisible.</p>${ap ? `<input type="file" accept="image/*" id="np"><button class="btn fill" style="margin-top:12px" onclick="resend()">Renvoyer mon dossier</button>` : ""}<p class="sm" style="margin-top:18px"><a href="#" onclick="pfDelete(true);return false" style="color:var(--mut)">Supprimer mon compte</a></p></div></div></section>`;
  return `<section class="s1"><div class="in"><div class="card" style="max-width:480px;margin:auto"><h2>${ap ? "Dossier en <em>vérification</em>" : "Profil en <em>validation</em>"}</h2><p class="mut">Bonjour ${esc(me.full_name)}. ${ap ? "Votre preuve de paiement est en cours de vérification. Vous accéderez à votre tableau de bord dès la validation par l’administration." : "L’administration examine votre profil et vous attribuera vos disciplines après validation."}</p><span class="pill">En attente</span><p class="sm" style="margin-top:18px"><a href="#" onclick="pfDelete(true);return false" style="color:var(--mut)">Supprimer mon compte</a></p></div></div></section>`;
}
async function resend() {
  const f = $("#np").files[0];
  if (!f) return toast("Ajoutez une photo.");
  try {
    const b = await compress(f),
      p = `${S.me.id}/proof-${Date.now()}.jpg`;
    await up("proofs", p, b);
    const { error } = await sb.from("enrollments").update({ proof_path: p }).eq("id", S.enr.id);
    if (error) throw error;
    await loadMe();
    toast("Dossier renvoyé.");
    render();
  } catch (e) {
    toast(e.message);
  }
}
function soon() {
  return `<section class="s1"><div class="in"><div class="card" style="max-width:520px;margin:auto"><h2>${S.me.role === "formateur" ? "Espace <em>formateur</em>" : "Espace <em>apprenant</em>"}</h2><p class="mut">Bonjour ${esc(S.me.full_name)}, votre compte est validé. Vos outils (cours, présences, devoirs, parcours) arrivent dans la prochaine étape de la plateforme.</p></div></div></section>`;
}
function dash() {
  if (!S.session) return loginPg();
  if (!S.me) return `<section class="s1"><div class="in"><p>Chargement…</p></div></section>`;
  if (!S.me.registered) return regForm();
  if (
    (S.me.role !== "admin" && S.me.status !== "valide") ||
    (S.me.role === "apprenant" && S.enr && S.enr.status !== "valide")
  )
    return waiting();
  if (S.me.role === "admin") return adminShell();
  return S.me.role === "formateur" ? teacherShell() : learnerShell();
}
