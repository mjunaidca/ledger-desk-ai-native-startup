// Browser checks for the step 14 prop: they click the real page, so a page that only
// contains the right words can't pass. Needs Playwright with Chromium installed.
// Run from the repo root: node venture/prototype/browser-check.mjs
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import path from "node:path";
import assert from "node:assert/strict";

const here = path.dirname(fileURLToPath(import.meta.url));
let chromium;
try {
  const req = createRequire(import.meta.url);
  let pw;
  try { pw = req("playwright"); } catch { pw = createRequire(path.join(execSync("npm root -g").toString().trim(), "x"))("playwright"); }
  chromium = pw.chromium;
} catch {
  console.error("NOT RUN: Playwright is not installed here. These checks did not pass or fail.");
  process.exit(2);
}

const url = "file://" + path.join(here, "index.html");
const results = [];
async function check(name, fn) {
  try { await fn(); results.push("ok   " + name); }
  catch (e) { results.push("FAIL " + name + "\n       " + String(e.message).split("\n")[0]); }
}

const browser = await chromium.launch();
async function fresh() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  const outside = [];
  page.on("request", r => { if (!r.url().startsWith("file:")) outside.push(r.url()); });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  await page.goto(url);
  return { ctx, page, outside, errors };
}
const copied = page => page.evaluate(() => navigator.clipboard.readText());
const text = (page, sel) => page.locator(sel).innerText();

await check("B1. the note shows -$6,400 short on payroll day, 18 days after its Monday (17 if that is Christmas or New Year's Day)", async () => {
  const { page, ctx } = await fresh();
  await page.click("#start");
  assert.match(await text(page, "#bigShort"), /−\$6,400/);
  const kicker = await text(page, "#kicker");
  const { mon, fri } = await page.evaluate(() => {
    const m = CashNote.noteMonday(new Date());
    const d = CashNote.addDays(m, 18);
    const hol = (d.getMonth() === 11 && d.getDate() === 25) || (d.getMonth() === 0 && d.getDate() === 1);
    return { mon: m.getTime(), fri: CashNote.addDays(m, hol ? 17 : 18).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }) };
  });
  assert.ok(mon > 0);
  assert.ok(kicker.includes(fri), kicker + " should name " + fri);
  await ctx.close();
});

const expected = {
  chase: /payroll is covered/,
  deposit: /still \$3,460 short/,
  delay: /still \$500 short/
};
for (const [act, re] of Object.entries(expected)) {
  await check("B2. '" + act + "' opens under its button and shows what it would change", async () => {
    const { page, ctx } = await fresh();
    await page.click("#start");
    await page.click(`[data-act=${act}]`);
    const box = page.locator("#sheet");
    assert.ok(await box.isVisible(), "details visible");
    const prev = await page.evaluate(a => document.getElementById("sheet").previousElementSibling.getAttribute("data-act"), act);
    assert.equal(prev, act, "details sit right under the tapped choice");
    assert.match(await box.innerText(), re);
    await ctx.close();
  });
}

await check("B3. 'I'll handle it myself' is neutral: no red shortfall, no 'nothing changes'", async () => {
  const { page, ctx } = await fresh();
  await page.click("#start");
  await page.click("[data-act=self]");
  const t = await page.locator("#sheet").innerText();
  assert.doesNotMatch(t, /nothing changes/i);
  assert.equal(await page.locator("#sheet .verdict").count(), 0);
  await ctx.close();
});

await check("B4. words typed under 'Something else' never reach the copied reply; words in the end box do, apart from the taps", async () => {
  const { page, ctx } = await fresh();
  await page.click("#start");
  await page.click("[data-act=else]");
  await page.fill("#sheet textarea", "SECRET-ELSE my name is Bob, 555-123-4567");
  await page.click("#finish");
  await page.fill("#ownWords", "Real problem: techs log hours late.");
  await page.click("#copy");
  const c = await copied(page);
  assert.doesNotMatch(c, /SECRET-ELSE|555/);
  assert.match(c, /^LD14 \| consent: yes \| first: else/);
  assert.match(c, /\n\nIn my own words: Real problem: techs log hours late\.$/);
  await ctx.close();
});

await check("B5. a tap after 'I'm done' still reaches the copied summary", async () => {
  const { page, ctx } = await fresh();
  await page.click("#start");
  await page.click("#finish");
  await page.click("[data-act=delay]");
  await page.click("#copy");
  const c = await copied(page);
  assert.match(c, /first: delay/);
  assert.match(await text(page, "#code"), /first: delay/, "the summary on screen is current too");
  await ctx.close();
});

await check("B6. the sources panel says where each figure comes from, and claims no links", async () => {
  const { page, ctx } = await fresh();
  await page.click("#start");
  await page.click("#howBtn");
  const t = await text(page, "#how");
  assert.match(t, /Bank feed/);
  assert.match(t, /Average of your last 4 payroll runs/);
  assert.doesNotMatch(t, /\blinks?\b/i);
  await ctx.close();
});

await check("B7. a whole run makes no outside request and no script error", async () => {
  const { page, ctx, outside, errors } = await fresh();
  await page.click("#start");
  for (const a of ["chase", "deposit", "delay", "self", "else"]) await page.click(`[data-act=${a}]`);
  await page.click("#howBtn");
  await page.click("[data-plan=own-numbers]");
  await page.click("#copy");
  assert.deepEqual(outside, []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

await check("B8. the start button is the consent: it says 'I agree', the terms sit right above it, and the summary records it", async () => {
  const { page, ctx } = await fresh();
  assert.equal((await text(page, "#start")).trim(), "I agree, open Monday's note");
  const terms = await text(page, "#terms");
  assert.match(terms, /without your name/);
  assert.match(terms, /public course project/);
  assert.match(terms, /deleted/);
  await page.click("#start");
  await page.click("#finish");
  assert.match(await text(page, "#code"), /^LD14 \| consent: yes \|/);
  await ctx.close();
});

await browser.close();
console.log(results.join("\n"));
const failed = results.filter(r => r.startsWith("FAIL")).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
