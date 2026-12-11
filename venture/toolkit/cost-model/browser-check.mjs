// Browser check for the price check page: the typing and clicking that the vitest suite can't reach.
// Written by Claude on 11 December 2026, as the founder's developer, after Codex's review found that the page's tests
// would still pass with the page broken (one fix round). It serves page/ on 127.0.0.1, opens it in the installed
// Google Chrome through Playwright, and reports each step. Outside requests (the Google fonts) are blocked, so it runs
// offline; any other outside request, or any script error, fails it.
// Run: npm run browser. Needs Google Chrome and Playwright installed globally (npm install -g playwright); it
// downloads no browser. Exit code 1 if any step fails.

import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { OWNER_EXAMPLE, OWNER_QUESTION, PRACTICE_EXAMPLE } from "./customer.ts";

const root = process.env.PLAYWRIGHT_ROOT ?? execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
const { chromium } = createRequire(import.meta.url)(join(root, "playwright"));

// A small static server for page/, so the page's module scripts load as they do on claude.ai.
const dir = fileURLToPath(new URL("./page/", import.meta.url));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const server = createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname)).replace(/^[/\\]+/, "");
  if (path === "" || path.endsWith(sep)) path += "index.html";
  const file = join(dir, path);
  if (!file.startsWith(dir)) return void res.writeHead(403).end();
  try { res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/`;

let passed = 0, failed = 0;
const check = (name, ok, detail = "") => {
  if (ok) passed++; else failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? `\n      ${detail}` : ""}`);
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const outside = [];
const errors = [];
await page.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, (r) => { outside.push(new URL(r.request().url()).host); return r.abort(); });
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });

const text = (sel) => page.locator(sel).innerText();
const waits = async (p) => (await page.locator(`#${p}-sheet.wait`).count()) === 1;
const fillAll = async (p, values) => { for (const [k, v] of Object.entries(values)) await page.fill(`#${p}-${k}`, String(v)); };

try {
  await page.goto(`${base}#owner`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  // The owner's sheet
  check("a fresh page asks its question and shows no figure", (await text("#o-title")) === OWNER_QUESTION && (await waits("o")) && (await text("#o-big")) === "");
  check("the waiting note names the first box", (await text("#o-wait")).includes("Next: Bank and card transactions."));
  await fillAll("o", OWNER_EXAMPLE);
  check("with every box filled, the reader's own cost shows", (await text("#o-title")).startsWith("Your books cost about") && !(await waits("o")) && (await text("#o-big")) !== "");
  await page.fill("#o-ownerHours", "-1");
  check("a box changed to -1 stops counting: the result goes and the sheet waits", (await waits("o")) && (await text("#o-big")) === "" && (await text("#o-title")) === OWNER_QUESTION);
  check("the box is marked and the error names it", (await page.locator("#o-ownerHours-box.bad").count()) === 1 && (await text("#o-err")).includes("Your own hours: enter a number of 0 or more."), await text("#o-err"));
  await page.fill("#o-staffHours", "10");
  check("fixing another box keeps the first box's error on screen", (await text("#o-err")).includes("Your own hours") && (await waits("o")));
  await page.reload();
  const wait1 = await text("#o-wait");
  check("after a reload the bad box is empty, not its old number", (await page.inputValue("#o-ownerHours")) === "" && wait1.includes("7 of 8 boxes filled") && wait1.includes("Next: Your own hours."), wait1);
  await page.fill("#o-ownerHours", "5");
  await page.fill("#o-transactions", "400.5");
  check("a count takes whole numbers only", (await text("#o-err")).includes("Bank and card transactions: enter a whole number of 0 or more.") && (await waits("o")), await text("#o-err"));
  await page.fill("#o-transactions", "400");
  check("fixed, the result is back and the error gone", !(await waits("o")) && (await text("#o-err")) === "");

  await page.focus('#o-plan button[data-v="booksChecked"]');
  await page.keyboard.press("Enter");
  check("a plan picked from the keyboard keeps focus", await page.evaluate(() => {
    const a = document.activeElement;
    return a?.closest("#o-plan") !== null && a?.dataset.v === "booksChecked" && a?.getAttribute("aria-pressed") === "true";
  }));

  await page.click("#o-presets button >> nth=0");
  check("a picked example is named in the headline and labelled below the figure",
    (await text("#o-title")).startsWith("In the “Owner does them at night” example, the books cost about") && (await text("#o-say")).endsWith("These are an example's numbers, not your own."), await text("#o-title"));
  await page.fill("#o-minutesPerQuestion", "3");
  check("a changed example says so", (await text("#o-title")).includes(", with your changes,"));
  await page.click("#o-reset");
  check("Clear empties every box and the sheet waits again", (await text("#o-title")) === OWNER_QUESTION && (await waits("o")) && (await page.inputValue("#o-ownerHours")) === "");

  // The practice's sheet, with no review time
  await page.click("#t-practice");
  await fillAll("p", { ...PRACTICE_EXAMPLE, reviewHours: 0 });
  const say = await text("#p-say");
  check("with no review time, no estimate of extra closes or of clients taken back", say.includes("can't say how many more closes") && !/any number|came back|turned away/.test(say), say);
  await page.fill("#p-reviewHours", "1");
  const say2 = await text("#p-say");
  check("with a review time, clients taken back are an if", /If \d+ of the \d+ clients you turned away came back/.test(say2), say2);

  // The founder's tab, from settings a browser kept that the page never writes
  await page.evaluate(() => localStorage.setItem("ledger-desk-price-check:v1", JSON.stringify({ founder: { plan: "toString", model: "constructor", price: 600, lines: 433 } })));
  await page.goto(`${base}#founder`);
  await page.reload();
  check("bad founder settings fall back to the page's own", (await page.getAttribute('#f-plan button[data-v="books"]', "aria-pressed")) === "true" && (await page.inputValue("#f-lines")) === "400" && (await page.getAttribute('#f-model button[data-v="claude-sonnet-5-5"]', "aria-pressed")) === "true");
  await page.evaluate(() => localStorage.setItem("ledger-desk-price-check:v1", JSON.stringify({ founder: { plan: "practiceFile", price: 600 } })));
  await page.reload();
  check("a saved price outside its plan's slider is dropped", (await text("#f-price-out")).includes("as set") && (await page.getAttribute('#f-plan button[data-v="practiceFile"]', "aria-pressed")) === "true");

  // Phone width: the three tabs fit and say who each is for
  await page.setViewportSize({ width: 390, height: 844 });
  const tabs = await page.locator(".tabs button").evaluateAll((bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { l: r.left, r: r.right, t: b.innerText.replace(/\s+/g, " ").trim() }; }));
  check("at phone width the three tabs fit on screen, named in full", tabs.every((t) => t.l >= 0 && t.r <= 390) && tabs.map((t) => t.t).join("|") === "Trades business|Accounting firm|How we priced it", JSON.stringify(tabs));

  check("no request left the page except for its fonts", outside.every((h) => h === "fonts.googleapis.com" || h === "fonts.gstatic.com"), outside.join(", "));
  check("no script error", errors.length === 0, errors.join(" | "));
} catch (e) {
  check("the check ran to the end", false, String(e?.message ?? e).split("\n")[0]);
} finally {
  await browser.close();
  server.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
