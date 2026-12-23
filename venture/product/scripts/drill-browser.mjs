// Step 35: the browser for an incident drill on STAGING. It signs a made-up reviewer in and holds the browser open, so
// whoever plays the helper sees only the screen and presses what is on it. No password is shown, typed or logged.
//   LD_FIRM="Made-up Load Firm 1-1" node scripts/drill-browser.mjs start ld-load-1-1-reviewer@example.test
//   node scripts/drill-browser.mjs look | press "<words on a button or link>" | reload | home | end
// Each command and its time goes to the drill's log (LD_DRILL_LOG, or .wrangler/tmp/drill-log.txt).
import { appendFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { createServer, request } from "node:http";

const [cmd, arg] = process.argv.slice(2);
const dir = new URL("../.wrangler/tmp/", import.meta.url).pathname;
mkdirSync(dir, { recursive: true });
const sock = "/tmp/ld-drill.sock"; // short, because macOS allows a socket only about 100 characters
const LOG = process.env.LD_DRILL_LOG ?? `${dir}drill-log.txt`;
const note = (s) => appendFileSync(LOG, `${new Date().toISOString().slice(11, 19)} UTC  ${s}\n`);

if (cmd === "start") {
  if (process.env.LD_TARGET) throw new Error("The drill runs on staging only. Nothing was opened.");
  if (!/^ld-load-\d-\d-reviewer@example\.test$/.test(arg ?? "")) throw new Error("Name a load test firm's made-up reviewer. Nothing was opened.");
  const { BASE, closeBrowser, person, signInOrUp, useFirm } = await import("./staging-people.mjs");
  const p = await person(arg);
  await signInOrUp(p);
  await useFirm(p);
  await p.page.goto(`${BASE}/`);
  const look = async () => {
    await p.page.waitForLoadState("networkidle").catch(() => {});
    await p.page.waitForTimeout(1500);
    const buttons = await p.page.locator("button:visible, a:visible").evaluateAll((els) => els.map((e) => `${e.tagName === "A" ? "link" : "button"}: ${e.innerText.trim()}${e.disabled ? " (greyed out)" : ""}`).filter((x) => !/: $/.test(x)));
    // The address is shown without what it carries: an approval link's token stays out of the drill's record.
    return `Page: ${p.page.url().split(/[?#]/)[0]}\n\n${await p.page.locator("body").innerText()}\n\n-- can be pressed --\n${[...new Set(buttons)].join("\n")}`;
  };
  const act = {
    look,
    press: async (words) => {
      const all = p.page.locator("button:visible, a:visible").filter({ hasText: words });
      const n = await all.count();
      if (n !== 1) return n ? `${n} things say that; use more of the words.\n\n${await look()}` : `Nothing on the page says "${words}".`;
      await all.click();
      return look();
    },
    reload: async () => { await p.page.reload(); return look(); },
    home: async () => { await p.page.goto(`${BASE}/`); return look(); },
  };
  if (existsSync(sock)) rmSync(sock);
  const server = createServer(async (req, res) => {
    const { c, a } = JSON.parse(decodeURIComponent(req.url.slice(1)));
    note(`${c}${a ? ` "${a}"` : ""}`);
    if (c === "end") { res.end("The browser is closed."); await p.close(); await closeBrowser(); server.close(); rmSync(sock, { force: true }); return; }
    res.end(await (act[c]?.(a) ?? Promise.resolve("Say look, press, reload, home or end.")).catch((e) => `That did not work: ${String(e.message).split("\n")[0]}`));
  });
  server.listen(sock, () => { note("the browser is open, signed in as the made-up firm's reviewer"); console.log("ready"); });
} else {
  request({ socketPath: sock, path: `/${encodeURIComponent(JSON.stringify({ c: cmd, a: arg }))}` }, (r) => r.pipe(process.stdout)).on("error", () => { console.log("The browser is not open."); process.exit(1); }).end();
}

// Assumed by Claude:
// - The helper sees the page as words, not as a picture, so this drill says nothing about how easy a button is to spot.
