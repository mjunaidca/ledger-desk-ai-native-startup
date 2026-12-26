// Step 29: opens the owner's page in a real browser with made-up answers: makes a key, adds an address, pauses the
// worker. No Worker, no database; the passkey is a stand-in in the page.
//   npm --prefix web run build && node scripts/company-api-panel-check.mjs <shots-folder>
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

async function open(roles, path = "/") {
  const page = await (await browser.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2 })).newPage();
  const posts = [];
  const keys = [{ id: "k0", name: "old script", scope: "viewer", clientIds: ["made-up-cafe"], cancelled: true }];
  const hooks = [];
  let month = "active";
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
    if (path === "/api/auth/organization/list") return json(200, [{ id: "f1", name: "Made-up Firm", slug: "made-up", createdAt: now }]);
    if (path === "/api/auth/reviewer-check/list") return json(200, []);
    if (path === "/api/v1/me") return json(200, { userId: "u1", firmId: "f1", roles });
    if (path === "/api/v1/clients") return json(200, { clients: [] });
    if (path === "/api/v1/keys" && !post) return json(200, { keys, clients: ["made-up-cafe", "made-up-plumber"], touch: { challenge: "AAAA", rpId: "ledger.test", allowCredentials: [], timeout: 60000, userVerification: "required" } });
    if (path === "/api/v1/keys") return keys.unshift({ id: "k1", name: body.name, scope: body.scope, clientIds: body.clientIds, cancelled: false }), json(201, { id: "k1", key: "ldk_made-up-shown-once" });
    if (path === "/api/v1/keys/k1/cancel") return (keys[0].cancelled = true), json(200, { cancelled: true });
    if (path === "/api/v1/webhooks" && !post) return json(200, { sending: true, webhooks: hooks });
    if (path === "/api/v1/webhooks") return hooks.push({ id: "h1", url: body.url, event: "close.ready", madeAt: now }), json(201, { id: "h1", secret: "made-up-signing-secret" });
    if (path === "/api/v1/stop") return json(200, { stopped: false });
    if (path === "/api/v1/worker") return post && (month = body.state), json(200, { worker: "active", chat: "active", month });
    if (path.startsWith("/api/")) return json(404, { error: "No such route." });
    const file = join(dist, path);
    const use = extname(path) && existsSync(file) ? file : join(dist, "index.html");
    return route.fulfill({ status: 200, contentType: types[extname(use)] ?? "application/octet-stream", body: readFileSync(use) });
  });
  await page.goto(`https://ledger.test${path}`);
  return { page, posts };
}
const sees = (page, text) => page.getByText(text).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
const shot = async (page, name) => { if (shots) await page.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };

{
  const { page, posts } = await open(["owner", "reviewer"], "/?view=settings");
  check("the owner sees the panel", await sees(page, "Your firm's own software"));
  await page.getByLabel("Make a key for a program").fill("month-end script");
  await page.getByRole("button", { name: "made-up-cafe", exact: true }).click();
  await page.getByRole("button", { name: /Make the key/ }).click();
  check("the new key is shown once, to copy", await page.getByLabel("the new key").inputValue({ timeout: 5000 }).then((v) => v.startsWith("ldk_"), () => false));
  const made = posts.find((p) => p.path === "/api/v1/keys");
  check("it asked for the chosen client, read only, with a passkey touch and no firm", made?.body.scope === "viewer" && made.body.clientIds.join() === "made-up-cafe" && Boolean(made.body.touch) && !("firmId" in made.body));
  await shot(page, "owner-key-made");
  await page.getByRole("button", { name: "I have copied it" }).click();
  check("then it is gone from the page", !(await page.content()).includes("ldk_"));
  await page.getByLabel("Tell a program about your clients' months").fill("https://program.example/ledger");
  await page.getByRole("button", { name: "Add this address" }).click();
  check("an address is added and its signing secret shown once", await page.getByLabel("the signing secret of this address").inputValue({ timeout: 5000 }).then(Boolean, () => false));
  await page.getByRole("button", { name: "Cancel month-end script" }).click();
  check("a key can be cancelled", await sees(page, "month-end script: cancelled"));
  // 25 December 2026: keys are on the settings view; the switches stayed on the daily view, behind the stop switch.
  await page.goto("https://ledger.test/");
  await page.getByRole("button", { name: /^Stop switch/ }).click();
  await page.getByRole("button", { name: "Pause month work" }).click();
  check("month work can be paused", await sees(page, "The AI's month work: paused"));
  await shot(page, "owner-month-work-paused");
  await page.getByRole("button", { name: "Let month work go on" }).click();
  check("and a reviewer lets it go on", await sees(page, "The AI's month work: on"));
}
{
  const { page } = await open(["preparer"]);
  await page.getByRole("button", { name: /^Stop switch/ }).click();
  check("a preparer may pause month work", await sees(page, "Pause month work"));
  check("a preparer sees no keys", (await page.getByText("Your firm's own software").count()) === 0);
  await page.getByRole("button", { name: "Pause month work" }).click();
  check("and is told a reviewer lets it go on", await sees(page, "A reviewer can let it go on."));
}
await browser.close();
console.log(failed ? `${failed} failed.` : "All passed.");
process.exit(failed ? 1 : 0);
// Assumed by Claude: the page's own requests are what matters here; the server's answers are tested in test/api/company.test.ts.
