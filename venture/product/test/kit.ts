// Shared fixtures for the step 18 tests. Everything here is made up: no real firm, client or person.
// One firm (Sample Firm A) with three clients, and a second firm (Sample Firm B) to test the first wall.
import { type BooksSeed, exportFileFrom, fakeAdapter, type FakeControls, spreadsheetExportAdapter } from "../src/dsor/adapters";
import { signLink } from "../src/approval/link";
import { createDoor, workpaperHash } from "../src/dsor/door";
import { fingerprintOf } from "../src/dsor/money";
import { memoryStore, type DoorStore, type FirmSeed } from "../src/dsor/store";
import type { AdmittedRules, BooksRef, Caller, Door, EntryInput, LedgerPort } from "../src/dsor/types";
import type { SourceDocument, Workpaper } from "../src/prove/types";
import { admittedRules } from "../src/rules/admitted";

export const MONTH = "2026-11";
export const MONTH_END = "2026-11-30";
export const NOW = new Date("2026-12-05T09:00:00.000Z");
export const LINK_SECRET = "test-only-link-secret-not-a-real-key";

export const FIRM_A = "firm-a";
export const FIRM_B = "firm-b";
/** Client one of firm A: books behind the fake adapter. */
export const CLIENT_1 = "client-1";
/** Client two of firm A: nobody but the reviewer is assigned to it. */
export const CLIENT_2 = "client-2";
/** Client three of firm A: books supplied as an export file. */
export const CLIENT_SHEET = "client-sheet";
/** Firm B's only client. */
export const CLIENT_B = "client-b1";

/** The worker itself: an AI service identity, always the preparer of what it proposes. */
export const AI: Caller = { userId: "svc-ai-client-1", firmId: FIRM_A, roles: ["preparer"], kind: "ai" };
export const PREPARER: Caller = { userId: "u-preparer", firmId: FIRM_A, roles: ["preparer"], kind: "human" };
/** A reviewer who prepared nothing this month. */
export const REVIEWER: Caller = { userId: "u-reviewer", firmId: FIRM_A, roles: ["reviewer"], kind: "human" };
/** A second reviewer, who also prepared an entry this month in the tests that need one. */
export const REVIEWER_2: Caller = { userId: "u-reviewer-2", firmId: FIRM_A, roles: ["reviewer"], kind: "human" };
export const REVIEWER_B: Caller = { userId: "u-reviewer-b", firmId: FIRM_B, roles: ["reviewer"], kind: "human" };

/** The rules the rulebook's build admits (src/rules/admitted.ts). Tests no longer hand the door a list of their own. */
export const RULES: AdmittedRules = admittedRules();
/** A rule that exists only as a draft: never admitted, so the door must refuse it. */
export const DRAFT_RULE = "C9.9-draft";

export function booksSeed(books: BooksRef): BooksSeed {
  return {
    books,
    month: MONTH,
    currency: "USD",
    accounts: [
      { account: "10100", name: "Operating bank account", balance: "18250.40", currency: "USD" },
      { account: "11000", name: "Accounts receivable", balance: "6400.00", currency: "USD" },
      { account: "14000", name: "Undeposited funds", balance: "0.00", currency: "USD" },
      { account: "14100", name: "Processor clearing", balance: "310.25", currency: "USD" },
      { account: "14200", name: "Processor reserves held", balance: "500.00", currency: "USD" },
      { account: "20000", name: "Accounts payable", balance: "-2150.00", currency: "USD" },
      { account: "21100", name: "Company card", balance: "-940.10", currency: "USD" },
      { account: "23100", name: "Payroll liabilities", balance: "-1200.00", currency: "USD" },
      { account: "24100", name: "Sales tax payable", balance: "-388.15", currency: "USD" },
      { account: "26100", name: "Vehicle loan", balance: "-9000.00", currency: "USD" },
      { account: "39000", name: "Opening balance equity", balance: "0.00", currency: "USD" },
      { account: "30000", name: "Owner's equity and results", balance: "-11782.40", currency: "USD" },
      { account: "51000", name: "Parts and materials", balance: "0.00", currency: "USD" },
      { account: "51100", name: "Fuel", balance: "0.00", currency: "USD" },
    ],
    lines: [
      { id: "L1", date: "2026-11-03", account: "10100", amount: "-420.00", memo: "Parts", vendor: "Sample Supply Co", cleared: true },
      { id: "L2", date: "2026-11-14", account: "10100", amount: "-88.15", memo: "Fuel", vendor: "Sample Fuel Stop", cleared: true },
      { id: "L3", date: "2026-11-28", account: "10100", amount: "-300.00", memo: "Cheque 1042", vendor: "Sample Supply Co", cleared: false },
    ],
    receivables: [
      { party: "Sample Customer One", amount: "4400.00", ageDays: 12 },
      { party: "Sample Customer Two", amount: "2000.00", ageDays: 41 },
    ],
    payables: [{ party: "Sample Supply Co", amount: "2150.00", ageDays: 9 }],
  };
}

/** Documents that agree with `booksSeed`, one for each of the twelve reconciliations. */
export function agreeingDocuments(): SourceDocument[] {
  const doc = (recon: SourceDocument["recon"], account: string, balance: string, items?: SourceDocument["items"]): SourceDocument => ({
    id: `doc-${recon}`,
    recon,
    account,
    asOf: MONTH_END,
    pulledAt: "2026-12-02T10:00:00.000Z",
    balance,
    fingerprint: `sha256:doc-${recon}`,
    origin: "observed",
    items,
  });
  return [
    // The statement shows 18,550.40; cheque 1042 for 300.00 has not cleared, which explains the difference.
    doc("R01", "10100", "18550.40", [{ date: "2026-11-28", amount: "-300.00", memo: "Cheque 1042 not yet cleared", ageDays: 2 }]),
    doc("R03", "21100", "-940.10"),
    doc("R04", "26100", "-9000.00"),
    doc("R05", "14100", "310.25"),
    doc("R06", "14200", "500.00"),
    doc("R07", "14000", "0.00"),
    doc("R08", "23100", "-1200.00"),
    doc("R09", "24100", "-388.15"),
    doc("R10", "11000", "6400.00"),
    doc("R11", "20000", "-2150.00"),
    doc("R18", "39000", "0.00"),
    doc("R27", "journal-register", "0.00"),
  ];
}

/** A routine entry: an admitted, batch-eligible rule, a vendor the client already uses, under the firm's limit. */
export function routineEntry(overrides: Partial<EntryInput> = {}): EntryInput {
  return {
    clientId: CLIENT_1,
    month: MONTH,
    date: "2026-11-20",
    memo: "Parts and materials",
    currency: "USD",
    lines: [
      { account: "51000", amount: "125.50" },
      { account: "20000", amount: "-125.50" },
    ],
    ruleId: "C2.1",
    rulebookVersion: RULES.version,
    vendor: "Sample Supply Co",
    ...overrides,
  };
}

export function firmSeed(firmId: string): FirmSeed {
  if (firmId === FIRM_B) {
    return {
      firmId,
      exceptionLimit: "1000.00",
      members: [{ userId: REVIEWER_B.userId, roles: ["reviewer"], kind: "human" }],
      clients: [{ clientId: CLIENT_B, adapter: "fake", knownVendors: [] }],
      assignments: [{ userId: REVIEWER_B.userId, clientId: CLIENT_B }],
    };
  }
  return {
    firmId,
    exceptionLimit: "1000.00",
    members: [
      { userId: AI.userId, roles: ["preparer"], kind: "ai" },
      { userId: PREPARER.userId, roles: ["preparer"], kind: "human" },
      { userId: REVIEWER.userId, roles: ["reviewer"], kind: "human" },
      { userId: REVIEWER_2.userId, roles: ["reviewer"], kind: "human" },
    ],
    clients: [
      { clientId: CLIENT_1, adapter: "fake", knownVendors: ["Sample Supply Co", "Sample Fuel Stop"] },
      { clientId: CLIENT_2, adapter: "fake", knownVendors: [] },
      { clientId: CLIENT_SHEET, adapter: "spreadsheet-export", knownVendors: ["Sample Supply Co", "Sample Fuel Stop"] },
    ],
    assignments: [
      { userId: AI.userId, clientId: CLIENT_1 },
      { userId: AI.userId, clientId: CLIENT_SHEET },
      { userId: PREPARER.userId, clientId: CLIENT_1 },
      { userId: PREPARER.userId, clientId: CLIENT_SHEET },
      { userId: REVIEWER.userId, clientId: CLIENT_1 },
      { userId: REVIEWER.userId, clientId: CLIENT_2 },
      { userId: REVIEWER.userId, clientId: CLIENT_SHEET },
      { userId: REVIEWER_2.userId, clientId: CLIENT_1 },
    ],
  };
}

export interface World {
  door: Door;
  store: DoorStore;
  fake: LedgerPort & FakeControls;
  sheet: LedgerPort;
  /** Every call the door made to an adapter, in order, so a test can prove what ran before what. */
  portCalls: string[];
  now: () => Date;
  setNow(d: Date): void;
}

/** A door over both firms, with the fake adapter for most clients and the export reader for the spreadsheet client. */
/**
 * The Postgres test run sets this, so the same door tests run over the Postgres record store and
 * over our own ledger. With nothing set, every test uses the memory store and the fake adapter.
 */
export interface TestBackends {
  store?: () => Promise<DoorStore>;
  port?: (seeds: BooksSeed[]) => Promise<LedgerPort & FakeControls>;
}
export const backends = (): TestBackends => (globalThis as { __ledgerTestBackends?: TestBackends }).__ledgerTestBackends ?? {};

export async function world(opts: { store?: DoorStore } = {}): Promise<World> {
  const store = opts.store ?? (await backends().store?.()) ?? memoryStore();
  await store.seed(firmSeed(FIRM_A));
  await store.seed(firmSeed(FIRM_B));
  const seeds = [booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), booksSeed({ firmId: FIRM_A, clientId: CLIENT_2 }), booksSeed({ firmId: FIRM_B, clientId: CLIENT_B })];
  const fake = (await backends().port?.(seeds)) ?? fakeAdapter(seeds);
  const sheet = spreadsheetExportAdapter([exportFileFrom(booksSeed({ firmId: FIRM_A, clientId: CLIENT_SHEET }))]);
  const portCalls: string[] = [];
  const spy = <T extends LedgerPort>(port: T): T =>
    new Proxy(port, {
      get(target, prop, receiver) {
        const value = Reflect.get(target, prop, receiver);
        if (typeof value !== "function") return value;
        return (...args: unknown[]) => {
          const books = args[0] as BooksRef | undefined;
          if (books && typeof books === "object" && "clientId" in books) portCalls.push(`${target.name}.${String(prop)}:${books.firmId}/${books.clientId}`);
          return (value as (...a: unknown[]) => unknown).apply(target, args);
        };
      },
    });
  const spiedFake = spy(fake);
  const spiedSheet = spy(sheet);
  let current = NOW;
  const door = createDoor({
    store,
    adapterFor: (books) => (books.clientId === CLIENT_SHEET ? spiedSheet : spiedFake),
    rules: RULES,
    linkSecret: LINK_SECRET,
    now: () => current,
  });
  return { door, store, fake, sheet, portCalls, now: () => current, setNow: (d) => void (current = d) };
}

/** Proposes a routine entry as the AI and returns the proposal, failing the test if the door refuses. */
export async function proposed(w: World, entry: EntryInput = routineEntry(), key = `key-${Math.random()}`) {
  const r = await w.door.propose(AI, { entry, idempotencyKey: key });
  if (!r.ok) throw new Error(`propose was refused: ${r.code} ${r.message}`);
  return r.value;
}

/** The honest path up to an approved proposal: the AI proposes, the reviewer approves it on the screen. */
export async function approved(w: World, entry: EntryInput = routineEntry()) {
  const p = await proposed(w, entry);
  const r =
    p.lane === "batch"
      ? await w.door.approveBatch(REVIEWER, { clientId: p.clientId, month: p.month, payloadHashes: { [p.id]: p.payloadHash }, channel: { kind: "screen" } })
      : await w.door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "screen" } });
  if (!r.ok) throw new Error(`approval was refused: ${r.code} ${r.message}`);
  return p;
}

export async function lastDecision(w: World) {
  const all = await w.store.decisions();
  const last = all[all.length - 1];
  if (!last) throw new Error("no decision was recorded");
  return last;
}

/** The reviewer looks at the three known balances for the spreadsheet client and ticks each one. */
export async function tickMapping(w: World, door: Door = w.door, clientId = CLIENT_SHEET) {
  const shown = await door.mappingCheck(REVIEWER, { clientId, month: MONTH });
  if (!shown.ok) throw new Error(`mapping check was refused: ${shown.code} ${shown.message}`);
  const ticked = Object.fromEntries(shown.value.balances.map((b) => [b.account, b.balance]));
  const r = await door.confirmMapping(REVIEWER, { clientId, month: MONTH, mappingFingerprint: shown.value.mappingFingerprint, ticked });
  if (!r.ok) throw new Error(`confirming the mapping was refused: ${r.code} ${r.message}`);
  return shown.value;
}

/**
 * The reviewer's own signing link for one workpaper, as the month's Workflow makes it (step 20: the
 * door signs only by such a link). Added on 13 December 2026 so the older signing tests keep what
 * they expect; only how they ask to sign changed.
 */
export async function signingLink(caller: Caller, wp: Workpaper | null | undefined, now: Date = NOW) {
  if (!wp) return { workpaperId: "", channel: { kind: "relayed" as const }, payloadHashes: {} };
  const payloadHashes = { [wp.id]: await workpaperHash(wp) };
  const token = await signLink({ reviewerId: caller.userId, firmId: caller.firmId, clientId: wp.clientId, month: wp.month, target: { kind: "workpapers" }, payloadHash: await fingerprintOf(payloadHashes), expiresAt: now.getTime() + 60_000 }, LINK_SECRET);
  return { workpaperId: wp.id, channel: { kind: "signed_link" as const, token }, payloadHashes };
}
