/* MODE DÉMO (adresse …/#demo) — faux serveur en mémoire avec données fictives : rien n'est enregistré. */

/* ===================== MODE DÉMO (données fictives, rien n'est enregistré) ===================== */
const DEMO = { on: false, db: {}, session: null };
const demoBar = () =>
  `<div style="background:#fff4f4;border-bottom:1px solid #dd333c;color:#7a1a20;padding:9px clamp(16px,4vw,40px);font-size:13px;display:flex;gap:12px;flex-wrap:wrap;justify-content:space-between;align-items:center"><span><b>MODE DÉMO</b> · données fictives, rien n’est enregistré. Rechargez la page pour tout remettre à zéro.</span><a href="#demo" style="color:#dd333c;text-decoration:underline;white-space:nowrap" onclick="go('demo');return false">Changer d’espace</a></div>`;
function demoPg() {
  const c = S.classes.find((x) => x.status === "ouverte") || S.classes[0] || { name: "" };
  const card = (k, t, d) =>
    `<div class="card"><h3>${t}</h3><p class="sm mut">${d}</p><button class="btn fill" onclick="demoAs('${k}')">Essayer cet espace</button></div>`;
  return `<section class="s1"><div class="in"><h2>Essayez la plateforme</h2><p class="mut">Choisissez un espace. Tout est fictif : vous pouvez tout cliquer, valider, noter, lancer un cours. Une fois dans un espace, utilisez « Changer d’espace » (bandeau rouge) pour passer à un autre et voir l’effet de vos actions des deux côtés (par exemple : lancer le cours côté formateur, puis cocher la présence côté apprenant).</p>
 <div class="grid">${card("apprenant", "Espace apprenant", "Cours en direct, trois appels de présence, devoirs et notes, suivi, parcours et certificat.")}${card("formateur", "Espace formateur", "Programmer une séance, lancer le cours, la pause, les appels, les supports, les devoirs et les notes.")}${card("admin", "Administration", "Valider les inscriptions et les paiements, les formateurs, délivrer les certificats, gérer les classes.")}</div>
 <p class="sm mut" style="margin-top:18px">Classe de démonstration : ${esc(c.name)}. Vos remarques sont les bienvenues : notez ce qui vous bloque, ce qui manque, ce qui est confus.</p></div></section>`;
}
function demoSeed() {
  const now = Date.now(),
    I = (x) => new Date(x).toISOString(),
    H = 36e5,
    Dy = 864e5;
  const c1 = S.classes.find((x) => x.status === "ouverte") || S.classes[0],
    ds = S.discs.filter((d) => d.class_id === c1.id).sort((a, b) => a.position - b.position),
    d1 = ds[0].id,
    d2 = (ds[1] || ds[0]).id;
  const P = (id, role, name, extra = {}) =>
    Object.assign(
      {
        id,
        role,
        status: "valide",
        full_name: name,
        email: id + "@demo.heartist",
        whatsapp: "+243970000000",
        photo_path: null,
        bio: null,
        internal_note: null,
        remind_before_class: true,
        created_at: I(now - 30 * Dy),
        registered: true,
      },
      extra,
    );
  const D = (DEMO.db = {});
  D.classes = JSON.parse(JSON.stringify(S.classes));
  D.disciplines = JSON.parse(JSON.stringify(S.discs));
  D.public_teachers = [
    {
      id: "demo-teacher",
      full_name: "Prof. Démo",
      bio: "Formateur de démonstration : praticien du métier, il anime les cours en direct.",
      photo_path: null,
      discipline_id: d1,
    },
  ];
  S.teachers = D.public_teachers;
  S.seats = { [c1.id]: 12 };
  D.masterclasses = JSON.parse(JSON.stringify(S.mcs));
  D.masterclasses.forEach((m) => (m.link = m.link || null));
  D.masterclass_registrations = [];
  D.masterclass_mails = [];
  D.masterclasses.forEach((m) =>
    [["Aline Mukendi", "aline"], ["Jonathan Kasereka", "jonathan"], ["Grace Neema", "grace"]].forEach(([n, e], i) => {
      if (i === 2 && new Date(m.starts_at) > new Date()) return;
      D.masterclass_registrations.push({
        id: m.id + i,
        masterclass_id: m.id,
        full_name: n,
        email: e + "@example.com",
        notify: i !== 1,
        created_at: I(now - Dy),
      });
    }),
  );
  D.site_content = Object.entries(S.txt).map(([key, value]) => ({ key, value: JSON.parse(JSON.stringify(value)) }));
  D.site_testimonials = JSON.parse(JSON.stringify(S.testi || []));
  D.site_projects = JSON.parse(JSON.stringify(S.proj));
  D.app_settings = Object.entries(S.set).map(([key, value]) => ({ key, value }));
  D.profiles = [
    P("demo-admin", "admin", "Admin Démo"),
    P("demo-teacher", "formateur", "Prof. Démo", { bio: "Formateur de démonstration." }),
    P("demo-learner", "apprenant", "Aline Mukendi"),
    P("demo-l2", "apprenant", "Jonathan Kasereka"),
    P("demo-l3", "apprenant", "Grace Neema", { status: "en_attente" }),
    P("demo-t2", "formateur", "Sarah Tshisekedi", { status: "en_attente" }),
  ];
  D.enrollments = [
    {
      id: "e1",
      learner_id: "demo-learner",
      class_id: c1.id,
      status: "valide",
      amount_expected: c1.fee_usd,
      amount_paid: c1.fee_usd,
      proof_path: null,
      reject_reason: null,
      internal_note: null,
      resubmitted: false,
      created_at: I(now - 20 * Dy),
      validated_at: I(now - 19 * Dy),
    },
    {
      id: "e2",
      learner_id: "demo-l2",
      class_id: c1.id,
      status: "valide",
      amount_expected: c1.fee_usd,
      amount_paid: c1.fee_usd,
      created_at: I(now - 20 * Dy),
      validated_at: I(now - 19 * Dy),
    },
    {
      id: "e3",
      learner_id: "demo-l3",
      class_id: c1.id,
      status: "en_attente",
      amount_expected: c1.fee_usd,
      amount_paid: null,
      proof_path: null,
      resubmitted: false,
      created_at: I(now - Dy),
    },
  ];
  D.teacher_classes = [
    { profile_id: "demo-teacher", class_id: c1.id },
    { profile_id: "demo-t2", class_id: c1.id },
  ];
  D.teacher_disciplines = [{ profile_id: "demo-teacher", discipline_id: d1 }];
  D.sessions = [
    {
      id: "s1",
      discipline_id: d1,
      teacher_id: "demo-teacher",
      title: "Typographie 3 : hiérarchie visuelle",
      starts_at: I(now),
      status: "programmee",
      meet_url_1: "https://meet.google.com/demo-heartist",
      meet_url_2: "",
      list1_opened_at: null,
      pause_ends_at: null,
      list2_opens_at: null,
      list3_opened_at: null,
      auto_close_minutes: 15,
      created_at: I(now - Dy),
    },
    {
      id: "s2",
      discipline_id: d1,
      teacher_id: "demo-teacher",
      title: "Typographie 2 : choix des polices",
      starts_at: I(now - Dy),
      status: "terminee",
      meet_url_1: "https://meet.google.com/demo-old",
      list1_opened_at: I(now - Dy),
      pause_ends_at: I(now - Dy + H),
      list2_opens_at: I(now - Dy + H),
      list3_opened_at: I(now - Dy + 2 * H),
      auto_close_minutes: 15,
      ended_at: I(now - Dy + 3 * H),
      created_at: I(now - 3 * Dy),
    },
    {
      id: "s3",
      discipline_id: d1,
      teacher_id: "demo-teacher",
      title: "Illustrator : le tracé vectoriel",
      starts_at: I(now + Dy),
      status: "programmee",
      meet_url_1: "",
      auto_close_minutes: 15,
      created_at: I(now - Dy),
    },
  ];
  D.attendance_checks = [];
  ["demo-learner", "demo-l2"].forEach((l) =>
    [1, 2, 3].forEach((n) =>
      D.attendance_checks.push({
        id: "ck" + l + n,
        session_id: "s2",
        learner_id: l,
        list_no: n,
        checked_at: I(now - Dy + n * H),
        manual: false,
      }),
    ),
  );
  D.assignments = [
    {
      id: "a0",
      discipline_id: d1,
      title: "Exercice 1 : logo d’un artisan",
      due_at: I(now - 2 * Dy),
      coef: 1,
      is_final: false,
      created_at: I(now - 9 * Dy),
    },
    {
      id: "a1",
      discipline_id: d1,
      title: "Affiche typographique",
      due_at: I(now + 3 * Dy),
      coef: 1,
      is_final: false,
      created_at: I(now - Dy),
    },
    {
      id: "a2",
      discipline_id: d1,
      title: "Projet final : identité visuelle complète",
      due_at: I(now + 14 * Dy),
      coef: 3,
      is_final: true,
      created_at: I(now - Dy),
    },
  ];
  D.submissions = [
    {
      id: "sb1",
      assignment_id: "a0",
      learner_id: "demo-learner",
      link: "https://drive.google.com/demo-logo",
      submitted_at: I(now - 3 * Dy),
      late_days: 0,
      grade: 8.5,
      feedback: "Bon travail, très lisible. Travaillez davantage les marges.",
      graded_at: I(now - Dy),
      feedback_read: false,
      published: true,
    },
    {
      id: "sb2",
      assignment_id: "a0",
      learner_id: "demo-l2",
      link: "https://drive.google.com/demo-logo2",
      submitted_at: I(now - 3 * Dy),
      late_days: 0,
      grade: null,
      feedback: null,
      graded_at: null,
      feedback_read: false,
      published: false,
    },
  ];
  D.supports = [
    {
      id: "sp1",
      session_id: "s2",
      title: "Cours : choisir ses polices (lien)",
      link: "https://example.com/typo",
      file_path: null,
      visible: true,
      created_at: I(now - Dy),
    },
    {
      id: "sp2",
      session_id: "s2",
      title: "Exercices (brouillon)",
      link: "https://example.com/exo",
      file_path: null,
      visible: false,
      created_at: I(now - Dy),
    },
  ];
  D.absences = [];
  D.phase_validations = [];
  D.certificates = [
    {
      id: "ce1",
      learner_id: "demo-l2",
      class_id: c1.id,
      average: 7.8,
      status: "a_confirmer",
      number: null,
      delivered_at: null,
    },
  ];
  D.notifications = [
    {
      id: "n1",
      user_id: "demo-learner",
      message: "Bienvenue à Heartist Academy. Votre inscription est validée.",
      read: false,
      created_at: I(now - 19 * Dy),
    },
    {
      id: "n2",
      user_id: "demo-learner",
      message: "Nouveau devoir : Affiche typographique.",
      read: false,
      created_at: I(now - Dy),
    },
  ];
  D.audit_log = [];
  DEMO.c1 = c1.id;
  DEMO.d = [d1, d2];
}
function demoClient() {
  const D = DEMO.db,
    uid = () => "x" + Math.random().toString(36).slice(2, 9),
    me = () => S.me?.id,
    now = () => new Date().toISOString(),
    tbl = (n) => D[n] || (D[n] = []),
    cp = (x) => JSON.parse(JSON.stringify(x));
  const ok = (d) => ({ data: d === undefined ? null : d, error: null }),
    ko = (m) => ({ data: null, error: { message: m } });
  class Q {
    constructor(t) {
      this.t = t;
      this.f = [];
      this.op = "select";
      this.o = null;
      this.sg = 0;
    }
    select() {
      return this;
    }
    eq(c, v) {
      this.f.push((r) => r[c] === v);
      return this;
    }
    in(c, a) {
      this.f.push((r) => a.includes(r[c]));
      return this;
    }
    order(c, o) {
      this.o = [c, o && o.ascending === false ? -1 : 1];
      return this;
    }
    limit() {
      return this;
    }
    single() {
      this.sg = 1;
      return this;
    }
    maybeSingle() {
      this.sg = 2;
      return this;
    }
    insert(p) {
      this.op = "insert";
      this.p = p;
      return this;
    }
    update(p) {
      this.op = "update";
      this.p = p;
      return this;
    }
    upsert(p) {
      this.op = "upsert";
      this.p = p;
      return this;
    }
    delete() {
      this.op = "delete";
      return this;
    }
    then(a, b) {
      return Promise.resolve(this.run()).then(a, b);
    }
    run() {
      const T = tbl(this.t),
        match = (r) => this.f.every((f) => f(r));
      if (this.op === "insert") {
        const L = (Array.isArray(this.p) ? this.p : [this.p]).map((x) =>
          Object.assign(
            { id: uid(), created_at: now() },
            x,
            this.t === "submissions"
              ? {
                  submitted_at: now(),
                  late_days: 0,
                  grade: null,
                  feedback: null,
                  published: false,
                  feedback_read: false,
                }
              : {},
          ),
        );
        T.push(...L);
        return ok(cp(L));
      }
      if (this.op === "upsert") {
        const k = ["app_settings", "site_content"].includes(this.t) ? "key" : "id";
        (Array.isArray(this.p) ? this.p : [this.p]).forEach((x) => {
          const i = T.findIndex((r) => r[k] === x[k]);
          if (i >= 0) Object.assign(T[i], x);
          else T.push(x);
        });
        return ok();
      }
      if (this.op === "update") {
        T.filter(match).forEach((r) => Object.assign(r, this.p));
        return ok();
      }
      if (this.op === "delete") {
        D[this.t] = T.filter((r) => !match(r));
        return ok();
      }
      let R = T.filter(match);
      if (this.o) {
        const [c, d] = this.o;
        R = R.slice().sort((a, b) => (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * d);
      }
      R = cp(R);
      if (this.sg === 1) return R[0] ? ok(R[0]) : ko("Introuvable");
      if (this.sg === 2) return ok(R[0] || null);
      return ok(R);
    }
  }
  const sess = (id) => tbl("sessions").find((s) => s.id === id);
  const R = {
    check_in: (a) => {
      const s = sess(a.p_session);
      if (!s || s.status !== "en_cours") return ko("Le cours n’est pas lancé.");
      const T = tbl("attendance_checks");
      if (!T.some((c) => c.session_id === a.p_session && c.learner_id === me() && c.list_no === a.p_list))
        T.push({
          id: uid(),
          session_id: a.p_session,
          learner_id: me(),
          list_no: a.p_list,
          checked_at: now(),
          manual: false,
        });
      return ok();
    },
    manual_check: (a) => {
      tbl("attendance_checks").push({
        id: uid(),
        session_id: a.p_session,
        learner_id: a.p_learner,
        list_no: a.p_list,
        checked_at: now(),
        manual: true,
        manual_reason: a.p_reason,
      });
      return ok();
    },
    start_session: (a) => {
      const s = sess(a.p_session);
      Object.assign(s, { status: "en_cours", list1_opened_at: now() });
      return ok();
    },
    start_pause: (a) => {
      const s = sess(a.p_session),
        e = new Date(Date.now() + Math.max(1, a.p_minutes || 1) * 60000).toISOString();
      Object.assign(s, { pause_ends_at: e, list2_opens_at: e, pause_message: a.p_msg || null });
      return ok();
    },
    open_list3: (a) => {
      Object.assign(sess(a.p_session), { list3_opened_at: now() });
      return ok();
    },
    end_session: (a) => {
      Object.assign(sess(a.p_session), { status: "terminee", ended_at: now() });
      return ok();
    },
    create_session: (a) => {
      tbl("sessions").push({
        id: uid(),
        discipline_id: a.p_disc,
        teacher_id: me(),
        title: a.p_title,
        starts_at: a.p_starts,
        status: "programmee",
        meet_url_1: a.p_meet1 || "",
        meet_url_2: a.p_meet2 || "",
        auto_close_minutes: 15,
        created_at: now(),
      });
      return ok();
    },
    update_session_links: (a) => {
      Object.assign(sess(a.p_session), {
        meet_url_1: a.p_meet1,
        meet_url_2: a.p_meet2,
        auto_close_minutes: a.p_auto,
      });
      return ok();
    },
    cancel_session: (a) => {
      sess(a.p_session).status = "annulee";
      return ok();
    },
    postpone_session: (a) => {
      sess(a.p_session).starts_at = a.p_starts;
      return ok();
    },
    create_assignment: (a) => {
      tbl("assignments").push({
        id: uid(),
        discipline_id: a.p_disc,
        title: a.p_title,
        due_at: a.p_due,
        coef: a.p_final ? 3 : 1,
        is_final: !!a.p_final,
        created_at: now(),
      });
      return ok();
    },
    grade_submission: (a) => {
      const s = tbl("submissions").find((x) => x.id === a.p_id),
        as = tbl("assignments").find((x) => x.id === s.assignment_id);
      let g = a.p_grade;
      if (s.late_days > 0) g = Math.max(0, g - Math.min(3, 0.5 * s.late_days));
      Object.assign(s, { grade: g, feedback: a.p_feedback, graded_at: now(), published: true });
      return ok();
    },
    decide_absence: (a) => {
      tbl("absences").find((x) => x.id === a.p_id).status = a.p_ok ? "validee" : "refusee";
      return ok();
    },
    validate_phase: (a) => {
      const T = tbl("phase_validations");
      T.push({
        learner_id: a.p_learner,
        discipline_id: a.p_discipline,
        outcome: "validee",
        decided_by: me(),
        decided_at: now(),
      });
      return ok();
    },
    fail_phase: (a) => {
      tbl("phase_validations").push({
        learner_id: a.p_learner,
        discipline_id: a.p_discipline,
        outcome: "non_validee",
        decided_by: me(),
        decided_at: now(),
      });
      return ok();
    },
    phase_conditions: (a) => {
      const as = tbl("assignments").filter((x) => x.discipline_id === a.p_discipline),
        ss = tbl("sessions").filter((x) => x.discipline_id === a.p_discipline && x.status === "terminee"),
        ck = tbl("attendance_checks").filter(
          (c) => c.learner_id === a.p_learner && ss.some((s) => s.id === c.session_id),
        ).length,
        sub = tbl("submissions").filter(
          (x) => x.learner_id === a.p_learner && as.some((y) => y.id === x.assignment_id),
        ),
        gr = sub.filter((x) => x.grade != null);
      const presence = ss.length ? Math.round((100 * ck) / (3 * ss.length)) : 0,
        w = gr.reduce((t, x) => t + as.find((y) => y.id === x.assignment_id).coef, 0),
        avg = gr.length
          ? gr.reduce((t, x) => t + x.grade * as.find((y) => y.id === x.assignment_id).coef, 0) / w
          : null;
      return ok([
        {
          presence,
          submitted: sub.length,
          total: as.length,
          average: avg,
          ok: presence >= 65 && sub.length === as.length && avg != null && avg >= 5,
        },
      ]);
    },
    class_roster: (a) =>
      ok(
        tbl("enrollments")
          .filter((e) => e.class_id === a.p_class && e.status === "valide")
          .map((e) => {
            const p = tbl("profiles").find((x) => x.id === e.learner_id);
            return {
              learner_id: p.id,
              full_name: p.full_name,
              email: p.email,
              whatsapp: p.whatsapp,
              photo_path: p.photo_path,
            };
          }),
      ),
    validate_enrollment: (a) => {
      const e = tbl("enrollments").find((x) => x.id === a.p_id);
      if (a.p_paid != null && e.amount_expected != null && a.p_paid < e.amount_expected && !a.p_force)
        return ko("Paiement incomplet");
      Object.assign(e, { status: "valide", amount_paid: a.p_paid, validated_at: now() });
      tbl("profiles").find((x) => x.id === e.learner_id).status = "valide";
      return ok();
    },
    reject_enrollment: (a) => {
      Object.assign(
        tbl("enrollments").find((x) => x.id === a.p_id),
        { status: "refuse", reject_reason: a.p_reason },
      );
      return ok();
    },
    validate_teacher: (a) => {
      const p = tbl("profiles").find((x) => x.id === a.p_id);
      Object.assign(p, { status: "valide", bio: a.p_bio });
      (a.p_disciplines || []).forEach((d) => {
        if (!tbl("teacher_disciplines").some((t) => t.profile_id === p.id && t.discipline_id === d))
          tbl("teacher_disciplines").push({ profile_id: p.id, discipline_id: d });
      });
      return ok();
    },
    deliver_certificate: (a) => {
      const c = tbl("certificates").find((x) => x.id === a.p_id);
      Object.assign(c, {
        status: "delivre",
        number: "HA-2026-" + String(tbl("certificates").filter((x) => x.number).length + 1).padStart(4, "0"),
        delivered_at: now(),
      });
      return ok();
    },
    team_list: () =>
      ok(tbl("profiles").filter((p) => p.role === "admin").map((p) => ({ id: p.id, full_name: p.full_name, email: p.email, owner: p.id === "demo-admin", added_at: now() }))),
    team_find: (a) => ok(tbl("profiles").filter((p) => p.email === a.p_email.toLowerCase())),
    team_add: (a) => {
      const p = tbl("profiles").find((x) => x.id === a.p_id);
      Object.assign(p, { prev: { role: p.role, status: p.status }, role: "admin", status: "valide" });
      return ok();
    },
    team_remove: (a) => {
      const p = tbl("profiles").find((x) => x.id === a.p_id);
      Object.assign(p, p.prev);
      return ok();
    },
    admin_masterclasses: () => ok([...tbl("masterclasses")].sort((a, b) => (a.starts_at < b.starts_at ? -1 : 1))),
    masterclass_seats: () => {
      const n = {};
      tbl("masterclass_registrations").forEach((r) => (n[r.masterclass_id] = (n[r.masterclass_id] || 0) + 1));
      return ok(Object.entries(n).map(([masterclass_id, taken]) => ({ masterclass_id, taken })));
    },
    reserve_masterclass: (a) => {
      const m = tbl("masterclasses").find((x) => x.id === a.p_id),
        t = tbl("masterclass_registrations"),
        old = t.find((r) => r.masterclass_id === a.p_id && r.email === a.p_email);
      if (!old)
        t.push({ id: uid(), masterclass_id: a.p_id, full_name: a.p_name, email: a.p_email, notify: a.p_notify, created_at: now() });
      return ok({ link: m.link, already: !!old });
    },
    public_seats: () => ok(Object.entries(S.seats || {}).map(([class_id, taken]) => ({ class_id, taken }))),
    verify_certificate: (a) => ok([]),
    delete_my_account: () => {
      DEMO.session = null;
      return ok();
    },
    admin_delete_user: (a) => {
      const t = tbl("profiles"),
        i = t.findIndex((x) => x.id === a.p_id);
      if (i >= 0) t.splice(i, 1);
      return ok();
    },
  };
  const noop = () => ({ data: null, error: null });
  return {
    from: (t) => new Q(t),
    rpc: (n, a) => Promise.resolve((R[n] || noop)(a || {})),
    auth: {
      getSession: async () => ({ data: { session: DEMO.session } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: async () => {
        DEMO.session = null;
        return { error: null };
      },
      signInWithOAuth: async () => ({
        error: { message: "La connexion Google est désactivée en mode démo." },
      }),
    },
    functions: {
      invoke: async (n, { body: b }) => {
        const m = tbl("masterclasses").find((x) => x.id === b.id),
          R0 = tbl("masterclass_registrations"),
          has = (e) => R0.some((r) => r.masterclass_id === b.id && r.email === e),
          L0 = tbl("masterclass_mails"),
          to = [...new Set(R0.filter((r) => (b.kind === "annonce" ? r.notify && !has(r.email) && !L0.some((x) => x.masterclass_id === b.id && x.kind === "annonce" && x.email === r.email) : r.masterclass_id === b.id)).map((r) => r.email))];
        if (b.action === "send") to.forEach((email) => L0.push({ id: uid(), masterclass_id: b.id, kind: b.kind, email }));
        return {
          error: null,
          data: {
            count: to.length,
            sent: b.action === "test" ? 1 : to.length,
            subject: (b.kind === "annonce" ? "Nouvelle masterclass : " : "Rappel : ") + m.title,
            html: `<div style="font-family:Arial;padding:24px"><b>Heartist Academy</b><h2>${esc(m.title)}</h2><p>${esc(mcWhen(m))}</p><p>Aperçu de démonstration : aucun e-mail n’est envoyé.</p></div>`,
            ready: true,
            me: "admin@example.com",
          },
        };
      },
    },
    storage: {
      from: (b) => ({
        createSignedUrl: async () => ({ data: { signedUrl: "" } }),
        getPublicUrl: (p) => ({ data: { publicUrl: (window.__DF || {})[b + "/" + p] || "" } }),
        upload: async (p, blob) => {
          (window.__DF = window.__DF || {})[b + "/" + p] = URL.createObjectURL(blob);
          return { error: null };
        },
        remove: async () => ({ error: null }),
        list: async () => ({ data: [] }),
      }),
    },
  };
}
async function startDemo() {
  await loadPublic();
  demoSeed();
  sb = demoClient();
  DEMO.on = true;
  S.session = null;
  S.me = null;
  S.pg = "demo";
  render();
}
async function demoAs(role) {
  const id = { apprenant: "demo-learner", formateur: "demo-teacher", admin: "demo-admin" }[role];
  DEMO.session = { user: { id } };
  S.session = DEMO.session;
  S.me = DEMO.db.profiles.find((p) => p.id === id);
  S.enr = role === "apprenant" ? DEMO.db.enrollments.find((e) => e.learner_id === id) : null;
  S.adm = {};
  S.tab = "home";
  Object.assign(T, { ready: false, loading: false, tab: "pres", sel: "", disc: "" });
  Object.assign(L, { ready: false, loading: false, tab: "cours" });
  go("dash");
  if (role === "admin") loadAdmin();
}
