// Does the month screen say that the month waits for a signature, on the view a reviewer lands on?
//   node scripts/month-screen-check.mjs [folder for pictures]
// Why it exists: on 26 December 2026 the founder opened "What needs you" on staging. It showed 1 thing to answer,
// 0 entries and 2 balances apart, while the board said for the same month that 10 balances waited for the signature.
// A reviewer who opened only this screen would never have learned it.
// Draws the built screen in a real browser inside a small stand-in for an AI app, with made-up data. Free: no network,
// no model, no account. Each line below is a check; any failure ends with exit code 1.
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });
const html = JSON.parse(readFileSync(new URL("../src/mcp/screens.generated.ts", import.meta.url), "utf8").match(/SCREENS: Record<string, string> = (\{.*\});\n/s)[1]).month;
const { chromium } = createRequire(path.join(execSync("npm root -g").toString().trim(), "/"))("playwright");
// A made-up address in the shape of a real signing link, put together here so that no file holds one.
const LINK = `https://ledger.test/approve?decision=sign#link=${["eyJ", "made", "up"].join("")}.${"x".repeat(60)}`;
const SIGN = { say: "The proved balances wait for the reviewer's signature on the approval page.", url: LINK };
const month = (land, links, toSign = 10) => ({
  signed_in_as: "Signed in as reviewer at Made-up Firm.", status: "ok", returned: "made up", links,
  month: {
    view: "month", clientId: "made_up", month: "2026-11", stage: "proved with breaks", land, roles: ["reviewer"], totalsOnly: false, asOf: "2026-12-26T05:55:00Z", links: links.length,
    counts: { questions: 1, untouched: 0, waiting: 0, breaks: 2, toSign, unsure: 0 },
    questions: [{ id: "line:1", ask: "The line of 2026-11-18 for 41.30 sits in holding account 14900. Which account does it belong to?", seen: "Card charge, not sorted yet", suggestion: "" }],
    entries: [], untouched: [], marks: {},
    breaks: [{ recon: "R01", account: "10100", difference: "50.00", note: "No line explains the difference." }, { recon: "R02", account: "20100", difference: "12.00", note: "No line explains the difference." }],
  },
});

/** Runs in the stand-in app: answers the screen's hello, hands it one tool result, and keeps what the screen asks for. */
function standIn({ html, result }) {
  window.got = [];
  const frame = document.createElement("iframe");
  frame.style.cssText = "width:760px;height:1100px;border:0";
  addEventListener("message", (e) => {
    if (e.source !== frame.contentWindow) return;
    const say = (m) => frame.contentWindow.postMessage({ jsonrpc: "2.0", ...m }, "*");
    const { id, method, params } = e.data;
    if (method === "ui/initialize") say({ id, result: { protocolVersion: params.protocolVersion, hostInfo: { name: "stand-in", version: "1" }, hostCapabilities: { openLinks: {} }, hostContext: { theme: "light" } } });
    else if (method === "ui/notifications/initialized") say({ method: "ui/notifications/tool-result", params: { content: [], structuredContent: result } });
    else if (id !== undefined && method) { window.got.push({ method, params }); say({ id, result: {} }); }
  });
  frame.srcdoc = html;
  document.body.append(frame);
}

const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
let bad = 0;
const check = (name, ok, seen) => { console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${seen}`}`); if (!ok) bad++; };
async function look(name, result) {
  const page = await browser.newPage({ viewport: { width: 780, height: 1120 } });
  await page.evaluate(standIn, { html, result });
  const frame = await (await page.waitForSelector("iframe")).contentFrame();
  await frame.getByText("made_up").first().waitFor({ timeout: 15_000 });
  await page.waitForTimeout(300);
  if (out) await page.screenshot({ path: path.join(out, `${name}.png`) });
  return { page, frame, text: await frame.locator("body").innerText() };
}

for (const land of ["tasks", "review", "progress"]) {
  const { page, frame, text } = await look(`signer-${land}`, month(land, [SIGN]));
  check(`${land}: a reviewer who may sign reads that the month waits for their signature`, /waits for your signature/.test(text), text.slice(0, 300));
  check(`${land}: it says how many balances agree, and that those apart are not among them`, /10 balances agree/.test(text) && /2 (are )?(still )?apart/.test(text), text.slice(0, 400));
  const press = frame.getByRole("button", { name: /Open the signing page/ });
  check(`${land}: one press opens the signing page`, (await press.count()) === 1, `${await press.count()} such buttons`);
  if (await press.count()) await press.first().click();
  await page.waitForTimeout(200);
  const asked = await page.evaluate(() => window.got);
  check(`${land}: the press hands the app the page's address, and nothing else is sent`, asked.length === 1 && asked[0].method === "ui/open-link" && asked[0].params.url === LINK, JSON.stringify(asked).slice(0, 200));
  check(`${land}: no address or token is printed as text`, !/https?:|eyJ|#link=/.test(text), text.match(/\S*(https?:|eyJ|#link=)\S*/)?.[0]);
  check(`${land}: the stage is in plain words`, !/proved with breaks/.test(text), "proved with breaks");
  await page.close();
}
{
  // Someone who may not sign, or who asked in a conversation that holds no link: told, and given no button that would go nowhere.
  const { page, frame, text } = await look("no-link", month("tasks", []));
  check("without a link: the screen says the month waits for the reviewer's signature", /waits for the reviewer's signature/.test(text) && !/your signature/.test(text), text.slice(0, 300));
  check("without a link: no button to a signing page", (await frame.getByRole("button", { name: /signing page/ }).count()) === 0, "a button is shown");
  await page.close();
}
{
  const { page, text } = await look("nothing-to-sign", month("tasks", [], 0));
  check("nothing to sign: the screen says nothing about a signature", !/signature/.test(text), text.match(/[^.]*signature[^.]*/)?.[0]);
  await page.close();
}
await browser.close();
console.log(bad ? `\n${bad} failed.` : "\nAll passed.");
process.exit(bad ? 1 : 0);

// Assumed by Claude:
// - The made-up month copies what the founder saw: 1 question, 0 entries, 2 balances apart, 10 balances to sign.
// - The signing link is told from an approval link by its sentence ("The proved balances..."), as the screen already did.
// - The stand-in app answers every request with an empty result. A real app may refuse to open a link.
