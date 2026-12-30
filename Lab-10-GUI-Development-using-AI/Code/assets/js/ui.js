/* ==========================================================================
   UI helpers: safe HTML, icons, shared components, dialogs, downloads.
   ========================================================================== */

/* html`...` escapes every value unless it is itself html`...`, so text typed
   by the user can never become markup. */
class Markup {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const toMarkup = (v) => {
  if (v === null || v === undefined || v === false || v === true) return "";
  if (Array.isArray(v)) return v.map(toMarkup).join("");
  return v instanceof Markup ? v.s : esc(v);
};
const html = (parts, ...values) => new Markup(parts.reduce((out, p, i) => out + p + (i < values.length ? toMarkup(values[i]) : ""), ""));

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* Filter, sort and draft choices. Not saved. */
const UI = { filter: {}, sort: {}, selection: null };

/* -------------------------------- icons ---------------------------------- */

const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  check: '<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="M22 4 12 14l-3-3"/>',
  tick: '<path d="M20 6 9 17l-5-5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  map: '<path d="M9 20 3 17V4l6 3 6-3 6 3v13l-6-3-6 3z"/><path d="M9 7v13M15 4v13"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 4-6"/>',
  seat: '<path d="M4 18v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6"/><path d="M4 18h16M7 10V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 13h6M9 17h4"/>',
  wallet: '<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
  receipt: '<path d="M4 2h16v20l-4-2-4 2-4-2-4 2z"/><path d="M8 7h8M8 11h8M8 15h4"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  send: '<path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  message: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-4-.9L3 21l1.9-4.6a8.4 8.4 0 0 1-.9-3.9 8.4 8.4 0 0 1 8.4-8.4 8.4 8.4 0 0 1 8.6 8.4z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  cap: '<path d="M22 9 12 4 2 9l10 5 10-5z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
  eye: '<path d="M1.5 12S5 5 12 5s10.5 7 10.5 7S19 19 12 19 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  print: '<path d="M6 9V3h12v6"/><rect x="6" y="13" width="12" height="8"/><path d="M6 17H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/>',
  screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
};
const icon = (name, size = 16) =>
  new Markup(`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`);

/* ------------------------------ components ------------------------------- */

const badge = (text, tone = "plain") => html`<span class="badge badge-${tone}">${text}</span>`;
const code = (text) => html`<span class="code">${text}</span>`;

const pageHead = (title, sub, actions = "") => html`
  <div class="page-head">
    <div><h1 tabindex="-1">${title}</h1><div class="sub">${sub}</div></div>
    <div class="actions">${actions}</div>
  </div>`;

const stat = ({ label, value, unit, foot, ico, tone, small }) => html`
  <div class="card stat">
    <div class="stat-top"><span class="stat-label">${label}</span>${ico && html`<span class="stat-ico tone-${tone}">${icon(ico)}</span>`}</div>
    <div class="stat-value"${small && html` style="font-size:20px"`}>${value}${unit && html`<small>${unit}</small>`}</div>
    <div class="stat-foot">${foot}</div>
  </div>`;

const empty = (ico, title, text, action = "") => html`
  <div class="empty"><div class="ei">${icon(ico, 20)}</div><div class="et">${title}</div><div class="ed">${text}</div>${action && html`<div class="ea">${action}</div>`}</div>`;

const callout = (title, body, { warn = false, actions = "" } = {}) => html`
  <div class="callout${warn ? "" : " callout-info"}">
    <span class="ci">${icon(warn ? "alert" : "info", 17)}</span>
    <div><div class="ct">${title}</div><div class="cb">${body}</div>${actions && html`<div class="cx">${actions}</div>`}</div>
  </div>`;

const listItem = ({ ico, tone = "blue", title, meta, right = "" }) => html`
  <li class="list-item">
    <span class="li-ico tone-${tone}">${icon(ico)}</span>
    <div class="li-main"><div class="li-title">${title}</div><div class="li-meta">${meta}</div></div>
    <div class="li-right">${right}</div>
  </li>`;

const tabs = (items, active) => html`
  <nav class="tabs" aria-label="Sections">${items.map(([label, href]) => html`<a class="tab${href === active ? " is-active" : ""}" href="${href}"${href === active && html` aria-current="page"`}>${label}</a>`)}</nav>`;

const options = (list, selected) => list.map((o) => {
  const [value, label] = Array.isArray(o) ? o : [o, o];
  return html`<option value="${value}"${String(value) === String(selected ?? "") && html` selected`}>${label}</option>`;
});

const filterSelect = (name, label, list) =>
  html`<select class="input select-sm" id="f-${name}" data-filter="${name}" aria-label="${label}">${options(list, UI.filter[name])}</select>`;

const field = (label, id, control) => html`<div class="field"><label for="${id}">${label}</label>${control}</div>`;

const ring = (pct, caption) => html`
  <div class="ring">
    <svg width="116" height="116" viewBox="0 0 116 116" aria-hidden="true">
      <circle cx="58" cy="58" r="50" fill="none" stroke="#eef2f7" stroke-width="10"/>
      <circle cx="58" cy="58" r="50" fill="none" stroke="#0f5fa8" stroke-width="10" stroke-linecap="round" stroke-dasharray="314" stroke-dashoffset="${Math.round(314 * (1 - pct / 100))}"/>
    </svg>
    <div class="ring-label"><b>${pct}%</b><span>${caption}</span></div>
  </div>`;

const attendanceBadge = (c) => {
  const p = attendancePct(c);
  return p === null ? badge("No sessions") : badge(`${p}%`, p < 75 ? "red" : p < 85 ? "amber" : "green");
};

/* Sortable table. cols: { label, cell(row), sort?(row), cls?, width? } */
function table(id, cols, rows, rowClass = () => "") {
  const s = UI.sort[id];
  const by = s && cols[s.col] && cols[s.col].sort;
  if (by) {
    rows = [...rows].sort((a, b) => {
      const x = by(a), y = by(b);
      return (typeof x === "string" ? x.localeCompare(y) : x - y) * s.dir;
    });
  }
  return html`<div class="table-wrap"><table class="table">
    <thead><tr>${cols.map((c, i) => {
      const on = s && s.col === i;
      return html`<th class="${c.cls || ""}"${c.width && html` style="width:${c.width}"`}${on && html` aria-sort="${s.dir > 0 ? "ascending" : "descending"}"`}>${
        c.sort ? html`<button class="th-sort" id="s-${id}-${i}" data-action="sort" data-table="${id}" data-col="${i}">${c.label}<i>${on ? (s.dir > 0 ? "▲" : "▼") : "↕"}</i></button>` : c.label}</th>`;
    })}</tr></thead>
    <tbody>${rows.map((r) => html`<tr class="${rowClass(r)}">${cols.map((c) => html`<td class="${c.cls || ""}" data-label="${c.label}">${c.cell(r)}</td>`)}</tr>`)}</tbody>
  </table></div>`;
}

function gpaChart() {
  const W = 520, H = 190, L = 30, R = 12, T = 14, B = 26;
  const x = (i) => L + (i * (W - L - R)) / (SEMESTERS.length - 1);
  const y = (v) => T + (1 - v / 4) * (H - T - B);
  const line = (key) => SEMESTERS.map((s, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(s[key]).toFixed(1)}`).join(" ");
  return html`
    <div class="chart-legend"><span><i style="background:#0f5fa8"></i>Semester GPA</span><span><i style="background:#93a3b3"></i>CGPA</span></div>
    <div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="GPA by semester">
      <defs><linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f5fa8" stop-opacity="0.16"/><stop offset="100%" stop-color="#0f5fa8" stop-opacity="0"/></linearGradient></defs>
      ${[0, 1, 2, 3, 4].map((g) => html`<line x1="${L}" x2="${W - R}" y1="${y(g)}" y2="${y(g)}" stroke="#eef2f7"/><text x="${L - 8}" y="${y(g) + 3.5}" text-anchor="end" font-size="9" fill="#66788a">${g.toFixed(1)}</text>`)}
      <path d="${line("gpa")} L${x(SEMESTERS.length - 1)},${H - B} L${L},${H - B} Z" fill="url(#areaFill)"/>
      <path d="${line("cgpa")}" fill="none" stroke="#93a3b3" stroke-width="1.6" stroke-dasharray="4 3"/>
      <path d="${line("gpa")}" fill="none" stroke="#0f5fa8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${SEMESTERS.map((s, i) => html`<g><title>${s.name}: GPA ${s.gpa.toFixed(2)}, CGPA ${s.cgpa.toFixed(2)}</title><circle cx="${x(i)}" cy="${y(s.gpa)}" r="12" fill="transparent"/><circle cx="${x(i)}" cy="${y(s.gpa)}" r="3" fill="#fff" stroke="#0f5fa8" stroke-width="2"/></g><text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="9" fill="#66788a">${s.short}</text>`)}
    </svg></div>`;
}

/* ------------------------------- feedback -------------------------------- */

function toast(text, undo) {
  const box = $("#toasts");
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = html`<span>${text}</span>${undo && html`<button type="button">Undo</button>`}`;
  if (undo) $("button", el).addEventListener("click", () => { el.remove(); undo(); });
  box.append(el);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.remove(), undo ? 7000 : 4000);
}

/* Native <dialog>: focus trapping and Esc come from the browser. */
function openDialog(title, body, wide = false) {
  const d = $("#dialog");
  d.className = `dialog${wide ? " is-wide" : ""}`;
  d.innerHTML = html`<div class="card-head"><h3 id="dialog-title">${title}</h3><button type="button" class="icon-btn ml-auto" data-action="close-dialog" aria-label="Close">${icon("close")}</button></div>${body}`;
  if (!d.open) d.showModal();
}
const closeDialog = () => $("#dialog").open && $("#dialog").close();

function confirmDialog(title, text, label, onYes) {
  openDialog(title, html`<div class="card-body"><p class="flush">${text}</p></div>
    <div class="dialog-foot"><button type="button" class="btn" data-action="close-dialog">Cancel</button><button type="button" class="btn btn-danger" id="confirm-yes">${label}</button></div>`);
  $("#confirm-yes").addEventListener("click", () => { closeDialog(); onYes(); });
}

function formError(form, text, name) {
  let el = $(".form-error", form);
  if (!el) {
    el = document.createElement("div");
    el.className = "form-error";
    el.setAttribute("role", "alert");
    form.prepend(el);
  }
  el.textContent = text;
  if (name && form.elements[name]) form.elements[name].focus();
}

/* ---------------------------- files and print ---------------------------- */

function downloadFile(name, type, content) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`Downloaded ${name}`);
}

/* The apostrophe stops spreadsheets running text cells as formulas. */
const csvCell = (v) => {
  const s = typeof v === "string" && /^[=+\-@\t]/.test(v) ? "'" + v : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const downloadCsv = (name, rows) => downloadFile(name, "text/csv", "\ufeff" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n"));

/* Opens the browser's print window, where "Save as PDF" is also available. */
function printPage(title, body) {
  $("#print").innerHTML = html`
    <header><b>eDU Board</b><span>University of Information Technology</span></header>
    <h1>${title}</h1>
    <p class="who">${STUDENT.name} · ${STUDENT.reg} · ${STUDENT.program} · Printed ${fmtStamp(stamp())}</p>
    ${body}`;
  window.print();
}
const printTable = (heads, rows) => html`<table><thead><tr>${heads.map((h) => html`<th>${h}</th>`)}</tr></thead><tbody>${rows.map((r) => html`<tr>${r.map((c) => html`<td>${c}</td>`)}</tr>`)}</tbody></table>`;

/* Weekly classes and open tasks as an iCalendar file. PKT is UTC+5 all year. */
function calendarFile() {
  const text = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
  const utc = (date, time) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, mins(time) - 300));
    return d.toISOString().replace(/[-:]|\.\d+/g, "");
  };
  const made = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const until = utc(addDays(weekStart(TERM.weeks), 6), "23:59");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//eDU Board//Student Portal//EN", "CALSCALE:GREGORIAN"];
  registered().forEach((c) => c.meet.forEach((m) => {
    const first = addDays(weekStart(1), m.day);
    lines.push("BEGIN:VEVENT", `UID:${slug(c.code)}-${m.day}@eduboard`, `DTSTAMP:${made}`, `DTSTART:${utc(first, m.start)}`, `DTEND:${utc(first, m.end)}`,
      `RRULE:FREQ=WEEKLY;UNTIL=${until}`, `SUMMARY:${text(c.name)}`, `LOCATION:${text(m.room)}`, `DESCRIPTION:${text(`${c.code}, ${c.faculty || "Faculty to be confirmed"}`)}`, "END:VEVENT");
  }));
  activeTasks().forEach((t) => {
    const d = t.due.replace(/-/g, "");
    lines.push("BEGIN:VEVENT", `UID:${t.id}@eduboard`, `DTSTAMP:${made}`, `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${text("Due: " + t.title)}`, "END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  /* The format limits lines to 75 bytes; longer ones continue after a space. */
  return lines.flatMap((l) => (l.match(/.{1,36}/gu) || [l]).map((part, i) => (i ? " " : "") + part)).join("\r\n") + "\r\n";
}
