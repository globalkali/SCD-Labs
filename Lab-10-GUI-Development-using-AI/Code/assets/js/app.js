/* Shell, search, notifications, event wiring and start-up. Loaded last. */

const NAV = [
  ["Overview", [["dashboard", "Dashboard", "/dashboard", "grid"]]],
  ["Academics", [["courses", "Current courses", "/academics/courses", "book"], ["attendance", "Attendance", "/academics/attendance", "check"], ["timetable", "Timetable", "/academics/timetable", "calendar"], ["transcript", "Transcript", "/academics/transcript", "file"], ["roadmap", "Degree roadmap", "/academics/roadmap", "map"]]],
  ["Exams & results", [["results", "Assessment results", "/exams/results", "chart"], ["seating", "Seating plan", "/exams/seating", "seat"], ["admit", "Admit cards", "/exams/admit", "card"], ["surveys", "Exams & surveys", "/exams/surveys", "clipboard"]]],
  ["Finance", [["ledger", "Fee ledger", "/finance/ledger", "wallet"], ["payments", "Payments", "/finance/payments", "receipt"]]],
  ["Services", [["tasks", "Tasks & deadlines", "/services/tasks", "list"], ["requests", "Requests", "/services/requests", "send"], ["messages", "Messages", "/services/messages", "message"]]],
  ["Account", [["profile", "Profile & security", "/profile", "user"], ["help", "Help", "/help", "help"]]],
];

/* --------------------------------- shell --------------------------------- */

function shell(found, body) {
  const counts = { surveys: evaluationsOpen() ? pendingEvaluations().length : 0, tasks: activeTasks().length, requests: openRequests().length, messages: unreadMessages().length };
  const unread = notifications().filter((n) => n.unread).length;
  return html`<div class="shell">
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="#/dashboard"><span class="brand-mark">UIT</span><span><span class="brand-name">eDU Board</span><span class="brand-sub">Student</span></span></a>
      <nav class="nav" aria-label="Main">${NAV.map(([label, items]) => html`<div class="nav-group"><div class="nav-label">${label}</div>${items.map(([id, title, path, ico]) => html`<a class="nav-item${found.nav === id ? " is-active" : ""}" href="#${path}"${found.nav === id && html` aria-current="page"`}>${icon(ico, 17)}<span>${title}</span>${counts[id] > 0 && html`<span class="nav-count">${counts[id]}</span>`}</a>`)}</div>`)}</nav>
      <div class="sidebar-foot"><div class="term-card"><div class="t1">Current term</div><div class="t2">${TERM.name}</div><div class="t3">${weekLabel()} · ${registered().length} courses registered</div></div>
        <button class="nav-item sign-out" data-action="sign-out">${icon("logout", 17)}<span>Sign out</span></button></div>
    </aside>
    <div class="shell-main">
      <header class="topbar">
        <button class="icon-btn menu-toggle" id="menu-btn" data-action="toggle-menu" aria-label="Open navigation">${icon("menu", 18)}</button>
        <div class="topbar-title"><div class="crumb">Student portal${found.group && ` / ${found.group}`}</div><div class="tt">${found.title}</div></div>
        <button class="search" id="search-btn" data-action="open-search" aria-label="Search portal">${icon("search")}<span>Search portal</span><kbd>Ctrl K</kbd></button>
        <a class="icon-btn" href="#/help" aria-label="Help">${icon("help", 17)}</a>
        <button class="icon-btn" id="bell-btn" data-action="toggle-notifications" aria-label="Notifications, ${unread} unread" aria-expanded="false">${icon("bell", 17)}${unread > 0 && html`<span class="dot"></span>`}</button>
        <a class="user-chip" href="#/profile"><span class="avatar">${STUDENT.initials}</span><span class="user-meta"><span class="n">${STUDENT.name}</span><span class="r">${STUDENT.reg}</span></span></a>
      </header>
      <main class="page">${body}</main>
    </div>
  </div>`;
}

/* Redraws the current page, keeping focus, scroll and half-typed text. */
function render() {
  const { path, query } = parseHash();
  const found = matchRoute(path) || { title: "Page not found", page: () => notFound(), params: {} };
  const root = $("#root"), focusId = document.activeElement && document.activeElement.id, navScroll = $(".nav") ? $(".nav").scrollTop : 0;
  const samePage = root.dataset.address === location.hash;
  const typed = samePage ? $$("form input:not([type=radio]):not([type=checkbox]), form textarea, form select", root).filter((el) => el.id && (el.tagName === "SELECT" ? el.selectedIndex !== Math.max(0, [...el.options].findIndex((o) => o.defaultSelected)) : el.value !== el.defaultValue)).map((el) => [el.id, el.value]) : [];

  /* Page first: opening a message marks it read, which changes the counts. */
  const body = found.page({ params: found.params, query });
  root.className = path === "/login" ? "login-body" : "";
  root.innerHTML = path === "/login" ? body : shell(found, body);
  root.dataset.address = location.hash;
  document.title = `${found.title} · eDU Board Student Portal`;

  typed.forEach(([id, value]) => { const el = document.getElementById(id); if (el) el.value = value; });
  if ($(".nav")) $(".nav").scrollTop = navScroll;
  if (samePage && focusId && document.getElementById(focusId)) document.getElementById(focusId).focus({ preventScroll: true });
}

ACTIONS["toggle-menu"] = () => document.body.classList.toggle("nav-open");
ACTIONS["close-dialog"] = closeDialog;
ACTIONS.sort = (el) => {
  const col = Number(el.dataset.col), s = UI.sort[el.dataset.table];
  UI.sort[el.dataset.table] = { col, dir: s && s.col === col ? -s.dir : 1 };
  render();
};

/* ----------------------------- notifications ----------------------------- */

function closePopover() {
  const p = $("#popover");
  if (p.hidden) return;
  p.hidden = true;
  if ($("#bell-btn")) $("#bell-btn").setAttribute("aria-expanded", "false");
}
function drawPopover() {
  const list = notifications();
  $("#popover").innerHTML = html`<div class="card-head"><h3>Notifications</h3>${list.some((n) => n.unread) && html`<button class="link small ml-auto" data-action="read-all">Mark all as read</button>`}</div>
    ${list.length ? html`<ul class="list">${list.map((n) => html`<li><a class="list-item plain${n.unread ? " is-unread" : ""}" href="${n.href}" data-action="open-notification" data-id="${n.id}"><span class="li-ico tone-${n.tone}">${icon(n.icon)}</span><div class="li-main"><div class="li-title">${n.title}</div><div class="li-meta">${n.meta}</div></div></a></li>`)}</ul>` : empty("bell", "No notifications", "Deadlines and messages will show here.")}
    <div class="card-foot"><a class="small" href="#/profile">Notification settings</a></div>`;
}
const markRead = (ids) => update((s) => { s.readNotifications = [...new Set([...s.readNotifications, ...ids])].slice(-200); });
ACTIONS["toggle-notifications"] = (el) => {
  const p = $("#popover");
  if (!p.hidden) return closePopover();
  drawPopover();
  p.hidden = false;
  el.setAttribute("aria-expanded", "true");
};
ACTIONS["read-all"] = () => { markRead(notifications().map((n) => n.id)); drawPopover(); };
/* The link itself still navigates. */
ACTIONS["open-notification"] = (el) => { closePopover(); markRead([el.dataset.id]); };

/* --------------------------------- search -------------------------------- */

function searchItems() {
  const act = (title, action) => ({ title, meta: "Action", icon: "arrow", run: () => ACTIONS[action]({ dataset: {} }) });
  return [
    ...NAV.flatMap(([group, items]) => items.map(([, title, path, ico]) => ({ title, meta: group, icon: ico, path }))),
    { title: "Add / drop course", meta: "Academics", icon: "book", path: "/academics/register" },
    { title: NOTICE.title, meta: "Announcement", icon: "info", path: "/notice" },
    ...registered().map((c) => ({ title: c.name, meta: `${c.code} · ${c.faculty || "Faculty to be confirmed"}`, icon: "book", path: `/academics/courses/${slug(c.code)}` })),
    ...Object.entries(REQUEST_TYPES).map(([id, t]) => ({ title: t.title, meta: `Start a request · ${t.desc}`, icon: "send", path: `/services/requests/new?type=${id}` })),
    ...S.tasks.map((t) => ({ title: t.title, meta: `Task · ${t.course}`, icon: "list", path: "/services/tasks" })),
    ...S.requests.map((r) => ({ title: `${requestTitle(r)} ${r.id}`, meta: `Request · ${r.status}`, icon: "send", path: `/services/requests/${r.id}` })),
    ...S.messages.map((m) => ({ title: m.subject, meta: `Message · ${m.who}`, icon: "message", path: `/services/messages/${m.id}` })),
    act("Add a task", "quick-task"), act("Pay fees", "new-voucher"), act("Export timetable to calendar", "export-calendar"), act("Print transcript", "print-transcript"), act("Sign out", "sign-out"),
  ];
}
let hits = [], hit = 0;
function drawResults() {
  const words = $("#q").value.toLowerCase().split(/\s+/).filter(Boolean);
  hits = searchItems().filter((i) => words.every((w) => `${i.title} ${i.meta}`.toLowerCase().includes(w))).slice(0, 8);
  hit = 0;
  $("#results").innerHTML = hits.length ? html`${hits.map((r, i) => html`<li id="hit-${i}" role="option" data-hit="${i}" aria-selected="${i === 0 ? "true" : "false"}">${icon(r.icon)}<span>${r.title}</span><small>${r.meta}</small></li>`)}` : html`<li class="none">Nothing found</li>`;
  $("#q").setAttribute("aria-activedescendant", hits.length ? "hit-0" : "");
}
function moveHit(step) {
  if (!hits.length) return;
  hit = (hit + step + hits.length) % hits.length;
  $$("#results li").forEach((li, i) => li.setAttribute("aria-selected", String(i === hit)));
  $("#q").setAttribute("aria-activedescendant", `hit-${hit}`);
  $(`#hit-${hit}`).scrollIntoView({ block: "nearest" });
}
function openHit(i) {
  const r = hits[i];
  if (!r) return;
  closeDialog();
  if (r.path) go(r.path); else r.run();
}
ACTIONS["open-search"] = () => {
  closePopover();
  openDialog("Search", html`<div class="palette"><input class="input" id="q" type="search" role="combobox" aria-expanded="true" aria-controls="results" aria-label="Search portal" placeholder="Pages, courses, tasks, requests…" autocomplete="off"><ul id="results" role="listbox"></ul></div>`, true);
  $("#q").addEventListener("input", drawResults);
  $("#q").addEventListener("keydown", (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) { e.preventDefault(); moveHit(step); }
    if (e.key === "Enter") { e.preventDefault(); openHit(hit); }
  });
  $("#results").addEventListener("click", (e) => { const li = e.target.closest("[data-hit]"); if (li) openHit(Number(li.dataset.hit)); });
  drawResults();
  $("#q").focus();
};

/* --------------------------------- events -------------------------------- */

document.addEventListener("click", (e) => {
  if (e.target === $("#dialog")) return closeDialog();   // click on the backdrop
  const el = e.target.closest("[data-action]");
  if (!e.target.closest("#popover, #bell-btn")) closePopover();
  if (!e.target.closest(".sidebar, #menu-btn")) document.body.classList.remove("nav-open");
  if (el && ACTIONS[el.dataset.action]) ACTIONS[el.dataset.action](el, e);
});

document.addEventListener("submit", (e) => {
  const form = e.target.closest("[data-form]");
  if (!form) return;
  e.preventDefault();
  FORMS[form.dataset.form](new FormData(form), form, e.submitter);
});

document.addEventListener("change", (e) => {
  const el = e.target, d = el.dataset;
  if (d.filter) { UI.filter[d.filter] = el.value; render(); }
  if (d.planner) update((s) => { s.planner[d.planner] = el.value; });
  if (d.task) update((s) => { s.tasks.find((t) => t.id === d.task).done = el.checked; });
  if (d.pref) { update((s) => { s.prefs[d.pref] = el.checked; }); toast("Preference saved"); }
  if (d.clock) { update((s) => { s.clock = d.clock; }); toast(d.clock === "real" ? "Using the real date" : "Using the demo date"); }
  if (d.pick) {
    const picked = new Set(UI.selection || S.courses);
    if (el.checked) picked.add(d.pick); else picked.delete(d.pick);
    UI.selection = catalogue().map((c) => c.code).filter((c) => picked.has(c));
    render();
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && readSession()) { e.preventDefault(); ACTIONS["open-search"](); }
  if (e.key === "Escape") { closePopover(); document.body.classList.remove("nav-open"); }
});

/* Re-read what is saved. Moves to or from the sign-in page if that changed. */
function syncFromStorage() {
  S = loadState();
  if (Boolean(readSession()) === (parseHash().path === "/login")) onRoute(); else render();
}
/* Another tab saved something or signed out. */
window.addEventListener("storage", (e) => {
  if (e.key === STORE_KEY || e.key === SESSION_KEY || e.key === null) syncFromStorage();
});
/* Page finished loading, or was restored by the Back button with old state. */
window.addEventListener("pageshow", syncFromStorage);

window.addEventListener("hashchange", onRoute);
onRoute();
