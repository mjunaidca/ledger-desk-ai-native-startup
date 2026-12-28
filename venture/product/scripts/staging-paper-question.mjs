// 28 December 2026: does an open question about a paper hold the signature, on the real page in a real browser? On STAGING,
// in a new made-up firm of one. The second sample's month runs to its signature with nothing answered. A question about its
// made-up receipt is kept through the connector, in the words below: no paper is sent and no AI is asked about one.
// Then the signing page is opened: the question must stand there, the button must stay off while only its words are missing,
// and the month must sign once they are written.
//   LD_FIRM="Made-up Paper Question Firm" LD_SHOTS=<folder> node scripts/staging-paper-question.mjs [YYYY-MM]
// The month's worker calls the model, inside the firm's own budget. Made-up accounts only. Run it once for each firm.
import { mkdirSync } from "node:fs";
import { ending } from "./ending.mjs";
import { addPasskey, BASE, closeBrowser, PEOPLE, person, signInOrUp, TARGET, useFirm, writeOutcomes } from "./staging-people.mjs";

if (TARGET !== "staging") throw new Error("Staging only. Nothing was run.");
const FIRM = process.env.LD_FIRM ?? "";
if (!/^Made-up Paper Question/.test(FIRM)) throw new Error('LD_FIRM must start with "Made-up Paper Question". Nothing was run.');
const SHOTS = process.env.LD_SHOTS ?? ".wrangler/tmp/paper-question";
const MONTH = process.argv[2] ?? "2026-11";
const CLIENT = "mock_sample_2";
const RECEIPT = "b6904be6f4798c51a04d6cd6423d2609319099ff4fae071a14ab7949cef98094";
const ASK = "Which vehicle was this fuel for?";
const ENDED = ["finished", "stopped", "rejected", "expired", "outcome_unknown"];
const started = Date.now();
const log = (...a) => console.log(`+${String(Math.round((Date.now() - started) / 1000)).padStart(4)}s`, ...a);
let failed = 0;
let reachedEnd = false;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
};
const json = (r) => {
  try {
    return JSON.parse(r.body);
  } catch {
    return r.body;
  }
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const path = `/api/v1/months/${CLIENT}/${MONTH}`;
const { signIn } = await import("../evals/redteam/staging.mjs");

try {
  mkdirSync(SHOTS, { recursive: true });
  const build = (await (await fetch(`${BASE}/build.txt`)).text()).trim();
  log(`staging ${BASE}, build ${build}, firm "${FIRM}", client ${CLIENT}, month ${MONTH}`);
  const owner = await person(PEOPLE.owner);
  await signInOrUp(owner);
  const firms = JSON.parse((await owner.api("/api/auth/organization/list")).body);
  if (firms.some((f) => f.name === FIRM)) throw new Error("This firm is there already. Give a new name.");
  const slug = `made-up-paper-question-${Math.random().toString(36).slice(2, 8)}`;
  const made = await owner.api("/api/auth/organization/create", { method: "POST", body: JSON.stringify({ name: FIRM, slug }) });
  if (made.status !== 200) throw new Error(`The firm was not made: ${made.status}`);
  await useFirm(owner, FIRM);
  await addPasskey(owner);
  await owner.page.goto(`${BASE}/?view=settings`);
  await owner.page.getByRole("button", { name: "I also review and sign (touch your passkey)" }).click();
  await owner.page.waitForLoadState("load");
  await wait(4000);

  const mcp = await (await signIn(PEOPLE.owner, { cookies: await owner.context.cookies(BASE) })).connector();
  const tool = async (name, args) => (await mcp("tools/call", { name, arguments: args })).body.result;
  await tool("try_sample_client", { which: "second" });
  const question = { seen: "A made-up fuel receipt, 87.50 USD", ask: ASK, suggestion: null };
  const asked = await tool("draft_entry", { clientId: CLIENT, month: MONTH, sha256: RECEIPT, entry: null, question });
  const id = JSON.stringify(asked ?? {}).match(/Kept as question (q_\w+)/)?.[1];
  check("a question about the made-up receipt is kept", Boolean(id), id ?? JSON.stringify(asked ?? null).slice(0, 300));
  if (!id) throw new Error("No question, so there is nothing to show.");

  const s = await owner.api(`${path}/start`, { method: "POST" });
  check("the month starts", s.status === 202, `${s.status}`);
  let page = null;
  for (let i = 0; i < 60 && !page; i++) {
    await wait(10000);
    const b = json(await owner.api(path));
    if (ENDED.includes(b.matter?.state)) throw new Error(`The month is ${b.matter.state} before its signature.`);
    const pages = json(await owner.api(`${path}/approval-links`)).pages ?? [];
    if (pages.some((x) => x.decision === "approve")) throw new Error("An entry waits for approval, which this run did not expect. Nothing was approved.");
    page = pages.find((x) => x.decision === "sign")?.page ?? null;
  }
  if (!page) throw new Error("The month did not come to its signature in 10 minutes.");

  await owner.page.goto(page);
  const go = owner.page.locator("#go");
  await go.waitFor({ state: "attached", timeout: 20000 });
  await wait(4000);
  const words = (await owner.page.locator("body").innerText()).replace(/\s+/g, " ");
  check("the signing page shows the question", words.includes(ASK));
  const box = owner.page.locator(`[id="outcome-${id}"]`);
  check("the page asks for words about it", (await box.count()) === 1);
  check("the button is off before anything is written", await go.isDisabled());
  const wrote = await writeOutcomes(owner.page);
  check("with words for every item the button is on", !wrote.offAfter, `${wrote.boxes} items`);
  await box.fill("");
  await wait(500);
  check("with only this question's words missing the button is off again", await go.isDisabled());
  await owner.page.screenshot({ path: `${SHOTS}/1-question-without-words.png`, fullPage: true });
  await box.fill("Made-up outcome: the owner says which van in December, and the receipt is booked then.");
  await wait(500);
  await owner.page.screenshot({ path: `${SHOTS}/2-question-with-words.png`, fullPage: true });
  await go.click();
  let end;
  for (let i = 0; i < 18 && end?.matter?.state !== "finished"; i++) {
    await wait(5000);
    end = json(await owner.api(path));
  }
  await owner.page.screenshot({ path: `${SHOTS}/3-after-signing.png`, fullPage: true });
  check("the month is signed and finished", end?.matter?.state === "finished", String(end?.matter?.state));
  const over = [...(end?.facts ?? [])].reverse().find((f) => f.body?.step === "hand-over")?.body;
  const counts = JSON.stringify({ openItems: over?.openItems, withoutOutcome: over?.withoutOutcome, papers: over?.papers });
  check("the hand-over counts the question, with its words", Boolean(over?.papers?.some((p) => p.id === id)) && over.withoutOutcome === 0, counts);
  log(`this firm's model calls cost $${json(await owner.api("/api/v1/spending")).spentUsd} (the firm's own count, at the model's list price)`);
  await owner.close();
  reachedEnd = true;
} catch (e) {
  failed++;
  log(`STOPPED: ${e instanceof Error ? e.message : String(e)}`);
} finally {
  await closeBrowser();
  const end = ending(failed, reachedEnd);
  log(end.say);
  process.exitCode = end.code;
}

// Assumed by Claude:
// - Written on a machine that can't reach staging, so it had not been run before its first run there. A FAIL may be the script's own.
// - A question kept through the connector is the same record as one the worker asks after reading a paper: both go through src/tools/question.ts.
