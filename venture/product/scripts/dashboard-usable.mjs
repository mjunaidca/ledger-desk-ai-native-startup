// Step 38: can the dashboard be used without a mouse, heard by a screen reader, and read on a phone?
//   node scripts/dashboard-usable.mjs [folder for pictures]
// Draws the built screen in a real browser inside a small stand-in for an AI app, with made-up data. Free: no network,
// no model, no account. Each line below is a check; any failure ends with exit code 1.
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { EXAMPLES } from "../test/dashboard/examples.mjs";

const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });
const html = JSON.parse(readFileSync(new URL("../src/mcp/screens.generated.ts", import.meta.url), "utf8").match(/SCREENS: Record<string, string> = (\{.*\});\n/s)[1]).dashboard;
const { chromium } = createRequire(path.join(execSync("npm root -g").toString().trim(), "/"))("playwright");
// 26 December 2026, the founder's look on staging: a client's card printed the whole signing link as text. One row here carries
// the server's real sentence with a made-up address, and the stage that said nothing to an accountant.
const LINK = `https://ledger.test/approve?decision=sign#link=${["eyJ", "made", "up"].join("")}.${"x".repeat(60)}`;
const WAITS = { clientId: "made_up_waits", stage: "proved with breaks", next: null, counts: { questions: 0, untouched: 0, waiting: 0, breaks: 2, toSign: 10, unsure: 0 }, left: 12, problem: null,
  job: { taskId: "close-y", status: "working", message: `Waiting for your signature: sign this month's workpapers on Ledger Desk's own signing page, signed in, with your passkey. The entries are in the books. It is done there, not in this chat, and the AI cannot sign. The page: ${LINK}` } };
const PARTS = EXAMPLES.map((p) => (p.part === "status_board" ? { ...p, rows: [...p.rows, WAITS] } : p));
const view = (asOf) => ({ status: "ok", returned: "made up", signed_in_as: "Signed in as reviewer at Made-up Firm.", dashboard: { view: "dashboard", asOf, parts: PARTS } });
const MONTH = { status: "ok", returned: "made up", month: {
  view: "month", clientId: "made_up_unreadable", month: "2026-11", stage: "waiting for answers", land: "progress", roles: ["reviewer"], totalsOnly: false, asOf: "2026-12-05T09:00:00Z", links: 0,
  counts: { questions: 1, untouched: 0, waiting: 0, breaks: 0, toSign: 0, unsure: 0 }, questions: [{ id: "q1", ask: "Whose is the torn receipt?", seen: "", suggestion: "" }], entries: [], breaks: [], untouched: [], marks: {} } };
const args = { parts: [{ part: "status_board", show: "month_progress", month: "2026-11", clients: null }] };

/** The stand-in app: hello, the input, one result; then it answers messages and tool calls, slowly, and keeps them. */
function standIn({ html, input, first, second, month, message, width }) {
  window.got = [];
  const frame = document.createElement("iframe");
  frame.style.cssText = `width:${width}px;height:2600px;border:0`;
  addEventListener("message", (e) => {
    if (e.source !== frame.contentWindow) return;
    const say = (m) => frame.contentWindow.postMessage({ jsonrpc: "2.0", ...m }, "*");
    const { id, method, params } = e.data;
    if (method === "ui/initialize") say({ id, result: { protocolVersion: params.protocolVersion, hostInfo: { name: "stand-in", version: "1" }, hostCapabilities: { serverTools: {}, ...(message ? { message: { text: {} } } : {}) }, hostContext: { theme: "light" } } });
    else if (method === "ui/notifications/initialized") { say({ method: "ui/notifications/tool-input", params: { arguments: input } }); say({ method: "ui/notifications/tool-result", params: { content: [], structuredContent: first } }); }
    else if (id !== undefined && method) { window.got.push({ method, params }); setTimeout(() => say({ id, result: method === "tools/call" ? { content: [], structuredContent: params.name === "what_needs_me" ? month : window.refuse ? window.refuse : second } : {} }), 400); }
  });
  frame.srcdoc = html;
  document.body.style.margin = "0";
  document.body.append(frame);
}
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
let bad = 0;
const check = (what, ok, seen = "") => { console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok || !seen ? "" : `: ${seen}`}`); if (!ok) bad++; };
async function open(width, message = true) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.evaluate(standIn, { html, input: args, first: view("2026-12-05T09:00:00.000Z"), second: view("2026-12-05T09:30:00.000Z"), month: MONTH, message, width });
  const frame = await (await page.waitForSelector("iframe")).contentFrame();
  await frame.getByRole("heading", { name: "Closes for November 2026" }).waitFor({ timeout: 15_000 });
  return { page, frame };
}

const [wide, phone, mute] = await Promise.all([open(760), open(360), open(760, false)]);
const { page, frame } = wide;
const shown = await frame.locator("body").innerText();
check("no link's address or token is printed as text", !/https?:|eyJ|#link=/.test(shown), shown.match(/.{0,40}(https?:|eyJ|#link=).{0,40}/)?.[0]);
check("the month's job is one short sentence", shown.includes("Waiting for your signature.") && !shown.includes("with your passkey"));
check("a stage is said in plain words", shown.includes("checked, with some balances apart") && !shown.includes("proved with breaks"));
check("the first screen is announced when it is ready", /Ready: Closes for November 2026/.test(await frame.getByRole("status").textContent()));
const focused = () => frame.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { words: e.textContent, seen: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 1 || s.boxShadow !== "none", tag: e.tagName }; });
const buttons = await frame.locator("button").allTextContents();
const order = [];
await frame.locator("main").click({ position: { x: 2, y: 2 } });
for (let i = 0; i < buttons.length; i++) { await page.keyboard.press("Tab"); order.push(await focused()); }
check("Tab reaches every button, in the order they are read", JSON.stringify(order.map((o) => o.words)) === JSON.stringify(buttons), JSON.stringify(order.map((o) => o.words)));
check("the button with focus is marked every time", order.every((o) => o.seen));
check("every button says its client and month, or what it does", buttons.every((b) => /^Open .+ for \w+ \d{4}$|^Look again$/.test(b)), buttons.join(" | "));
// Last in order is Look again: pressed with the keyboard, twice.
await page.keyboard.press("Enter");
await page.keyboard.press("Enter");
const live = frame.getByRole("status");
check("looking again is announced", /Asking Ledger Desk again/.test(await live.textContent()));
check("focus stays on the button while it waits", /Looking again/.test((await focused()).words));
await frame.getByText("Read again at 09:30 UTC").waitFor({ timeout: 5_000 }).catch(() => {});
check("the new reading is announced", /Read again at 09:30 UTC/.test(await live.textContent()), await live.textContent());
check("focus is still on Look again afterwards", (await focused()).words === "Look again", (await focused()).words);
const calls = await page.evaluate(() => window.got.filter((g) => g.method === "tools/call"));
check("two presses made one call, with the same choice of parts", calls.length === 1 && calls[0].params.name === "show_dashboard" && JSON.stringify(calls[0].params.arguments) === JSON.stringify(args), JSON.stringify(calls));
await frame.locator("button").first().focus();
await page.keyboard.press("Space");
await page.keyboard.press("Space");
await page.waitForTimeout(700);
const asks = await page.evaluate(() => window.got.filter((g) => g.params?.name === "what_needs_me"));
check("two presses on Open make one checked call, for that client and month", asks.length === 1 && JSON.stringify(asks[0].params.arguments) === JSON.stringify({ clientId: "made_up_unreadable", month: "2026-11" }), JSON.stringify(asks));
check("the open items appear under the row, and that is announced", (await frame.getByText("Whose is the torn receipt?").count()) === 1 && /made_up_unreadable is open below/.test(await live.textContent()), await live.textContent());
check("focus stays on the button, which now closes it", /^Close made_up_unreadable/.test((await focused()).words), (await focused()).words);
await page.keyboard.press("Tab");
await page.keyboard.press("Enter");
await page.waitForTimeout(700);
const sent = await page.evaluate(() => window.got.filter((g) => g.method === "ui/message"));
check("Work on it in the chat sends one message that names it", sent.length === 1 && /Show what needs me in made_up_unreadable for 2026-11/.test(JSON.stringify(sent)), JSON.stringify(sent));
check("that is announced", /Asked the chat to open made_up_unreadable/.test(await live.textContent()));
check("each part is a region with its heading as its name", (await frame.getByRole("region").count()) === EXAMPLES.length);
check("nothing from a record ran", (await frame.title()) !== "1" && (await frame.locator("img, main script").count()) === 0);
check("with no messages from screens, words to ask take the button's place", (await mute.frame.getByRole("button", { name: /^Open made_up_unreadable/ }).first().click(), await mute.frame.getByText("ask the chat what needs you in made_up_unreadable").waitFor({ timeout: 3000 }).then(() => true, () => false)) && (await mute.frame.getByRole("button", { name: /in the chat$/ }).count()) === 0);
const wideAs = await phone.frame.evaluate(() => ({ page: document.documentElement.scrollWidth, screen: innerWidth, cut: [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.textContent.slice(0, 40)) }));
check("at a phone's width (360) nothing runs off the side", wideAs.page <= wideAs.screen && !wideAs.cut.length, JSON.stringify(wideAs));
const small = await phone.frame.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().height < 44).length);
check("every button is at least 44 px high on a phone", small === 0);
await phone.page.evaluate(() => { window.refuse = { status: "refused", returned: "Refused: At least one client named is not one of yours, so nothing is shown." }; });
if (out) { await phone.page.screenshot({ path: path.join(out, "phone.png"), fullPage: true }); await page.screenshot({ path: path.join(out, "wide.png"), fullPage: true }); }
await phone.frame.getByRole("button", { name: "Look again" }).click();
await phone.frame.getByRole("alert").waitFor({ timeout: 3000 }).catch(() => {});
check("when looking again is refused, what was on the screen is gone", (await phone.frame.getByText("made_up_elm_street").count()) === 0 && (await phone.frame.getByRole("alert").count()) === 1);
await browser.close();
console.log(bad ? `\n${bad} failed.` : "\nAll passed.");
process.exit(bad ? 1 : 0);

// Assumed by Claude:
// - 360 px stands for a phone's chat. Real apps differ, so the live check in Claude and ChatGPT is still needed.
// - No screen reader was run: names, roles and live regions are checked, not how a voice reads them.
