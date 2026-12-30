/* Courses, add / drop, attendance, timetable, transcript, roadmap. */

const ACADEMIC_TABS = [["Current courses", "#/academics/courses"], ["Transcript", "#/academics/transcript"], ["Degree roadmap", "#/academics/roadmap"]];
const academicsHead = (active) => html`
  ${pageHead("Academics", `${STUDENT.program} · ${STUDENT.structure} · Section ${STUDENT.section} · ${TERM.name}`, html`<a class="btn" href="#/academics/attendance">Attendance</a><button class="btn btn-primary" data-action="print-transcript">Print record</button>`)}
  ${tabs(ACADEMIC_TABS, active)}`;

const courseCell = (c) => html`<a class="strong plain" href="#/academics/courses/${slug(c.code)}">${c.name}</a><div class="dim">${code(c.code)}${c.sample && html` ${badge("Sample")}`}</div>`;
const facultyCell = (c) => c.faculty || html`<span class="dim">To be confirmed</span>`;
const courseStatus = (c) => (S.awaiting.includes(c.code) ? badge("Awaiting approval", "amber") : c.faculty ? badge("Registered", "green") : badge("Faculty pending", "amber"));

/* --------------------------------- courses ------------------------------- */

route("/academics/courses", {
  title: "Current courses", group: "Academics", nav: "courses",
  page: () => {
    const list = registered(), credits = creditsOf(list), of = (t) => list.filter((c) => c.type === t).length;
    const review = list.filter((c) => !c.faculty).length;
    return html`${academicsHead("#/academics/courses")}
      <div class="grid g-4">
        ${stat({ label: "Registered courses", value: list.length, foot: `${of("Theory")} theory · ${of("Lab")} lab · ${of("Project")} project` })}
        ${stat({ label: "Credit hours", value: credits, foot: `Within the ${TERM.minCredits}–${TERM.maxCredits} load limit` })}
        ${stat({ label: "Registration", small: true, value: S.awaiting.length ? badge("Awaiting approval", "amber") : badge("Confirmed", "green"), foot: S.awaiting.length ? `${S.awaiting.length} added course${S.awaiting.length > 1 ? "s" : ""}` : `${TERM.name} · verified 12 Sep` })}
        ${stat({ label: "Faculty confirmed", value: list.length - review, unit: `/ ${list.length}`, foot: review ? badge(`${review} pending`, "amber") : badge("All set", "green") })}
      </div>
      <div class="card mt-16">
        <div class="toolbar">${badge(TERM.name, "blue")}<div class="grow"></div>
          <button class="btn btn-sm" data-action="csv-courses">Download course list</button>
          <a class="btn btn-sm btn-primary" href="#/academics/register">Add / drop course</a></div>
        ${table("courses", [
          { label: "Course", sort: (c) => c.name, cell: courseCell },
          { label: "Type", sort: (c) => c.type, cell: (c) => c.type },
          { label: "Faculty", sort: (c) => c.faculty || "~", cell: facultyCell },
          { label: "Cr. hrs", cls: "c num", sort: (c) => c.credits, cell: (c) => c.credits },
          { label: "Schedule", cls: "dim", cell: (c) => `${schedule(c)} · ${rooms(c)}` },
          { label: "Attendance", cls: "r", sort: (c) => attendancePct(c) ?? -1, cell: attendanceBadge },
          { label: "Status", cls: "r", cell: courseStatus },
        ], list, (c) => (c.faculty ? "" : "is-flagged"))}
        <div class="card-foot"><span>${review ? "Courses marked “Faculty pending” have no confirmed teacher yet." : "All courses have a confirmed teacher."}</span><a class="ml-auto small" href="#/services/requests/new?type=correction">Raise a request →</a></div>
      </div>`;
  },
});

ACTIONS["csv-courses"] = () => downloadCsv("courses-fall-2026.csv", [["Code", "Course", "Type", "Faculty", "Credit hours", "Schedule", "Room", "Status"],
  ...registered().map((c) => [c.code, c.name, c.type, c.faculty || "To be confirmed", c.credits, schedule(c), rooms(c), S.awaiting.includes(c.code) ? "Awaiting approval" : "Registered"])]);

route("/academics/courses/:id", {
  title: "Course details", group: "Academics", nav: "courses",
  page: ({ params }) => {
    const c = registered().find((x) => slug(x.code) === params.id);
    if (!c) return notFound("course", "/academics/courses");
    const tasks = activeTasks().filter((t) => t.course === c.name), p = attendancePct(c);
    return html`
      ${pageHead(c.name, `${c.code} · ${c.type} · ${c.credits} credit hour${c.credits > 1 ? "s" : ""} · ${TERM.name}`, html`<a class="btn" href="#/academics/courses">All courses</a>${c.faculty && html`<a class="btn btn-primary" href="#/services/messages?to=${encodeURIComponent(c.faculty)}">Message teacher</a>`}`)}
      <div class="grid g-main">
        <div class="stack">
          <div class="card"><div class="card-head"><h3>Class times</h3></div><ul class="list">
            ${c.meet.map((m) => listItem({ ico: "clock", title: `${DAYS[m.day]} ${m.start}–${m.end}`, meta: m.room, right: badge(duration(mins(m.end) - mins(m.start))) }))}</ul></div>
          <div class="card"><div class="card-head"><h3>Tasks for this course</h3><button class="btn btn-sm ml-auto" data-action="quick-task" data-course="${c.name}">Add task</button></div>
            ${tasks.length ? html`<ul class="list">${tasks.map(taskRow)}</ul>` : empty("list", "No open tasks", "Add an assignment or deadline for this course.")}</div>
        </div>
        <div class="stack">
          <div class="card"><div class="card-head"><h3>Attendance</h3><div class="right">${attendanceBadge(c)}</div></div><div class="card-body">
            ${p === null ? html`<p class="small muted flush">No sessions held yet.</p>` : html`<dl class="dl"><dt>Conducted</dt><dd>${c.att[0]}</dd><dt>Attended</dt><dd>${c.att[1]}</dd><dt>Can still miss</dt><dd>${canMiss(c)} session${canMiss(c) === 1 ? "" : "s"}</dd></dl>`}</div></div>
          <div class="card"><div class="card-head"><h3>Course</h3></div><div class="card-body"><dl class="dl"><dt>Teacher</dt><dd>${c.faculty || "To be confirmed"}</dd><dt>Status</dt><dd>${courseStatus(c)}</dd></dl></div></div>
        </div>
      </div>`;
  },
});

/* ------------------------------- add / drop ------------------------------ */

function registrationProblems(list) {
  const credits = creditsOf(list), codes = list.map((c) => c.code), out = [];
  if (credits < TERM.minCredits) out.push(`${credits} credit hours is below the minimum of ${TERM.minCredits}.`);
  if (credits > TERM.maxCredits) out.push(`${credits} credit hours is above the maximum of ${TERM.maxCredits}.`);
  clashes(list).forEach(([a, b]) => out.push(`${a.course.name} and ${b.course.name} clash on ${DAYS[a.day]} at ${b.start}.`));
  list.forEach((c) => { if (c.needs && !codes.includes(c.needs)) out.push(`${c.code} must be taken together with ${c.needs}.`); });
  return out;
}

route("/academics/register", {
  title: "Add / drop course", group: "Academics", nav: "courses",
  page: () => {
    const open = registrationOpen(), picked = UI.selection || S.courses;
    const list = catalogue().filter((c) => picked.includes(c.code)), credits = creditsOf(list), problems = registrationProblems(list);
    const added = picked.filter((x) => !S.courses.includes(x)), dropped = S.courses.filter((x) => !picked.includes(x));
    const changed = added.length + dropped.length > 0;
    const pick = { label: "", width: "44px", cell: (c) => html`<input type="checkbox" class="pick" id="pick-${slug(c.code)}" data-pick="${c.code}" aria-label="${c.name}"${picked.includes(c.code) && html` checked`}${!open && html` disabled`}>` };
    const cols = [{ label: "Course", cell: (c) => html`<div class="flex center gap-12">${pick.cell(c)}<label for="pick-${slug(c.code)}"><span class="strong">${c.name}</span><div class="dim">${code(c.code)}${c.sample && html` ${badge("Sample")}`}</div></label></div>` },
      { label: "Cr. hrs", cls: "c num", cell: (c) => c.credits }, { label: "Schedule", cls: "dim", cell: (c) => `${schedule(c)} · ${rooms(c)}` },
      { label: "Change", cls: "r", cell: (c) => (added.includes(c.code) ? badge("Adding", "green") : dropped.includes(c.code) ? badge("Dropping", "red") : "—") }];
    return html`
      ${pageHead("Add / drop course", open ? `Open until ${fmtDate(TERM.registrationCloses)}` : `Closed on ${fmtDate(TERM.registrationCloses)}`, html`<a class="btn" href="#/academics/courses">Back to my courses</a>`)}
      ${!open && callout("Registration is closed", html`You can still <a href="#/services/requests/new?type=correction">send a registration correction request</a>.`, { warn: true })}
      <div class="grid g-main mt-16">
        <div class="stack">
          <div class="card"><div class="card-head"><h3>My courses</h3><span class="sub">Untick to drop</span></div>${table("reg-mine", cols, registered())}</div>
          <div class="card"><div class="card-head"><h3>Available to add</h3><span class="sub">Sample offerings for this demo</span></div>${table("reg-more", cols, catalogue().filter((c) => !S.courses.includes(c.code)))}</div>
        </div>
        <div class="card sticky"><div class="card-head"><h3>Your selection</h3></div><div class="card-body">
          <div class="stat-value" style="margin-top:0">${credits}<small>credit hrs · limit ${TERM.minCredits}–${TERM.maxCredits}</small></div>
          <div class="bar mt-16${problems.length ? " is-red" : " is-green"}"><span style="width:${Math.min(100, (100 * credits) / TERM.maxCredits)}%"></span></div>
          <ul class="problems" aria-live="polite">${problems.length ? problems.map((p) => html`<li>${p}</li>`) : html`<li class="ok">Load and timetable are fine.</li>`}</ul>
          <button class="btn btn-primary btn-block" data-action="save-registration"${(!open || !changed || problems.length > 0) && html` disabled`}>Submit change</button>
          <button class="btn btn-block" data-action="undo-selection"${!changed && html` disabled`}>Undo changes</button>
        </div></div>
      </div>`;
  },
});

ACTIONS["undo-selection"] = () => { UI.selection = null; render(); };
ACTIONS["save-registration"] = () => {
  const next = UI.selection, before = { courses: S.courses, awaiting: S.awaiting };
  if (!next || !registrationOpen() || registrationProblems(next.map(findCourse)).length) return;
  const added = next.filter((x) => !S.courses.includes(x)), dropped = S.courses.filter((x) => !next.includes(x));
  UI.selection = null;
  update((s) => {
    s.awaiting = [...s.awaiting.filter((x) => next.includes(x)), ...added.filter((x) => !COURSES.some((c) => c.code === x))];
    s.courses = next;
    addRequest({ type: "registration", details: [["Added", added.join(", ") || "None"], ["Dropped", dropped.join(", ") || "None"]], note: "", undo: { before, after: next } });
  });
  go("/academics/courses");
  toast("Registration change submitted. Withdraw it under Requests to undo.");
};

/* ------------------------------- attendance ------------------------------ */

route("/academics/attendance", {
  title: "Attendance", group: "Academics", nav: "attendance",
  page: () => {
    const a = attendanceSummary(), f = UI.filter, session = f["att-session"] || TERM.name;
    const list = registered().filter((c) => (!f["att-type"] || c.type === f["att-type"]) && (f["att-level"] !== "watch" || a.watch.includes(c)));
    return html`
      ${pageHead("Attendance", `${TERM.name} · ${registered().length} courses · last updated 26 Oct 2026, 12:29`, html`<a class="btn" href="#/academics/timetable">Timetable</a><button class="btn btn-primary" data-action="csv-attendance">Download record</button>`)}
      <div class="grid g-4">
        ${stat({ label: "Average attendance", value: a.average, unit: "%", ico: "check", tone: "green", foot: "Average of your course percentages" })}
        ${stat({ label: "Sessions attended", value: a.attended, unit: `/ ${a.conducted}`, foot: "Across all registered courses" })}
        ${stat({ label: "Courses to watch", value: a.watch.length, foot: html`<button class="link small" data-action="show-watch">Show courses below 85%</button>` })}
        ${stat({ label: "Absences this term", value: a.conducted - a.attended, foot: a.absent.map((c) => `${c.att[0] - c.att[1]} in ${c.name}`).join(" · ") || "None" })}
      </div>
      <div class="card mt-16">
        <div class="toolbar">
          ${filterSelect("att-type", "Course type", [["", "All courses"], ["Theory", "Theory only"], ["Lab", "Labs only"], ["Project", "Projects only"]])}
          ${filterSelect("att-level", "Level", [["", "Any level"], ["watch", "Below 85%"]])}
          ${filterSelect("att-session", "Session", [TERM.name, "Spring 2026", "Fall 2025"])}
          <div class="grow"></div>${badge(`${a.ok} of ${registered().length} above 75%`)}</div>
        ${session !== TERM.name ? empty("calendar", `No attendance records for ${session}`, "This demo only includes Fall 2026 attendance.")
          : !list.length ? empty("filter", "No courses match", "Change the filters to see more.", html`<button class="btn btn-sm" data-action="clear-filters" data-prefix="att-">Clear filters</button>`)
          : table("attendance", [
            { label: "Course", sort: (c) => c.name, cell: (c) => html`<a class="strong plain" href="#/academics/courses/${slug(c.code)}">${c.name}</a><div class="dim">${code(c.code)} · ${rooms(c)}</div>` },
            { label: "Faculty", sort: (c) => c.faculty || "~", cell: facultyCell },
            { label: "Conducted", cls: "r num", sort: (c) => c.att[0], cell: (c) => c.att[0] },
            { label: "Attended", cls: "r num", sort: (c) => c.att[1], cell: (c) => c.att[1] },
            { label: "Attendance", width: "190px", sort: (c) => attendancePct(c) ?? -1, cell: (c) => { const p = attendancePct(c); return html`<div class="row-bar"><div class="bar ${p === null ? "" : p < 75 ? "is-red" : p < 85 ? "is-amber" : "is-green"}"><span style="width:${p ?? 0}%"></span></div><span class="pct">${p === null ? "—" : p + "%"}</span></div>`; } },
            { label: "Can still miss", cls: "r num", sort: canMiss, cell: (c) => (c.att[0] ? canMiss(c) : "—") },
            { label: "Status", cls: "r", cell: (c) => { const p = attendancePct(c); return p === null ? badge("No sessions yet") : p < 75 ? badge("Not eligible", "red") : p < 85 ? badge("Watch", "amber") : badge("Good", "green"); } },
          ], list)}
        <div class="card-foot"><span>Below 75% in a course, you cannot sit its final examination. “Can still miss” counts the next sessions in a row.</span><a class="ml-auto small" href="#/help">Attendance policy →</a></div>
      </div>`;
  },
});
ACTIONS["show-watch"] = () => { Object.assign(UI.filter, { "att-level": "watch", "att-type": "", "att-session": TERM.name }); render(); };
ACTIONS["clear-filters"] = (el) => { Object.keys(UI.filter).forEach((k) => { if (k.startsWith(el.dataset.prefix)) delete UI.filter[k]; }); render(); };
ACTIONS["csv-attendance"] = () => downloadCsv("attendance-fall-2026.csv", [["Code", "Course", "Faculty", "Conducted", "Attended", "Percent"],
  ...registered().map((c) => [c.code, c.name, c.faculty || "To be confirmed", c.att[0], c.att[1], attendancePct(c) ?? ""])]);

/* -------------------------------- timetable ------------------------------ */

const TT_FIRST = 8 * 60 + 30;
const TT_ROWS = 9;

route("/academics/timetable", {
  title: "Timetable", group: "Academics", nav: "timetable",
  page: ({ query }) => {
    const thisWeek = clampWeek(weekOf(now())), week = clampWeek(Number(query.get("week")) || thisWeek);
    const start = weekStart(week), end = addDays(start, 6), list = registered();
    const days = DAYS.map((name, i) => {
      const items = classesOn(i);
      return { name, date: addDays(start, i), items, total: items.reduce((n, m) => n + mins(m.end) - mins(m.start), 0) };
    });
    const most = Math.max(...days.map((d) => d.total));
    const names = (l) => l.map((d) => d.name).join(" & ") || "None";
    const busiest = days.filter((d) => d.total === most), free = days.filter((d) => !d.total);
    const due = activeTasks().filter((t) => t.due >= isoDate(start) && t.due <= isoDate(end));
    const nav = (w, text, off) => (off ? html`<button class="btn btn-sm" disabled>${text}</button>` : html`<a class="btn btn-sm" href="#/academics/timetable?week=${w}">${text}</a>`);
    return html`
      ${pageHead("Timetable", `${TERM.name} · Week ${week} · ${fmtShort(isoDate(start))} – ${fmtDate(isoDate(end))}`, html`
        ${nav(week - 1, "◀ Previous", week <= 1)}${nav(thisWeek, "This week", week === thisWeek)}${nav(week + 1, "Next ▶", week >= TERM.weeks)}
        <button class="btn btn-primary" data-action="export-calendar">Export to calendar</button>`)}
      <div class="card">
        <div class="toolbar">${badge(`${list.length} courses`, "blue")}${badge(`${creditsOf(list)} credit hours`)}${badge(`${list.filter((c) => c.type === "Lab").length} lab`)}<div class="grow"></div><span class="small muted">All times are PKT (UTC+5)</span></div>
        <div class="tt-scroll"><div class="timetable" aria-label="Weekly timetable">
          <div class="tt-head" style="grid-column:1">Time</div>
          ${days.map((d, i) => html`<div class="tt-head${isoDate(d.date) === today() ? " is-today" : ""}" style="grid-column:${i + 2}">${d.name.slice(0, 3)}<small>${fmtShort(isoDate(d.date))}</small></div>`)}
          ${Array.from({ length: TT_ROWS }, (_, r) => html`<div class="tt-time" style="grid-row:${r + 2}">${pad(Math.floor((TT_FIRST + r * 60) / 60))}:30</div>${DAYS.map((_, c) => html`<div class="tt-cell" style="grid-column:${c + 2};grid-row:${r + 2}"></div>`)}`)}
          ${days.map((d, i) => d.items.map((m) => {
            const row = Math.floor((mins(m.start) - TT_FIRST) / 60) + 2, span = Math.ceil((mins(m.end) - mins(m.start)) / 60);
            return html`<a class="tt-ev" data-tone="${m.course.tone}" style="grid-column:${i + 2};grid-row:${row} / span ${span}" href="#/academics/courses/${slug(m.course.code)}"><b>${m.course.name}</b><span>${m.start}–${m.end} · ${m.room}</span>${span > 1 && html`<span>${m.course.faculty || "To be confirmed"} · ${m.course.code}</span>`}</a>`;
          }))}
        </div></div>
        <div class="mobile-hint">↔ Swipe to see the rest of the week</div>
        <div class="card-foot"><span>Report scheduling issues to the Registrar Office within 3 days of publication.</span><a class="ml-auto small" href="#/services/requests/new?type=correction&problem=${encodeURIComponent("Schedule clash")}">Report a clash →</a></div>
      </div>
      ${due.length > 0 && html`<div class="card mt-16"><div class="card-head"><h3>Due this week</h3></div><ul class="list">${due.map(taskRow)}</ul></div>`}
      <div class="grid g-3 mt-16">
        <div class="card"><div class="card-head"><h3>Busiest day</h3></div><div class="card-body"><div class="stat-value flush">${names(busiest)}</div><div class="small muted">${busiest[0].items.length} sessions · ${duration(most)} of classes${busiest.length > 1 ? " each" : ""}</div></div></div>
        <div class="card"><div class="card-head"><h3>Free days</h3></div><div class="card-body"><div class="stat-value flush">${names(free)}</div><div class="small muted">${free.length ? "No scheduled classes." : "You have classes every day."}</div></div></div>
        <div class="card"><div class="card-head"><h3>Rooms this week</h3></div><div class="card-body"><div class="flex gap-8 wrap">${[...new Set(list.flatMap((c) => c.meet.map((m) => m.room)))].sort().map((r) => badge(r))}</div></div></div>
      </div>`;
  },
});
ACTIONS["export-calendar"] = () => downloadFile("timetable-fall-2026.ics", "text/calendar", calendarFile());

/* ------------------------------- transcript ------------------------------ */

function plannedGpa() {
  const rows = registered().filter((c) => S.planner[c.code] !== undefined && S.planner[c.code] !== "");
  const credits = creditsOf(rows), points = rows.reduce((n, c) => n + c.credits * Number(S.planner[c.code]), 0);
  const cgpa = SEMESTERS.at(-1).cgpa;
  return { count: rows.length, term: credits ? points / credits : null, cgpa: credits ? (cgpa * DEGREE.earned + points) / (DEGREE.earned + credits) : null };
}

route("/academics/transcript", {
  title: "Transcript", group: "Academics", nav: "transcript",
  page: () => {
    const plan = plannedGpa();
    const rows = [...SEMESTERS, { name: TERM.name, courses: registered().length, current: true }];
    return html`${academicsHead("#/academics/transcript")}
      <div class="grid g-4">
        ${stat({ label: "CGPA", value: SEMESTERS.at(-1).cgpa.toFixed(2), unit: "/ 4.00", foot: `After ${SEMESTERS.length} completed semesters` })}
        ${stat({ label: "Credits earned", value: DEGREE.earned, foot: `of ${DEGREE.total} on your curriculum plan` })}
        ${stat({ label: "Courses passed", value: DEGREE.passed, foot: "1 passed by substitute" })}
        ${stat({ label: "Standing", small: true, value: badge("Good standing", "green"), foot: "No academic probation" })}
      </div>
      <div class="grid g-main mt-16">
        <div class="stack">
          <div class="card">
            <div class="card-head"><h3>Semester record</h3>${badge("Unofficial")}<div class="right"><button class="btn btn-sm" data-action="print-transcript">Print</button></div></div>
            ${table("transcript", [
              { label: "Session", cls: "strong", cell: (s) => s.name },
              { label: "Courses", cls: "c num", cell: (s) => s.courses },
              { label: "GPA", cls: "r num", cell: (s) => (s.current ? "—" : s.gpa.toFixed(2)) },
              { label: "CGPA", cls: "r num", cell: (s) => (s.current ? "—" : s.cgpa.toFixed(2)) },
              { label: "Status", cls: "r", cell: (s) => (s.current ? badge("In progress", "blue") : badge("Completed")) },
            ], rows, (s) => (s.current ? "is-current" : ""))}
            <div class="card-foot"><span>Course grades are included in the official transcript.</span><a class="btn btn-sm ml-auto" href="#/services/requests/new?type=transcript">Request official transcript</a></div>
          </div>
          <div class="card">
            <div class="card-head"><h3>GPA planner</h3><span class="sub">Pick the grades you expect</span><button class="btn btn-sm ml-auto" data-action="clear-planner"${!plan.count && html` disabled`}>Clear</button></div>
            <div class="card-body planner">${registered().map((c) => html`<label for="g-${slug(c.code)}"><span>${c.name} <span class="muted">(${c.credits} cr)</span></span><select class="input select-sm" id="g-${slug(c.code)}" data-planner="${c.code}">${options([["", "Grade"], ...GRADES.map(([g, p]) => [p, g])], S.planner[c.code])}</select></label>`)}</div>
            <div class="card-foot" aria-live="polite">${plan.count ? html`<span>Expected semester GPA <b>${plan.term.toFixed(2)}</b> · CGPA would be <b>${plan.cgpa.toFixed(2)}</b></span><span class="ml-auto">${plan.count} of ${registered().length} courses graded</span>` : html`<span>An estimate on the standard 4.00 scale. It does not affect your record.</span>`}</div>
          </div>
        </div>
        <div class="stack">
          <div class="card"><div class="card-head"><h3>GPA by semester</h3></div><div class="card-body">${gpaChart()}</div></div>
          ${callout("Unofficial record", "This view is for your reference. Request an attested transcript from the Registrar Office for official use.")}
        </div>
      </div>`;
  },
});
ACTIONS["clear-planner"] = () => update((s) => { s.planner = {}; });
ACTIONS["print-transcript"] = () => printPage("Unofficial transcript", html`
  <p>CGPA <b>${SEMESTERS.at(-1).cgpa.toFixed(2)}</b> / 4.00 · ${DEGREE.earned} of ${DEGREE.total} credits earned</p>
  ${printTable(["Session", "Courses", "GPA", "CGPA"], SEMESTERS.map((s) => [s.name, s.courses, s.gpa.toFixed(2), s.cgpa.toFixed(2)]))}
  <h2>In progress: ${TERM.name}</h2>${printTable(["Code", "Course", "Credit hours"], registered().map((c) => [c.code, c.name, c.credits]))}
  <p>Unofficial record, not valid for official use.</p>`);

/* --------------------------------- roadmap ------------------------------- */

route("/academics/roadmap", {
  title: "Degree roadmap", group: "Academics", nav: "roadmap",
  page: () => {
    const pct = Math.round((100 * DEGREE.earned) / DEGREE.total), current = creditsOf(registered());
    const left = Math.max(0, DEGREE.total - DEGREE.earned - current), width = (n) => Math.min(100, Math.round((100 * n) / DEGREE.total));
    const line = (label, n, cls = "") => html`<div class="flex between small" style="margin:10px 0 6px"><span class="muted">${label}</span><span class="num strong">${n}</span></div><div class="bar ${cls}"><span style="width:${width(n)}%"></span></div>`;
    return html`${academicsHead("#/academics/roadmap")}
      <div class="grid g-side">
        <div class="stack">
          <div class="card"><div class="card-head"><h3>Credits</h3><span class="sub">${DEGREE.total} on your plan</span></div><div class="card-body"><div class="center-block">${ring(pct, "earned")}</div>${line("Earned", DEGREE.earned, "is-green")}${line("In progress", current)}${line("Remaining after this term", left)}</div></div>
          ${callout("Two courses eligible to register", html`Your plan shows 2 courses marked ${badge("ETR")}. Confirm these with your advisor before the next registration window.`)}
        </div>
        <div class="card"><div class="card-head"><h3>Semester ladder</h3><span class="sub">BS (SE) · 4 years</span></div>
          <ul class="list">
            ${SEMESTERS.map((s) => listItem({ ico: "tick", tone: "green", title: html`${s.name} ${s.label && badge(s.label)}`, meta: `${s.courses} course${s.courses > 1 ? "s" : ""} · GPA ${s.gpa.toFixed(2)}`, right: badge("Completed", "green") }))}
            ${listItem({ ico: "clock", title: html`${TERM.name} ${badge(`Semester ${TERM.semester}`, "blue")}`, meta: `${registered().length} courses · ${current} credit hours · in progress`, right: html`<a class="btn btn-sm" href="#/academics/courses">View courses</a>` })}
          </ul>
          <div class="card-foot"><span>Roadmaps are a planning guide. Confirm sequencing with your academic advisor.</span></div></div>
      </div>`;
  },
});
