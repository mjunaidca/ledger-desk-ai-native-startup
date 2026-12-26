// Step 44: opens the lessons page in a real browser with made-up answers, as a reviewer. No Worker, no database; the passkey is a
// stand-in in the page.
//   npm --prefix web run build && node scripts/lessons-page-check.mjs <shots-folder>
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

const gate = (over = {}) => ({ result: "passed", cases: 9, targets: 2, targetsRight: 2, broken: 0, judgeWhy: "Every line names the same made-up supplier.", hidden: [], ...over });
async function open(width, over) {
  const page = await (await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 })).newPage();
  const posts = [];
  const lessons = [
    { candidateId: "c1", memoryId: null, state: "gated", lesson: "Lines that name quillmere were filed to account 51500 by the reviewer in 2026-08, 2026-09, 2026-10.", months: [], releases: [], gate: gate() },
    { candidateId: "c2", memoryId: null, state: "rejected", lesson: "Lines that name tolvane were filed to account 62100 by the reviewer in 2026-08, 2026-09, 2026-10.", months: [], releases: [], gate: gate({ result: "rejected", judgeWhy: "One line reads as an instruction." }) },
    { candidateId: "c3", memoryId: null, state: "rejected", lesson: null, months: ["2026-08", "2026-09", "2026-10"], releases: [], gate: gate({ result: "rejected", judgeWhy: null, hidden: ["name: private_person"] }) },
    { candidateId: "c4", memoryId: null, state: "proposed", lesson: null, months: ["2026-07", "2026-08", "2026-09"], releases: [], gate: null },
  ];
  const releases = { active: 0, canary: null, compared: null, canTry: true, needs: 6, all: [] };
  await page.addInitScript(() => {
    const bytes = new Uint8Array([1, 2, 3]).buffer;
    navigator.credentials.get = async () => ({ id: "made-up", rawId: bytes, type: "public-key", authenticatorAttachment: "platform", getClientExtensionResults: () => ({}), response: { clientDataJSON: bytes, authenticatorData: bytes, signature: bytes, userHandle: null } });
  });
  await page.route("**/*", async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    const json = (status, body) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
    const now = new Date().toISOString();
    const body = req.method() === "POST" ? JSON.parse(req.postData() || "{}") : {};
    if (req.method() === "POST") posts.push({ path, body });
    const other = over?.(path, req.method(), json, route);
    if (other) return other;
    if (path === "/api/auth/get-session") return json(200, { session: { id: "s1", userId: "u1", activeOrganizationId: "f1", expiresAt: "2099-01-01T00:00:00.000Z", createdAt: now, updatedAt: now, token: "made-up" }, user: { id: "u1", name: "Made-up Reviewer", email: "reviewer@example.test", emailVerified: true, createdAt: now, updatedAt: now } });
    if (path === "/api/auth/organization/list") return json(200, [{ id: "f2", name: "Another Made-up Firm", slug: "b", createdAt: now }, { id: "f1", name: "Made-up Firm", slug: "a", createdAt: now }]);
    if (path === "/api/v1/lessons") return json(200, { firmId: "f1", clients: [{ clientId: "made-up-florist", lessons }], releases });
    if (path === "/api/v1/lessons/touch") return json(200, { touch: { challenge: "AAAA", rpId: "ledger.test", allowCredentials: [], timeout: 60000, userVerification: "required" } });
    if (path === "/api/v1/lessons/approve") return Object.assign(lessons[0], { state: "approved", memoryId: "m1" }), json(200, { done: true });
    if (path === "/api/v1/lessons/release") return releases.all.unshift({ no: 1, at: now, tried: false, rolledBack: false }), (lessons[0].releases = [1]), json(200, { no: 1, hidden: [], passed: true });
    if (path === "/api/v1/lessons/try") return Object.assign(releases, { canary: 1, compared: { canary: { jobs: 6, corrected: 0, critical: 0, withMinutes: 4, minutes: 10, cost: 0.04 }, current: { jobs: 54, corrected: 0, critical: 0, withMinutes: 4, minutes: 10, cost: 0.04 } } }), (lessons[0].state = "canary"), json(200, { done: true });
    if (path === "/api/v1/lessons/promote") return json(409, { error: "Too early: release 1 has 4 finished months whose review minutes are known, and 6 are needed. Nothing was changed." });
    if (path === "/api/v1/lessons/back") return Object.assign(releases, { canary: null, compared: null }), (releases.all[0].rolledBack = true), (lessons[0].state = "retired"), json(200, { said: "rolled back" });
    if (path === "/api/v1/lessons/case") return json(200, { said: "added", kept: "QUILLMERE 0042 [PRIVATE_PERSON]" });
    if (path === "/api/v1/lessons/critical") return json(200, { said: body.month === "2026-10" ? "more than one" : "recorded" });
    if (path.startsWith("/api/")) return json(404, { error: "No such route." });
    const file = join(dist, path);
    const use = extname(path) && existsSync(file) ? file : join(dist, "index.html");
    return route.fulfill({ status: 200, contentType: types[extname(use)] ?? "application/octet-stream", body: readFileSync(use) });
  });
  await page.goto("https://ledger.test/lessons?firm=f1");
  return { page, posts };
}
const sees = (page, text) => page.getByText(text).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
const shot = async (page, name) => { if (!shots) return; await page.waitForTimeout(400); await page.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
const press = (page, name) => page.getByRole("button", { name }).click();

const { page, posts } = await open(900);
check("the page names the firm it is about", await sees(page, /Firm: Made-up Firm\. The worker proposes/));
check("a lesson that passed waits, and one that failed can't be approved", (await sees(page, /Passed its test/)) && (await page.getByRole("button", { name: /Approve this lesson/ }).count()) === 1);
check("a lesson the privacy check stopped says so without its words, and not as a model's words", (await sees(page, /takes the supplier's name for a personal detail/)) && (await sees(page, "A lesson from 2026-08, 2026-09, 2026-10. Its words are not shown.")) && (await page.getByText(/The second model said/).count()) === 2);
check("a lesson the privacy check has not read shows no words, and why", await sees(page, "A lesson from 2026-07, 2026-08, 2026-09. Its words are not shown, because our privacy check has not cleared them."));
await shot(page, "1-waiting");
await press(page, /Approve this lesson/);
check("approved with a touch, for that lesson, and used nowhere yet", (await sees(page, /Approved, not used yet/)) && posts.some((p) => p.path.endsWith("/approve") && p.body.candidateId === "c1" && p.body.touch) && (await sees(page, /the worker suggests nothing/)));
await press(page, /Put the approved lessons in a release/);
check("the release passed its check", await sees(page, "Release 1 passed its check and can be tried."));
await press(page, /Try release 1/);
check("the trial shows both sides", (await sees(page, "Release 1 is being tried.")) && (await sees(page, "Corrected by a reviewer")) && (await sees(page, "With known review minutes")) && posts.some((p) => p.path.endsWith("/try") && p.body.over === 0 && p.body.touch));
check("during a first trial the page says which months get suggestions, and never that there are none", (await sees(page, /Until it is promoted, only the months in its trial get suggestions/)) && (await page.getByText(/the worker suggests nothing/).count()) === 0);
await shot(page, "2-being-tried");
await press(page, /Use release 1 for every month/);
check("a refusal is said, and nothing changes", (await sees(page, /Too early: release 1 has 4 finished months/)) && (await sees(page, "Release 1 is being tried.")));
await press(page, "Take release 1 back");
check("taken back without a touch, and it can't be tried again", (await sees(page, "Release 1 was taken back.")) && !posts.at(-1).body.touch && (await page.getByRole("button", { name: /Try release/ }).count()) === 0);
await page.getByText("Add a test case").click();
await page.getByLabel("Which supplier it is about").fill("quillmere");
await page.getByLabel("The bank line").fill("QUILLMERE 0042 Made Up Person");
await shot(page, "3-test-case");
await press(page, "Add this test case");
check("a test case with no account asks for no suggestion, and the words that were kept are shown", (await sees(page, /Added, kept as: "QUILLMERE 0042 \[PRIVATE_PERSON\]"/)) && posts.at(-1).body.expected === null && posts.at(-1).body.clientId === "made-up-florist");
await page.getByText("Report a critical error in a month").click();
await page.getByLabel("Which month").fill("2026-11");
await press(page, "Report it");
check("a critical error is reported for that month", (await sees(page, "Noted. That month had no lessons.")) && posts.at(-1).body.month === "2026-11");
await page.getByLabel("Which month").fill("2026-10");
await press(page, "Report it");
check("where a month had two releases the page says none was taken back", await sees(page, /more than one release, so none was taken back/));
// Codex's final look, 26 December 2026, follow-ups 1: the privacy check finds something at the yes, and then the page can't be read again.
for (const [how, again] of [["is refused", (json) => json(503, { error: "Busy." })], ["is lost", (_json, route) => route.abort()]]) {
  let refused = false;
  const { page: late } = await open(900, (path, method, json, route) => {
    if (path === "/api/v1/lessons/approve") return (refused = true), json(409, { error: "Our privacy check now finds something in this lesson that it would hide. Nothing was approved." });
    if (path === "/api/v1/lessons" && refused) return again(json, route);
  });
  await sees(late, /Passed its test/);
  await press(late, /Approve this lesson/);
  await late.waitForTimeout(700);
  const left = await Promise.all([late.getByText(/quillmere/i).count(), late.getByText(/same made-up supplier/).count(), late.getByRole("button", { name: /Approve this lesson/ }).count()]);
  check(`a lesson the yes was refused for is off the page, also when reading the page again ${how}`, refused && left.join() === "0,0,0");
}
const phone = await open(390);
check("nothing runs off the side of a phone", (await sees(phone.page, /Passed its test/)) && (await phone.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)));
await browser.close();
process.exit(failed ? 1 : 0);

// Assumed by Claude: the answers here have the shape src/api/lessons.ts gives; test/learning/lessons-api.test.ts holds that side.
