/* GOOGLE AGENDA / MEET et RAPPELS WHATSAPP — création des liens Meet, messages de rappel par séance. */

/* --- Google Agenda / Meet --- */
function gTok() {
  try {
    const o = JSON.parse(sessionStorage.getItem("gtok") || "null");
    return o && o.e > Date.now() ? o.t : null;
  } catch (e) {
    return null;
  }
}
async function gMeet(id) {
  let t = gTok();
  if (!t) {
    try {
      sessionStorage.setItem("gback", location.hash || "");
    } catch (e) {}
    toast("Autorisation Google Agenda requise : redirection…");
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: location.origin + location.pathname,
        scopes: "https://www.googleapis.com/auth/calendar.events",
        queryParams: { prompt: "consent", access_type: "online" },
      },
    });
    if (error) toast(error.message);
    return;
  }
  let title, start;
  if (id === "new") {
    title = $("#ns_t").value.trim();
    const h = $("#ns_h").value;
    if (!title || !h) return toast("Renseignez d’abord le titre et la date.");
    start = new Date(h);
  } else {
    const s = T.sessions.find((x) => x.id === id);
    title = s.title;
    start = new Date(s.starts_at);
  }
  const mk = async (name, st) => {
    const r = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=none",
      {
        method: "POST",
        headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" },
        body: JSON.stringify({
          summary: "Heartist Academy · " + name,
          start: { dateTime: st.toISOString() },
          end: { dateTime: new Date(st.getTime() + 3600000).toISOString() },
          conferenceData: {
            createRequest: {
              requestId: crypto.randomUUID(),
              conferenceSolutionKey: { type: "hangoutsMeet" },
            },
          },
        }),
      },
    );
    const j = await r.json();
    if (!r.ok) {
      if (r.status === 401) {
        sessionStorage.removeItem("gtok");
      }
      throw new Error(j.error?.message || "Erreur Google Agenda");
    }
    return j.hangoutLink || "";
  };
  try {
    toast("Création des réunions…");
    const l1 = await mk(title + " (partie 1)", start),
      l2 = await mk(title + " (partie 2)", new Date(start.getTime() + 4200000));
    if (id === "new") {
      $("#ns_1").value = l1;
      $("#ns_2").value = l2;
    } else {
      T.m1 = l1;
      T.m2 = l2;
      render();
    }
    toast("Liens Meet créés et ajoutés à votre agenda Google.");
  } catch (e) {
    toast(e.message);
  }
}
/* --- rappel WhatsApp (envoi manuel en un clic par apprenant) --- */
function waClass(id) {
  const s = T.sessions.find((x) => x.id === id),
    ro = rosterOf(s.discipline_id);
  const msg = `Bonjour, rappel Heartist Academy : ${s.title}, le ${new Date(s.starts_at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} à ${hh(s.starts_at)}. Connectez-vous sur la plateforme pour rejoindre le cours et cocher votre présence.`;
  const d = document.createElement("div");
  d.style.cssText =
    "position:fixed;inset:0;background:#000c;z-index:99;display:flex;align-items:center;justify-content:center;padding:16px";
  d.innerHTML = `<div class="card" style="max-width:480px;width:100%;max-height:80vh;overflow:auto;background:#111"><div class="row sp"><h3>Rappel WhatsApp</h3><button class="btn sq" id="wax">Fermer</button></div><p class="sm mut">Un clic ouvre WhatsApp avec le message prêt à envoyer.</p>${
    ro
      .map((r) => {
        const n = (r.whatsapp || "").replace(/\D/g, "");
        return `<div class="row sp" style="padding:6px 0"><span>${esc(r.full_name)}</span>${n ? `<a class="btn sq fill" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(msg)}">Envoyer</a>` : `<span class="sm mut">pas de numéro</span>`}</div>`;
      })
      .join("") || "<p class='mut'>Aucun apprenant inscrit.</p>"
  }</div>`;
  document.body.appendChild(d);
  d.querySelector("#wax").onclick = () => d.remove();
}
