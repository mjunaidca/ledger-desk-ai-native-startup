// Browser check for "Would you approve it?": the clicks, keys and copying that the vitest suite can't reach.
// Written by Claude on 11 December 2026, as the founder's developer, after Codex's review found that the page's tests
// never chose a verdict or copied an answer (one fix round). It serves pages/ on 127.0.0.1, opens the approve page in
// the installed Google Chrome through Playwright, and reports each step. Outside requests (the Google fonts) are
// blocked, so it runs offline; any other outside request, or any script error, fails it.
// Run: npm run browser. Needs Google Chrome and Playwright installed globally (npm install -g playwright); it
// downloads no browser. Exit code 1 if any step fails.

import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.PLAYWRIGHT_ROOT ?? execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
const { chromium } = createRequire(import.meta.url)(join(root, "playwright"));

// A small static server for pages/, so the page's module scripts load as they do on claude.ai.
const dir = fileURLToPath(new URL("./pages/", import.meta.url));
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
const url = `${base}approve/`;

let passed = 0, failed = 0;
const check = (name, ok, detail = "") => {
  if (ok) passed++; else failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? `\n      ${detail}` : ""}`);
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base.slice(0, -1) });
const page = await context.newPage();
const outside = [];
const errors = [];
await page.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, (r) => { outside.push(new URL(r.request().url()).host); return r.abort(); });
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });

const text = (sel) => page.locator(sel).innerText();
const fig = (cls) => page.locator(`#side .figs .${cls} b`).innerText();
const focused = () => page.evaluate(() => document.activeElement?.id ?? "");
const open = async () => (await page.locator("#results:not([hidden])").count()) === 1;

try {
  await page.goto(url);
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  const opening = await text("#opening");
  check("the opening says whose draft rules the AI would follow", opening.includes("Ledger Desk's draft rules") && opening.includes("would record") && !/\brecorded\b/.test(opening), opening);
  check("item 1 shows what the AI would record", (await text("#vh")) === "Item 1 of 10" && (await text("#voucher")).includes("What the AI would record"));

  await page.click('#voucher button[data-act="verdict"][data-id="send"]');
  check("a send back without a reason doesn't count yet", (await fig("send")) === "0" && (await text("#voucher")).includes("Pick a reason to finish this answer."));
  await page.click('#voucher button[data-act="reason"][data-id="Wrong account"]');
  check("with a reason it counts", (await fig("send")) === "1");

  const html = '<img src=x onerror="window.__ran=1">';
  await page.fill("#note", html);
  check("a note that looks like page code stays text", (await page.evaluate(() => window.__ran)) === undefined && (await page.locator("#voucher img, #results img").count()) === 0);

  await page.focus("#vh");
  await page.keyboard.press("ArrowRight");
  check("the right arrow moves to the next item and focus follows", (await text("#vh")) === "Item 2 of 10" && (await focused()) === "vh");

  await page.click('#side button[data-act="finish"]');
  check("See my answers opens them and moves focus there", (await open()) && (await focused()) === "rh");
  check("the answers show the note as text", (await text("#results")).includes(html));

  await page.click('#results button[data-act="go"]');
  check("going to an item from the answers closes them", !(await open()) && (await text("#vh")) === "Item 1 of 10");
  await page.click('#side button[data-act="finish"]');
  await page.fill("#note", "A plain note");
  check("a note typed while the answers are open shows in them at once", (await text("#results")).includes("A plain note") && !(await text("#results")).includes(html));

  await page.click('#results button[data-act="back"]');
  check("Back to the items closes the answers and focus goes to the item", !(await open()) && (await focused()) === "vh");
  await page.click('#side button[data-act="finish"]');
  await page.click('#voucher button[data-act="next"]');
  check("Next while the answers are open closes them", !(await open()) && (await text("#vh")) === "Item 2 of 10");

  await page.click('#side button[data-act="finish"]');
  await page.click('#results button[data-act="copy"]');
  await page.waitForFunction(() => /Copied|selected/.test(document.getElementById("copied")?.textContent ?? ""), null, { timeout: 5000 });
  check("Copy says it copied, as a status a screen reader announces", (await text("#copied")).startsWith("Copied.") && (await page.getAttribute("#copied", "role")) === "status", await text("#copied"));
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  check("the copied text is the answers, with the note as typed", clip.includes("1. C1.1 Customer invoice: Send back (Wrong account). Note: A plain note"), clip.split("\n").slice(0, 6).join(" / "));

  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("refused")); });
  await page.click('#results button[data-act="copy"]');
  await page.waitForFunction(() => /selected/.test(document.getElementById("copied")?.textContent ?? ""), null, { timeout: 5000 });
  check("when copying is refused, the text is selected and the message fits any device", (await text("#copied")).includes("Use your device’s Copy command.") && (await focused()) === "summary");

  await page.click('#results button[data-act="reset"]');
  check("Start again clears the answers and puts focus on Start", (await fig("approve")) === "0" && (await fig("send")) === "0" && (await focused()) === "start");

  await page.evaluate(() => localStorage.setItem("ledger-desk-approve:v1", JSON.stringify({
    cur: 0, answers: { 1: { verdict: "toString" }, 6: { verdict: "constructor" }, 7: { verdict: "send", reason: "toString" } }, role: "A name", finished: true,
  })));
  await page.reload();
  check("answers a browser kept with names every object has don't stop the page", (await page.locator("#strip .cell").count()) === 10 && (await page.locator("#side .figs div:last-child b").innerText()) === "10" && errors.length === 0, errors.join(" | "));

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
