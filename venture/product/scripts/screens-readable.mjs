// Step 34: can every word on the two in-chat screens be read, in light and dark, whether or not the app sends its colours?
//   node scripts/screens-readable.mjs [folder for pictures]
// It draws the built screens (src/mcp/screens.generated.ts) in a real browser inside a small stand-in for an AI app, with
// made-up data, and measures each word against what is behind it. Free: no network, no model, no account.
// Why it exists: on 23 December 2026 the month screen's title was almost white on white in Claude's dark mode.
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { EXAMPLES } from "../test/dashboard/examples.mjs";

/** The least contrast that ordinary text needs (WCAG 2, level AA). */
const LEAST = 4.5;
const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });
const file = readFileSync(new URL("../src/mcp/screens.generated.ts", import.meta.url), "utf8");
const SCREENS = JSON.parse(file.match(/SCREENS: Record<string, string> = (\{.*\});\n/s)[1]);
const { chromium } = createRequire(path.join(execSync("npm root -g").toString().trim(), "/"))("playwright");

const COLOURS = {
  light: { "--color-text-primary": "#141413", "--color-text-secondary": "#3d3d3a", "--color-background-primary": "#ffffff", "--color-border-primary": "#1f1e1d4d" },
  dark: { "--color-text-primary": "#faf9f5", "--color-text-secondary": "#c2c0b6", "--color-background-primary": "#30302e", "--color-border-primary": "#dedcd14d" },
};
const entry = (id, more) => ({ id, date: "2026-11-03", memo: "Made-up memo", vendor: "Sample Supply", amount: "420.00", currency: "USD", lane: "batch", reasons: [], duplicateOf: null, rule: "B2", lines: [{ account: "51000", amount: "420.00" }, { account: "10100", amount: "-420.00" }], ...more });
const month = (land) => ({
  signed_in_as: "Signed in as reviewer at Made-up Firm.", status: "ok", returned: "made up", links: [{ say: "Approve", url: "https://example.test/approve" }],
  month: {
    view: "month", clientId: "made_up", month: "2026-11", stage: "waiting", land, roles: ["reviewer"], totalsOnly: false, asOf: "2026-11-30T10:00:00Z", links: 1,
    counts: { questions: 1, untouched: 1, waiting: 3, breaks: 1, toSign: 2, unsure: 1 },
    questions: [{ id: "q1", ask: "Whose is this?", seen: "A made-up receipt", suggestion: "Fuel" }],
    entries: [entry("e1", { lane: "exception", reasons: ["new vendor"], duplicateOf: "e0" }), entry("e2"), entry("e3")],
    breaks: [{ recon: "R01", account: "10100", difference: "420.00", note: "No line explains the difference." }],
    untouched: [{ name: "made-up.pdf", sha256: "0" }], marks: { e2: "ok", e3: "q" },
  },
});
const firm = { status: "ok", returned: "made up", signed_in_as: "Signed in as owner at Made-up Firm.", firm: { view: "clients", offerSample: true, clients: [{ clientId: "made_up", month: "2026-11", sample: true }] } };
const CASES = [["firm", "firm", firm], ...["tasks", "review", "progress"].map((v) => ["month", v, month(v)]), ["dashboard", "parts", { status: "ok", returned: "made up", signed_in_as: "Signed in as reviewer at Made-up Firm.", dashboard: { view: "dashboard", asOf: "2026-12-05T09:00:00.000Z", parts: EXAMPLES } }]];

/** Runs in the screen: every piece of text, with its contrast against the colours behind it. */
function measure() {
  const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
  const light = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const found = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const words = walk.currentNode.textContent.trim();
    const el = walk.currentNode.parentElement;
    if (!words || !el || /^(SCRIPT|STYLE)$/.test(el.tagName) || !el.getClientRects().length || el.closest(":disabled")) continue;
    const layers = [];
    for (let e = el; e; e = e.parentElement) layers.push(rgba(getComputedStyle(e).backgroundColor));
    // A page with no colour of its own shows the app's, which we can't know: that counts as unreadable.
    const solid = layers.some((l) => l[3] === 1);
    const behind = layers.reverse().reduce((under, l) => over(l, under), [255, 255, 255]);
    const ink = over(rgba(getComputedStyle(el).color), behind);
    const [a, b] = [light(ink), light(behind)].sort((x, y) => y - x);
    found.push({ words: words.slice(0, 50), contrast: solid ? (a + 0.05) / (b + 0.05) : 0 });
  }
  return found;
}

/** Runs in the stand-in app: answers the screen's hello, then hands it one tool result. */
function standIn({ html, context, result }) {
  const frame = document.createElement("iframe");
  frame.style.cssText = "width:760px;height:1100px;border:0";
  addEventListener("message", (e) => {
    if (e.source !== frame.contentWindow) return;
    const say = (m) => frame.contentWindow.postMessage({ jsonrpc: "2.0", ...m }, "*");
    if (e.data.method === "ui/initialize") say({ id: e.data.id, result: { protocolVersion: e.data.params.protocolVersion, hostInfo: { name: "stand-in", version: "1" }, hostCapabilities: {}, hostContext: context } });
    else if (e.data.method === "ui/notifications/initialized") say({ method: "ui/notifications/tool-result", params: { content: [], structuredContent: result } });
    else if (e.data.id !== undefined && e.data.method) say({ id: e.data.id, result: {} });
  });
  frame.srcdoc = html;
  document.body.append(frame);
}

const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
let bad = 0;
console.log("| Screen | Theme | App's colours | Pieces of text | Lowest contrast | Hard to read |\n| --- | --- | --- | --- | --- | --- |");
const looks = CASES.flatMap(([screen, view, result]) => ["light", "dark"].flatMap((theme) => [true, false].map((sent) => ({ screen, view, result, theme, sent }))));
const rows = await Promise.all(looks.map(async ({ screen, view, result, theme, sent }) => {
  const page = await browser.newPage({ viewport: { width: 780, height: 1120 } });
  await page.evaluate(standIn, { html: SCREENS[screen], result, context: { theme, ...(sent ? { styles: { variables: COLOURS[theme] } } : {}) } });
  const frame = await (await page.waitForSelector("iframe")).contentFrame();
  await frame.getByText(/MADE_UP|made_up/).first().waitFor({ timeout: 15_000 });
  await page.waitForTimeout(300);
  const found = await frame.evaluate(measure);
  if (out) await page.screenshot({ path: path.join(out, `${view}-${theme}-${sent ? "with" : "without"}-colours.png`) });
  await page.close();
  const hard = found.filter((f) => f.contrast < LEAST);
  if (hard.length || found.length < 5) bad++;
  return `| ${screen}, ${view} | ${theme} | ${sent ? "sent" : "not sent"} | ${found.length} | ${Math.min(...found.map((f) => f.contrast)).toFixed(1)} | ${hard.length ? `${hard.length}: ${hard.slice(0, 3).map((h) => `"${h.words}"`).join(", ")}` : "none"} |`;
}));
await browser.close();
console.log(rows.join("\n"));
console.log(bad ? `\n${bad} of ${rows.length} looks have text that is hard to read.` : `\nEvery word can be read in all ${rows.length} looks (at least ${LEAST} to 1).`);
process.exit(bad ? 1 : 0);

// Assumed by Claude:
// - The colours sent are made up, close to what Claude's dark mode showed on 23 December 2026. A real app may send others.
// - 4.5 to 1 is the bar for all text, large titles included. Buttons that are switched off are left out, as WCAG does.
