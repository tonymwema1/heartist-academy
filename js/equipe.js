/* ÉQUIPE (Administration → Équipe) — liste des admins ; seul l'admin principal peut en ajouter ou en retirer.
   Les droits sont vérifiés dans la base (fonctions team_list, team_find, team_add, team_remove). */

const ROLE_FR = { apprenant: "apprenant", formateur: "formateur", admin: "admin" };
function adTeam() {
  const T0 = S.adm.team || [],
    boss = T0.some((x) => x.owner && x.id === S.me.id);
  return `<h3>Admins</h3>${T0.map(
    (x) =>
      `<div class="card row sp"><span><b>${esc(x.full_name || x.email)}</b> ${x.owner ? '<span class="pill ok">Admin principal</span>' : ""}<br><span class="sm mut">${esc(x.email)}${x.added_at && !x.owner ? " · ajouté le " + new Date(x.added_at).toLocaleDateString("fr-FR") : ""}</span></span>${boss && !x.owner ? `<button class="btn sq" onclick="teamDel('${x.id}')">Retirer l’accès</button>` : ""}</div>`,
  ).join("")}${
    boss
      ? `<div class="card" style="margin-top:18px"><h3 style="margin-top:0">Ajouter un admin</h3><p class="sm mut">La personne doit d’abord se connecter une fois sur le site, avec Google ou son e-mail. Elle n’a pas besoin de remplir l’inscription.</p><form class="row" onsubmit="teamFind(event)"><input id="tm_e" type="email" required aria-label="Adresse e-mail" placeholder="Son adresse e-mail" style="max-width:320px"><button class="btn sq fill">Chercher</button></form></div>`
      : `<p class="sm mut">Seul l’admin principal peut ajouter ou retirer un admin.</p>`
  }`;
}
async function teamFind(ev) {
  ev.preventDefault();
  const e = $("#tm_e").value.trim();
  const { data, error } = await sb.rpc("team_find", { p_email: e });
  if (error) return toast(error.message);
  const p = (data || [])[0];
  if (!p)
    return mcModal(`<p class="eb">Ajouter un admin</p><h3>Aucun compte trouvé</h3><p class="mut">${esc(e)} ne s’est pas encore connecté au site. Demandez à cette personne d’ouvrir heartistacademy.com, de se connecter une fois avec cette adresse, puis réessayez.</p>`);
  if (p.role === "admin") return toast("Cette personne est déjà admin.");
  mcModal(`<p class="eb">Ajouter un admin</p><h3>${esc(p.full_name || p.email)}</h3><p class="sm mut">${esc(p.email)}</p>${
    p.registered
      ? `<div class="warnb">Ce compte est inscrit comme ${ROLE_FR[p.role]}. En devenant admin, il perd son espace ${ROLE_FR[p.role]}${p.role === "formateur" ? " et n’apparaît plus parmi les formateurs du site" : ""}. Il le retrouve si vous retirez l’accès.</div>`
      : ""
  }<p>Un admin voit et modifie tout : inscriptions, preuves de paiement, contacts et contenu du site.</p>${
    p.full_name ? "" : `<label class="f" for="tm_n">Son nom complet</label><input id="tm_n" maxlength="120" required>`
  }<p class="mcerr" id="tm_x" role="alert"></p><div class="row"><button class="btn fill" id="tm_b" onclick="teamAdd('${p.id}')">Ajouter comme admin</button><button class="btn" onclick="tmClose()">Annuler</button></div>`);
}
async function teamAdd(id) {
  const n = $("#tm_n") ? $("#tm_n").value.trim() : null;
  $("#tm_b").disabled = true;
  const { error } = await sb.rpc("team_add", { p_id: id, p_name: n });
  if (error) {
    $("#tm_x").textContent = error.message;
    $("#tm_b").disabled = false;
    return;
  }
  tmClose();
  toast("Admin ajouté. Il doit recharger le site pour voir l’administration.");
  await Promise.all([loadAdmin(), loadPublic()]);
  render();
}
function teamDel(id) {
  const x = S.adm.team.find((t) => t.id === id);
  if (!confirm(`Retirer l’accès admin de ${x.full_name || x.email} ? Son compte reste, avec son rôle d’avant.`)) return;
  admRun(() => sb.rpc("team_remove", { p_id: id }), "Accès retiré.")
    .then(loadPublic)
    .then(render);
}
