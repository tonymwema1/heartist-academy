/* ÉDITEUR DU SITE (Administration → Site) — formulaires créés à partir de la liste SITE de textes.js.
   Les modifications restent en brouillon (S.adm.dr) jusqu'à « Publier ». */

const cp2 = (x) => JSON.parse(JSON.stringify(x));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const saved = (k) => (S.txt && k in S.txt ? S.txt[k] : FIELD[k][2]);
const draft = (k) => (S.adm.dr && k in S.adm.dr ? S.adm.dr[k] : saved(k));
const nDraft = () => Object.keys(S.adm.dr || {}).length;
function ceSet(k, v) {
  const d = (S.adm.dr = S.adm.dr || {});
  if (same(v, saved(k))) delete d[k];
  else d[k] = v;
  ceBar();
}
function ceBar() {
  const b = document.getElementById("cebar");
  if (b) b.innerHTML = ceBarIn();
}
const ceBarIn = () => {
  const n = nDraft();
  return `<span>${n ? `<b>${n} modification${n > 1 ? "s" : ""} non publiée${n > 1 ? "s" : ""}</b>` : "Tout est publié"}</span><span class="row"><button class="btn sq" onclick="cePrev()">Aperçu</button>${n ? `<button class="btn sq" onclick="ceDrop()">Annuler</button><button class="btn sq fill" id="cepub" onclick="cePub()">Publier</button>` : ""}</span>`;
};
function adSite() {
  const cur = S.adm.sp || "home",
    p = SITE.find((x) => x.id === cur);
  const chips = SITE.map((x) => [x.id, x.t]).concat([["plus", "Projets, témoignages, WhatsApp"]]);
  return `<div class="row cechips">${chips.map(([k, l]) => `<button class="chip ${k === cur ? "on" : ""}" onclick="S.adm.sp='${k}';render()">${l}</button>`).join("")}</div>${
    p
      ? `<p class="sm mut">Ouvrez une section, modifiez, puis publiez. Entourez un mot d’étoiles pour le mettre en rouge : *mot*. Les mots entre accolades, comme {places}, se remplissent tout seuls.</p>${p.s.map(ceSec).join("")}<div id="cebar" class="cebar">${ceBarIn()}</div>`
      : adExtras()
  }`;
}
function ceSec([t, fs], i) {
  const id = (S.adm.sp || "home") + i,
    o = S.adm.op || {};
  return `<details class="card cesec" ${o[id] ? "open" : ""} ontoggle="(S.adm.op=S.adm.op||{})['${id}']=this.open"><summary><b>${esc(t)}</b></summary>${fs.map(ceField).join("")}</details>`;
}
function ceField([k, l, def, ty]) {
  const v = draft(k),
    K = esc(k),
    back = same(v, def) ? "" : `<button class="cerst" data-k="${K}" onclick="ceSet(this.dataset.k,cp2(FIELD[this.dataset.k][2]));render()">Rétablir l’original</button>`;
  if (ty === "on")
    return `<label class="mcchk"><input type="checkbox" data-k="${K}" ${v ? "checked" : ""} onchange="ceSet(this.dataset.k,this.checked)"><span>${l}</span></label>`;
  const head = `<div class="row sp cehd"><label class="f" for="ce:${K}">${esc(l)}</label>${back}</div>`;
  if (ty && ty.cols) return head + ceList(k, v, ty.cols);
  return head + ceIn(`data-k="${K}" id="ce:${K}"`, v, ty);
}
/* un champ ; data-r / data-c présents quand il est dans une liste */
function ceIn(at, v, ty) {
  if (ty === "img" || ty === "logo")
    return `<div class="row ceimg">${v ? `<img class="${ty}" src="${esc(iurl(v))}" alt="">` : ""}<label class="btn sq" style="cursor:pointer">${v ? "Changer l’image" : "Choisir une image"}<input type="file" accept="image/jpeg,image/png,image/webp" hidden ${at} onchange="ceImg(this,'${ty}')"></label></div>`;
  if (ty === "long")
    return `<textarea ${at} rows="${Math.min(12, Math.max(2, Math.ceil(String(v).length / 95) + String(v).split("\n").length - 1))}" oninput="ceIn1(this,this.value)">${esc(v)}</textarea>`;
  return `<input ${at} value="${esc(v)}" oninput="ceIn1(this,this.value)">`;
}
function ceIn1(el, val) {
  const { k, r, c } = el.dataset;
  if (r === undefined) return ceSet(k, val);
  const L = cp2(draft(k));
  L[r][c] = val;
  ceSet(k, L);
}
function ceList(k, L, cols) {
  const K = esc(k);
  return `<div class="celist">${L.map(
    (row, r) =>
      `<div class="cerow"><div class="cefs">${cols.map(([l, ty], c) => `<div>${cols.length > 1 ? `<label class="f" for="ce:${K}:${r}:${c}">${l}</label>` : ""}${ceIn(`data-k="${K}" data-r="${r}" data-c="${c}" id="ce:${K}:${r}:${c}"${cols.length > 1 ? "" : ` aria-label="${l} ${r + 1}"`}`, row[c] ?? "", ty)}</div>`).join("")}</div><div class="cebt" data-k="${K}"><button ${r ? "" : "disabled"} onclick="ceMv(this,${r},-1)" aria-label="Monter">↑</button><button ${r < L.length - 1 ? "" : "disabled"} onclick="ceMv(this,${r},1)" aria-label="Descendre">↓</button><button onclick="ceMv(this,${r},0)" aria-label="Retirer">×</button></div></div>`,
  ).join("")}<button class="btn sq" data-k="${K}" onclick="ceAdd(this.dataset.k)">+ Ajouter</button></div>`;
}
function ceMv(b, r, d) {
  const k = b.parentNode.dataset.k,
    L = cp2(draft(k)),
    [x] = L.splice(r, 1);
  if (d) L.splice(r + d, 0, x);
  ceSet(k, L);
  render();
}
function ceAdd(k) {
  ceSet(k, cp2(draft(k)).concat([FIELD[k][3].cols.map(() => "")]));
  render();
}
/* Réduit l'image ; les logos gardent leur transparence (PNG) */
function ceShrink(f, max, type) {
  return new Promise((res, rej) => {
    const im = new Image(),
      u = URL.createObjectURL(f);
    im.onerror = () => rej(new Error("Image illisible"));
    im.onload = () => {
      const q = Math.min(1, max / Math.max(im.width, im.height)),
        c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(im.width * q));
      c.height = Math.max(1, Math.round(im.height * q));
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      c.toBlob((b) => (b ? res(b) : rej(new Error("Compression impossible"))), type, 0.82);
    };
    im.src = u;
  });
}
async function ceImg(inp, ty) {
  const f = inp.files[0];
  if (!f) return;
  const logo = ty === "logo",
    type = logo ? "image/png" : "image/jpeg",
    path = `content/${crypto.randomUUID()}.${logo ? "png" : "jpg"}`;
  toast("Envoi de l’image…");
  try {
    const b = await ceShrink(f, logo ? 600 : 1920, type);
    const { error } = await sb.storage.from("site").upload(path, b, { contentType: type });
    if (error) throw error;
    ceIn1(inp, path);
    toast("Image prête. Cliquez sur Publier pour la mettre en ligne.");
  } catch (e) {
    toast(e.message || "Erreur d’envoi de l’image");
  }
}
function ceDrop() {
  if (!confirm("Annuler toutes les modifications non publiées ?")) return;
  S.adm.dr = {};
  render();
}
async function cePub() {
  const d = cp2(S.adm.dr || {}),
    ks = Object.keys(d),
    bad = ks.includes("ft.l") && d["ft.l"].find((r) => !/^(https:\/\/|mailto:|tel:)/i.test(r[1]));
  if (bad) return toast("Pied de page : l’adresse du lien « " + bad[0] + " » doit commencer par https://");
  $("#cepub").disabled = true;
  const set = ks.filter((k) => !same(d[k], FIELD[k][2])),
    del = ks.filter((k) => same(d[k], FIELD[k][2]));
  try {
    if (set.length) {
      const { error } = await sb
        .from("site_content")
        .upsert(set.map((k) => ({ key: k, value: d[k], updated_at: new Date().toISOString() })));
      if (error) throw error;
    }
    if (del.length) {
      const { error } = await sb.from("site_content").delete().in("key", del);
      if (error) throw error;
    }
    const files = (o) => JSON.stringify(o).match(/content\/[\w-]+\.(?:jpg|png)/g) || [],
      old = files(ks.map(saved));
    await loadPublic();
    // ce qui a été retapé pendant l'envoi reste en brouillon
    ks.forEach((k) => same(S.adm.dr[k], d[k]) && delete S.adm.dr[k]);
    const keep = files(S.txt),
      gone = old.filter((p) => !keep.includes(p));
    if (gone.length) sb.storage.from("site").remove(gone);
    toast("C’est en ligne.");
  } catch (e) {
    toast(e.message || "La publication n’a pas abouti.");
  }
}
function cePrev() {
  const p = SITE.find((x) => x.id === S.adm.sp) || SITE[0];
  S.prev = true;
  go(p.pg || p.id);
}
const prevBar = () =>
  `<div class="prevbar"><span><b>Aperçu</b> · visible par vous seul${nDraft() ? "" : " (aucune modification en attente)"}</span><button class="btn sq" onclick="go('dash')">Revenir à l’éditeur</button></div>`;
window.addEventListener("beforeunload", (e) => {
  if (nDraft()) e.preventDefault();
});
