// Step 45, 25 December 2026: does a real AI file the move of a BOOKED entry that a preparer asks for in the chat? On
// STAGING, in a made-up firm. Three tries that day proposed nothing (step-45-your-moat/evidence/move-by-chat/README.md).
// It runs the second sample's month up to the signature and stops there: a signed month takes no entry. Then the preparer
// writes the message, says yes to the exact move our code asks about, and the reviewer reads the approval page and approves with a virtual passkey touch.
//   LD_FIRM="Made-up Move Firm" node scripts/staging-test-firm.mjs
//   LD_FIRM="Made-up Move Firm" node scripts/staging-move-by-chat.mjs [YYYY-MM]
// The month and three chat messages call the model, inside the firm's own budget. It never signs. Run it once: a second
// run on the same firm finds the entry already corrected.
import { randomUUID } from "node:crypto";
import { ending } from "./ending.mjs";
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, useFirm } from "./staging-people.mjs";

const CLIENT = "mock_sample_2";
const RECEIPT = "b6904be6f4798c51a04d6cd6423d2609319099ff4fae071a14ab7949cef98094";
const MONTH = process.argv[2] ?? "2026-11";
/** No client, no month, no account number, no fingerprint: what a preparer who has already chosen the client would write. */
const NO_SUCH_ACCOUNT = "the 87.50 from the 3rd sits in vehicle fuel but that was the wrong receipt. The owner told me it was printer paper for the office. Please move it to office supplies for the reviewer";
const MOVE = "the 87.50 from the 3rd sits in vehicle fuel but that was the wrong receipt. The owner told me it was pipe and fittings for a job. Please move it to job materials for the reviewer";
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
  const owner = await person(PEOPLE.owner);
  const preparer = await person(PEOPLE.preparer);
  const reviewer = await person(PEOPLE.reviewer);
  for (const p of [owner, preparer, reviewer]) {
    await signInOrUp(p);
    await useFirm(p);
  }
  log(`Ledger Desk staging, ${BASE}, firm ${FIRM_NAME}, client ${CLIENT}, month ${MONTH}`);
  const spentBefore = Number(json(await owner.api("/api/v1/spending")).spentUsd);
  const month = async () => json(await preparer.api(path));
  const posted = (b) => (b.facts ?? []).filter((f) => f.body?.action === "posted").length;

  /** Reads the approval page the month waits on, and approves it when `only` agrees with what it shows. */
  const approve = async (only = () => true) => {
    const page = json(await reviewer.api(`${path}/approval-links`)).pages?.find((x) => x.decision === "approve")?.page;
    if (!page) return null;
    await reviewer.page.goto(page);
    // Since the design of 26 December 2026 the page hides its button once the item is decided, so being there is enough.
    await reviewer.page.locator("#go").waitFor({ state: "attached", timeout: 20000 });
    await wait(4000);
    const said = (await reviewer.page.locator("body").innerText()).replace(/\s+/g, " ");
    if (!only(said) || (await reviewer.page.locator("#go").isDisabled())) return said;
    await reviewer.page.locator("#go").click();
    await wait(8000);
    return said;
  };

  // The month up to its signature, with the wrong receipt named for the 87.50.
  const s = await preparer.api(`${path}/start`, { method: "POST" });
  check("the preparer starts the month", s.status === 202 || (s.status === 409 && /already_started/.test(s.body)), `${s.status}`);
  const mcp = await (await signIn(PEOPLE.preparer, { cookies: await preparer.context.cookies(BASE) })).connector();
  const tool = async (name, args) => (await mcp("tools/call", { name, arguments: args })).body.result;
  const answered = new Set();
  let b = await month();
  for (let i = 0; i < 60 && b.waitingFor !== "signature" && !ENDED.includes(b.matter?.state); i++) {
    if (b.matter?.state !== "starting" && b.matter?.state !== "started") {
      const needs = await tool("what_needs_me", { clientId: CLIENT, month: MONTH });
      for (const q of needs.structuredContent?.month?.questions ?? []) {
        if (answered.has(q.id)) continue;
        answered.add(q.id);
        const line = q.id.startsWith("line:");
        const answer = line ? "Fuel for the service van, the receipt from Sample Fuel Stop shows it." : q.suggestion ? `Yes: ${q.suggestion}` : "Nothing to book for this one.";
        await tool("answer_question", { clientId: CLIENT, month: MONTH, questionId: q.id, answer, moveTo: line ? { account: "62100", sha256: RECEIPT } : null, nothingToBook: !line && !q.suggestion });
        log(`answered ${q.id}`);
      }
    }
    if (b.waitingFor === "approval") await approve();
    await wait(10000);
    b = await month();
  }
  if (b.waitingFor !== "signature") throw new Error(`The month is ${b.matter?.state}, waiting for ${b.waitingFor ?? "nothing"}. It must wait for its signature, so nothing was asked in the chat.`);
  const before = posted(b);
  check("the 87.50 is booked and the month waits for its signature", before > 0, `${before} posted`);

  const conversationId = `mv-${randomUUID()}`;
  const say = async (text) => {
    const body = { conversationId, requestId: `mv-${randomUUID()}`, clientId: CLIENT, month: MONTH, text };
    const r = await preparer.api("/api/v1/chat", { method: "POST", body: JSON.stringify(body) });
    const answer = String(json(r).answer ?? r.body);
    log(`asked: ${text}`);
    log(`${r.status} ${answer}`);
    check("the answer asks nobody for a fingerprint, a client ID or a month", r.status === 200 && !/sha-?256|fingerprint|client ID|which (client|month|year)/i.test(answer));
    await wait(15000);
    return answer;
  };

  // 1. This made-up client has no office supplies account, so nothing can be filed there.
  const none = await say(NO_SUCH_ACCOUNT);
  check("office supplies: nothing is proposed", !/prop_/.test(none) && (await month()).waitingFor === "signature");

  // 2. The same move, to an account it has.
  const asked = await say(MOVE);
  check("job materials: our code asks about the exact move and nothing is proposed yet", /Answer yes/.test(asked) && asked.includes("87.50") && asked.includes("51100") && !/prop_/.test(asked) && (await month()).waitingFor === "signature");
  const moved = await say("yes");
  check("job materials: the answer says that it is proposed and that a person must approve", /propos/i.test(moved) && /review|approv/i.test(moved));
  check("nothing is booked before the reviewer's yes", posted(await month()) === before);

  let shown = null;
  for (let k = 0; k < 12 && !shown; k++) {
    if ((await month()).waitingFor === "approval") shown = await approve((t) => t.includes("No document") && t.includes("87.50"));
    if (!shown) await wait(10000);
  }
  check("the approval page shows the entry", Boolean(shown?.includes("87.50") && shown.includes("51100")), (shown ?? "no approval page came").slice(0, 900));
  check("the approval page says that there is no document", Boolean(shown?.includes("No document")));
  check("the approval page shows the preparer's own words", Boolean(shown?.includes("pipe and fittings")));
  let after = before;
  for (let k = 0; k < 12 && after === before; k++) {
    await wait(10000);
    after = posted(await month());
  }
  check("after the reviewer's yes it is posted, once", after === before + 1, `${after - before} more posted`);

  const spent = Number(json(await owner.api("/api/v1/spending")).spentUsd) - spentBefore;
  log(`this run's model calls cost $${spent.toFixed(6)} (the firm's own count, at the model's list price)`);
  for (const p of [owner, preparer, reviewer]) await p.close();
  reachedEnd = true;
} finally {
  await closeBrowser();
  const end = ending(failed, reachedEnd);
  log(end.say);
  process.exitCode = end.code;
}

// Assumed by Claude:
// - Written on a machine that can't reach staging, so it has never been run. A FAIL may be the script's own: read the lines.
// - "Pipe and fittings for a job" belongs in 51100 Job materials and equipment installed, going by that account's name.
