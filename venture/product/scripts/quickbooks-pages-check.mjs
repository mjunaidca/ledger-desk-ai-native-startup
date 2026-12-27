// Step 45: opens the owner's QuickBooks page and the reviewer's page for lost entries in a real browser with made-up answers. No
// Worker, no database and no QuickBooks; the passkey is a stand-in in the page.
//   npm --prefix web run build && node scripts/quickbooks-pages-check.mjs <shots-folder>
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });
const { chromium } = createRequire(`${execSync("npm root -g").toString().trim()}/`)("playwright");
const dist = join(import.meta.dirname, "../web/dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
let failed = 0;
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}`); };
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));

async function open(path, answers, width = 390, dark = false) {
  const page = await (await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2, colorScheme: dark ? "dark" : "light" })).newPage();
  const posts = [], errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const bytes = new Uint8Array([1, 2, 3]).buffer;
    navigator.credentials.get = async () => ({ id: "made-up", rawId: bytes, type: "public-key", authenticatorAttachment: "platform", getClientExtensionResults: () => ({}), response: { clientDataJSON: bytes, authenticatorData: bytes, signature: bytes, userHandle: null } });
  });
  await page.route("**/*", async (route) => {
    const req = route.request(), url = new URL(req.url()), now = new Date().toISOString();
    const json = (status, body) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
    const body = req.method() === "POST" ? JSON.parse(req.postData() || "{}") : null;
    if (body) posts.push({ path: url.pathname, body });
    if (url.hostname !== "ledger.test") return route.fulfill({ status: 200, contentType: "text/html", body: `<p>stand-in for ${url.hostname}</p>` });
    const other = answers(url.pathname, body, json, route);
    if (other) return other;
    if (url.pathname === "/api/auth/get-session") return json(200, { session: { id: "s1", userId: "u1", activeOrganizationId: "f1", expiresAt: "2099-01-01T00:00:00.000Z", createdAt: now, updatedAt: now, token: "made-up" }, user: { id: "u1", name: "Made-up Person", email: "person@example.test", emailVerified: true, createdAt: now, updatedAt: now } });
    if (url.pathname === "/api/auth/organization/list") return json(200, [{ id: "f1", name: "Made-up Firm", slug: "a", createdAt: now }]);
    if (url.pathname.endsWith("/touch")) return json(200, { touch: { challenge: "AAAA", rpId: "ledger.test", allowCredentials: [], timeout: 60000, userVerification: "required" } });
    if (url.pathname.startsWith("/api/")) return json(404, { error: "No such route." });
    const file = join(dist, url.pathname), use = extname(url.pathname) && existsSync(file) ? file : join(dist, "index.html");
    return route.fulfill({ status: 200, contentType: types[extname(use)] ?? "application/octet-stream", body: readFileSync(use) });
  });
  await page.goto(`https://ledger.test${path}`);
  return { page, posts, errors };
}
const sees = (page, text) => page.getByText(text).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
const press = (page, name) => page.getByRole("button", { name }).first().click();
const shot = async (page, name) => { if (!shots) return; await page.waitForTimeout(300); await page.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

// ----- the owner -----
const firm = () => {
  const clients = [
    { clientId: "madeup-hvac-1", state: "none", company: null, hold: null, unfinished: 0 },
    { clientId: "madeup-hvac-2", state: "connected", company: "Sandbox Company_US_2", hold: null, unfinished: 1 },
    { clientId: "madeup-hvac-3", state: "ended", company: "Sandbox Company_US_3", hold: null, unfinished: 0 },
  ];
  const answers = (path, body, json) => {
    const c = clients.find((x) => x.clientId === body?.clientId);
    if (path === "/api/v1/quickbooks") return json(200, { firmId: "f1", clients });
    if (path === "/api/v1/quickbooks/start") return json(200, { url: "https://appcenter.intuit.test/connect/oauth2?state=made-up" });
    if (path === "/api/v1/quickbooks/confirm" && c.hold.replaces && !body.anyway) return json(409, { error: "One entry is approved and not in QuickBooks yet, or we don't know whether it arrived. Without this company we can't post or look for it. Nothing was changed.", unfinished: 1 });
    if (path === "/api/v1/quickbooks/confirm") { const company = c.hold.company, had = c.hold.replaces; Object.assign(c, { state: "connected", company, hold: null }); return json(200, { company, oldEnded: had ? false : null }); }
    if (path === "/api/v1/quickbooks/cancel") return Object.assign(c, { hold: null }), json(200, { done: true });
    if (path === "/api/v1/quickbooks/disconnect" && c.unfinished && !body.anyway) return json(409, { error: "One entry is approved and not in QuickBooks yet, or we don't know whether it arrived. Without this company we can't post or look for it. Nothing was changed.", unfinished: 1 });
    if (path === "/api/v1/quickbooks/disconnect") return Object.assign(c, { state: "none", company: null }), json(200, { endedAtIntuit: true });
    return null;
  };
  return { clients, answers };
};
async function owner() {
  const f = firm();
  let { page, posts, errors } = await open("/connect/quickbooks", f.answers);
  check("the owner sees each client and how it stands", (await sees(page, "Not connected.")) && (await sees(page, "Sandbox Company_US_2")) && (await sees(page, "QuickBooks ended our access")));
  check("the page says: practice companies only", await sees(page, "only Intuit's practice companies"));
  check("it fits a phone", await fits(page));
  await shot(page, "owner-list");
  await press(page, "Connect to QuickBooks");
  await page.waitForURL(/appcenter\.intuit\.test/);
  check("the press goes to Intuit, for that client", posts.at(-1).body.clientId === "madeup-hvac-1");

  f.clients[0].hold = { id: "h1", company: "Sandbox Company_US_1", replaces: null };
  ({ page, posts } = await open("/connect/quickbooks?said=confirm&client=madeup-hvac-1", f.answers));
  check("back from Intuit: the company's name, and nothing connected yet", (await sees(page, "Nothing is connected yet")) && (await sees(page, "Is that this client's company?")));
  await shot(page, "owner-confirm");
  await press(page, "Yes, connect Sandbox Company_US_1");
  check("connected after the yes and the passkey", await sees(page, "Connected to Sandbox Company_US_1."));
  check("the yes names the sign-in that was shown", posts.at(-1).body.holdId === "h1" && posts.at(-1).body.touch?.id === "made-up" && posts.at(-1).body.anyway === false);

  f.clients[1].hold = { id: "h2", company: "Sandbox Company_US_9", replaces: "Sandbox Company_US_2" };
  ({ page, posts } = await open("/connect/quickbooks?said=confirm&client=madeup-hvac-2", f.answers, 390, true));
  check("it says whose place the new company takes", await sees(page, "It would take the place of Sandbox Company_US_2."));
  await press(page, "Yes, connect Sandbox Company_US_9");
  check("entries that would be left behind: it stops and says so", await sees(page, "Without this company we can't post or look for it."));
  await shot(page, "owner-left-behind-dark");
  await press(page, "Connect it anyway");
  check("the second press goes on, and says that the old access may not have ended", (await sees(page, "did not confirm that our access to Sandbox Company_US_2 has ended")) && posts.at(-1).body.anyway === true);

  await press(page.getByRole("region", { name: "madeup-hvac-2" }), "Disconnect");
  check("disconnecting stops for the entry too", await sees(page, "Nothing was changed."));
  await press(page, "Disconnect anyway");
  check("and then disconnects", await sees(page, "Disconnected, here and in QuickBooks."));

  const words = { refused: "You did not allow", intuit_error: "without a sign-in", not_yours: "another firm, by another person", used: "used already", too_late: "no longer accepts", no_company: "does not open the company", busy: "did not answer in time", not_kept: "failed on our side", signed_out: "You were signed out", not_owner: "Only the firm's owner" };
  await Promise.all(Object.entries(words).map(async ([said, text]) => { const p = await open(`/connect/quickbooks?said=${said}`, firm().answers); check(`the word "${said}" has its sentence`, await sees(p.page, text)); }));
  const odd = await open("/connect/quickbooks?said=<b>made-up</b>", firm().answers);
  check("any other word says nothing", (await sees(odd.page, "Not connected.")) && !(await odd.page.getByText("made-up</b>").count()));
  const off = await open("/connect/quickbooks", () => null);
  check("where it is off, the page says so and offers nothing", (await sees(off.page, "not switched on here")) && !(await off.page.getByRole("button", { name: /Connect/ }).count()));
  check("no error in the owner's page", errors.length === 0);
}

// ----- the reviewer -----
async function reviewer() {
  const lines = [{ account: "52000", amount: "412.80" }, { account: "10000", amount: "-412.80" }];
  let entries = [{ proposalId: "prop_7", clientId: "madeup-hvac-2", month: "2026-11", date: "2026-11-14", memo: "Made-up copper fittings", vendor: "Sample Supply Co", lines }];
  const answers = (path, body, json) => {
    if (path === "/api/v1/unsettled") return json(200, { firmId: "f1", entries });
    if (path === "/api/v1/unsettled/look") return json(409, { error: "QuickBooks holds no entry with our mark yet. It may still arrive." });
    if (path === "/api/v1/unsettled/settle" && body.answer.is === "not_posted" && !body.answer.notOurs.includes("184")) return json(409, { error: "The books hold what looks like this entry (184). Look at it there: say it is this one, or that it is another." });
    if (path === "/api/v1/unsettled/settle") return (entries = []), json(200, { state: body.answer.is === "posted" ? "COMMITTED" : "FAILED" });
    return null;
  };
  const { page, posts, errors } = await open("/unsettled", answers);
  check("the reviewer sees the entry as it was approved", (await sees(page, "Made-up copper fittings")) && (await sees(page, "-412.80")));
  check("it fits a phone", await fits(page));
  await shot(page, "reviewer-entry");
  await press(page, "Look in QuickBooks again for me");
  check("our own look says what it found", await sees(page, "It may still arrive."));
  await press(page, "It was never posted");
  check("a refusal names the look-alike", await sees(page, "looks like this entry (184)"));
  await page.getByLabel("Numbers of entries that look the same").fill("184, 185");
  await press(page, "It was never posted");
  check("settled, with a way on to the month", (await sees(page, "Recorded as not posted.")) && (await page.getByRole("link", { name: "Carry on with the month" }).getAttribute("href")) === "/resume?client=madeup-hvac-2&month=2026-11");
  check("the other numbers went along", JSON.stringify(posts.at(-1).body.answer) === '{"is":"not_posted","notOurs":["184","185"]}');
  await shot(page, "reviewer-settled");
  entries = [{ proposalId: "prop_8", clientId: "madeup-hvac-2", month: "2026-11", date: "2026-11-15", memo: "Made-up fuel", vendor: null, lines }];
  const again = await open("/unsettled", answers);
  await press(again.page, "It is this one");
  check("no number, no answer", again.posts.length === 0);
  await again.page.getByLabel("It is there. Its number:").fill("184");
  await press(again.page, "It is this one");
  check("named and recorded as posted", (await sees(again.page, "Recorded as posted.")) && again.posts.at(-1).body.answer.entryId === "184");
  check("no error in the reviewer's page", errors.length + again.errors.length === 0);
}
try {
  await Promise.all([owner(), reviewer()]);
} finally {
  await browser.close();
}
console.log(failed ? `${failed} failed` : "All passed.");
process.exit(failed ? 1 : 0);

// Assumed by Claude: None.
