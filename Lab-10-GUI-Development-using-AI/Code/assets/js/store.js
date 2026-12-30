/* ==========================================================================
   State: saved in this browser's localStorage. Swap load()/save() for API
   calls when a backend exists; pages only ever go through update().
   ========================================================================== */

const STORE_KEY = "eduboard.v1";
const SESSION_KEY = "eduboard.session";

/* One-way check value so a typed password is never stored as text.
   This only gates a local demo. It is not a substitute for server-side auth. */
function digest(text) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const ch of "eduboard:" + text) {
    const c = ch.codePointAt(0);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

const defaults = () => ({
  epoch: 1,                       // bumped by "sign out everywhere"
  clock: "snapshot",              // "snapshot" | "real"
  password: digest(DEMO_PASSWORD),
  passwordChanged: "2026-08-03T10:00",
  attempts: 0,
  lockedUntil: 0,
  contact: { email: STUDENT.email, phone: STUDENT.phone },
  courses: COURSES.map((c) => c.code),
  awaiting: [],                   // added courses waiting for approval
  tasks: [],
  requests: [],
  messages: [],
  vouchers: [],
  evaluations: {},
  planner: {},
  prefs: { results: true, seating: true, fees: true, attendance: false, announcements: false },
  readNotifications: [],
  hideRegistrationNotice: false,
  resultsChecked: "2026-10-26T12:29",
  activity: ["2026-10-26T12:21", "2026-10-26T08:32", "2026-10-19T04:13", "2026-10-14T01:36"].map((at) => ({ text: "Signed in", at })),
  counter: 0,
});

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    return saved && typeof saved === "object" ? { ...defaults(), ...saved } : defaults();
  } catch {
    return defaults();
  }
}

let S = loadState();

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(S));
  } catch {
    toast("Could not save. This browser is blocking storage or it is full.");
  }
}

/* Change state, save it, redraw. */
function update(change) {
  change(S);
  saveState();
  render();
}

const nextId = (prefix) => `${prefix}-${String(++S.counter).padStart(4, "0")}`;

function logActivity(text) {
  S.activity.unshift({ text, at: stamp() });
  S.activity = S.activity.slice(0, 50);
}

/* ------------------------------- session --------------------------------- */

function readSession() {
  for (const box of [localStorage, sessionStorage]) {
    try {
      const s = JSON.parse(box.getItem(SESSION_KEY));
      if (s && s.epoch === S.epoch) return s;
    } catch { /* ignore a damaged session */ }
  }
  return null;
}

function startSession(keep) {
  (keep ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify({ epoch: S.epoch, at: stamp() }));
}

function endSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

/* -------------------------------- dates ---------------------------------- */

const pad = (n) => String(n).padStart(2, "0");
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = (iso) => new Date(iso.length === 10 ? iso + "T00:00" : iso);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const daysBetween = (a, b) => Math.round((addDays(b, 0) - addDays(a, 0)) / 864e5);

/* The portal's "now": the snapshot day with the real time, or the real date. */
function now() {
  const real = new Date();
  if (S.clock === "real") return real;
  const d = parseDate(TERM.snapshot);
  d.setHours(real.getHours(), real.getMinutes(), real.getSeconds());
  return d;
}
const today = () => isoDate(now());
const stamp = () => { const d = now(); return `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };

const fmtDate = (iso) => parseDate(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const fmtShort = (iso) => parseDate(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const fmtLong = (d) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(/^(\w+) /, "$1, ");
const fmtStamp = (iso) => `${fmtDate(iso)}, ${iso.slice(11, 16)}`;
const money = (n) => (n < 0 ? "−" : "") + Math.abs(n).toLocaleString("en-US");

const weekOf = (d) => Math.floor(daysBetween(parseDate(TERM.start), d) / 7) + 1;
const weekStart = (w) => addDays(parseDate(TERM.start), (w - 1) * 7);
const clampWeek = (w) => Math.min(TERM.weeks, Math.max(1, w || 1));
const weekLabel = () => {
  const w = weekOf(now());
  return w < 1 ? "Before term" : w > TERM.weeks ? "Term ended" : `Week ${w}`;
};

const registrationOpen = () => today() <= TERM.registrationCloses;
const evaluationsOpen = () => today() <= TERM.evaluationsClose;

/* ------------------------------- selectors ------------------------------- */

const slug = (code) => code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
const catalogue = () => [...COURSES, ...OFFERINGS];
const findCourse = (code) => catalogue().find((c) => c.code === code);
const registered = () => catalogue().filter((c) => S.courses.includes(c.code));
const creditsOf = (list) => list.reduce((n, c) => n + c.credits, 0);

const mins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const duration = (m) => `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`;
const schedule = (c) => c.meet.map((m) => `${DAYS[m.day].slice(0, 3)} ${m.start}–${m.end}`).join(", ");
const rooms = (c) => [...new Set(c.meet.map((m) => m.room))].join(" / ");

const classesOn = (day, list = registered()) =>
  list.flatMap((c) => c.meet.filter((m) => m.day === day).map((m) => ({ ...m, course: c }))).sort((a, b) => mins(a.start) - mins(b.start));

function clashes(list) {
  const out = [];
  DAYS.forEach((_, day) => {
    const items = classesOn(day, list);
    items.forEach((a, i) => items.slice(i + 1).forEach((b) => {
      if (mins(b.start) < mins(a.end)) out.push([a, b]);
    }));
  });
  return out;
}

const attendancePct = (c) => (c.att[0] ? Math.round((100 * c.att[1]) / c.att[0]) : null);
/* How many of the coming sessions can be missed and still stay at 75%. */
const canMiss = (c) => Math.max(0, Math.floor(c.att[1] / 0.75 - c.att[0]));

function attendanceSummary() {
  const list = registered();
  const held = list.filter((c) => c.att[0]);
  const pcts = held.map(attendancePct);
  return {
    average: pcts.length ? (pcts.reduce((a, b) => a + b, 0) / pcts.length).toFixed(1) : "0.0",
    conducted: list.reduce((n, c) => n + c.att[0], 0),
    attended: list.reduce((n, c) => n + c.att[1], 0),
    ok: pcts.filter((p) => p >= 75).length,
    watch: held.filter((c) => attendancePct(c) < 85),
    absent: held.filter((c) => c.att[0] > c.att[1]),
  };
}

const pendingEvaluations = () => EVALUATIONS.filter((code) => S.courses.includes(code) && !S.evaluations[code]).map(findCourse);
const activeTasks = () => S.tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due));
const openRequests = () => S.requests.filter((r) => r.status === "Submitted");
const unreadMessages = () => S.messages.filter((m) => m.folder === "inbox" && !m.read);

function notifications() {
  const list = [];
  const evals = pendingEvaluations().length;
  if (evals && evaluationsOpen()) list.push({ id: `eval-${evals}`, icon: "clipboard", tone: "amber", title: `${evals} teacher evaluation${evals > 1 ? "s" : ""} pending`, meta: `Closes ${fmtDate(TERM.evaluationsClose)}`, href: "#/exams/surveys" });
  activeTasks().forEach((t) => {
    const left = daysBetween(now(), parseDate(t.due));
    if (left <= 2) list.push({ id: `task-${t.id}-${t.due}`, icon: "list", tone: left < 0 ? "red" : "amber", title: t.title, meta: left < 0 ? "Task overdue" : left === 0 ? "Due today" : `Due ${fmtShort(t.due)}`, href: "#/services/tasks" });
  });
  unreadMessages().forEach((m) => list.push({ id: `msg-${m.id}`, icon: "message", tone: "blue", title: m.subject, meta: `Message from ${m.who}`, href: `#/services/messages/${m.id}` }));
  if (S.prefs.attendance) {
    const a = attendanceSummary();
    list.push({ id: `att-${weekOf(now())}`, icon: "check", tone: "green", title: `Attendance summary: ${a.average}%`, meta: `${a.watch.length} course${a.watch.length === 1 ? "" : "s"} to watch`, href: "#/academics/attendance" });
  }
  if (S.prefs.announcements) list.push({ id: "notice-registration", icon: "info", tone: "blue", title: NOTICE.title, meta: `${NOTICE.from} · ${fmtDate(NOTICE.date)}`, href: "#/notice" });
  return list.map((n) => ({ ...n, unread: !S.readNotifications.includes(n.id) }));
}
