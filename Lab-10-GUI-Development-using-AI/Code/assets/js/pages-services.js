/* Tasks, requests, messages, profile. */

const OFFICES = ["Registrar Office", "Accounts Office", "IT Helpdesk"];

const servicesHead = (active) => html`
  ${pageHead("Services", "Tasks, requests and messages in one place", html`<a class="btn" href="#/services/messages">New message</a><a class="btn btn-primary" href="#/services/requests/new">New request</a>`)}
  ${tabs([["Tasks & deadlines", "#/services/tasks"], ["Requests", "#/services/requests"], ["Messages", "#/services/messages"]], active)}`;

function removeWithUndo(list, id, text) {
  const index = S[list].findIndex((x) => x.id === id);
  if (index < 0) return;
  const [item] = S[list].splice(index, 1);
  update(() => {});
  toast(text, () => update((s) => { s[list].splice(index, 0, item); }));
}

/* ---------------------------------- tasks -------------------------------- */

function dueBadge(t) {
  if (t.done) return badge("Done", "green");
  const left = daysBetween(now(), parseDate(t.due));
  if (left < 0) return badge(`Overdue by ${-left} day${left === -1 ? "" : "s"}`, "red");
  return badge(left === 0 ? "Due today" : left === 1 ? "Due tomorrow" : `Due ${fmtShort(t.due)}`, left <= 2 ? "amber" : "blue");
}

const taskRow = (t) => html`<li class="list-item task${t.done ? " is-done" : ""}">
  <input type="checkbox" class="pick" id="done-${t.id}" data-task="${t.id}" aria-label="Mark ${t.title} as done"${t.done && html` checked`}>
  <div class="li-main"><div class="li-title">${t.title}</div><div class="li-meta">${dueBadge(t)}${t.priority !== "Normal" && badge(t.priority, t.priority === "High" ? "red" : "plain")}<span>${t.course}</span></div></div>
  <div class="li-right row-actions"><button class="btn btn-sm btn-icon" data-action="edit-task" data-id="${t.id}" aria-label="Edit ${t.title}">${icon("edit", 15)}</button><button class="btn btn-sm btn-icon" data-action="delete-task" data-id="${t.id}" aria-label="Delete ${t.title}">${icon("trash", 15)}</button></div></li>`;

/* p keeps ids unique when the page form and the dialog are both present. */
const taskFields = (p, t = {}) => html`
  ${field("Task", `${p}-title`, html`<input class="input" id="${p}-title" name="title" maxlength="120" placeholder="e.g. Submit SCD lab report" value="${t.title || ""}">`)}
  <div class="grid g-2 tight-grid">
    ${field("Due date", `${p}-due`, html`<input class="input" id="${p}-due" name="due" type="date" value="${t.due || isoDate(addDays(now(), 7))}">`)}
    ${field("Priority", `${p}-pri`, html`<select class="input" id="${p}-pri" name="priority">${options(["Normal", "High", "Low"], t.priority)}</select>`)}
  </div>
  ${field("Course", `${p}-course`, html`<select class="input" id="${p}-course" name="course">${options([...new Set(["General", ...registered().map((c) => c.name), ...(t.course ? [t.course] : [])])], t.course)}</select>`)}`;

route("/services/tasks", {
  title: "Tasks & deadlines", group: "Services", nav: "tasks",
  page: () => {
    const f = UI.filter["task-show"], active = activeTasks(), done = S.tasks.filter((t) => t.done);
    const list = f === "active" ? active : f === "done" ? done : [...active, ...done];
    return html`${servicesHead("#/services/tasks")}
      <div class="grid g-main">
        <div class="card"><div class="card-head"><h3>My tasks</h3>${badge(`${active.length} active`)}<div class="right">${filterSelect("task-show", "Show", [["", "All"], ["active", "Active"], ["done", "Completed"]])}</div></div>
          ${list.length ? html`<ul class="list">${list.map(taskRow)}</ul>` : S.tasks.length ? empty("list", "Nothing in this list", "Change the filter to see your other tasks.") : empty("list", "No tasks yet", "Add assignments, lab reports and project milestones so they appear on your dashboard and timetable.")}
          ${done.length > 0 && html`<div class="card-foot"><span>${done.length} completed</span><button class="btn btn-sm ml-auto" data-action="clear-done">Clear completed</button></div>`}</div>
        <div class="card"><div class="card-head"><h3>Add a task</h3></div><form class="card-body" data-form="task" novalidate>${taskFields("t")}<button class="btn btn-primary btn-block">Add task</button></form></div>
      </div>`;
  },
});

ACTIONS["quick-task"] = (el) => taskDialog("Add a task", { course: el.dataset.course });
ACTIONS["edit-task"] = (el) => taskDialog("Edit task", S.tasks.find((t) => t.id === el.dataset.id));
const taskDialog = (title, t) => openDialog(title, html`<form data-form="task" data-id="${t.id || ""}" novalidate><div class="card-body">${taskFields("d", t)}</div><div class="dialog-foot"><button type="button" class="btn" data-action="close-dialog">Cancel</button><button class="btn btn-primary">Save task</button></div></form>`);

FORMS.task = (data, form) => {
  const t = { title: data.get("title").trim(), due: data.get("due"), priority: data.get("priority"), course: data.get("course") };
  if (!t.title) return formError(form, "Write what the task is.", "title");
  if (!t.due) return formError(form, "Choose a due date.", "due");
  const existing = S.tasks.find((x) => x.id === form.dataset.id);
  if (existing) Object.assign(existing, t);
  else S.tasks.push({ id: nextId("TASK"), done: false, ...t });
  form.reset();
  closeDialog();
  update(() => {});
  toast(existing ? "Task updated" : "Task added");
};
ACTIONS["delete-task"] = (el) => removeWithUndo("tasks", el.dataset.id, "Task deleted");
ACTIONS["clear-done"] = () => {
  const before = S.tasks;
  update((s) => { s.tasks = s.tasks.filter((t) => !t.done); });
  toast("Completed tasks cleared", () => update((s) => { s.tasks = before; }));
};

/* --------------------------------- requests ------------------------------ */

const requestTitle = (r) => (r.type === "registration" ? "Registration change" : REQUEST_TYPES[r.type].title);
const requestOffice = (r) => (r.type === "registration" ? "Registrar Office" : REQUEST_TYPES[r.type].office);
const requestBadge = (r) => badge(r.status, { Submitted: "blue", Draft: "amber" }[r.status] || "plain");

/* Call inside update(): files the request and the automatic confirmation. */
function addRequest(r) {
  const full = { id: nextId("REQ"), status: "Submitted", at: stamp(), history: [["Submitted", stamp()]], ...r };
  S.requests.unshift(full);
  confirmRequest(full);
}
function confirmRequest(r) {
  S.messages.unshift({ id: nextId("MSG"), folder: "inbox", who: "eDU Board (automatic)", subject: `${r.id}: ${requestTitle(r)} recorded`, body: `Your request ${r.id} was recorded for the ${requestOffice(r)}.\n\nThis is a demo portal: it is saved in this browser and has not been sent to the university.`, at: stamp(), read: false });
  logActivity(`Submitted request ${r.id}`);
}

route("/services/requests", {
  title: "Requests", group: "Services", nav: "requests",
  page: () => {
    const count = (s) => S.requests.filter((r) => r.status === s).length;
    return html`${servicesHead("#/services/requests")}
      <div class="grid g-3">
        ${stat({ label: "Open requests", value: count("Submitted"), foot: "Typical turnaround: 3 working days" })}
        ${stat({ label: "Drafts", value: count("Draft"), foot: "Not submitted yet" })}
        ${stat({ label: "Withdrawn", value: count("Withdrawn"), foot: `Session ${TERM.name}` })}
      </div>
      <div class="card mt-16"><div class="card-head"><h3>Start a request</h3><span class="sub">Choose a service</span></div><div class="card-body tiles">${requestTiles()}</div></div>
      <div class="card mt-16"><div class="card-head"><h3>My requests</h3>${badge(TERM.name)}</div>
        ${S.requests.length ? table("requests", [
          { label: "Request", sort: (r) => requestTitle(r), cell: (r) => html`<a class="strong plain" href="#/services/requests/${r.id}">${requestTitle(r)}</a><div class="dim">${code(r.id)}</div>` },
          { label: "Office", cell: requestOffice },
          { label: "Date", cls: "dim", sort: (r) => r.at, cell: (r) => fmtStamp(r.at) },
          { label: "Status", cell: requestBadge },
          { label: "", cls: "r", cell: (r) => html`<a class="btn btn-sm" href="#/services/requests/${r.id}${r.status === "Draft" ? "/edit" : ""}">${r.status === "Draft" ? "Continue" : "View"}</a>` },
        ], S.requests) : empty("send", "No requests submitted", "Submitted requests and drafts show their status here.")}</div>`;
  },
});
const requestTiles = () => Object.entries(REQUEST_TYPES).map(([id, t]) => html`<a class="btn tile" href="#/services/requests/new?type=${id}"><strong>${t.title}</strong><span>${t.desc}</span></a>`);

function requestForm(type, draft, query) {
  const t = REQUEST_TYPES[type], saved = draft ? draft.values : {};
  const control = (f) => {
    const id = `r-${f.name}`, value = saved[f.name] ?? query.get(f.name) ?? f.value ?? "";
    return field(f.label, id, f.type === "select" ? html`<select class="input" id="${id}" name="${f.name}">${options(f.options(), value)}</select>`
      : html`<input class="input" id="${id}" name="${f.name}" type="${f.type}" value="${value}"${f.min && html` min="${f.min}" max="${f.max}"`} placeholder="${f.placeholder || ""}" maxlength="120">`);
  };
  return html`${pageHead(t.title, `Goes to the ${t.office}`, html`<a class="btn" href="#/services/requests">Cancel</a>`)}
    <form class="card narrow" data-form="request" data-type="${type}" data-id="${draft ? draft.id : ""}" novalidate><div class="card-body">
      ${t.fields.map(control)}
      ${field("Details", "r-note", html`<textarea class="input" id="r-note" name="note" rows="5" maxlength="2000" placeholder="Explain what you need and why">${draft ? draft.note : ""}</textarea>`)}
      <div class="flex gap-8 wrap"><button class="btn btn-primary" value="submit">Submit request</button><button class="btn" value="draft">Save as draft</button></div></div></form>`;
}

route("/services/requests/new", {
  title: "New request", group: "Services", nav: "requests",
  page: ({ query }) => (Object.hasOwn(REQUEST_TYPES, query.get("type") || "") ? requestForm(query.get("type"), null, query)
    : html`${pageHead("New request", "Choose a service", html`<a class="btn" href="#/services/requests">Cancel</a>`)}<div class="card"><div class="card-body tiles">${requestTiles()}</div></div>`),
});
route("/services/requests/:id/edit", {
  title: "Edit draft", group: "Services", nav: "requests",
  page: ({ params, query }) => {
    const r = S.requests.find((x) => x.id === params.id && x.status === "Draft");
    return r ? requestForm(r.type, r, query) : notFound("draft", "/services/requests");
  },
});

FORMS.request = (data, form, submitter) => {
  const type = form.dataset.type, t = REQUEST_TYPES[type], draft = submitter && submitter.value === "draft";
  const values = Object.fromEntries(t.fields.map((f) => [f.name, String(data.get(f.name) || "").trim()])), note = data.get("note").trim();
  if (!draft) {
    for (const f of t.fields) {
      if (!values[f.name]) return formError(form, `Fill in “${f.label}”.`, f.name);
      if (f.type === "number" && !(Number.isInteger(Number(values[f.name])) && Number(values[f.name]) >= f.min && Number(values[f.name]) <= f.max)) return formError(form, `“${f.label}” must be a whole number from ${f.min} to ${f.max}.`, f.name);
    }
    if (values.from && values.to < values.from) return formError(form, "The end date is before the start date.", "to");
    if (note.length < 10) return formError(form, "Add a few words in “Details” so the office can act on it.", "note");
  }
  const details = t.fields.map((f) => [f.label, f.type === "date" && values[f.name] ? fmtDate(values[f.name]) : values[f.name] || "—"]);
  const status = draft ? "Draft" : "Submitted";
  let r = S.requests.find((x) => x.id === form.dataset.id);
  if (!r) { r = { id: nextId("REQ"), history: [] }; S.requests.unshift(r); }
  Object.assign(r, { type, values, details, note, status, at: stamp() });
  r.history.push([draft ? "Draft saved" : "Submitted", stamp()]);
  if (!draft) confirmRequest(r);
  saveState();
  go(draft ? "/services/requests" : `/services/requests/${r.id}`);
  toast(draft ? "Draft saved" : `Request ${r.id} submitted`);
};

route("/services/requests/:id", {
  title: "Request details", group: "Services", nav: "requests",
  page: ({ params }) => {
    const r = S.requests.find((x) => x.id === params.id);
    if (!r) return notFound("request", "/services/requests");
    return html`${pageHead(requestTitle(r), html`${r.id} · ${requestOffice(r)}`, html`<a class="btn" href="#/services/requests">All requests</a>
        ${r.status === "Submitted" && html`<button class="btn btn-danger" data-action="withdraw-request" data-id="${r.id}">Withdraw</button>`}
        ${r.status === "Draft" && html`<a class="btn btn-primary" href="#/services/requests/${r.id}/edit">Continue draft</a>`}
        ${r.status !== "Submitted" && html`<button class="btn btn-danger" data-action="delete-request" data-id="${r.id}">Delete</button>`}`)}
      <div class="grid g-main">
        <div class="card"><div class="card-head"><h3>Details</h3><div class="right">${requestBadge(r)}</div></div><div class="card-body"><dl class="dl">${r.details.map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl>${r.note && html`<p class="pre">${r.note}</p>`}</div></div>
        <div class="card"><div class="card-head"><h3>History</h3></div><ul class="list">${r.history.map(([text, at]) => listItem({ ico: "clock", title: text, meta: fmtStamp(at) }))}</ul></div>
      </div>`;
  },
});
ACTIONS["withdraw-request"] = (el) => confirmDialog("Withdraw this request?", "The office will not act on it. You can start a new request at any time.", "Withdraw request", () => {
  const r = S.requests.find((x) => x.id === el.dataset.id);
  /* Undo the course change too, unless the courses changed again since. */
  const revert = r.undo && JSON.stringify(r.undo.after) === JSON.stringify(S.courses);
  update((s) => {
    r.status = "Withdrawn";
    r.history.push(["Withdrawn", stamp()]);
    if (revert) Object.assign(s, r.undo.before);
    logActivity(`Withdrew request ${r.id}`);
  });
  toast(revert ? "Request withdrawn and your courses restored" : "Request withdrawn");
});
ACTIONS["delete-request"] = (el) => { const id = el.dataset.id; go("/services/requests"); removeWithUndo("requests", id, "Request deleted"); };

/* --------------------------------- messages ------------------------------ */

const recipients = () => [...OFFICES, ...new Set(registered().map((c) => c.faculty).filter(Boolean))];

route("/services/messages", {
  title: "Messages", group: "Services", nav: "messages",
  page: ({ query }) => {
    const folder = query.get("folder") === "sent" ? "sent" : "inbox", list = S.messages.filter((m) => m.folder === folder);
    const link = (id, text) => html`<a class="seg${folder === id ? " is-on" : ""}" href="#/services/messages${id === "sent" ? "?folder=sent" : ""}">${text}</a>`;
    const to = query.get("to") || "", all = recipients();
    return html`${servicesHead("#/services/messages")}
      <div class="grid g-main">
        <div class="card"><div class="card-head"><h3>${folder === "sent" ? "Sent" : "Inbox"}</h3>${badge(`${unreadMessages().length} unread`)}<div class="right segs">${link("inbox", "Inbox")}${link("sent", "Sent")}</div></div>
          ${list.length ? html`<ul class="list">${list.map((m) => html`<li><a class="list-item plain msg${!m.read && folder === "inbox" ? " is-unread" : ""}" href="#/services/messages/${m.id}"><span class="li-ico tone-blue">${icon(folder === "sent" ? "send" : "message")}</span><div class="li-main"><div class="li-title">${m.subject}</div><div class="li-meta">${folder === "sent" ? "To " : ""}${m.who}</div></div><div class="li-right small muted">${fmtStamp(m.at)}</div></a></li>`)}</ul>`
            : empty("message", folder === "sent" ? "Nothing sent yet" : "No messages", folder === "sent" ? "Messages you send are kept here." : "Confirmations and replies will appear here.")}</div>
        <div class="card"><div class="card-head"><h3>New message</h3></div><form class="card-body" data-form="message" novalidate>
          ${field("To", "m-to", html`<select class="input" id="m-to" name="to">${options(all, all.includes(to) ? to : all[0])}</select>`)}
          ${field("Subject", "m-subj", html`<input class="input" id="m-subj" name="subject" maxlength="120" placeholder="Short subject" value="${query.get("subject") || ""}">`)}
          ${field("Message", "m-body", html`<textarea class="input" id="m-body" name="body" rows="5" maxlength="4000" placeholder="Describe your question…"></textarea>`)}
          <button class="btn btn-primary btn-block">Send message</button><p class="tiny muted">Demo: messages are saved in this browser and not delivered.</p></form></div>
      </div>`;
  },
});
FORMS.message = (data, form) => {
  const subject = data.get("subject").trim(), body = data.get("body").trim();
  if (!subject) return formError(form, "Add a subject.", "subject");
  if (!body) return formError(form, "Write your message.", "body");
  S.messages.unshift({ id: nextId("MSG"), folder: "sent", who: data.get("to"), subject, body, at: stamp(), read: true });
  saveState();
  form.reset();
  go("/services/messages?folder=sent");
  render();
  toast("Message saved to Sent");
};

route("/services/messages/:id", {
  title: "Message", group: "Services", nav: "messages",
  page: ({ params }) => {
    const m = S.messages.find((x) => x.id === params.id);
    if (!m) return notFound("message", "/services/messages");
    if (!m.read) { m.read = true; saveState(); }
    const back = `/services/messages${m.folder === "sent" ? "?folder=sent" : ""}`;
    return html`${pageHead(m.subject, `${m.folder === "sent" ? "To" : "From"} ${m.who} · ${fmtStamp(m.at)}`, html`<a class="btn" href="#${back}">Back</a><button class="btn btn-danger" data-action="delete-message" data-id="${m.id}" data-back="${back}">Delete</button>
        ${recipients().includes(m.who) && html`<a class="btn btn-primary" href="#/services/messages?to=${encodeURIComponent(m.who)}&subject=${encodeURIComponent(m.subject)}">Write again</a>`}`)}
      <div class="card narrow"><div class="card-body"><p class="pre flush">${m.body}</p></div></div>`;
  },
});
ACTIONS["delete-message"] = (el) => { const { id, back } = el.dataset; go(back); removeWithUndo("messages", id, "Message deleted"); };

/* --------------------------------- profile ------------------------------- */

route("/profile", {
  title: "Profile & security", group: "Account", nav: "profile",
  page: ({ query }) => {
    const all = query.get("activity") === "all", log = all ? S.activity : S.activity.slice(0, 5);
    const age = daysBetween(parseDate(S.passwordChanged), now()), session = readSession();
    const fixed = (label, value) => { const id = `x-${slug(label)}`; return field(label, id, html`<input class="input" id="${id}" value="${value}" readonly>`); };
    const lines = [["Program", STUDENT.program], ["Structure", STUDENT.structure], ["Batch", STUDENT.batch], ["Section", STUDENT.section], ["Enrollment no.", STUDENT.enrollment], ["Session", TERM.name]];
    return html`${pageHead("Profile & security", "Your account details, password and recent activity", html`<button class="btn" data-action="sign-out">Sign out</button>`)}
      <div class="grid g-side">
        <div class="stack">
          <div class="card"><div class="card-body text-center"><div class="avatar avatar-lg">${STUDENT.initials}</div><div class="strong">${STUDENT.name}</div><div class="small muted">${STUDENT.reg}</div><div class="flex gap-8" style="justify-content:center;margin-top:10px">${badge("Active", "green")}${badge(`Semester ${TERM.semester}`, "blue")}</div></div></div>
          <div class="card"><div class="card-head"><h3>Programme</h3></div><div class="card-body"><dl class="dl">${lines.map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl></div></div>
          <div class="card"><div class="card-head"><h3>Recent activity</h3>${S.activity.length > 5 && html`<a class="small ml-auto" href="#/profile${all ? "" : "?activity=all"}">${all ? "Show less" : "All activity"}</a>`}</div><ul class="list">${log.map((a) => listItem({ ico: "tick", title: a.text, meta: fmtStamp(a.at) }))}</ul></div>
        </div>
        <div class="stack">
          <div class="card"><div class="card-head"><h3>Account details</h3></div><form class="card-body" data-form="contact" novalidate>
            <div class="grid g-2 form-grid">${fixed("Full name", STUDENT.name)}${fixed("Registration no.", STUDENT.reg)}
              ${field("Email", "c-email", html`<input class="input" id="c-email" name="email" type="email" value="${S.contact.email}" autocomplete="email">`)}
              ${field("Phone (optional)", "c-phone", html`<input class="input" id="c-phone" name="phone" type="tel" value="${S.contact.phone}" autocomplete="tel">`)}</div>
            <button class="btn btn-primary">Save contact details</button>
            <p class="small muted">Name and programme changes are handled by the Registrar Office. <a href="#/services/requests/new?type=correction">Raise a request</a>.</p></form></div>
          <div class="card"><div class="card-head"><h3>Password</h3><span class="sub">${age < 1 ? "Changed today" : age < 14 ? `Last changed ${age} day${age === 1 ? "" : "s"} ago` : `Last changed ${Math.floor(age / 7)} weeks ago`}</span></div><form class="card-body" data-form="password" novalidate>
            <div class="grid g-2 form-grid">
              ${field("Current password", "cur", html`<input class="input" id="cur" name="current" type="password" autocomplete="current-password">`)}
              ${field("New password", "new", html`<input class="input" id="new" name="next" type="password" placeholder="At least 8 characters" autocomplete="new-password">`)}
              ${field("Confirm new password", "conf", html`<input class="input" id="conf" name="confirm" type="password" autocomplete="new-password">`)}</div>
            <button class="btn btn-primary">Update password</button></form></div>
          <div class="card"><div class="card-head"><h3>Sign-in security</h3></div><ul class="list">
            ${listItem({ ico: "lock", title: "Two-factor authentication", meta: "Needs the university sign-in server", right: badge("Not in demo") })}
            ${listItem({ ico: "screen", tone: "green", title: "Current session", meta: session ? `Started ${fmtStamp(session.at)}` : "", right: badge("This device", "green") })}</ul>
            <div class="card-foot"><span>Ends every session in this browser, including other tabs.</span><button class="btn btn-sm ml-auto" data-action="sign-out-all">Sign out everywhere</button></div></div>
          <div class="card"><div class="card-head"><h3>Notifications</h3></div><div class="card-body">${PREFS.map(([id, label]) => html`<label class="check pref"><input type="checkbox" id="pref-${id}" data-pref="${id}"${S.prefs[id] && html` checked`}> ${label}</label>`)}</div></div>
          <div class="card"><div class="card-head"><h3>Portal date</h3></div><div class="card-body">
            <p class="small muted flush">The data was copied on ${fmtDate(TERM.snapshot)}. Staying on that day keeps registration and evaluations open. On the real date, passed deadlines close.</p>
            <label class="check pref"><input type="radio" name="clock" id="clock-snapshot" data-clock="snapshot"${S.clock === "snapshot" && html` checked`}> ${fmtDate(TERM.snapshot)} (demo)</label>
            <label class="check pref"><input type="radio" name="clock" id="clock-real" data-clock="real"${S.clock === "real" && html` checked`}> Today's real date</label></div></div>
        </div>
      </div>`;
  },
});

FORMS.contact = (data, form) => {
  const email = data.get("email").trim(), phone = data.get("phone").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return formError(form, "Enter a valid email address.", "email");
  if (phone && !/^\+?[\d\s-]{7,16}$/.test(phone)) return formError(form, "Enter a valid phone number, or leave it empty.", "phone");
  form.reset();
  update((s) => { s.contact = { email, phone }; logActivity("Updated contact details"); });
  toast("Contact details saved");
};
FORMS.password = (data, form) => {
  const next = data.get("next");
  if (digest(data.get("current")) !== S.password) return formError(form, "Your current password is wrong.", "current");
  if (next.length < 8) return formError(form, "The new password needs at least 8 characters.", "next");
  if (digest(next) === S.password) return formError(form, "Choose a password you are not using now.", "next");
  if (next !== data.get("confirm")) return formError(form, "The two new passwords do not match.", "confirm");
  form.reset();
  update((s) => { s.password = digest(next); s.passwordChanged = stamp(); logActivity("Changed password"); });
  toast("Password updated");
};
ACTIONS["sign-out-all"] = () => confirmDialog("Sign out everywhere?", "You will need to sign in again in every tab of this browser.", "Sign out everywhere", () => { S.epoch += 1; signOut(); });
