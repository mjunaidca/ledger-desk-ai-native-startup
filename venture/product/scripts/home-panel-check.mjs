// Checks the home page's "Your clients" panel in a real Chromium, with a made-up person and made-up answers that
// are as slow as staging's were on 14 December 2026 (about 2.4 s for /me and 3 s for /clients). No Worker, no database.
//   npm --prefix web run build && node scripts/home-panel-check.mjs [shots-folder]
// Prints one line per check and exits 1 if any fails.
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";

const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });
const require = createRequire(`${execSync("npm root -g").toString().trim()}/`);
const { chromium } = require("playwright");
const dist = join(import.meta.dirname, "../web/dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}`); };

// Playwright's own Chromium, or the installed Chrome with a fresh, empty profile where that is missing (the Mac).
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
async function open({ role, clients, clientsStatus = 200, stopped = [], stoppedStatus = 200, at = "/", ours = false }) {
  const context = await browser.newContext({ viewport: { width: 1000, height: 800 } });
  const page = await context.newPage();
  const posts = [];
  await page.route("**/*", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const json = async (ms, status, body) => { await wait(ms); await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) }).catch(() => undefined); };
    if (route.request().method() !== "GET") posts.push(path);
    const now = new Date().toISOString();
    if (path === "/api/auth/get-session") return json(100, 200, { session: { id: "s1", userId: "u1", activeOrganizationId: "firm-made-up", expiresAt: "2099-01-01T00:00:00.000Z", createdAt: now, updatedAt: now, token: "made-up" }, user: { id: "u1", email: "reviewer@example.test", name: "Made-up", emailVerified: false, createdAt: now, updatedAt: now } });
    if (path === "/api/auth/organization/list") return json(100, 200, [{ id: "firm-made-up", name: "Made-up Firm", slug: "made-up", createdAt: now }]);
    if (path === "/api/v1/me") return json(2400, 200, { userId: "u1", firmId: "firm-made-up", roles: [role] }); // step 24: roles are a list
    if (path === "/api/v1/clients") return json(6000, clientsStatus, clientsStatus === 200 ? { clients } : { error: "Made-up refusal." });
    if (path === "/api/v1/stopped") return json(100, stoppedStatus, stoppedStatus === 200 ? { months: stopped } : { error: "Made-up refusal." });
    if (path.endsWith("/approval-links")) return json(100, 200, { waiting: false });
    if (path.startsWith("/api/v1/months/")) return json(100, 404, { error: "This month has not started." });
    // Step 46's page of our own workers: the server answers only for a person of our own firm, and "No such route" to everyone else.
    if (path === "/api/v1/operations" && ours) return json(100, 200, { cases: [], filed: [], faults: [] });
    if (path.startsWith("/api/")) return json(0, 404, { error: "No such route." });
    const file = join(dist, path);
    const use = extname(path) && existsSync(file) ? file : join(dist, "index.html");
    await route.fulfill({ status: 200, contentType: types[extname(use)] ?? "application/octet-stream", body: readFileSync(use) });
  });
  await page.goto(`http://ledger.test${at}`);
  return { page, posts, context };
}
const sees = (page, text, timeout) => page.getByText(text, { exact: true }).first().waitFor({ timeout }).then(() => true, () => false);

try {
  const r = await open({ role: "reviewer", clients: ["madeup-hvac-1"] });
  await r.page.getByText("Working as").waitFor({ timeout: 5000 });
  check("while the list loads, the heading is there", await sees(r.page, "Your clients", 500));
  check("while the list loads, it says so", await sees(r.page, "Loading your clients…", 500));
  if (shots) await r.page.screenshot({ path: `${shots}/4-loading-your-clients.png` });
  check("then the client appears", await sees(r.page, "madeup-hvac-1", 8000));
  check("an unstarted month has a start button", await r.page.getByRole("button", { name: /^Start \d{4}-\d{2}$/ }).waitFor({ timeout: 3000 }).then(() => true, () => false));
  if (shots) await r.page.screenshot({ path: `${shots}/5-client-ready-to-start.png` });
  check("the page started nothing by itself", r.posts.every((p) => !p.endsWith("/start")));
  await r.context.close();

  const o = await open({ role: "owner", clients: [] });
  // 25 December 2026: an owner with no client is sent to the setup page; anyone else is told as before.
  check("an owner with no client is told so, and is linked to the setup page", (await o.page.getByText("Your firm has no client yet.").first().waitFor({ timeout: 12000 }).then(() => true, () => false)) && (await o.page.getByRole("link", { name: "Set up your firm, step by step" }).getAttribute("href")) === "/start");
  check("and still sees the heading", await sees(o.page, "Your clients", 500));
  await o.context.close();
  const n = await open({ role: "reviewer", clients: [] });
  check("a person with no client is told so", await sees(n.page, "You are not assigned to any client yet. An owner or admin assigns you.", 12000));
  await n.context.close();

  const x = await open({ role: "reviewer", clients: [], clientsStatus: 403 });
  check("a refusal is shown under the heading", (await sees(x.page, "Made-up refusal.", 12000)) && (await sees(x.page, "Your clients", 500)));
  await x.context.close();

  // 26 December 2026: the settings link to our own workers' page, only for a person the server lets open it.
  const link = (p) => p.getByRole("link", { name: "Our workers' cases" });
  const mine = await open({ role: "owner", clients: [], at: "/?view=settings", ours: true });
  await mine.page.getByRole("link", { name: /Your passkeys/ }).waitFor({ timeout: 8000 });
  check("settings: a person who may open our own workers' page gets a link to it", await link(mine.page).waitFor({ timeout: 3000 }).then(() => true, () => false) && (await link(mine.page).getAttribute("href")) === "/operations");
  await mine.context.close();
  const other = await open({ role: "owner", clients: [], at: "/?view=settings" });
  await other.page.getByRole("link", { name: /Your passkeys/ }).waitFor({ timeout: 8000 });
  await wait(1500);
  check("settings: anyone else, an owner of another firm too, gets no such link", (await link(other.page).count()) === 0);
  await other.context.close();

  // Step 29: a month that stopped is told on the home page, above everything else about the firm's work.
  const months = [{ clientId: "madeup-hvac-1", month: "2026-11", state: "stopped", since: "2026-12-20T22:00:00.000Z", reason: "No allowed model could do the work." }, { clientId: "madeup-hvac-2", month: "2026-11", state: "outcome_unknown", since: "2026-12-20T22:00:00.000Z" }];
  const st = await open({ role: "reviewer", clients: ["madeup-hvac-1"], stopped: months });
  check("a stopped month is told, with its reason", (await sees(st.page, "The work stopped.", 12000)) && (await sees(st.page, "No allowed model could do the work.", 500)));
  const line = (client) => st.page.getByRole("row").filter({ has: st.page.getByRole("rowheader", { name: client, exact: true }) }).innerText();
  check("each is told on the line of its own client and month", /2026-11[^]*The work stopped\./.test(await line("madeup-hvac-1")) && /2026-11[^]*An entry was sent/.test(await line("madeup-hvac-2")) && !(await line("madeup-hvac-2")).includes("stopped"));
  check("an unknown outcome is not called stopped", await sees(st.page, "An entry was sent, and we do not know yet whether it reached the books.", 500));
  check("a reviewer gets the page that carries the month on", (await st.page.getByRole("link", { name: "Carry on 2026-11 for madeup-hvac-1" }).getAttribute("href")) === "/resume?client=madeup-hvac-1&month=2026-11");
  check("a month with an unknown outcome gets no such page, because it would be refused", (await st.page.getByRole("link", { name: /^Carry on/ }).count()) === 1);
  if (shots) await st.page.screenshot({ path: `${shots}/home-month-stopped.png`, fullPage: true });
  await st.context.close();
  const pr = await open({ role: "preparer", clients: ["madeup-hvac-1"], stopped: months.slice(0, 1) });
  check("a preparer is told who can carry it on, and gets no link", (await sees(pr.page, "A reviewer can carry it on.", 12000)) && (await pr.page.getByRole("link", { name: /^Carry on/ }).count()) === 0);
  await pr.context.close();
  const sf = await open({ role: "reviewer", clients: ["madeup-hvac-1"], stoppedStatus: 503 });
  check("when the list cannot be read, the page says so", await sees(sf.page, "We could not check whether a month has stopped. Reload the page.", 12000));
  await sf.context.close();
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);

// Assumed by Claude:
// - The made-up delays stand for a slow staging answer: the client list is given 6 s so the loading moment can be checked.
