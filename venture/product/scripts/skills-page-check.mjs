// Step 39: opens the rules page in a real browser with made-up answers, as an owner and as a reviewer. No Worker, no
// database; the passkey is a stand-in in the page.
//   npm --prefix web run build && node scripts/skills-page-check.mjs <shots-folder>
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
let failed = 0;
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}`); };
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));


async function open(owner, width) {
  const page = await (await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 })).newPage();
  const posts = [];
  const skills = [];
  let connect = null;
  await page.addInitScript(() => {
    const bytes = new Uint8Array([1, 2, 3]).buffer;
    navigator.credentials.get = async () => ({ id: "made-up", rawId: bytes, type: "public-key", authenticatorAttachment: "platform", getClientExtensionResults: () => ({}), response: { clientDataJSON: bytes, authenticatorData: bytes, signature: bytes, userHandle: null } });
  });
  await page.route("**/*", async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    const json = (status, body) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
    const now = new Date().toISOString();
    const post = req.method() === "POST";
    const body = post ? JSON.parse(req.postData() || "{}") : {};
    if (post) posts.push({ path, body });
    if (path === "/api/auth/get-session") return json(200, { session: { id: "s1", userId: "u1", activeOrganizationId: "f1", expiresAt: "2099-01-01T00:00:00.000Z", createdAt: now, updatedAt: now, token: "made-up" }, user: { id: "u1", name: "Olu", email: "olu@example.test", emailVerified: true, createdAt: now, updatedAt: now } });
    if (path === "/api/v1/skills") return json(200, { firmId: "f1", owner, clients: ["made-up-cafe", "made-up-plumber"], skills, ...(owner ? { connect} : {}) });
    if (path === "/api/v1/skills/touch") return json(200, { touch: { challenge: "AAAA", rpId: "ledger.test", allowCredentials: [], timeout: 60000, userVerification: "required" } });
    if (path === "/api/v1/skills/write") return skills.unshift({ for: { scope: "client", clientId: body.clientId }, name: "client-made-up-cafe-rules", version: skills.length + 1, files: { "SKILL.md": `# The firm's own rules for client ${body.clientId}\n\n${body.words}` }, fingerprint: `f${skills.length + 1}`, approved: null, withdrawn: false }), json(201, { version: skills.length });
    if (path === "/api/v1/skills/approve") return (skills.find((s) => s.version === body.version).approved = { at: now }), json(200, { approved: true });
    if (path === "/api/v1/skills/withdraw") return skills.forEach((s) => (s.withdrawn = true)), json(200, { withdrawn: true });
    if (path === "/api/v1/skills/connect-rule") return (connect = body.roles), json(200, { set: true });
    if (path.startsWith("/api/")) return json(404, { error: "No such route." });
    const file = join(dist, path);
    const use = extname(path) && existsSync(file) ? file : join(dist, "index.html");
    return route.fulfill({ status: 200, contentType: types[extname(use)] ?? "application/octet-stream", body: readFileSync(use) });
  });
  await page.goto("https://ledger.test/skills?firm=f1");
  return { page, posts };
}
const sees = (page, text) => page.getByText(text).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
const shot = async (page, name) => { if (!shots) return; await page.waitForTimeout(400); await page.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
const press = (page, name) => page.getByRole("button", { name }).click();
const typeRules = async (page, words) => { await page.getByRole("radio", { name: "made-up-cafe" }).click(); await page.getByLabel("Your rules, one on each line").fill(words); await press(page, "Save as a draft"); };

{
  const { page, posts } = await open(true, 900);
  check("the page says everyone may connect until the owner chooses", await sees(page, "You have not chosen, so everyone in the firm may."));
  await typeRules(page, "Fuel is always the van.");
  check("a draft waits, and its exact words are on the screen", (await sees(page, "Waiting for the owner: version 1.")) && (await page.locator("pre").getByText("Fuel is always the van.").isVisible()));
  await shot(page, "owner-draft");
  await press(page, /Approve these exact words/);
  check("the owner approves the fingerprint on the screen, with a touch", (await sees(page, /In use: version 1/)) && posts.some((p) => p.path.endsWith("/approve") && p.body.fingerprint === "f1" && p.body.touch));
  await typeRules(page, "Fuel is the van, except on Sundays.");
  check("a new draft leaves version 1 in use", (await sees(page, "Waiting for the owner: version 2.")) && (await sees(page, /In use: version 1/)));
  await page.getByRole("button", { name: "viewer", exact: true }).click();
  await press(page, /Save who may connect/);
  check("the owner takes one role out", (await sees(page, "You chose this.")) && !posts.at(-1).body.roles.includes("viewer") && posts.at(-1).body.roles.length === 5);
  await shot(page, "owner-in-use");
  await press(page, "Take these rules back");
  check("taken back: nothing in use, and no way to approve the old draft", (await sees(page, "Nothing in use.")) && (await page.getByRole("button", { name: /Approve/ }).count()) === 0);
}
{
  const { page } = await open(false, 390);
  await typeRules(page, "Fuel is always the van.");
  check("a reviewer writes a draft but has no approve, take-back or connect button", (await sees(page, "Waiting for the owner: version 1.")) && (await page.getByRole("button", { name: /Approve|Take these|who may connect/ }).count()) === 0);
  check("nothing runs off the side of a phone", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await shot(page, "reviewer-phone");
}
await browser.close();
process.exit(failed ? 1 : 0);

// Assumed by Claude: the answers here have the shape src/api/skills.ts gives; test/skills/skills-api.test.ts holds that side.
