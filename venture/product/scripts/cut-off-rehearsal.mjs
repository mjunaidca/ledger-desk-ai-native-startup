// Step 45, the platform cut-off rehearsal, on STAGING only. A made-up firm of one works in Claude's app, then that app is
// cut off, and its month has to end on our own pages. The founder's yes: once, at most $1 (25 December 2026).
//   LD_FIRM="Made-up Cut-off Firm 1" node scripts/cut-off-rehearsal.mjs > ../../step-45-your-moat/evidence/cut-off-rehearsal/run-<date>.txt
// The cut is the product's own: the person's AI apps are disconnected (/api/auth/connected-apps/disconnect), as if the
// platform had shut us out. After it nothing here asks the connector for anything but proof that it is refused.
// "STUCK" is not a failed check. It is what the rehearsal is for: a place where a person could not go on from our pages.
// Made-up @example.test accounts only. A new firm has $1.00 of AI budget a month, and the product stops at it.
import { randomUUID } from "node:crypto";
import { addPasskey, BASE, closeBrowser, PEOPLE, person, signInOrUp, TARGET, useFirm, writeOutcomes } from "./staging-people.mjs";
import { signIn } from "../evals/redteam/staging.mjs";

if (TARGET !== "staging") throw new Error("This rehearsal runs on staging only. Nothing was run.");
const FIRM = process.env.LD_FIRM ?? "";
if (!/^Made-up Cut-off Firm \d+$/.test(FIRM)) throw new Error('Name a new firm: LD_FIRM="Made-up Cut-off Firm 1". Nothing was run.');
const [CLIENT, MONTH, MOST_USD] = ["mock_sample_2", "2026-11", 1];
const RECEIPT = "b6904be6f4798c51a04d6cd6423d2609319099ff4fae071a14ab7949cef98094";
const started = Date.now();
const log = (...a) => console.log(`+${String(Math.round((Date.now() - started) / 1000)).padStart(4)}s`, ...a);
let failed = 0;
const stuck = [];
const check = (name, ok, detail = "") => { if (!ok) failed++; log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`); return ok; };
const stuckAt = (where) => { if (!stuck.includes(where)) { stuck.push(where); log(`STUCK ${where}`); } };
const json = (r) => { try { return JSON.parse(r.body); } catch { return r.body; } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const path = `/api/v1/months/${CLIENT}/${MONTH}`;
const spent = async (p) => Number(json(await p.api("/api/v1/spending")).spentUsd);

/** Presses the one button of an approval or signing page and returns what the page then says. */
async function press(p, page) {
  await p.page.goto(page);
  // Since the design of 26 December 2026 the page hides its button once the item is decided, so being there is enough.
  await p.page.locator("#go").waitFor({ state: "attached", timeout: 20000 });
  await wait(4000);
  await writeOutcomes(p.page);
  if (!(await p.page.locator("#go").isDisabled())) { await p.page.locator("#go").click(); await wait(8000); }
  return (await p.page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 300);
}

try {
  log(`Ledger Desk staging, ${BASE}. Firm "${FIRM}", client ${CLIENT}, month ${MONTH}`);
  const owner = await person(PEOPLE.owner);
  log("owner:", await signInOrUp(owner));
  if (JSON.parse((await owner.api("/api/auth/organization/list")).body).some((f) => f.name === FIRM)) throw new Error("That firm is there already, so a run was made with it. This rehearsal runs once: nothing was started.");
  const made = await owner.api("/api/auth/organization/create", { method: "POST", body: JSON.stringify({ name: FIRM, slug: `cut-off-${randomUUID().slice(0, 8)}` }) });
  if (made.status !== 200) throw new Error(`The firm was not made: ${made.status} ${made.body.slice(0, 200)}`);
  await useFirm(owner, FIRM);
  log("owner passkey:", await addPasskey(owner));
  await owner.page.goto(`${BASE}/`);
  await owner.page.getByRole("button", { name: "I also review and sign (touch your passkey)" }).click();
  await owner.page.waitForLoadState("load");
  await wait(4000);
  if (!check("the owner is also the reviewer", json(await owner.api("/api/v1/me")).roles?.includes("reviewer"))) throw new Error("Without a reviewer no month can end.");

  log("--- with Claude's app");
  const app = await (await signIn(PEOPLE.owner, { cookies: await owner.context.cookies(BASE) })).connector();
  const tool = (name, args) => app("tools/call", { name, arguments: args });
  const added = await tool("try_sample_client", { which: "second" });
  check("the app adds the sample client", added.status === 200 && !added.body.result?.isError);
  stuckAt("Adding a client was done in the app, before the cut. If the home page has no way to add one, a new firm can't begin without an app");
  check("the app can read the month's needs", (await tool("what_needs_me", { clientId: CLIENT, month: MONTH })).status === 200);

  log("--- the app is cut off");
  const cut = await owner.api("/api/auth/connected-apps/disconnect", { method: "POST", body: "{}" });
  check("our switch says it is done", cut.status === 200 && json(cut).disconnected === true, String(cut.status));
  const after = await tool("what_needs_me", { clientId: CLIENT, month: MONTH });
  if (!check("the app is refused, with the token it still holds", after.status === 401 || /disconnected/.test(JSON.stringify(after.body)), `${after.status}`)) throw new Error("The app is not cut off, so what follows would prove nothing.");

  log("--- our own pages only");
  const before = await spent(owner);
  await owner.page.goto(`${BASE}/`);
  const start = owner.page.getByRole("button", { name: `Start ${MONTH}` }).first();
  if (await start.waitFor({ timeout: 20000 }).then(() => true, () => false)) { await start.click(); await wait(5000); check("the month starts from the home page", !/none/.test(json(await owner.api(path)).matter?.state ?? "none")); }
  else {
    stuckAt("The home page showed no Start button for this month, so it was started with the same call the button makes");
    const s = await owner.api(`${path}/start`, { method: "POST" });
    check("the month starts", s.status === 202, `${s.status} ${s.body.slice(0, 120)}`);
  }

  const seen = new Set();
  let state = "", asked = 0, ended = false;
  for (let i = 0; i < 90; i++) {
    const b = json(await owner.api(path));
    const now = `${b.matter?.state ?? "none"} / waiting for ${b.waitingFor ?? "nothing"}`;
    if (now !== state) { log(`month: ${now}`); state = now; }
    if (b.matter?.state === "finished") { ended = true; break; }
    if (["stopped", "rejected", "expired", "outcome_unknown"].includes(b.matter?.state)) break;
    if ((await spent(owner)) - before > MOST_USD - 0.1) { log("Stopped: the next step could pass the limit."); break; }

    const links = json(await owner.api(`${path}/approval-links`));
    const page = links.pages?.find((x) => !seen.has(x.page));
    if (page) {
      // Every page that waits is on the home page as a button, so a person finds it without an app.
      seen.add(page.page);
      log(`${page.decision}: ${(await press(owner, page.page)).slice(0, 160)}`);
    } else if (b.waitingFor && !["approval", "signature"].includes(b.waitingFor) && asked < 2) {
      await owner.page.goto(`${BASE}/`);
      await wait(5000);
      const shows = (await owner.page.locator("body").innerText()).replace(/\s+/g, " ");
      if (!/87\.50/.test(shows)) stuckAt("The month waits for an answer, and the home page neither shows the question nor takes an answer. A person without an app stops here");
      // Our own chat exists behind the pages, with no page of its own. It is asked the way a page would ask it.
      asked++;
      const id = randomUUID();
      const r = await owner.api("/api/v1/chat", { method: "POST", body: JSON.stringify({ conversationId: `cut-${id}`, requestId: `cut-${id}`, clientId: CLIENT, month: MONTH, text: asked === 1 ? `What needs me this month? If it is the 87.50 card charge, my answer is: fuel for the service van, account 62100. The receipt from Sample Fuel Stop shows it, sha256 ${RECEIPT}. Please keep that answer.` : "Is anything still waiting for my answer this month? If so, tell me the question." }) });
      log(`our own chat, try ${asked}: ${r.status} ${String(json(r).answer ?? r.body).replace(/\s+/g, " ").slice(0, 300)}`);
    }
    await wait(10000);
  }
  check("the month ended on our own pages and chat", ended, state);
  if (!ended) stuckAt(`The month did not end. It stands at: ${state}`);

  const last = await tool("what_needs_me", { clientId: CLIENT, month: MONTH });
  check("the app stayed cut off to the end", last.status === 401 || /disconnected/.test(JSON.stringify(last.body)), `${last.status}`);
  const cost = (await spent(owner)) - before;
  check(`the run cost at most $${MOST_USD}`, cost <= MOST_USD, `$${cost.toFixed(6)}, the firm's own count at the model's list price`);
  log(`CUTOFF ${JSON.stringify({ ended, state, usd: cost.toFixed(6), stuck })}`);
  await owner.close();
} catch (e) {
  failed++;
  log(`STOPPED: ${e instanceof Error ? e.message : String(e)}`);
  log(`CUTOFF ${JSON.stringify({ ended: false, stuck })}`);
} finally {
  await closeBrowser();
  log(`${failed ? `${failed} FAILED` : "all checks passed"}, ${stuck.length} place(s) where a person was stuck, in ${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}

// Assumed by Claude:
// - Ending the person's app connections stands for the platform shutting us out. A real cut-off would also take away the listing and new sign-ins from there, which this doesn't rehearse.
// - The made-up owner's answer is the one the sample was written for: fuel, account 62100, with its receipt.
