// Round 2 of the design: walks a new firm from sign-in to its first made-up month in a real browser and counts the
// presses, then opens the other sign-in, connect, billing and skills pages and the public ones. For each it checks that
// no word is hard to read, that nothing runs off a phone or is cut off in its button, and that the presses do what they say.
// Made-up people and answers; no Worker, no database, no model.
//   npm --prefix web run build && node scripts/setup-pages-check.mjs [shots-folder]
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import { page as statusPage } from "../status/src/page.ts";

const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });
const { chromium } = createRequire(`${execSync("npm root -g").toString().trim()}/`)("playwright");
const dist = join(import.meta.dirname, "../web/dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const BASE = "https://ledger.test";
const NOW = "2026-12-05T09:00:00.000Z";
const LEAST = 4.5;
let failed = 0;
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}`); };
const b64url = (b) => Buffer.from(b).toString("base64url");
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));

/** A made-up server with a memory: what a press changes, the next question sees. */
const world = (more = {}) => ({ signedIn: true, firms: [{ id: "f1", name: "Made-up Books" }], active: "f1", roles: ["owner"], keys: [], clients: [], started: [], sent: [], fail: {}, ...more });
function answer(w, path, method, body) {
  if (w.fail[path]) return w.fail[path];
  const at = { createdAt: NOW, updatedAt: NOW };
  if (method === "POST") w.sent.push({ path, body });
  const month = path.match(/^\/api\/v1\/months\/([^/]+)\/([^/]+)(\/start)?$/);
  if (month?.[3]) return w.started.push(month[1]), [202, { started: true }];
  if (month) return w.started.includes(month[1]) ? [200, { matter: { state: "started" }, facts: [] }] : [404, { error: "This month has not started." }];
  if (/^\/api\/v1\/clients\/[^/]+\/month$/.test(path)) return [200, { month: "2026-11", why: "last" }];
  switch (path) {
    case "/api/auth/get-session": return [200, w.signedIn ? { session: { id: "s1", userId: "u1", activeOrganizationId: w.active, expiresAt: "2099-01-01T00:00:00.000Z", token: "made-up", ...at }, user: { id: "u1", email: "olu@example.test", name: "Olu", emailVerified: false, ...at } } : null];
    case "/api/auth/sign-up/email": case "/api/auth/sign-in/email": return (w.signedIn = true), [200, { user: { id: "u1", email: "olu@example.test", name: "Olu", ...at }, token: "made-up" }];
    case "/api/auth/organization/list": return [200, w.firms.map((f) => ({ slug: f.id, createdAt: NOW, ...f }))];
    case "/api/auth/organization/create": return w.firms.push({ id: "f1", name: body.name }), [200, { id: "f1", name: body.name, slug: body.slug, createdAt: NOW }];
    case "/api/auth/organization/set-active": return (w.active = body.organizationId), [200, { id: w.active, name: "Made-up Books", slug: "f1", createdAt: NOW }];
    case "/api/auth/organization/get-invitation": return [200, { id: "inv", email: "olu@example.test", role: "reviewer", organizationId: "f1", organizationName: "Made-up Books", organizationSlug: "f1", inviterEmail: "ana@example.test", inviterId: "u2", status: "pending", expiresAt: "2099-01-01T00:00:00.000Z" }];
    case "/api/auth/organization/accept-invitation": return [200, { invitation: { id: "inv" }, member: { id: "m1", organizationId: "f1", userId: "u1", role: "reviewer" } }];
    case "/api/auth/passkey/list-user-passkeys": return [200, w.keys];
    case "/api/auth/passkey/generate-register-options": return [200, { challenge: b64url(crypto.getRandomValues(new Uint8Array(32))), rp: { id: "ledger.test", name: "Ledger Desk" }, user: { id: b64url("u1"), name: "olu", displayName: "olu" }, pubKeyCredParams: [{ alg: -7, type: "public-key" }], timeout: 60000, attestation: "none", authenticatorSelection: { residentKey: "required", userVerification: "required" } }];
    case "/api/auth/passkey/verify-registration": return w.keys.push({ id: "k1", name: "Mac (2026-12-05)", createdAt: NOW, credentialID: body.response.id }), [200, w.keys[0]];
    case "/api/auth/passkey-guard/begin": return [200, { challenge: b64url(crypto.getRandomValues(new Uint8Array(32))), rpId: "ledger.test", userVerification: "required", timeout: 60000, allowCredentials: [] }];
    case "/api/auth/reviewer-check/list": return [200, []];
    case "/api/auth/reviewer-check/review-myself": return w.roles.push("reviewer"), [200, { reviewer: true, selfConfirmed: true }];
    case "/api/auth/oauth2/public-client": return [200, { client_name: "Claude" }];
    case "/api/v1/me": return [200, { userId: "u1", firmId: w.active, roles: w.roles }];
    case "/api/v1/clients": return [200, { clients: w.clients }];
    case "/api/v1/billing": return [200, w.billing];
    case "/api/v1/skills": return [200, w.skills];
    default: return [404, { error: "No such route." }];
  }
}

async function open(path, w, { width = 900, scheme = "light" } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  await page.route("**/*", (route) => {
    const req = route.request();
    const { pathname } = new URL(req.url());
    if (pathname.startsWith("/api/")) {
      const [status, body] = answer(w, pathname, req.method(), req.method() === "POST" ? JSON.parse(req.postData() || "{}") : {});
      return route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
    }
    if (pathname === "/made-up-status") return route.fulfill({ status: 200, contentType: "text/html", body: statusPage(w.look, w.notices) });
    const file = [join(dist, pathname), join(dist, `${pathname}.html`)].find((f) => extname(f) && existsSync(f)) ?? join(dist, "index.html");
    return route.fulfill({ status: 200, contentType: types[extname(file)] ?? "application/octet-stream", body: readFileSync(file) });
  });
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  const sees = (text) => page.getByText(text).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
  return { page, sees, context };
}

/** Runs in the page: words with too little contrast, words cut off in a button, and whether it runs off the side. */
function measure(least) {
  const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
  const light = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const hard = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const words = walk.currentNode.textContent.trim();
    const el = walk.currentNode.parentElement;
    if (!words || !el || /^(SCRIPT|STYLE)$/.test(el.tagName) || !el.getClientRects().length || el.closest(":disabled")) continue;
    const layers = [];
    for (let e = el; e; e = e.parentElement) layers.push(rgba(getComputedStyle(e).backgroundColor));
    const behind = layers.reverse().reduce((under, l) => over(l, under), [255, 255, 255]);
    const [a, b] = [light(over(rgba(getComputedStyle(el).color), behind)), light(behind)].sort((x, y) => y - x);
    if ((a + 0.05) / (b + 0.05) < least) hard.push(words.slice(0, 40));
  }
  // A button's own words must fit in it: too long, they are cut and the page itself does not get wider.
  const cut = [...document.querySelectorAll("button, a[data-slot=button]")].filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent.trim().slice(0, 40));
  return { hard, cut, wide: document.documentElement.scrollWidth > innerWidth };
}
/** Every look of one page: read, measured and, when asked, kept as a picture. */
async function looks(name, path, make, { before = async () => {}, wait } = {}) {
  const wrong = [];
  await Promise.all([["light", 900], ["dark", 900], ["phone", 390]].map(async ([look, width]) => {
    const o = await open(path, make(), { width, scheme: look === "dark" ? "dark" : "light" });
    if (wait && !(await o.sees(wait))) wrong.push(`${look}: "${wait}" is not on the page`);
    await before(o);
    const m = await o.page.evaluate(measure, LEAST);
    if (m.hard.length) wrong.push(`${look}: hard to read: ${m.hard.join(" / ")}`);
    if (m.cut.length) wrong.push(`${look}: words cut off in a button: ${m.cut.join(" / ")}`);
    if (m.wide) wrong.push(`${look}: runs off the side`);
    if (shots) await o.page.screenshot({ path: join(shots, `${name}-${look}.png`), fullPage: true });
    await o.context.close();
  }));
  check(`${name}: readable in light, dark and on a phone${wrong.length ? `. ${wrong.join("; ")}` : ""}`, wrong.length === 0);
}

const bill = (more) => ({ id: "b", billMonth: "2026-11", status: "open", total: "62.00", remaining: "62.00", dueAt: "2026-12-15T00:00:00.000Z", payUrl: "https://stripe.test/pay", ...more });
const charge = (more) => ({ id: "c1234567-made-up", clientId: "made-up-cafe", month: "2026-10", billMonth: "2026-11", signedAt: new Date().toISOString(), transactions: 180, free: null, amount: "25.00", dispute: null, credited: false, answer: null, ...more });
const offer = { price: "25.00", bigger: { from: 201, price: "37.00" }, included: 400, extra: "0.25", currency: "USD" };
const billing = { on: true, firmId: "f1", offer, plan: { ...offer, email: "olu@example.test", acceptedAt: NOW }, daysToDispute: 30, bills: [bill({}), bill({ id: "b2", billMonth: "2026-10", status: "paid", total: "25.00", remaining: "0.00", payUrl: null })], charges: [charge({}), charge({ id: "c2234567-made-up", clientId: "made-up-plumber", amount: "37.00", transactions: 312, dispute: "open" }), charge({ id: "c3234567-made-up", month: "2026-09", free: "first_month", amount: "0.00" })] };
const rule = (more) => ({ for: { scope: "firm" }, name: "firm-rules", version: 1, files: { "SKILL.md": "# The firm's own rules\n\nFuel is always the van." }, fingerprint: "x", approved: { at: NOW }, withdrawn: false, ...more });
const skills = { firmId: "f1", owner: true, clients: ["made-up-cafe", "made-up-plumber"], connect: null, skills: [rule({}), rule({ name: "cafe-rules", for: { scope: "client", clientId: "made-up-cafe" }, approved: null, version: 2 })] };
const CONNECT = `client_id=${encodeURIComponent("https://claude.ai/oauth/client")}&redirect_uri=${encodeURIComponent("https://claude.ai/callback")}&sig=made-up&exp=1`;

try {
  // The main job: from the sign-in page to the first made-up month, counting each press on our own pages.
  {
    const w = world({ signedIn: false, firms: [], active: null });
    const { page, sees, context } = await open("/sign-in", w);
    let presses = 0;
    const press = async (name) => { await page.getByRole("button", { name }).click(); presses++; };
    const shot = async (name) => { if (shots) { await page.waitForTimeout(300); await page.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); } };
    await press("New here? Create an account");
    await page.getByLabel("Your name").fill("Olu");
    await page.getByLabel("Email").fill("olu@example.test");
    await page.getByLabel("Password").fill("made-up-password-123");
    await press("Create account");
    await page.waitForURL("**/start");
    await sees("Your firm's name");
    check("setup: a new person sees all five steps from the start", (await page.locator("ol > li").count()) === 5);
    // 26 December 2026: one touch approves a list since 25 December, so the page no longer says each entry is approved by itself.
    const words = await page.locator("body").innerText();
    check("setup: it says one touch can approve a list and the reviewer then signs, not that each entry is approved", words.includes("One touch can approve a whole list") && words.includes("signs the month") && !words.includes("approves each entry"));
    await shot("start-1-firm");
    await page.getByLabel("Your firm's name").fill("Made-up Books");
    await press("Open the firm");
    check("setup: the firm is open, and the passkey is next", await sees("Add a passkey on this device"));
    await shot("start-2-passkey");
    await press("Add a passkey on this device");
    await sees("I also review and sign");
    check("setup: nobody is made a reviewer without their own press", !w.sent.some((s) => s.path.endsWith("/review-myself")));
    check("setup: the keyboard goes on at the next step", (await page.evaluate(() => document.activeElement?.textContent)) === "Say who reviews. Do this now.");
    await shot("start-3-reviewer");
    await press(/^I also review and sign/);
    await sees("Then say this in the chat");
    check("setup: the connector's address is this site's own", (await page.getByLabel("Address for the custom connector", { exact: true }).inputValue()) === `${BASE}/mcp`);
    await shot("start-4-connect");
    // In the AI app: the person connects and says the words. Then they come back to this tab.
    w.clients.push("mock_sample_2");
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await sees("Start November 2026 for mock_sample_2");
    check("setup: coming back finds the client, and starts nothing by itself", w.started.length === 0);
    await shot("start-5-month");
    await press("Start November 2026 for mock_sample_2");
    check("setup: the month started once, and the page says so", (await sees("Your first month is running")) && w.started.length === 1);
    await shot("start-6-running");
    check(`presses on our pages from sign-in to the first month: ${presses}`, presses === 6);
    await context.close();
  }
  {
    const w = world({ fail: { "/api/v1/clients": [500, { error: "Your clients could not be read." }] } });
    const { sees, context } = await open("/start", w);
    check("setup: a failure is shown, with a way to try again", (await sees("Your clients could not be read.")) && (await sees("Try again")));
    await context.close();
    const p = await open("/start", world({ roles: ["preparer"], keys: [{ id: "k", createdAt: NOW }] }));
    check("setup: a preparer is not asked who reviews", (await p.sees("An owner or admin assigns you.")) && (await p.page.getByText("Say who reviews").count()) === 0);
    await p.context.close();
    const r = await open("/start", world({ keys: [{ id: "k", createdAt: NOW }], clients: ["mock_sample"] }));
    await r.page.getByRole("button", { name: "Someone else reviews" }).click();
    check("setup: an owner who doesn't review gets no Start button", (await r.sees("Months are started by a preparer or reviewer.")) && (await r.page.getByRole("button", { name: /^Start/ }).count()) === 0);
    await r.context.close();
    // Codex's review of the new design, 25 December 2026, finding 4: any client counted as the made-up one, and every
    // client that had not started got a Start button, on a page that says "No real books are touched."
    const real = world({ roles: ["reviewer"], keys: [{ id: "k", createdAt: NOW }], clients: ["harbor-hvac", "mock_sample_2"] });
    const m = await open("/start", real);
    check("setup: a real client's month is never offered here, only the made-up one's", (await m.sees("Start November 2026 for mock_sample_2")) && (await m.page.getByRole("button", { name: /^Start/ }).count()) === 1 && (await m.page.getByText("harbor-hvac").count()) === 0);
    await m.context.close();
    const only = world({ roles: ["reviewer"], keys: [{ id: "k", createdAt: NOW }], clients: ["harbor-hvac"] });
    const o = await open("/start", only);
    check("setup: a real client does not count as the made-up one, and the person is sent to the home page for it", (await o.sees("This page works on the made-up client only.")) && (await o.page.getByRole("button", { name: /^Start/ }).count()) === 0 && only.started.length === 0);
    await o.context.close();
    const ran = world({ roles: ["reviewer"], keys: [{ id: "k", createdAt: NOW }], clients: ["harbor-hvac"], started: ["harbor-hvac"] });
    const g = await open("/start", ran);
    check("setup: a real client's running month is not called your first made-up month", !(await g.sees("Your first month is running")) && (await g.page.getByText("has started").count()) === 0);
    await g.context.close();
  }
  // Accepting an invitation.
  {
    const w = world({ firms: [], active: null, roles: ["reviewer"] });
    const { page, sees, context } = await open("/accept-invitation?id=inv", w);
    check("invitation: it names the firm, who invited and the role, and joins nothing yet", (await sees("Join Made-up Books")) && (await sees("ana@example.test invited you as a reviewer.")) && w.sent.length === 0);
    await page.getByRole("button", { name: "Accept invitation" }).click();
    await page.waitForURL("**/start");
    check("invitation: a reviewer goes on to the setup page", w.sent.some((s) => s.path.endsWith("/accept-invitation")));
    await context.close();
    const bad = await open("/accept-invitation?id=inv", world({ fail: { "/api/auth/organization/get-invitation": [403, { message: "You are not the recipient of the invitation" }] } }));
    check("invitation: another person's is refused, with no Accept button", (await bad.sees("You are not the recipient of the invitation")) && (await bad.page.getByRole("button", { name: "Accept invitation" }).count()) === 0);
    await bad.context.close();
  }
  // The consent page says exactly what it said before.
  {
    const { page, context } = await open(`/connect/allow?${CONNECT}`, world());
    await page.getByText("For Made-up Books").waitFor();
    const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
    const SAYS = ["Connect Claude?", "The request comes from claude.ai. Your answer goes back to claude.ai.", "For Made-up Books, with your own role there, it can:", "read the books and documents of the clients you are assigned to", "draft entries, answer questions and start a month, if your role may", "It cannot approve, post or sign. You do that here, with your passkey.", "It stays connected between conversations until you remove it in the AI app, or leave it unused for 30 days.", "What it reads goes to the company that runs the AI app, under your agreement with them. Use made-up data while we test."];
    const lost = SAYS.filter((s) => !text.includes(s));
    check(`allow page: every sentence about the access is there${lost.length ? `. Lost: ${lost.join(" / ")}` : ""}`, lost.length === 0);
    await context.close();
  }
  {
    const w = world({ billing });
    const { page, context } = await open("/billing?firm=f1", w);
    await page.getByRole("button", { name: "Dispute made-up-cafe, 2026-10" }).click();
    await page.getByLabel("What is wrong with this month?").fill("Made-up reason");
    await page.getByRole("button", { name: "Send" }).click();
    await page.waitForTimeout(300);
    const sent = w.sent.find((s) => s.path.endsWith("/dispute"));
    check("billing: a dispute names its client and month", sent?.body.clientId === "made-up-cafe" && sent.body.month === "2026-10" && sent.body.reason === "Made-up reason");
    await context.close();
  }

  await looks("sign-in", "/sign-in", () => world({ signedIn: false }), { wait: "Sign in with a passkey" });
  await looks("create-account", "/sign-in?new=1", () => world({ signedIn: false }), { wait: "Your name" });
  await looks("start", "/start", () => world({ roles: ["owner", "reviewer"], keys: [{ id: "k", createdAt: NOW }] }), { wait: "Then say this in the chat" });
  await looks("start-month", "/start?client=mock_sample&month=2026-11&firm=f1", () => world({ roles: ["reviewer"] }), { wait: "What happens next" });
  await looks("accept-invitation", "/accept-invitation?id=inv", () => world(), { wait: "Join Made-up Books" });
  await looks("connect-firm", `/connect/firm?${CONNECT}`, () => world({ firms: [{ id: "f1", name: "Made-up Books" }, { id: "f2", name: "Second Made-up Firm" }] }), { wait: "Second Made-up Firm" });
  await looks("connect-allow", `/connect/allow?${CONNECT}`, () => world(), { wait: "For Made-up Books" });
  await looks("billing", "/billing?firm=f1", () => world({ billing }), { wait: "Signed months" });
  await looks("billing-new", "/billing?firm=f1", () => world({ billing: { ...billing, plan: null, bills: [], charges: [] } }), { wait: "Agree to this price" });
  await looks("skills", "/skills?firm=f1", () => world({ skills }), { wait: "Rules you have" });
  await looks("passkey", "/passkey", () => world({ keys: [{ id: "k", name: "Mac (2026-12-05)", createdAt: NOW }] }), { wait: "Mac (2026-12-05)" });
  await looks("link", "/link", () => world(), { wait: "Code" });
  for (const p of ["how-it-works", "support", "privacy", "terms"]) await looks(p, `/${p}`, () => world({ signedIn: false }));
  await looks("status", "/made-up-status", () => ({ ...world(), look: { state: "trouble", say: ["Some months are taking longer than usual to reach their reviewer."], at: NOW }, notices: [{ at: NOW, text: "A made-up notice." }, { at: "2026-12-04T09:00:00.000Z", text: "An older made-up notice." }] }), { wait: "Notices from us" });
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);

// Assumed by Claude: the answers here have the shapes Better Auth 1.7.30 and src/api give; their own tests hold that side.
