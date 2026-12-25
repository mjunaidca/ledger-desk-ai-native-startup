// Step 19, left over from step 18: each client's books are opened by the adapter its own settings
// name, never by one the code has fixed. Everything is made up.
import { proposeArgs } from "../draft-kit";
import { env, introspectWorkflowInstance } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import { chooseAdapter, exportFileFrom, fakeAdapter, spreadsheetExportAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { memoryStore } from "../../src/dsor/store";
import type { AdapterName } from "../../src/dsor/types";
import type { MonthKey, MonthWorld, SharedAnswer } from "../../src/month/contract";
import { prepareFor } from "../../src/month/prepare";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import type { CloseWorker, DevWorld } from "../../src/worker/contract";
import { sharedDevWorld } from "../../src/worker/dev-world";
import { AI, agreeingDocuments, booksSeed, CLIENT_1, CLIENT_SHEET, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, RULES, routineEntry } from "../kit";
import { loaded, monthlyClose, monthWorld, SCRIPT } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});

const using = (adapter: AdapterName | string) => {
  const seed = firmSeed(FIRM_A);
  return { ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter: adapter as AdapterName } : c)) };
};
const fake = () => fakeAdapter([booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 })]);

describe("the door opens the books the client's settings name", () => {
  it("asks for the adapter by the name in the settings, for each client its own", async () => {
    const store = memoryStore();
    await store.seed(firmSeed(FIRM_A));
    const asked: string[] = [];
    const sheet = spreadsheetExportAdapter([exportFileFrom(booksSeed({ firmId: FIRM_A, clientId: CLIENT_SHEET }))]);
    const books = fake();
    const door = createDoor({ store, adapterFor: (b, name) => { asked.push(`${b.clientId}:${name}`); return name === "spreadsheet-export" ? sheet : books; }, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    for (const clientId of [CLIENT_1, CLIENT_SHEET]) expect((await door.read(AI, { clientId, month: MONTH, what: "trial_balance" })).ok).toBe(true);
    expect(asked).toEqual([`${CLIENT_1}:fake`, `${CLIENT_SHEET}:spreadsheet-export`]);
  });

  it("books that are not connected are refused, with the refusal on record, and no other books are opened in their place", async () => {
    for (const adapter of ["native-postgres", "quickbooks-online", "toString"]) {
      const store = memoryStore();
      await store.seed(using(adapter));
      let opened = 0;
      const door = createDoor({ store, adapterFor: chooseAdapter({ fake: () => { opened++; return fake(); } }), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
      const r = await door.read(AI, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
      expect(r, adapter).toMatchObject({ ok: false, code: "UNSUPPORTED_CAPABILITY", message: expect.stringContaining("not connected") });
      expect((await store.decisions()).at(-1)).toMatchObject({ operation: "read", outcome: "DENY", code: "UNSUPPORTED_CAPABILITY" });
      expect(opened).toBe(0);
    }
  });

  it("the settings change after an approval to books that are not connected: nothing is sent, and the entry stays approved", async () => {
    const store = memoryStore();
    await store.seed(firmSeed(FIRM_A));
    const books = fake();
    let connected = true;
    const door = createDoor({ store, adapterFor: (b, name) => chooseAdapter(connected ? { fake: () => books } : {})(b, name), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });
    connected = false;
    expect(await door.execute(AI, { proposalId: p.value.id, attemptId: "a" })).toMatchObject({ ok: false, code: "UNSUPPORTED_CAPABILITY" });
    expect((await store.proposal(FIRM_A, p.value.id))?.state).toBe("APPROVED");
    expect(await store.intentFor(FIRM_A, p.value.id)).toBeNull();
    expect(books.posted()).toEqual([]);
  });
});

const TELL = "I paid for this, here is the receipt.";
const sheetWorld = (): Partial<MonthWorld> => {
  const w = monthWorld();
  const own = <T>(v: T): T => JSON.parse(JSON.stringify(v).replaceAll(`"${FIRM_A}"`, `"${w.firm.firmId}"`)) as T;
  const receipt = { name: "propose_entries", args: proposeArgs({ clientId: CLIENT_SHEET, month: MONTH }, "a".repeat(64), { vendor: "Sample Supply Co", date: "2026-11-21", total: "18.75", currency: "USD", account: "51000" }) };
  return {
    ...w,
    exports: [own(exportFileFrom(booksSeed({ firmId: FIRM_A, clientId: CLIENT_SHEET })))],
    documents: { ...w.documents, [CLIENT_SHEET]: agreeingDocuments() },
    prepared: { ...w.prepared, [CLIENT_SHEET]: [routineEntry({ clientId: CLIENT_SHEET })] },
    // Step 29: a month whose worker gave no answer now stops, so this client's month has its own recorded answer.
    script: { ...SCRIPT, [prepareFor({ clientId: CLIENT_SHEET, month: MONTH })]: [{ text: "One routine entry is prepared for the reviewer." }], [TELL]: [{ toolCall: receipt }, { text: "Recorded." }] },
  };
};
async function started(over: Partial<MonthWorld>, clientId: string) {
  const l = await loaded(over);
  const key: MonthKey = { ...l.key, clientId };
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(key));
  open.push(instance);
  await startMonthIn(env, key);
  return { ...l, key, instance, view: () => l.co.inspect(clientId, MONTH) };
}

describe("a month takes its client's adapter", () => {
  it("a spreadsheet client: its export is read as reported, and what is approved comes back as a file and is posted nowhere", async () => {
    const r = await started(sheetWorld(), CLIENT_SHEET);
    await r.instance.waitForStepResult({ name: "open-approval" });
    const v = await r.view();
    expect(v.records.find((x) => x.body.step === "read-books")?.body).toMatchObject({ adapter: "spreadsheet-export", figures: "reported" });
    await r.co.followLink(v.links.batch as string, "approve");
    await r.instance.waitForStepResult({ name: "post-entries" });
    const after = await r.view();
    expect(after.proposals.map((p) => p.state)).toEqual(["HANDED_OVER"]);
    expect(after.posted).toEqual([]);
  });

  it("a chat about that month reads the same export, not some other books", async () => {
    const r = await started(sheetWorld(), CLIENT_SHEET);
    await r.instance.waitForStepResult({ name: "open-approval" });
    const ns = (env as Env).CLOSE_WORKER;
    await (ns.get(ns.idFromName(`chat:${r.key.firmId}`)) as unknown as CloseWorker).askForMonth(r.key, { text: TELL, requestId: "m1" });
    expect((await r.view()).proposals).toHaveLength(2);
  });

  it("the door as a chat opens it calls an export's figures reported, never observed", async () => {
    const r = await started(sheetWorld(), CLIENT_SHEET);
    await r.instance.waitForStepResult({ name: "open-approval" });
    const w = sharedDevWorld({} as DevWorld, r.key, (key, part, op, args) => r.co.shared(key, part, op, args) as Promise<SharedAnswer>);
    const door = createDoor({ store: w.store, adapterFor: w.adapterFor, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    const read = await door.read({ ...AI, firmId: r.key.firmId }, { clientId: CLIENT_SHEET, month: MONTH, what: "trial_balance" });
    expect(read).toMatchObject({ ok: true, value: { meta: { adapter: "spreadsheet-export", origin: "reported" } } });
  });

  it("books that are not connected: the month stops at once and says why, and asks nobody to approve anything", async () => {
    const w = monthWorld();
    const r = await started({ ...w, firm: { ...w.firm, clients: w.firm.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter: "native-postgres" as const } : c)) } }, CLIENT_1);
    await r.instance.waitForStatus("complete");
    const v = await r.view();
    expect(v.matter?.state).toBe("stopped");
    expect(JSON.stringify(v.records.map((x) => x.body))).toContain("not connected");
    expect(v.proposals).toEqual([]);
  });
});
