// Step 43: what a finished month leaves as experience, through the real door, the real store and the books. A move the
// reviewer made and then corrected must teach the last account, in the words of the line it began with. Everything here
// is made up.
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../../src/dsor/adapters";
import { createDoorAndSettler } from "../../src/dsor/door";
import { memoryStore } from "../../src/dsor/store";
import type { AdmittedRules, LedgerLine } from "../../src/dsor/types";
import { MonthDesk } from "../../src/month/work";
import { proposeReclassification } from "../../src/prepare/reclassify";
import { memoryCaseFile } from "../../src/ssor/case-file";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, RULES } from "../kit";

const HOLDING = "69999";
const FUEL = "62100";
const MATERIALS = "51150";
const KEY = { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
const WITH_D316: AdmittedRules = { version: RULES.version, admitted: new Set([...RULES.admitted, "D3.16"]), batchEligible: RULES.batchEligible };

async function month() {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  Object.assign(seed.clients.find((c) => c.clientId === CLIENT_1)!, { holdingAccounts: [HOLDING] });
  await store.seed(seed);
  const books = booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 });
  books.accounts.push(
    { account: HOLDING, name: "Uncategorized Expense", balance: "87.50", currency: "USD" },
    { account: FUEL, name: "Vehicle fuel", balance: "0.00", currency: "USD" },
    { account: MATERIALS, name: "Materials", balance: "0.00", currency: "USD" },
  );
  books.lines.push({ id: "L4", date: "2026-11-14", account: HOLDING, amount: "87.50", memo: "NORTHPOLE SUPPLY 4471" });
  const { door, settler } = createDoorAndSettler({ store, adapterFor: () => adapter, rules: WITH_D316, linkSecret: LINK_SECRET, now: () => NOW });
  const adapter = fakeAdapter([books]);
  const caseFile = memoryCaseFile(() => NOW);
  await caseFile.openMatter(KEY, NOW.toISOString());
  const desk = new MonthDesk(KEY, {
    door, settler, store, caseFile, ai: AI, reviewer: REVIEWER, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW,
    documents: [], prepared: [], links: {} as never, mayWork: () => ({ ok: true }),
  });
  /** One answer, approved or rejected by the reviewer, and posted when approved. */
  let receipts = 0;
  const move = async (lineId: string, toAccount: string, reason: string, decision: "approve" | "reject" = "approve", asker = AI) => {
    const r = await proposeReclassification({ door, store, rulebookVersion: RULES.version }, asker, { clientId: CLIENT_1, month: MONTH, lineId, toAccount, reason, document: { name: "receipt.pdf", mediaType: "application/pdf", sha256: String(++receipts).repeat(64) } });
    if (r.status !== "proposed" || !r.proposal) throw new Error(r.questions.join(" "));
    const p = r.proposal;
    const decided = await door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision, channel: { kind: "screen" } });
    if (!decided.ok) throw new Error(decided.message);
    if (decision === "approve") {
      const posted = await door.execute(AI, { proposalId: p.id });
      if (!posted.ok) throw new Error(posted.message);
    }
    return p.id;
  };
  const lineIn = async (account: string) => {
    const r = await door.read(AI, { clientId: CLIENT_1, month: MONTH, what: "ledger_lines" });
    if (!r.ok) throw new Error(r.message);
    return (r.value.data as LedgerLine[]).find((l) => l.account === account)!;
  };
  return { desk, move, lineIn, finish: () => caseFile.setState(KEY, "finished", NOW.toISOString()) };
}

describe("what a finished month leaves as experience", () => {
  it("leaves nothing until the month is over", async () => {
    const m = await month();
    await m.move("L4", FUEL, "Fuel for the van");
    expect(await m.desk.experienceFacts()).toBeNull();
    await m.finish();
    expect((await m.desk.experienceFacts())?.items).toHaveLength(1);
  });

  it("a corrected move leaves one answer: the last account, in the first line's words, never the typed reason", async () => {
    const m = await month();
    await m.move("L4", FUEL, "Fuel for the van, says Zed Quill");
    const last = await m.move((await m.lineIn(FUEL)).id, MATERIALS, "Sorry, it was pipe");
    await m.finish();
    const facts = await m.desk.experienceFacts();
    expect(facts?.output).toMatchObject({ posted: 2, rejected: 0 });
    expect(facts?.items).toEqual([{ source: "reviewer", kind: "answer", words: expect.stringContaining("NORTHPOLE SUPPLY"), fromAccount: FUEL, toAccount: MATERIALS, evidenceId: last }]);
    expect(JSON.stringify(facts)).not.toMatch(/Zed Quill|Reclassify line|pipe/);
  });

  it("a rejected move is kept as a refusal, beside the answer that replaced it", async () => {
    const m = await month();
    await m.move("L4", FUEL, "Fuel", "reject");
    // Another person answers it: today the same caller can't propose a rejected line again (step 43's NOTES say so).
    await m.move("L4", MATERIALS, "Pipe", "approve", PREPARER);
    await m.finish();
    expect((await m.desk.experienceFacts())?.items.map((i) => [i.kind, i.toAccount]).sort()).toEqual([["answer", MATERIALS], ["refused", FUEL]]);
  });
});
