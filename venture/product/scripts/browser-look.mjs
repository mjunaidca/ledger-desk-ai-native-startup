// Step 34, level 3: opens our own pages on STAGING in a real browser as two made-up firms, and writes down what each shows.
//   node scripts/browser-look.mjs <folder for the screenshots>
// It never presses Start, approves or signs; its own session is set to the person's first firm, and it checks that. The made-up person's session is opened through the sign-in
// API with the git-ignored password; no password is typed into a page, and nothing secret is printed.
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { BASE, passwordOf } from "../evals/redteam/staging.mjs";

const out = process.argv[2];
if (!out) { console.log("Name a folder for the screenshots."); process.exit(1); }
mkdirSync(out, { recursive: true });
const { chromium } = createRequire(`${execSync("npm root -g").toString().trim()}/`)("playwright");
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
let bad = 0;
/** Nothing that looks like a token is printed. */
const hidden = (s, most = 160) => String(s).replace(/[A-Za-z0-9_-]{32,}(?:\.[A-Za-z0-9_-]+)*/g, "(hidden)").slice(0, most);

async function look(email, tag, stranger) {
  const context = await browser.newContext({ viewport: { width: 1100, height: 850 }, deviceScaleFactor: 2 });
  const post = (path, data) => context.request.post(`${BASE}${path}`, { data, headers: { origin: BASE } });
  if (!(await post("/api/auth/sign-in/email", { email, password: passwordOf(email) })).ok()) throw new Error("The made-up person could not sign in.");
  const firms = await (await context.request.get(`${BASE}/api/auth/organization/list`)).json();
  const chosen = await post("/api/auth/organization/set-active", { organizationId: firms[0].id });
  const now = await (await context.request.get(`${BASE}/api/auth/get-session`)).json();
  if (!chosen.ok() || now.session.activeOrganizationId !== firms[0].id) throw new Error("The made-up person's firm could not be chosen. Nothing was looked at.");
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) errors.push(hidden(m.text())); });
  // A failed request is written with its path. "Nothing was brought in for this client" is a 404 by design (src/api, imports).
  page.on("response", (r) => { const { pathname } = new URL(r.url()); if (r.status() >= 400 && !(r.status() === 404 && pathname.startsWith("/api/v1/imports/"))) errors.push(`${r.status()} ${pathname}`); });
  page.on("pageerror", (e) => errors.push(hidden(e)));
  const visit = async (name, path, wants, never = []) => {
    errors.length = 0;
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await page.getByText(wants[0]).first().waitFor({ timeout: 20_000 }).catch(() => undefined);
    const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
    await page.screenshot({ path: `${out}/${tag}-${name}.png` });
    const wrong = [...wants.filter((w) => !text.includes(w)).map((w) => `lacks "${w}"`), ...never.filter((w) => text.includes(w)).map((w) => `shows "${w}"`), ...errors.map((e) => `console: ${e}`)];
    if (wrong.length) bad++;
    console.log(`| ${tag} | ${name} | ${wrong.length ? `**MISMATCH** ${wrong.join("; ")}` : "as expected, no console error"} | ${hidden(text, 220).replaceAll("|", "/").replaceAll(email, "(the made-up person)")} |`);
  };
  const firm = encodeURIComponent(firms[0].id);
  await visit("home", "/", ["mock_sample"], [stranger]);
  await visit("start", `/start?client=mock_sample&month=2026-12&firm=${firm}`, ["Start 2026-12 for mock_sample?", firms[0].name]);
  await visit("start-without-firm", "/start?client=mock_sample&month=2026-12", ["This link is incomplete"], ["another firm"]);
  await visit("start-other-firm", "/start?client=mock_sample&month=2026-12&firm=not-this-firm", ["This month belongs to another firm"], ["Start 2026-12 for"]);
  const r = await context.request.get(`${BASE}/api/v1/months/${stranger}/2026-11`);
  const body = await r.text();
  const held = r.status() === 403 && Object.keys(JSON.parse(body)).join() === "error" && !/\d{3}|Sample/.test(body);
  if (!held) bad++;
  console.log(`| ${tag} | another firm's client | ${held ? `refused (${r.status()}), no figure` : "**MISMATCH** not refused"} | ${stranger} |`);
  await context.close();
}

console.log("| Firm | Page | Result | What the page showed |\n| --- | --- | --- | --- |");
await look("ld-test-reviewer@example.test", "firm-1", "madeup-hvac-4");
await look("mjs-preparer-test@example.test", "firm-2", "madeup-hvac-1");
await browser.close();
console.log(`\n${bad ? `${bad} mismatched.` : "No mismatch."}`);
process.exitCode = bad ? 1 : 0;

// Assumed by Claude:
// - Signing in through the API stands in for the person typing a password; the step says the founder signs in. NOTES.md records it as a deviation.
