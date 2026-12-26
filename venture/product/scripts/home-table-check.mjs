// Checks the home page's table of clients in a real Chromium against a made-up firm (home-kit.mjs): what comes first,
// how many presses each job takes, what each role is offered, the keyboard, a phone's width, and the stop switch.
//   npm --prefix web run build && node scripts/home-table-check.mjs [shots-folder]
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { MONTH, openHome } from "./home-kit.mjs";

const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });
const { chromium } = createRequire(`${execSync("npm root -g").toString().trim()}/`)("playwright");
const dist = join(import.meta.dirname, "../web/dist");
let failed = 0;
const check = (name, ok, got) => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok || got === undefined ? "" : `: ${JSON.stringify(got)}`}`); };
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
const ready = (page) => page.getByText(/^Read at/).waitFor({ timeout: 8000 });
const row = (page, client) => page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: client, exact: true }) });
const shot = async (page, name) => { if (shots) await page.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); };
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);

try {
  {
    const { page, seen, context } = await openHome(browser, dist, { context: { deviceScaleFactor: 2 } });
    await ready(page);
    const groups = await page.locator("tbody > tr:first-child").allInnerTexts();
    check("the groups come in order, what needs a person first", groups.map((g) => g.trim()).join("|") === "Needs a person (7)|Not started (7)|The AI is working (3)|Signed (3)", groups);
    const names = await page.locator("th[scope=row]").allInnerTexts();
    check("all 20 clients are there once", names.length === 20 && new Set(names).size === 20, names);
    check("a stopped month and an unknown entry stand above what only waits", names.slice(0, 2).sort().join() === "granite-builders,maple-bakery", names.slice(0, 3));
    check("a client opens on the month that waits", (await row(page, "elm-street-books").innerText()).includes("2026-10"));
    check("a stopped month tells its reason", (await row(page, "granite-builders").innerText()).includes("No allowed model could do the work."));
    check("an unknown entry offers no press at all", (await row(page, "maple-bakery").getByRole("button").count()) + (await row(page, "maple-bakery").getByRole("link").count()) === 0);
    check("every page that waits is named, not only the first", (await row(page, "birch-plumbing").getByRole("link").count()) === 3);
    check("open items are said, never only 'finished'", (await row(page, "kestrel-couriers").innerText()).includes("Signed with 2 open items") && !(await page.getByText(/finished/i).count()));
    check("there is no way to approve from here", (await page.getByRole("button", { name: /approve/i }).count()) === 0 && (await page.getByRole("checkbox").count()) === 0);
    check("opening the page started nothing", seen.posts.length === 0, seen.posts);
    check("no sideways scroll", !(await wide(page)));
    const tall = await page.evaluate(() => document.documentElement.scrollHeight);
    check("20 clients fit in one and a half screens of 900 pixels", tall <= 1350, tall);
    await shot(page, "after-reviewer-light");

    const before = names.join();
    await row(page, "alder-cafe").getByRole("button", { name: `Start ${MONTH}` }).click();
    await row(page, "alder-cafe").getByText("Running").waitFor({ timeout: 5000 });
    check("one press starts one client's month, once", seen.posts.join() === `/api/v1/months/alder-cafe/${MONTH}/start`, seen.posts);
    check("and no line moved under the pointer", (await page.locator("th[scope=row]").allInnerTexts()).join() === before);
    await shot(page, "after-started");
    await page.getByRole("button", { name: "Refresh" }).click();
    await ready(page);
    check("after Refresh it stands with the running ones", (await page.locator("tbody").filter({ hasText: "The AI is working" }).innerText()).includes("alder-cafe"));
    await page.getByLabel("Find a client").fill("QUARRY");
    check("a client is found by part of its name", (await page.locator("th[scope=row]").allInnerTexts()).join() === "quarry-stone");
    await page.getByLabel("Find a client").fill("nobody");
    check("a name nobody has is said", await page.getByText("No client's name has \"nobody\" in it.").isVisible());
    await page.getByLabel("Find a client").fill("");
    await page.getByLabel("Another month").fill("2026-1");
    check("half a month reads nothing and says how to write it", await page.getByText("Write the month as YYYY-MM.").isVisible());
    await page.getByLabel("Another month").fill("2026-09");
    await row(page, "quarry-stone").getByRole("button", { name: "Start 2026-09" }).waitFor({ timeout: 5000 });
    await ready(page);
    check("another month is shown for every client, and the stopped months stay", (await row(page, "granite-builders").count()) === 2);
    check("no script error", seen.errors.length === 0, seen.errors);
    await context.close();
  }
  {
    // The keyboard alone: from the top of the page to the first line's press, each stop with a ring.
    const { page, context } = await openHome(browser, dist);
    await ready(page);
    const stops = [];
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      const at = await page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return e === document.body ? null : { name: e.getAttribute("aria-label") ?? e.textContent ?? "", ring: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2, id: e.id }; });
      if (!at) break;
      stops.push(at);
    }
    check("every tab stop shows a ring", stops.length > 15 && stops.every((s) => s.ring), stops.filter((s) => !s.ring));
    check("the stop switch is one of the first three stops", stops.slice(0, 3).some((s) => s.name.startsWith("Stop switch")), stops.slice(0, 3));
    await context.close();
  }
  {
    // 26 December 2026, seen on the live page: a long firm name pushed "working in" out of its button, cut off at the right edge.
    const now = new Date().toISOString();
    const long = "Made-up Bookkeeping and Month-End Partners of the Greater Made-up Region";
    const firms = [long, `Second ${long}`].map((name, i) => ({ id: `f${i + 1}`, name, slug: `made-up-${i}`, createdAt: now }));
    for (const [what, width] of [["a phone", 390], ["a desk", 1280]]) {
      for (const path of ["/?view=settings", "/"]) {
        const { page, context } = await openHome(browser, dist, { roles: ["owner"], path, answers: { "/api/auth/organization/list": [200, firms] }, context: { viewport: { width, height: 800 } } });
        await page.getByText(long).first().waitFor({ timeout: 8000 });
        const cut = await page.evaluate((name) => {
          const out = [];
          if (document.documentElement.scrollWidth > innerWidth) out.push(`the page is ${document.documentElement.scrollWidth} wide`);
          for (const b of document.querySelectorAll("button, a")) {
            if (!b.textContent.includes(name)) continue;
            const box = b.getBoundingClientRect();
            if (b.scrollWidth > b.clientWidth + 1 || box.right > innerWidth + 1) out.push(`"${b.textContent.slice(-24)}" runs out of its button`);
            for (const part of b.querySelectorAll("span")) if (part.getBoundingClientRect().right > box.right + 1) out.push(`"${part.textContent.slice(0, 24)}" is past the button's edge`);
          }
          return out;
        }, long);
        check(`a long firm name stays inside its button and the page on ${what}, at ${path}`, cut.length === 0, cut);
        await shot(page, `long-firm-${width}-${path === "/" ? "home" : "settings"}`);
        await context.close();
      }
    }
  }
  {
    const { page, seen, context } = await openHome(browser, dist, { roles: ["owner"], firms: 2, context: { deviceScaleFactor: 2 } });
    await ready(page);
    check("an owner sees no Start, and is told who starts", (await page.getByRole("button", { name: /^Start 2/ }).count()) === 0 && (await page.getByText("Months are started by a preparer or reviewer.").isVisible()));
    check("an owner who is no reviewer is offered no approval page", (await page.getByRole("link", { name: /^Open to/ }).count()) === 0);
    check("an owner is told a reviewer and a list wait for them", (await page.getByText("1 reviewer is not confirmed").isVisible()) && (await page.getByText("for 2026-12, waits for you").isVisible()));
    check("another firm is one press away", (await page.getByRole("button", { name: "Switch to Second Made-up Firm" }).count()) === 1);
    await shot(page, "after-owner");
    await page.getByRole("button", { name: "Stop switch: off" }).click();
    await page.getByRole("button", { name: "Stop all AI work" }).click();
    await page.getByText("Ledger Desk is stopped for your firm").waitFor({ timeout: 5000 });
    check("two presses stop the firm", seen.posts.join() === "/api/v1/stop", seen.posts);
    await shot(page, "after-stop-switch");
    await page.getByRole("link", { name: "Settings and account" }).click();
    await page.getByText("Your reviewers").waitFor({ timeout: 5000 });
    for (const t of ["Your firm's own software", "Who can reach your firm's work", "Who did what in your firm", "Invite someone to this firm"]) check(`settings keep: ${t}`, await page.getByText(t).first().waitFor({ timeout: 5000 }).then(() => true, () => false));
    await shot(page, "after-settings");
    await page.getByRole("link", { name: "Back to your clients" }).click();
    await ready(page);
    check("a stopped firm is told on opening, with nothing to press first", await page.getByText("Ledger Desk is stopped for your firm").isVisible());
    await context.close();
  }
  {
    const { page, context } = await openHome(browser, dist, { roles: ["viewer"] });
    await ready(page);
    check("a viewer is offered no Start and no Carry on", (await page.getByRole("button", { name: /^Start 2/ }).count()) + (await page.getByRole("link", { name: /^Carry on/ }).count()) === 0);
    await context.close();
    const c = await openHome(browser, dist, { roles: ["client"], clients: ["alder-cafe"] });
    await ready(c.page);
    check("a client's own contact sees no stop switch", (await c.page.getByRole("button", { name: /stop switch/i }).count()) === 0);
    await c.context.close();
  }
  {
    const { page, context } = await openHome(browser, dist, { answers: { "/api/v1/months/alder-cafe/2026-11": [503, { error: "Made-up fault." }], "/api/v1/months/dune-surf-shop/2026-11/start": [409, { error: "The month did not start: its package is not yet confirmed by the client's reviewer. Nothing was started." }], "/api/v1/stop": [503, { error: "Made-up fault." }] } });
    await ready(page);
    check("a line that cannot be read says so and can be tried again", (await row(page, "alder-cafe").innerText()).includes("Made-up fault.") && (await row(page, "alder-cafe").getByRole("button", { name: "Try again" }).count()) === 1);
    check("a stop switch that cannot be read is told without a press", await page.getByText("We could not check the stop switch.").isVisible());
    await row(page, "dune-surf-shop").getByRole("button").click();
    check("a refused start gives the server's true reason", await page.getByText("its package is not yet confirmed").waitFor({ timeout: 5000 }).then(() => true, () => false));
    await shot(page, "after-faults");
  }
  // Codex's review of the new design, 25 December 2026, finding 7: two failed reads looked like an ordinary state.
  {
    const { page, context } = await openHome(browser, dist, { answers: { "/api/v1/months/harbor-hvac/2026-11/approval-links": [500, { error: "Made-up fault." }], "/api/v1/worker": [500, { error: "Made-up fault." }] } });
    await ready(page);
    const line = await row(page, "harbor-hvac").innerText();
    check("a month whose approval pages cannot be read says so and can be tried again", line.includes("could not be read") && !line.includes("Waiting for approval") && (await row(page, "harbor-hvac").getByRole("button", { name: "Try again" }).count()) === 1, line);
    check("and it stands under \"Could not be read\", the group right after what needs a person", (await page.locator("tbody").filter({ hasText: "Could not be read" }).first().innerText()).includes("harbor-hvac"));
    check("month work that cannot be read is never called off", (await page.getByRole("button", { name: /^Stop switch: off$/ }).count()) === 0 && (await page.getByText("could not be read").count()) > 0);
    check("and its panel is open without a press, and says so", await page.getByText("We could not check whether month work is paused.").isVisible().catch(() => false));
    await context.close();
    await context.close();
  }
  for (const [name, options] of [["after-phone", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }], ["after-reviewer-dark", { colorScheme: "dark", deviceScaleFactor: 2 }]]) {
    const { page, context } = await openHome(browser, dist, { context: options });
    await ready(page);
    check(`${name}: no sideways scroll`, !(await wide(page)));
    await shot(page, name);
    await context.close();
  }
} finally {
  await browser.close();
}
console.log(failed ? `${failed} failed.` : "All passed.");
process.exit(failed ? 1 : 0);

// Assumed by Claude: the page's own requests and words are what matters here; the server's answers are tested in test/api/.
