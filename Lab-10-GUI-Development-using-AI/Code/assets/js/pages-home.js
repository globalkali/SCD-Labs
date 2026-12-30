/* Sign in, dashboard, notice, help, not found.
   ACTIONS run on click (data-action), FORMS on submit (data-form). */

const ACTIONS = {};
const FORMS = {};

/* -------------------------------- sign in -------------------------------- */

const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 60;

route("/login", {
  title: "Sign in", open: true,
  page: () => html`
    <aside class="login-art">
      <div class="brand"><span class="brand-mark">UIT</span><span><span class="brand-name">eDU Board</span><span class="brand-sub">University of Information Technology</span></span></div>
      <div class="login-art-mid">
        <h2>Everything you need for the semester, <em>in one place.</em></h2>
        <p>Courses, attendance, results, exam seating and fee records, organised so the things that need your attention come first.</p>
      </div>
      <div class="login-art-foot"><span>© 2026 UIT</span><span>Registrar Office</span><span>IT Helpdesk</span></div>
    </aside>
    <main class="login-form-wrap"><div class="login-form">
      <div class="login-mobile-brand"><span class="brand-mark">UIT</span><span><span class="brand-name">eDU Board</span><span class="brand-sub">Student portal</span></span></div>
      <h1>Sign in</h1>
      <p class="lead">Student portal · ${TERM.name}</p>
      <form data-form="login" novalidate>
        ${field("Registration number", "reg", html`<input class="input" id="reg" name="reg" autocomplete="username" spellcheck="false" placeholder="00FA-000-SE">`)}
        ${field("Password", "pw", html`<div class="with-btn"><input class="input" id="pw" name="pw" type="password" autocomplete="current-password"><button type="button" class="icon-btn" data-action="show-password" data-for="pw" aria-label="Show password">${icon("eye")}</button></div>`)}
        <div class="row-between">
          <label class="check"><input type="checkbox" name="keep" checked> Keep me signed in</label>
          <button type="button" class="link small" data-action="forgot-password">Forgot password?</button>
        </div>
        <button class="btn btn-primary" type="submit">Sign in</button>
      </form>
      <div class="login-note">
        <strong>Demo account:</strong> ${STUDENT.reg} with password <span class="mono">${DEMO_PASSWORD}</span>. Do not type your real university password.
        <button type="button" class="link" data-action="fill-demo">Fill it in for me</button>
      </div>
      <div class="login-help">Sign-in pauses for one minute after five failed attempts.</div>
    </div></main>`,
});

ACTIONS["fill-demo"] = () => { $("#reg").value = STUDENT.reg; $("#pw").value = DEMO_PASSWORD; $("#pw").focus(); };
ACTIONS["show-password"] = (el) => {
  const input = document.getElementById(el.dataset.for);
  input.type = input.type === "password" ? "text" : "password";
  el.setAttribute("aria-label", input.type === "password" ? "Show password" : "Hide password");
};
ACTIONS["forgot-password"] = () => confirmDialog("Reset password", "This resets the demo account to the password shown on the sign-in page. Your saved tasks, requests and messages stay.", "Reset password", () => {
  Object.assign(S, { password: digest(DEMO_PASSWORD), attempts: 0, lockedUntil: 0, epoch: S.epoch + 1, passwordChanged: stamp() });
  saveState();
  toast("Password reset. Use the demo password to sign in.");
});

FORMS.login = (data, form) => {
  const wait = Math.ceil((S.lockedUntil - Date.now()) / 1000);
  if (wait > 0) return formError(form, `Too many failed attempts. Try again in ${wait} seconds.`);
  const reg = data.get("reg").trim().toUpperCase();
  if (!reg) return formError(form, "Enter your registration number.", "reg");
  if (!data.get("pw")) return formError(form, "Enter your password.", "pw");

  if (reg !== STUDENT.reg || digest(data.get("pw")) !== S.password) {
    S.attempts += 1;
    const left = MAX_ATTEMPTS - S.attempts;
    if (left <= 0) Object.assign(S, { attempts: 0, lockedUntil: Date.now() + LOCK_SECONDS * 1000 });
    saveState();
    return formError(form, left <= 0 ? `Too many failed attempts. Try again in ${LOCK_SECONDS} seconds.` : `Registration number or password is wrong. ${left} attempt${left === 1 ? "" : "s"} left.`, "pw");
  }
  S.attempts = 0;
  logActivity("Signed in");
  saveState();
  startSession(data.get("keep"));
  const next = parseHash().query.get("next") || "";
  replaceRoute(next.startsWith("/") ? next : "/dashboard");
};

function signOut() {
  logActivity("Signed out");
  saveState();
  endSession();
  replaceRoute("/login");
  toast("You are signed out.");
}
ACTIONS["sign-out"] = signOut;

/* ------------------------------- dashboard ------------------------------- */

function classTimeline() {
  const d = now(), minute = d.getHours() * 60 + d.getMinutes();
  const w = weekOf(d), inTerm = w >= 1 && w <= TERM.weeks;
  const list = inTerm ? classesOn(d.getDay()) : [];
  const row = (time, end, title, meta, right, quiet) => html`<div class="tl-item">
    <div class="tl-time"><div class="t">${time}</div><div class="d">${end}</div></div><div class="tl-rail${quiet ? " is-quiet" : ""}"></div>
    <div class="tl-body"><div class="tl-title">${title}</div><div class="tl-meta">${meta}</div></div>${right}</div>`;

  let next = "";
  for (let i = 1; i <= 7 && !next; i++) {
    const day = addDays(d, i), wk = weekOf(day);
    const first = wk >= 1 && wk <= TERM.weeks && classesOn(day.getDay())[0];
    if (first) next = `Next: ${first.course.name} · ${DAYS[day.getDay()]} ${first.start} · ${first.room}`;
  }
  const over = list.every((m) => mins(m.end) <= minute);
  return html`<div class="timeline">
    ${list.map((m) => {
      const state = minute >= mins(m.end) ? badge("Finished") : minute >= mins(m.start) ? badge("Now", "green") : badge("Upcoming", "blue");
      return row(m.start, m.end, html`<a class="plain" href="#/academics/courses/${slug(m.course.code)}">${m.course.name}</a> ${code(m.course.code)}`, `${m.course.faculty || "Faculty to be confirmed"} · ${m.room} · ${m.course.type}`, state);
    })}
    ${over && row("", "", html`<span class="muted">${list.length ? "No more classes today" : "No classes today"}</span>`, next || "No upcoming classes this term", "", true)}
  </div>`;
}

function attentionItems() {
  const items = [];
  const link = (href, text) => html`<a class="btn btn-sm" href="${href}">${text}</a>`;
  activeTasks().forEach((t) => {
    const left = daysBetween(now(), parseDate(t.due));
    if (left <= 7) items.push({ ico: "list", tone: left < 0 ? "red" : "amber", title: t.title, meta: html`${dueBadge(t)} ${t.course}`, right: link("#/services/tasks", "Open") });
  });
  const evals = pendingEvaluations();
  if (evals.length && evaluationsOpen()) items.push({ ico: "clipboard", tone: "amber", title: `${evals.length} teacher evaluation${evals.length > 1 ? "s" : ""} pending`, meta: evals.map((c) => c.name).join(" · "), right: link("#/exams/surveys", "Complete") });
  const watch = attendanceSummary().watch;
  if (watch.length) items.push({ ico: "check", tone: "amber", title: `Attendance below 85% in ${watch.length} course${watch.length > 1 ? "s" : ""}`, meta: watch.map((c) => `${c.name} ${attendancePct(c)}%`).join(" · "), right: link("#/academics/attendance", "Review") });
  if (S.awaiting.length) items.push({ ico: "book", tone: "blue", title: "Registration change awaiting approval", meta: S.awaiting.join(", "), right: link("#/academics/courses", "View") });
  const capstone = registered().find((c) => c.code === "CSE-496" && !c.faculty);
  if (capstone) items.push({ ico: "info", tone: "blue", title: "Capstone Project faculty not confirmed", meta: "The supervisor for CSE-496 is still listed as “To be confirmed”.", right: badge("Waiting on dept.") });
  return items;
}

route("/dashboard", {
  title: "Dashboard", group: "Overview", nav: "dashboard",
  page: () => {
    const d = now(), hour = d.getHours(), a = attendanceSummary(), courses = registered();
    const last = SEMESTERS.at(-1), prev = SEMESTERS.at(-2), diff = last.cgpa - prev.cgpa;
    const best = SEMESTERS.reduce((x, s) => (s.gpa > x.gpa ? s : x));
    const pct = Math.round((100 * DEGREE.earned) / DEGREE.total);
    const items = attentionItems(), shown = courses.slice(0, 6);
    return html`
      ${pageHead(`Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, ${STUDENT.short}`,
        html`${fmtLong(d)} · ${weekLabel()} · ${TERM.name}${S.clock === "snapshot" && html` · <a href="#/profile">demo date</a>`}`,
        html`<button class="btn" data-action="print-transcript">Print transcript</button><a class="btn btn-primary" href="#/academics/register">Register courses</a>`)}

      ${!S.hideRegistrationNotice && callout(`Verify your ${TERM.name} course registration`,
        registrationOpen() ? `Check that your registered and elective courses match the approved curriculum. Report discrepancies to the Registrar Office before registration closes on ${fmtShort(TERM.registrationCloses)}.` : `Registration closed on ${fmtShort(TERM.registrationCloses)}. Send a registration correction request if something is wrong.`,
        { warn: true, actions: html`<a class="btn btn-sm" href="#/academics/courses">Review my courses</a><a class="btn btn-sm btn-ghost" href="#/notice">Read full notice</a><button class="btn btn-sm btn-ghost" data-action="hide-notice">Dismiss</button>` })}

      <div class="grid g-4 mt-16">
        ${stat({ label: "Current CGPA", value: last.cgpa.toFixed(2), unit: "/ 4.00", ico: "chart", tone: "blue", foot: html`<span class="${diff < 0 ? "down" : "up"}">${diff < 0 ? "▼" : "▲"} ${Math.abs(diff).toFixed(2)}</span> vs ${prev.name}` })}
        ${stat({ label: "Average attendance", value: a.average, unit: "%", ico: "check", tone: "green", foot: html`<span class="up">${a.ok} of ${courses.length}</span> courses above 75%` })}
        ${stat({ label: "Fee balance", value: FINANCE.balance.toFixed(2), unit: "PKR", ico: "card", tone: "teal", foot: badge("Settled", "green") })}
        ${stat({ label: "This term", value: creditsOf(courses), unit: "credit hrs", ico: "cap", tone: "violet", foot: `${courses.length} courses registered` })}
      </div>

      <div class="grid g-main mt-16">
        <div class="stack">
          <section class="card">
            <div class="card-head"><h3>Today</h3>${badge(DAYS[d.getDay()], "blue")}<div class="right"><a class="small" href="#/academics/timetable">Full timetable →</a></div></div>
            ${classTimeline()}
          </section>
          <section class="card">
            <div class="card-head"><h3>Needs your attention</h3><div class="right">${badge(`${items.length} item${items.length === 1 ? "" : "s"}`, items.length ? "amber" : "green")}</div></div>
            ${items.length ? html`<ul class="list">${items.map(listItem)}</ul>` : empty("tick", "You are all caught up", "New deadlines and pending items will show here.")}
            <div class="card-foot"><span>${activeTasks().length} active task${activeTasks().length === 1 ? "" : "s"}</span><button class="btn btn-sm ml-auto" data-action="quick-task">Add task</button></div>
          </section>
          <section class="card">
            <div class="card-head"><h3>My courses</h3><span class="sub">${TERM.name}</span><div class="right"><a class="small" href="#/academics/courses">See all ${courses.length} →</a></div></div>
            ${table("home", [
              { label: "Course", cell: courseCell },
              { label: "Faculty", cell: facultyCell },
              { label: "Schedule", cls: "dim", cell: (c) => `${schedule(c)} · ${rooms(c)}` },
              { label: "Attendance", cls: "r", cell: attendanceBadge },
            ], shown)}
            <div class="card-foot"><span>Showing ${shown.length} of ${courses.length} registered courses</span></div>
          </section>
          <section class="card">
            <div class="card-head"><h3>Announcement</h3>${badge(NOTICE.from)}<div class="right"><span class="small muted">${fmtDate(NOTICE.date)}</span></div></div>
            <div class="card-body">
              <div class="strong">${NOTICE.title}</div>
              <p class="small muted">${NOTICE.paragraphs[0]}</p>
              <div class="flex gap-8 wrap"><a class="btn btn-sm" href="#/notice">Read full notice</a><button class="btn btn-sm btn-ghost" data-action="print-notice">Print notice</button></div>
            </div>
          </section>
        </div>

        <div class="stack">
          <section class="card">
            <div class="card-head"><h3>GPA trend</h3><div class="right">${badge(`${SEMESTERS.length} semesters`)}</div></div>
            <div class="card-body">${gpaChart()}
              <div class="flex between center"><div class="tiny muted">Best semester: ${best.name} · ${best.gpa.toFixed(2)}</div><a class="small" href="#/academics/transcript">Transcript →</a></div></div>
          </section>
          <section class="card">
            <div class="card-head"><h3>Degree progress</h3></div>
            <div class="card-body"><div class="ring-wrap">${ring(pct, "complete")}<div>
              <div class="strong">${STUDENT.program}</div><div class="small muted">${DEGREE.earned} of ${DEGREE.total} credits on your plan</div>
              <div class="flex gap-8 wrap" style="margin-top:10px">${badge(`Semester ${TERM.semester}`, "blue")}${badge("On track", "green")}</div></div></div></div>
            <div class="card-foot"><a class="small" href="#/academics/roadmap">View degree roadmap →</a></div>
          </section>
          <section class="card">
            <div class="card-head"><h3>Quick actions</h3></div>
            <div class="card-body quick">
              ${[["Attendance", "/academics/attendance"], ["Results", "/exams/results"], ["Timetable", "/academics/timetable"], ["Fee ledger", "/finance/ledger"], ["Admit cards", "/exams/admit"], ["New request", "/services/requests/new"]].map(([t, p]) => html`<a class="btn" href="#${p}">${t}</a>`)}
            </div>
          </section>
          ${callout("Mid-term seating plan", html`Not published yet. <a href="#/exams/seating">Check the seating page</a>.`)}
        </div>
      </div>`;
  },
});

ACTIONS["hide-notice"] = () => {
  update((s) => { s.hideRegistrationNotice = true; });
  toast("Notice dismissed", () => update((s) => { s.hideRegistrationNotice = false; }));
};

/* --------------------------------- notice -------------------------------- */

route("/notice", {
  title: "Announcement", group: "Overview", nav: "dashboard",
  page: () => html`
    ${pageHead(NOTICE.title, `${NOTICE.from} · ${fmtDate(NOTICE.date)}`, html`<a class="btn" href="#/dashboard">Back to dashboard</a><button class="btn btn-primary" data-action="print-notice">Print or save as PDF</button>`)}
    <div class="card"><div class="card-body prose">${NOTICE.paragraphs.map((p) => html`<p>${p}</p>`)}</div>
      <div class="card-foot"><a class="btn btn-sm" href="#/academics/courses">Check my registration</a><a class="btn btn-sm" href="#/services/requests/new?type=correction">Report a problem</a></div></div>`,
});
ACTIONS["print-notice"] = () => printPage(NOTICE.title, html`<p>${NOTICE.from}, ${fmtDate(NOTICE.date)}</p>${NOTICE.paragraphs.map((p) => html`<p>${p}</p>`)}`);

/* ---------------------------------- help --------------------------------- */

const FAQ = [
  ["What is the attendance policy?", "You need at least 75% attendance in a course to sit its final examination. The attendance page marks a course “Watch” below 85% and shows how many more sessions you can miss."],
  ["How do I add or drop a course?", `Open Current courses, then Add / drop course. Keep between ${TERM.minCredits} and ${TERM.maxCredits} credit hours with no clashes. Changes close on ${fmtShort(TERM.registrationCloses)}.`],
  ["How do I pay fees?", "Create a payment voucher on the Finance page and pay it at the bank or by transfer. Then add the transfer reference to the voucher. The accounts office verifies payments within two working days."],
  ["When do I get my admit card?", "After the seating plan is published and your fees and attendance are cleared."],
  ["Where is my data saved?", "In this browser only. This demo has no server, so requests and messages do not reach any university office."],
];

route("/help", {
  title: "Help", group: "Account", nav: "help",
  page: () => html`
    ${pageHead("Help", "Answers, contacts and shortcuts")}
    <div class="grid g-main">
      <div class="card"><div class="card-head"><h3>Common questions</h3></div>
        ${FAQ.map(([q, a]) => html`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`)}</div>
      <div class="stack">
        <div class="card"><div class="card-head"><h3>Contact</h3></div><div class="card-body quick one">
          ${OFFICES.map((o) => html`<a class="btn" href="#/services/messages?to=${encodeURIComponent(o)}">Message ${o}</a>`)}</div></div>
        <div class="card"><div class="card-head"><h3>Keyboard</h3></div><div class="card-body"><dl class="dl"><dt>Search</dt><dd>Ctrl K</dd><dt>Move in results</dt><dd>↑ ↓ then Enter</dd><dt>Close a window</dt><dd>Esc</dd></dl></div></div>
        <div class="card"><div class="card-head"><h3>Demo data</h3></div><div class="card-body"><p class="small muted flush">Delete everything you added in this browser and start again from the original data.</p><button class="btn btn-danger mt-16" data-action="reset-demo">Reset demo data</button></div></div>
      </div>
    </div>`,
});
ACTIONS["reset-demo"] = () => confirmDialog("Reset demo data?", "Your tasks, requests, messages, vouchers and settings in this browser will be deleted. This cannot be undone.", "Delete and reset", () => {
  localStorage.removeItem(STORE_KEY);
  endSession();
  S = defaults();
  UI.selection = null;
  replaceRoute("/login");
  toast("Demo data reset.");
});

const notFound = (what = "page", back = "/dashboard") => html`
  ${pageHead(`We could not find that ${what}`, "The link may be old, or the item was deleted.")}
  <div class="card">${empty("search", "Nothing here", "Check the address or go back.", html`<a class="btn btn-primary" href="#${back}">Go back</a>`)}</div>`;
