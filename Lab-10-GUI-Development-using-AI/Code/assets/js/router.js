/* ==========================================================================
   Hash router. "#/services/requests/REQ-0001?x=1" -> page + params + query.
   Hash based so the portal also runs by opening index.html from disk.
   Pages register themselves with route(); more specific paths go first.
   ========================================================================== */

const ROUTES = [];
const REDIRECTS = {
  "/": "/dashboard",
  "/academics": "/academics/courses",
  "/exams": "/exams/results",
  "/finance": "/finance/ledger",
  "/services": "/services/tasks",
};

/* page(ctx) returns markup. nav = the sidebar item to highlight. */
function route(path, { title, group, nav, page, open = false }) {
  const names = [];
  const pattern = new RegExp("^" + path.replace(/:(\w+)/g, (_, n) => { names.push(n); return "([^/]+)"; }) + "$");
  ROUTES.push({ pattern, names, title, group, nav, page, open });
}

function parseHash() {
  const [path, query = ""] = location.hash.replace(/^#/, "").split("?");
  return { path: path.replace(/\/+$/, "") || "/", query: new URLSearchParams(query) };
}

function decode(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}

function matchRoute(path) {
  for (const r of ROUTES) {
    const m = path.match(r.pattern);
    if (m) return { ...r, params: Object.fromEntries(r.names.map((n, i) => [n, decode(m[i + 1])])) };
  }
  return null;
}

const go = (path) => { location.hash = "#" + path; };
/* Same, without adding a step to the Back button. */
const replaceRoute = (path) => { history.replaceState(null, "", "#" + path); onRoute(); };

/* Runs on every address change. */
function onRoute() {
  const { path, query } = parseHash();
  if (REDIRECTS[path]) return replaceRoute(REDIRECTS[path]);

  const found = matchRoute(path);
  const signedIn = Boolean(readSession());
  if (!signedIn && !(found && found.open)) return replaceRoute(`/login${path === "/" ? "" : `?next=${encodeURIComponent(location.hash.slice(1))}`}`);
  if (signedIn && path === "/login") return replaceRoute("/dashboard");

  closeDialog();
  closePopover();
  document.body.classList.remove("nav-open");
  render();
  window.scrollTo(0, 0);
  const h1 = $("#root h1");
  if (h1 && path !== "/login") h1.focus({ preventScroll: true });
}
