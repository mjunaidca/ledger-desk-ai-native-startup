// A made-up firm that answers every panel of the home page: 20 clients, in every state a month can be in. No Worker, no
// database, no real person. Used by home-table-check.mjs.
import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const NAMES = ["alder-cafe", "birch-plumbing", "cedar-dental", "copper-kettle", "dune-surf-shop", "elm-street-books", "fern-florist", "granite-builders", "harbor-hvac", "iris-optics", "juniper-yoga", "kestrel-couriers", "larch-electrical", "maple-bakery", "north-pier-marine", "oakline-joinery", "pine-veterinary", "quarry-stone", "river-roofing", "slate-studio"];
export const MONTH = "2026-11";
const handOver = (openItems) => [{ kind: "episode", origin: "observed", body: { step: "hand-over", openItems } }];
const page = (id, decision, proposalId) => ({ decision, ...(proposalId ? { proposalId } : {}), page: `https://ledger.test/approve?link=${id}&decision=${decision}` });
/** The state each made-up client is in; anyone not named here has not started. */
export const STATES = {
  "birch-plumbing": { state: "waiting_approval", pages: [page("b1", "approve"), page("b2", "approve", "P-104"), page("b3", "approve", "P-117")] },
  "cedar-dental": { state: "started" },
  "copper-kettle": { state: "finished", facts: handOver(0) },
  "elm-street-books": { state: "waiting_signature", month: "2026-10", pages: [page("e1", "sign")] },
  "fern-florist": { state: "waiting_answer" },
  "granite-builders": { state: "stopped" },
  "harbor-hvac": { state: "waiting_approval", pages: [page("h1", "approve")] },
  "iris-optics": { state: "started" },
  "kestrel-couriers": { state: "finished", facts: handOver(2) },
  "maple-bakery": { state: "outcome_unknown" },
  "north-pier-marine": { state: "started" },
  "pine-veterinary": { state: "finished", facts: handOver(1) },
  "quarry-stone": { state: "waiting_signature", pages: [page("q1", "sign")] },
};
export const STOPPED = [
  { clientId: "granite-builders", month: MONTH, state: "stopped", since: "2026-12-24T22:00:00.000Z", reason: "No allowed model could do the work." },
  { clientId: "maple-bakery", month: MONTH, state: "outcome_unknown", since: "2026-12-24T21:10:00.000Z" },
];

export async function openHome(browser, dist, { roles = ["reviewer"], clients = NAMES, states = STATES, stopped = STOPPED, firms = 1, firmStopped = false, path = "/", context: ctx = {}, answers = {} } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...ctx });
  const page = await context.newPage();
  const seen = { posts: [], errors: [], isStopped: firmStopped, paused: false, started: new Set() };
  page.on("pageerror", (e) => seen.errors.push(e.message));
  const now = "2026-12-25T08:00:00.000Z";
  await page.route("**/*", async (route) => {
    const req = route.request();
    const { pathname } = new URL(req.url());
    const json = (status, body) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
    const post = req.method() === "POST";
    if (post) seen.posts.push(pathname);
    if (answers[pathname]) return json(...answers[pathname]);
    const [, , , a, b, c, d] = pathname.split("/");
    const st = states[b];
    if (pathname === "/api/auth/get-session") return json(200, { session: { id: "s1", userId: "u1", activeOrganizationId: "f1", expiresAt: "2099-01-01T00:00:00.000Z", createdAt: now, updatedAt: now, token: "made-up" }, user: { id: "u1", name: "Made-up", email: "person@example.test", emailVerified: true, createdAt: now, updatedAt: now } });
    if (pathname === "/api/auth/organization/list") return json(200, ["Made-up Firm", "Second Made-up Firm"].slice(0, firms).map((name, i) => ({ id: `f${i + 1}`, name, slug: `made-up-${i}`, createdAt: now })));
    if (pathname === "/api/auth/reviewer-check/list") return json(200, [{ memberId: "m1", name: "Sample Reviewer", email: "reviewer@example.test", passkeysAdded: ["2026-12-16T09:00:00.000Z"], confirmed: false, self: false }]);
    if (pathname === "/api/v1/me") return json(200, { userId: "u1", firmId: "f1", roles });
    if (pathname === "/api/v1/clients") return json(200, { clients });
    if (pathname === "/api/v1/stopped") return json(200, { months: stopped });
    if (pathname === "/api/v1/stop/release") return (seen.isStopped = false), json(200, { stopped: false });
    if (pathname === "/api/v1/stop") return post && (seen.isStopped = true), json(200, { stopped: seen.isStopped });
    if (pathname === "/api/v1/worker") return post && (seen.paused = !seen.paused), json(200, { worker: "active", chat: "active", month: seen.paused ? "suspended" : "active" });
    if (pathname === "/api/v1/keys") return json(200, { keys: [{ id: "k0", name: "month-end script", scope: "viewer", clientIds: clients.slice(0, 1), cancelled: false }], clients });
    if (pathname === "/api/v1/webhooks") return json(200, { webhooks: [] });
    if (pathname === "/api/v1/access") return json(200, { firmId: "f1", names: { u1: "Made-up Owner", u2: "Sample Reviewer" }, review: { month: "2026-12", madeAt: now, confirmed: null, keys: [], people: [{ userId: "u1", roles: ["owner"], clients: [], lastSeen: now, apps: 1 }, { userId: "u2", roles: ["reviewer"], clients: clients.slice(0, 3), lastSeen: now, apps: 0 }] } });
    if (a === "clients" && c === "month") return json(200, st ? { month: st.month ?? MONTH, why: "waiting" } : { month: MONTH, why: "last" });
    if (a === "months" && d === "start") return seen.started.add(`${b} ${c}`), json(202, { started: true, workflowId: "w" });
    const here = st && c === (st.month ?? MONTH);
    if (a === "months" && d === "approval-links") return !roles.some((r) => r === "reviewer" || r === "preparer") ? json(403, { error: "Your role cannot do this." }) : json(200, here && st.pages ? { waiting: true, pages: st.pages } : { waiting: false });
    if (a === "months" && seen.started.has(`${b} ${c}`)) return json(200, { matter: { state: "started" }, facts: [] });
    if (a === "months") return here ? json(200, { matter: { state: st.state }, facts: st.facts ?? [] }) : json(404, { error: "This month has not started." });
    if (pathname.startsWith("/api/")) return json(404, { error: "No such route." });
    const file = join(dist, pathname);
    const use = extname(pathname) && existsSync(file) ? file : join(dist, "index.html");
    return route.fulfill({ status: 200, contentType: types[extname(use)] ?? "application/octet-stream", body: readFileSync(use) });
  });
  await page.goto(`https://ledger.test${path}`);
  return { page, seen, context };
}
