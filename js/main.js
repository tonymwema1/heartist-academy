/* CHEF D'ORCHESTRE — render() redessine la page ; boot() démarre le site. Chargé en dernier. */

/* ---------- coque du site ---------- */
function render() {
  const L = [
      ["home", th("nav.home")],
      ["courses", th("nav.courses")],
      ["master", th("nav.master")],
      ["about", th("nav.about")],
    ],
    logged = !!S.session;
  $("#nav").innerHTML =
    L.map(
      ([k, l]) =>
        `<a href="#${k}" class="${S.pg === k || (k === "courses" && S.pg === "classe") ? "on" : ""}" onclick="go('${k}');return false">${l}</a>`,
    ).join("") +
    (logged
      ? `<a href="#dash" class="r ${S.pg === "dash" ? "on" : ""}" onclick="go('dash');return false">Mon espace</a><a href="#" onclick="logout();return false">Se déconnecter</a>`
      : `<a href="#login" class="r ${S.pg === "login" ? "on" : ""}" onclick="go('login');return false">${th("nav.login")}</a>`);
  const dk = document.documentElement.dataset.theme === "dark";
  $("#nav").innerHTML +=
    `<button class="tbtn" onclick="toggleTheme()" aria-label="${dk ? "Passer au thème clair" : "Passer au thème sombre"}" title="${dk ? "Thème clair" : "Thème sombre"}">${dk ? "☀" : "☾"}</button>`;
  $("#nav").className = S.menu ? "open" : "";
  $("#burger").setAttribute("aria-expanded", S.menu);
  const act = document.activeElement,
    id = act && act.id,
    pos = act && act.selectionStart;
  $("#app").innerHTML = !S.loaded
    ? `<section class="s1"><div class="in"><p class="mut">Chargement…</p></div></section>`
    : (
        {
          home,
          courses,
          master,
          about,
          legal,
          stop: stopPg,
          demo: demoPg,
          classe: classePg,
          login: loginPg,
          dash,
          signup: () => (S.session ? dash() : loginPg()),
        }[S.pg] || home
      )();
  if (S.prev && S.pg !== "dash") $("#app").insertAdjacentHTML("afterbegin", prevBar());
  if (DEMO.on && S.pg !== "demo") $("#app").insertAdjacentHTML("afterbegin", demoBar());
  $("#foot").innerHTML = footHtml();
  ctaBar();
  if (typeof reveal === "function") requestAnimationFrame(reveal);
  hnavs();
  $("header .brand b").innerHTML = th("br.name");
  if ($("header .blogo").getAttribute("src") !== iurl(tx("br.logo"))) $("header .blogo").src = iurl(tx("br.logo"));
  $("#wa small").innerHTML = th("wa.q") + " ";
  const wa = (S.set.whatsapp || "").replace(/\D/g, "");
  $("#wa").style.display = wa ? "" : "none";
  if (wa) $("#wa").href = "https://wa.me/" + wa;
  let t = $("#toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.className = "toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.textContent = S.toast;
  t.style.display = S.toast ? "" : "none";
  if (id) {
    const e = document.getElementById(id);
    if (e && e !== act) {
      e.focus();
      try {
        e.setSelectionRange(pos, pos);
      } catch (_) {}
    }
  }
}
async function boot() {
  const fromOAuth = location.search.includes("code=") || location.hash.includes("access_token");
  const h = location.hash.replace("#", "");
  if (["home", "courses", "master", "about", "legal", "login", "dash"].includes(h)) S.pg = h;
  if (h.startsWith("stop-")) {
    S.pg = "stop";
    S.cur = h.slice(5);
  }
  if (h.startsWith("classe-")) {
    S.pg = "classe";
    S.cur = h.slice(7);
  }
  try {
    const q = JSON.parse(localStorage.getItem("hapub") || "null");
    if (q) {
      S.classes = q.c;
      S.discs = q.d;
      S.teachers = q.t;
      S.mcs = q.m;
      S.proj = q.p;
      S.set = q.s;
      S.seats = q.k || {};
      S.testi = q.q || [];
      S.txt = q.x || {};
      S.loaded = true;
    }
  } catch (e) {}
  if (h === "demo") {
    await startDemo();
    return;
  }
  render();
  await Promise.all([loadPublic(), loadMe()]);
  if (S.session && (h === "" || h === "login" || fromOAuth)) S.pg = "dash";
  render();
  if (S.me?.role === "admin") loadAdmin();
  sb.auth.onAuthStateChange((ev) => {
    if (ev !== "SIGNED_IN" && ev !== "SIGNED_OUT") return;
    setTimeout(async () => {
      const was = S.me?.id;
      await loadMe();
      if (S.me?.id !== was) {
        T.ready = false;
        T.loading = false;
        L.ready = false;
        L.loading = false;
      }
      if (S.me?.role === "admin" && !S.adm.ready) loadAdmin();
      render();
    }, 0);
  });
}

boot();
