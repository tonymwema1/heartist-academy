/* TOP PROJETS — galerie publique (cartes + visionneuse plein écran) et formulaire d'administration
   (onglet « Site », partie « Projets, témoignages, WhatsApp » : numéro WhatsApp + projets avec images). */

function waSave() {
  admRun(
    () => sb.from("app_settings").upsert({ key: "whatsapp", value: $("#wanum").value.replace(/\D/g, "") }),
    "Numéro enregistré.",
  )
    .then(loadPublic)
    .then(render);
}
/* ===================== Top projets : galerie + admin ===================== */
const spub = (p) => (p ? sb.storage.from("site").getPublicUrl(p).data.publicUrl : "");
const pimgs = (p) => (p.images && p.images.length ? p.images : p.image_path ? [p.image_path] : []);
function pjCard(p, i) {
  const im = pimgs(p);
  return `<button class="pcard ${rv((i % 3) + 1)}" onclick="pjOpen('${p.id}',0)" aria-label="Voir le projet ${esc(p.title)}">${im.length ? `<span class="pim" style="background-image:url('${esc(spub(im[0]))}')"></span>` : `<span class="pim empty"></span>`}${im.length > 1 ? `<span class="pn">${im.length} photos</span>` : ""}<span class="pb">${p.category ? `<small>${esc(p.category)}</small>` : ""}<b>${esc(p.title)}</b>${p.description ? `<em>${esc(p.description)}</em>` : ""}</span></button>`;
}
let GAL = null;
function pjOpen(id, i) {
  const p = S.proj.find((x) => x.id === id);
  if (!p) return;
  const im = pimgs(p);
  if (!im.length) return;
  GAL = { id, i, n: im.length };
  pjDraw();
}
function pjDraw() {
  let el = document.getElementById("gal");
  if (!el) {
    el = document.createElement("div");
    el.id = "gal";
    el.className = "gal";
    el.onclick = (e) => {
      if (e.target === el) pjClose();
    };
    document.body.appendChild(el);
  }
  const p = S.proj.find((x) => x.id === GAL.id),
    im = pimgs(p);
  el.innerHTML = `<button class="gx" onclick="pjClose()" aria-label="Fermer">×</button>${im.length > 1 ? `<button class="gp" onclick="pjNav(-1)" aria-label="Précédente">‹</button><button class="gn" onclick="pjNav(1)" aria-label="Suivante">›</button>` : ""}<figure><img src="${esc(spub(im[GAL.i]))}" alt="${esc(p.title)}"><figcaption><b>${esc(p.title)}</b>${p.category ? ` · ${esc(p.category)}` : ""}<span>${GAL.i + 1} / ${im.length}</span></figcaption></figure>`;
}
function pjNav(d) {
  if (!GAL) return;
  GAL.i = (GAL.i + d + GAL.n) % GAL.n;
  pjDraw();
}
function pjClose() {
  GAL = null;
  const e = document.getElementById("gal");
  if (e) e.remove();
}
document.addEventListener("keydown", (e) => {
  if (!GAL) return;
  if (e.key === "Escape") pjClose();
  if (e.key === "ArrowRight") pjNav(1);
  if (e.key === "ArrowLeft") pjNav(-1);
});
async function pjUpload(files, have) {
  const out = [],
    room = 12 - have;
  if (files.length > room) toast(`Maximum 12 images par projet : ${room} ajoutée(s).`);
  for (const f of [...files].slice(0, Math.max(0, room))) {
    const b = await compress(f, 1600, 0.8),
      path = `projects/${crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2)}.jpg`;
    await up("site", path, b);
    out.push(path);
  }
  return out;
}
function adExtras() {
  return `<div class="card"><h3>Numéro WhatsApp du bouton « Une question ? »</h3><input id="wanum" value="${esc(S.set.whatsapp || "")}" placeholder="243…" style="max-width:260px"><button class="btn sq fill" style="margin-left:8px" onclick="waSave()">Enregistrer</button></div>
<div class="card"><h3>Top projets</h3><p class="sm mut">Ils apparaissent sur la page d’accueil. La première image est la couverture ; cliquer sur un projet ouvre toutes ses photos.</p>
<div class="pform"><label class="f">Titre</label><input id="pt" placeholder="Ex. Court métrage « Kivu »"><label class="f">Catégorie (facultatif)</label><input id="pc" placeholder="Ex. Film · Cinematic Arts"><label class="f">Description</label><textarea id="pd" rows="2" placeholder="Une ou deux phrases"></textarea><label class="f">Images du projet (jusqu’à 12)</label><input id="pimg" type="file" accept="image/*" multiple><div class="row" style="margin-top:12px"><button class="btn sq fill" id="pbtn" onclick="pjAdd()">Publier le projet</button></div></div></div>
${S.proj
  .map((p, i) => {
    const im = pimgs(p);
    return `<div class="card"><div class="row sp"><b>${i + 1}. ${esc(p.title)}</b><span class="row"><button class="btn sq" ${i ? "" : "disabled"} onclick="pjMove('${p.id}',-1)" aria-label="Monter">↑</button><button class="btn sq" ${i < S.proj.length - 1 ? "" : "disabled"} onclick="pjMove('${p.id}',1)" aria-label="Descendre">↓</button><button class="btn sq" onclick="pjDel('${p.id}')">Supprimer</button></span></div>
<div class="pthumbs">${im.map((x, k) => `<div class="pth"><img src="${esc(spub(x))}" alt=""><span>${k ? `<button title="Mettre en couverture" onclick="pjCover('${p.id}',${k})">★</button>` : "<i>Couverture</i>"}<button title="Retirer l’image" onclick="pjImgDel('${p.id}',${k})">×</button></span></div>`).join("") || '<p class="sm mut">Aucune image.</p>'}</div>
<div class="row" style="margin-top:8px"><label class="btn sq" style="cursor:pointer">+ Ajouter des images<input type="file" accept="image/*" multiple hidden onchange="pjImgAdd('${p.id}',this)"></label></div>
<div class="split" style="margin-top:8px"><div><label class="f">Titre</label><input id="et${p.id}" value="${esc(p.title)}"></div><div><label class="f">Catégorie</label><input id="ec${p.id}" value="${esc(p.category || "")}"></div></div><label class="f">Description</label><textarea id="ed${p.id}" rows="2">${esc(p.description || "")}</textarea><div class="row" style="margin-top:8px"><button class="btn sq fill" onclick="pjSave('${p.id}')">Enregistrer les textes</button></div></div>`;
  })
  .join("")}${adTesti()}`;
}
/* ---------- Témoignages (admin) ---------- */
function adTesti() {
  return `<div class="card"><h3>Témoignages</h3><p class="sm mut">Ils apparaissent sur la page d’accueil dès qu’il y en a au moins un. Supprimez l’exemple quand vous avez de vrais témoignages.</p>
<div class="split"><div><label class="f">Nom</label><input id="tn" placeholder="Ex. Aline M."><label class="f">Rôle (facultatif)</label><input id="tr" placeholder="Ex. Apprenante · Visual Arts"><label class="f">Photo de profil (facultatif)</label><input id="tph" type="file" accept="image/*"></div><div><label class="f">Témoignage</label><textarea id="tq" rows="4" placeholder="Une ou deux phrases"></textarea></div></div>
<button class="btn sq fill" style="margin-top:8px" onclick="tsAdd()">Publier le témoignage</button></div>
${S.testi
  .map(
    (t, i) =>
      `<div class="card"><div class="row sp"><b>${i + 1}. ${esc(t.name)}</b><span class="row"><button class="btn sq" ${i ? "" : "disabled"} onclick="tsMove('${t.id}',-1)" aria-label="Monter">↑</button><button class="btn sq" ${i < S.testi.length - 1 ? "" : "disabled"} onclick="tsMove('${t.id}',1)" aria-label="Descendre">↓</button><button class="btn sq" onclick="tsDel('${t.id}')">Supprimer</button></span></div>
<div class="split" style="margin-top:8px"><div><label class="f">Nom</label><input id="tn${t.id}" value="${esc(t.name)}"><label class="f">Rôle</label><input id="tr${t.id}" value="${esc(t.role || "")}"><label class="f">Photo de profil</label><div class="row">${t.photo_path ? `<img class="tphoto" src="${esc(spub(t.photo_path))}" alt="">` : ""}<label class="btn sq" style="cursor:pointer">${t.photo_path ? "Changer la photo" : "Ajouter une photo"}<input type="file" accept="image/*" hidden onchange="tsPhoto('${t.id}',this)"></label>${t.photo_path ? `<button class="btn sq" onclick="tsPhotoDel('${t.id}')">Retirer</button>` : ""}</div></div><div><label class="f">Témoignage</label><textarea id="tq${t.id}" rows="4">${esc(t.quote)}</textarea></div></div>
<button class="btn sq" style="margin-top:8px" onclick="tsSave('${t.id}')">Enregistrer</button></div>`,
  )
  .join("")}`;
}
async function tsRefresh() {
  await loadPublic();
  await loadAdmin();
  render();
}
async function tsAdd() {
  const n = $("#tn").value.trim(),
    q = $("#tq").value.trim();
  if (!n || !q) return toast("Nom et témoignage sont obligatoires.");
  const f = $("#tph").files[0];
  let photo = null;
  if (f)
    try {
      photo = `testimonials/${crypto.randomUUID ? crypto.randomUUID() : Date.now()}.jpg`;
      await up("site", photo, await compress(f, 400, 0.85));
    } catch (e) {
      return toast(e.message || "Erreur d’envoi de la photo");
    }
  await admRun(
    () =>
      sb.from("site_testimonials").insert({
        photo_path: photo,
        name: n,
        role: $("#tr").value.trim() || null,
        quote: q,
        position: S.testi.length + 1,
      }),
    "Témoignage publié.",
  );
  tsRefresh();
}
async function tsSave(id) {
  const n = $("#tn" + id).value.trim(),
    q = $("#tq" + id).value.trim();
  if (!n || !q) return toast("Nom et témoignage sont obligatoires.");
  await admRun(
    () =>
      sb
        .from("site_testimonials")
        .update({ name: n, role: $("#tr" + id).value.trim() || null, quote: q })
        .eq("id", id),
    "Témoignage enregistré.",
  );
  tsRefresh();
}
async function tsPhoto(id, inp) {
  const f = inp.files[0];
  if (!f) return;
  const t = S.testi.find((x) => x.id === id),
    path = `testimonials/${crypto.randomUUID ? crypto.randomUUID() : Date.now()}.jpg`;
  try {
    await up("site", path, await compress(f, 400, 0.85));
  } catch (e) {
    return toast(e.message || "Erreur d’envoi de la photo");
  }
  await admRun(
    () => sb.from("site_testimonials").update({ photo_path: path }).eq("id", id),
    "Photo enregistrée.",
  );
  if (t && t.photo_path)
    try {
      sb.storage.from("site").remove([t.photo_path]);
    } catch (e) {}
  tsRefresh();
}
async function tsPhotoDel(id) {
  const t = S.testi.find((x) => x.id === id);
  await admRun(
    () => sb.from("site_testimonials").update({ photo_path: null }).eq("id", id),
    "Photo retirée.",
  );
  if (t && t.photo_path)
    try {
      sb.storage.from("site").remove([t.photo_path]);
    } catch (e) {}
  tsRefresh();
}
async function tsMove(id, d) {
  const i = S.testi.findIndex((x) => x.id === id),
    j = i + d;
  if (j < 0 || j >= S.testi.length) return;
  const a = S.testi[i],
    b = S.testi[j];
  await sb
    .from("site_testimonials")
    .update({ position: j + 1 })
    .eq("id", a.id);
  await sb
    .from("site_testimonials")
    .update({ position: i + 1 })
    .eq("id", b.id);
  tsRefresh();
}
async function tsDel(id) {
  if (!confirm("Supprimer ce témoignage ?")) return;
  await admRun(() => sb.from("site_testimonials").delete().eq("id", id), "Témoignage supprimé.");
  tsRefresh();
}
async function pjAdd() {
  const t = $("#pt").value.trim();
  if (!t) {
    toast("Donnez un titre au projet.");
    return;
  }
  const files = $("#pimg").files,
    btn = $("#pbtn");
  btn.disabled = true;
  btn.textContent = "Envoi des images…";
  try {
    const imgs = await pjUpload(files, 0),
      { error } = await sb.from("site_projects").insert({
        title: t,
        category: $("#pc").value.trim() || null,
        description: $("#pd").value.trim(),
        images: imgs,
        image_path: imgs[0] || null,
        position: S.proj.length + 1,
      });
    if (error) throw error;
    toast("Projet publié.");
    await loadPublic();
    await loadAdmin();
    render();
  } catch (e) {
    toast(e.message || "Erreur");
    btn.disabled = false;
    btn.textContent = "Publier le projet";
  }
}
async function pjSet(id, patch, ok) {
  const q = Object.assign({}, patch);
  if (q.images) q.image_path = q.images[0] || null;
  try {
    const { error } = await sb.from("site_projects").update(q).eq("id", id);
    if (error) throw error;
    if (ok) toast(ok);
    await loadPublic();
    await loadAdmin();
    render();
  } catch (e) {
    toast(e.message || "Erreur");
  }
}
async function pjImgAdd(id, inp) {
  const p = S.proj.find((x) => x.id === id),
    cur = pimgs(p);
  if (!inp.files.length) return;
  toast("Envoi des images…");
  try {
    const n = await pjUpload(inp.files, cur.length);
    await pjSet(id, { images: cur.concat(n) }, "Images ajoutées.");
  } catch (e) {
    toast(e.message || "Erreur");
  }
}
function pjImgDel(id, k) {
  const p = S.proj.find((x) => x.id === id),
    cur = pimgs(p).slice(),
    [g] = cur.splice(k, 1);
  pjSet(id, { images: cur }, "Image retirée.");
  try {
    sb.storage.from("site").remove([g]);
  } catch (e) {}
}
function pjCover(id, k) {
  const p = S.proj.find((x) => x.id === id),
    cur = pimgs(p).slice(),
    [g] = cur.splice(k, 1);
  cur.unshift(g);
  pjSet(id, { images: cur }, "Couverture changée.");
}
function pjSave(id) {
  pjSet(
    id,
    {
      title: $("#et" + id).value.trim() || "Sans titre",
      category: $("#ec" + id).value.trim() || null,
      description: $("#ed" + id).value.trim(),
    },
    "Enregistré.",
  );
}
async function pjMove(id, d) {
  const i = S.proj.findIndex((x) => x.id === id),
    j = i + d;
  if (j < 0 || j >= S.proj.length) return;
  const a = S.proj[i],
    b = S.proj[j];
  try {
    await sb.from("site_projects").update({ position: b.position }).eq("id", a.id);
    await sb.from("site_projects").update({ position: a.position }).eq("id", b.id);
    await loadPublic();
    await loadAdmin();
    render();
  } catch (e) {
    toast(e.message || "Erreur");
  }
}
function pjDel(id) {
  const p = S.proj.find((x) => x.id === id),
    im = p ? pimgs(p) : [];
  if (!confirm("Supprimer ce projet et ses images ?")) return;
  admRun(() => sb.from("site_projects").delete().eq("id", id), "Projet supprimé.")
    .then(() => {
      if (im.length)
        try {
          sb.storage.from("site").remove(im);
        } catch (e) {}
    })
    .then(loadPublic)
    .then(render);
}
