// Checks step 24's pages in a real Chromium with a virtual passkey, a made-up person and made-up answers. No Worker,
// no database: it shows that the pages ask for and send what the server tests expect, not that the server accepts it.
//   npm --prefix web run build && npm run build:screens && node scripts/step24-pages-check.mjs [shots-folder]
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import { SCREENS } from "../src/mcp/screens.generated.ts";

const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });
const { chromium } = createRequire(`${execSync("npm root -g").toString().trim()}/`)("playwright");
const dist = join(import.meta.dirname, "../web/dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const BASE = "https://ledger.test";
let failed = 0;
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}`); };
const b64url = (b) => Buffer.from(b).toString("base64url");
const now = new Date().toISOString();
const challenge = { challenge: b64url(crypto.getRandomValues(new Uint8Array(32))), rpId: "ledger.test", userVerification: "required", timeout: 60000 };

const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
// Step 24 (founder's decision, 18 December 2026): roles are a list, as /api/v1/me now returns them.
async function open(path, { roles = ["reviewer"], signedIn = true, answers = {} } = {}) {
  const context = await browser.newContext({ viewport: { width: 900, height: 900 } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
  const id = crypto.getRandomValues(new Uint8Array(16));
  await cdp.send("WebAuthn.addCredential", { authenticatorId, credential: { credentialId: Buffer.from(id).toString("base64"), isResidentCredential: true, rpId: "ledger.test", userHandle: Buffer.from("u1").toString("base64"), privateKey: Buffer.from(await crypto.subtle.exportKey("pkcs8", keys.privateKey)).toString("base64"), signCount: 1 } });
  const sent = [];
  await page.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const json = (status, body) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
    if (req.method() !== "GET") sent.push({ path: url.pathname, headers: req.headers(), body: req.postDataJSON?.() });
    const given = answers[url.pathname];
    if (given) return json(...(typeof given === "function" ? given(sent) : given));
    if (url.pathname === "/api/auth/get-session") return json(200, signedIn ? { session: { id: "s1", userId: "u1", activeOrganizationId: "firm-made-up", expiresAt: "2099-01-01T00:00:00.000Z", createdAt: now, updatedAt: now, token: "made-up" }, user: { id: "u1", email: "person@example.test", name: "Made-up", emailVerified: false, createdAt: now, updatedAt: now } } : null);
    if (url.pathname === "/api/auth/organization/list") return json(200, [{ id: "firm-made-up", name: "Made-up Firm", slug: "made-up", createdAt: now }]);
    if (url.pathname === "/api/v1/me") return json(200, { userId: "u1", firmId: "firm-made-up", roles });
    if (url.pathname === "/api/v1/clients") return json(200, { clients: [] });
    // What the server answers when no page waits (src/api/v1.ts). The home page now says so when this read fails, so the made-up server answers it as the real one does.
    if (url.pathname.endsWith("/approval-links")) return json(200, { waiting: false });
    if (url.pathname === "/api/auth/passkey-guard/begin") return json(200, { ...challenge, allowCredentials: [{ id: b64url(id), type: "public-key" }] });
    if (url.pathname === "/approve") return route.fulfill({ status: 200, contentType: "text/html", body: SCREENS.approve });
    if (url.pathname.startsWith("/api/")) return json(404, { error: "No such route." });
    const file = join(dist, url.pathname);
    const use = extname(url.pathname) && existsSync(file) ? file : join(dist, "index.html");
    await route.fulfill({ status: 200, contentType: types[extname(use)] ?? "application/octet-stream", body: readFileSync(use) });
  });
  await page.goto(`${BASE}${path}`);
  // The first one that is shown: the approval page also lists every entry in a side list that a narrow window hides (25 December 2026).
  const sees = (text) => page.getByText(text).filter({ visible: true }).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
  const shot = (name) => (shots ? page.screenshot({ path: `${shots}/${name}.png`, fullPage: true }) : undefined);
  return { page, sent, sees, shot, context };
}

try {
  const START = "/start?client=madeup-hvac-1&month=2026-11&firm=firm-made-up";
  const s = await open(START, { answers: { "/api/v1/months/madeup-hvac-1/2026-11/start": [202, { started: true, workflowId: "w" }] } });
  check("start page: names the month, client and firm", (await s.sees("Start 2026-11 for madeup-hvac-1?")) && (await s.sees("Firm: Made-up Firm.")));
  check("start page: opening it starts nothing", s.sent.every((r) => !r.path.endsWith("/start")));
  await s.shot("1-start");
  await s.page.getByRole("button", { name: "Start 2026-11" }).click();
  check("start page: one press starts it once, and it says so", (await s.sees("Started. You can go back")) && s.sent.filter((r) => r.path.endsWith("/start")).length === 1);
  await s.context.close();

  const f = await open(START.replace("firm-made-up", "another-firm"));
  check("start page: another firm's link offers no Start", (await f.sees("belongs to another firm")) && (await f.page.getByRole("button", { name: /^Start/ }).count()) === 0);
  await f.context.close();

  const told = { "/api/v1/channels": [200, { channels: [] }] };
  const l = await open("/link", { answers: { ...told, "/api/v1/channels/confirm": (sent) => [200, sent.at(-1).body.number ? { linked: true } : { linked: false, number: "•••2222", touch: { ...challenge, allowCredentials: [] } }] } });
  await l.page.getByLabel("Code").fill("AAAA-AAAA");
  await l.page.getByRole("button", { name: "Continue" }).click();
  check("link page: it shows the end of the number before linking", await l.sees("ending •••2222"));
  await l.page.getByRole("button", { name: "Yes, it is mine. Link it" }).click();
  check("link page: the yes carries a passkey touch for it", (await l.sees("Linked. Messages from that number")) && Boolean(l.sent.at(-1).body.touch?.response?.signature) && l.sent.at(-1).body.number === "•••2222");
  await l.context.close();

  const out = await open(START, { signedIn: false });
  await out.page.waitForURL("**/sign-in?next=*", { timeout: 5000 }).catch(() => undefined);
  check("start page: signed out, it goes to sign-in and keeps the way back", new URL(out.page.url()).searchParams.get("next") === START);
  await out.context.close();

  const up = await open(`/sign-in?next=${encodeURIComponent("/accept-invitation?id=inv-made-up")}`, { signedIn: false, answers: { "/api/auth/sign-up/email": [403, { code: "INVITATION_NEEDED", message: "Accounts are by invitation only." }] } });
  await up.page.getByRole("button", { name: "New here? Create an account" }).click();
  await up.page.getByLabel("Your name").fill("Made-up");
  await up.page.getByLabel("Email").fill("new@example.test");
  await up.page.getByLabel("Password").fill("made-up-password-123");
  await up.page.getByRole("button", { name: "Create account" }).click();
  check("sign-up: a refusal is shown", await up.sees("Accounts are by invitation only."));
  check("sign-up: the invitation goes with it", up.sent.find((r) => r.path.endsWith("/sign-up/email"))?.headers["x-ledger-invitation"] === "inv-made-up");
  await up.context.close();

  const reviewer = (confirmed) => [{ memberId: "m1", name: "Sample Reviewer", email: "reviewer@example.test", passkeysAdded: ["2026-12-16T09:00:00.000Z"], confirmed }];
  const h = await open("/?view=settings", { roles: ["owner"], answers: { "/api/auth/reviewer-check/list": (sent) => [200, reviewer(sent.some((r) => r.path.endsWith("/confirm")))], "/api/auth/reviewer-check/confirm": [200, { confirmed: true }] } });
  check("home page: the owner sees an unconfirmed reviewer", await h.sees("not confirmed, so cannot approve or sign"));
  // Step 24, item 5, found walking through staging as each person: the firm's name, never its internal ID.
  // Step 24, found walking through staging as the owner: no Start button for a role that may not start a month.
  for (const [who, shows] of [["owner", false], ["preparer", true]]) {
    const m = await open("/", { roles: [who], answers: { "/api/v1/clients": [200, { clients: ["mock_sample"] }], "/api/v1/months/mock_sample/2026-11": [404, { error: "This month has not started." }] } });
    await m.sees("mock_sample");
    const told = await m.sees("Months are started by a preparer or reviewer.");
    const button = await m.page.getByRole("button", { name: /^Start 2026-11$/ }).count();
    check(`home page: ${who} ${shows ? "sees Start" : "sees no Start button, and is told who starts"}`, shows ? button === 1 && !told : button === 0 && told);
    await m.context.close();
  }
  // The founder's decision, 18 December 2026: an ended month reads "signed with N open items", never only "finished".
  {
    const ended = { matter: { state: "finished" }, waitingFor: null, facts: [{ kind: "episode", origin: "observed", body: { step: "hand-over", openItems: 1 } }] };
    const m = await open("/", { roles: ["preparer"], answers: { "/api/v1/clients": [200, { clients: ["mock_sample"] }], "/api/v1/months/mock_sample/2026-11": [200, ended] } });
    const says = await m.sees("Signed with 1 open item");
    check("home page: an ended month says how many items are open, not only 'finished'", says && !(await m.page.getByText(/finished/i).count()));
    await m.context.close();
  }
  check("home page: says the role and the firm by name", (await h.sees("Working as owner at Made-up Firm.")) && !(await h.page.getByText("firm-made-up").count()));
  // Step 24 (founder's decision, 18 December 2026): an owner who is also the reviewer is told both, sees the owner's
  // parts and may start a month, as a reviewer may.
  {
    const both = await open("/", { roles: ["owner", "reviewer"], answers: { "/api/auth/reviewer-check/list": [200, reviewer(false)], "/api/v1/clients": [200, { clients: ["mock_sample"] }], "/api/v1/months/mock_sample/2026-11": [404, { error: "This month has not started." }] } });
    const says = await both.sees("Working as owner and reviewer at Made-up Firm.");
    await both.sees("mock_sample");
    const start = await both.page.getByRole("button", { name: /^Start 2026-11$/ }).count();
    await both.page.goto(`${BASE}/?view=settings`); // 25 December 2026: the owner's parts are one press away
    const ownerParts = await both.sees("not confirmed, so cannot approve or sign");
    check("home page: an owner who is also the reviewer is told both roles, sees the owner's parts and may start a month", says && ownerParts && start === 1);
    await both.context.close();
  }
  await h.shot("2-confirm-reviewer");
  await h.page.getByRole("button", { name: /They said yes/ }).click();
  check("home page: after the touch, the reviewer is confirmed", await h.sees("reviewer@example.test): confirmed"));
  const begun = h.sent.find((r) => r.path.endsWith("/begin"));
  const done = h.sent.find((r) => r.path.endsWith("/confirm"));
  check("home page: the touch was asked for this reviewer, and sent with the confirmation", begun?.body.for === "confirm-reviewer" && begun.body.memberId === "m1" && Boolean(JSON.parse(done?.headers["x-passkey-proof"] ?? "{}").response?.signature));
  await h.context.close();

  // Step 24 (founder's decision, 18 December 2026): an owner who works alone makes themselves a reviewer with their own
  // touch, and is then told on the home page that they are a self-confirmed reviewer.
  {
    const alone = await open("/?view=settings", { roles: ["owner"], answers: { "/api/auth/reviewer-check/list": [200, []], "/api/auth/reviewer-check/review-myself": [200, { reviewer: true, selfConfirmed: true }] } });
    const offered = await alone.sees("Work alone, or review the work yourself too?");
    await alone.shot("5-review-myself");
    await alone.page.getByRole("button", { name: "I also review and sign (touch your passkey)" }).click();
    await alone.page.waitForTimeout(1500);
    const begun = alone.sent.find((r) => r.path.endsWith("/passkey-guard/begin"));
    const made = alone.sent.find((r) => r.path.endsWith("/reviewer-check/review-myself"));
    check("home page: an owner who is not a reviewer is offered 'I also review and sign', and the touch is sent with it", offered && begun?.body.for === "review-myself" && Boolean(JSON.parse(made?.headers["x-passkey-proof"] ?? "{}").response?.signature));
    await alone.context.close();
    const me = [{ memberId: "m0", name: "Made-up Owner", email: "owner@example.test", passkeysAdded: ["2026-12-18T09:00:00.000Z"], confirmed: true, self: true, selfConfirmed: true }];
    const ended = { matter: { state: "finished" }, waitingFor: null, facts: [{ kind: "episode", origin: "observed", body: { step: "hand-over", openItems: 1, signedBySelfConfirmed: true } }] };
    const solo = await open("/", { roles: ["owner", "reviewer"], answers: { "/api/auth/reviewer-check/list": [200, me], "/api/v1/clients": [200, { clients: ["mock_sample"] }], "/api/v1/months/mock_sample/2026-11": [200, ended] } });
    const endSays = await solo.sees("Signed by a self-confirmed reviewer with 1 open item");
    await solo.page.goto(`${BASE}/?view=settings`);
    const told = await solo.sees("You: self-confirmed reviewer");
    const noOffer = (await solo.page.getByRole("button", { name: /I also review and sign/ }).count()) === 0;
    await solo.shot("6-self-confirmed");
    check("home page: a self-confirmed owner is told so, is not offered it again, and their month's end says so", told && noOffer && endSays);
    await solo.context.close();
  }

  const d = await open("/?view=settings", { answers: { "/api/auth/connected-apps/disconnect": [200, { disconnected: true }] } });
  await d.page.getByRole("button", { name: "Disconnect all my AI apps" }).click();
  check("home page: one press disconnects the AI apps, and it says so", (await d.sees("Disconnected. Claude and ChatGPT")) && d.sent.filter((r) => r.path.endsWith("/connected-apps/disconnect")).length === 1);
  await d.shot("4-disconnect");
  await d.context.close();
  const bad = await open("/?view=settings");
  await bad.page.getByRole("button", { name: "Disconnect all my AI apps" }).click();
  check("home page: a failed disconnect never says it worked", (await bad.sees("were not disconnected")) && !(await bad.page.getByText("Disconnected. Claude").count()));
  await bad.context.close();

  const entry = { id: "p1", date: "2026-11-21", memo: "Fuel", vendor: "Sample Fuel Stop", amount: "50.00", currency: "USD", lane: "batch", reasons: [], duplicateOf: null, rule: "C1", lines: [{ account: "62100", amount: "50.00", name: "Vehicle fuel" }, { account: "21100", amount: "-50.00", name: "Business credit card" }] };
  const what = { title: "Approve the month's entries: 2026-11, client madeup-hvac-1", clientId: "madeup-hvac-1", lines: ["2 entries wait in this batch:"], entries: [{ ...entry, documents: [{ name: "fuel.jpg", sha256: "a".repeat(64), from: "Sample Owner (client)" }] }, { ...entry, id: "p2", documents: [] }] };
  const a = await open("/approve?link=made-up&decision=approve", { answers: { "/approve/begin": [200, { options: { ...challenge, allowCredentials: [] }, what }] } });
  check("approval page: the receipt, its sender and the account names are there", (await a.sees("Open the document: fuel.jpg")) && (await a.sees("sent by Sample Owner (client)")) && (await a.sees("62100 Vehicle fuel")));
  check("approval page: the link opens that client's document", (await a.page.getByRole("link", { name: /fuel.jpg/ }).getAttribute("href")) === `/approve/document?client=madeup-hvac-1&sha256=${"a".repeat(64)}`);
  check("approval page: an entry with no document says so", await a.sees("No document is kept with this entry."));
  const style = (text, what) => a.page.getByText(text).first().evaluate((el, w) => getComputedStyle(el)[w], what);
  check("approval page: the receipt looks like a link and the missing one like a warning", (await style("Open the document: fuel.jpg", "textDecorationLine")) === "underline" && (await style("No document is kept", "color")) !== (await style("2 entries wait", "color")));
  await a.shot("3-approve");
  await a.context.close();
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
