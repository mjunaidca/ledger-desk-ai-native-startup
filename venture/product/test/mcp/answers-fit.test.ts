// Found on staging, 27 December 2026: an AI app that checks an answer against the tool's own description threw all of
// what_needs_me away while a month waited for the reviewer, because the answer said who acts next and the description
// didn't list it. So each tool's real answer is checked here against what tools/list says about it, as such an app does.
import { Validator } from "@cfworker/json-schema";
import { describe, expect, it } from "vitest";
import type { Caller } from "../../src/dsor/types";
import { memoryDrafts } from "../../src/needs/drafts";
import type { MatterState } from "../../src/month/contract";
import { workflowIdFor } from "../../src/month/ids";
import { proveMonth } from "../../src/prove/prove";
import { draftArgs } from "../draft-kit";
import { agreeingDocuments, AI, CLIENT_1, FIRM_A, firmSeed, MONTH, NOW, PREPARER, REVIEWER, routineEntry, RULES } from "../kit";
import { longWorkFirm, NEW, PLAIN, rpc } from "../long-work/kit";
import { testClean } from "../privacy/kit";

const M = { clientId: CLIENT_1, month: MONTH };
const KEY = `${CLIENT_1}:${MONTH}`;
const SHA = "a".repeat(64);
const VIEWER: Caller = { userId: "u-viewer", firmId: FIRM_A, roles: ["viewer"], kind: "human" };
const CLIENT_OWNER: Caller = { userId: "u-client-owner", firmId: FIRM_A, roles: ["client"], kind: "human" };
const OWNER: Caller = { userId: "u-owner-1", firmId: FIRM_A, roles: ["owner", "reviewer"], kind: "human" };
const PEOPLE = [PREPARER, REVIEWER, OWNER, VIEWER, CLIENT_OWNER];
/** Every state a month's case file can have. A new one that isn't here is a type error. */
const STATES = Object.keys({
  starting: 1, started: 1, waiting_answer: 1, waiting_approval: 1, waiting_signature: 1, finished: 1, stopped: 1, expired: 1, rejected: 1, outcome_unknown: 1,
} satisfies Record<MatterState, 1>) as MatterState[];

type Firm = Awaited<ReturnType<typeof longWorkFirm>>;
async function firm(): Promise<Firm> {
  const f = await longWorkFirm({ clean: testClean, drafts: memoryDrafts(), addSample: async () => ({ ok: true, added: true, clientId: "mock_sample", month: MONTH }) });
  const kit = firmSeed(FIRM_A);
  const more = [VIEWER, CLIENT_OWNER, OWNER];
  await f.store.seed({ ...kit, members: [...kit.members, ...more.map((p) => ({ userId: p.userId, roles: [...p.roles], kind: p.kind }))], assignments: [...kit.assignments, ...more.map((p) => ({ userId: p.userId, clientId: CLIENT_1 }))] });
  await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "receipt.txt", mediaType: "text/plain", sha256: SHA });
  f.months.facts = new Map();
  return f;
}
const at = (f: Firm, state: MatterState | null) => {
  if (!state) return void (f.months.rows.delete(KEY), f.months.facts!.delete(KEY));
  f.months.rows.set(KEY, { state, startedAt: NOW.toISOString() });
  f.months.facts!.set(KEY, state === "finished" ? [{ kind: "episode", origin: "observed", body: { step: "hand-over", openItems: 2 } }] : []);
};
const prove = (f: Firm) => proveMonth({ door: f.connection(PREPARER).door, store: f.store, rulebookVersion: RULES.version, now: () => NOW }, AI, { ...M, documents: agreeingDocuments().map((d) => (d.recon === "R01" ? { ...d, balance: "18200.00" } : d)) });
const propose = (f: Firm) => f.connection(PREPARER).door.propose(AI, { entry: routineEntry(), idempotencyKey: "one" });

/** What each tool this person is offered says its answer looks like. */
async function described(f: Firm, person: Caller): Promise<Map<string, Validator>> {
  const tools = (await f.ask(person, "tools/list")).result.tools as Array<{ name: string; outputSchema?: object }>;
  return new Map(tools.map((t) => {
    expect(t.outputSchema, t.name).toBeTruthy();
    return [t.name, new Validator(t.outputSchema as never, "2020-12", false)];
  }));
}
/** Asks one tool, as an app that knows no tasks (so an answer comes at once), and returns its answer, once it fits. */
async function fits(f: Firm, person: Caller, says: Map<string, Validator>, name: string, args: object, when = "") {
  const r = (await rpc(f.connection(person), "tools/call", { name, arguments: args }, NEW, PLAIN)).result;
  expect(r?.structuredContent, `${name} ${when}`).toBeTruthy();
  const wrong = says.get(name)!.validate(r.structuredContent).errors.map((e) => `${e.instanceLocation}: ${e.error}`);
  expect(wrong, `${name}, ${person.roles.join("+")} ${when}`).toEqual([]);
  return r.structuredContent;
}

it("the checker itself refuses a field that the description doesn't list, and nothing else", () => {
  const says = new Validator({ type: "object", properties: { stage: { type: "string" } }, required: ["stage"], additionalProperties: false }, "2020-12", false);
  expect(says.validate({ stage: "waiting for approval" }).valid).toBe(true);
  expect(says.validate({ stage: "waiting for approval", next: "The month waits." }).valid).toBe(false);
});

describe("an answer fits what the tool says about it, so an app that checks doesn't throw it away", () => {
  it("what_needs_me, at every stage of a month, with and without an entry waiting, for every role", async () => {
    const f = await firm();
    const seen = new Set<string>();
    const all = async (when: string) => {
      for (const person of PEOPLE) {
        const says = await described(f, person);
        for (const state of [null, ...STATES]) {
          at(f, state);
          const a = await fits(f, person, says, "what_needs_me", M, `${when}, ${state ?? "never started"}`);
          expect(a.status, `${person.roles.join("+")}, ${when}`).toBe("ok");
          if (a.month?.next) seen.add(state ?? "never started");
        }
      }
    };
    await all("nothing in it");
    await propose(f);
    await all("an entry waits");
    await prove(f);
    await all("an entry waits and a balance is apart");
    // The sentence that was missing from the description really was in these answers, whatever the stage.
    expect([...seen].sort()).toEqual(["never started", ...STATES].sort());
  });

  it("every other tool, before and after the month is proved", async () => {
    const f = await firm();
    const spend = { clientId: CLIENT_1, from: MONTH, to: MONTH, account: null, supplier: null, compareWith: null };
    const period = { from: MONTH, to: MONTH };
    const PARTS = [
      { part: "status_board", show: "month_progress", month: MONTH, clients: null },
      { part: "action_list", show: "open_items", month: MONTH, clients: null },
      { part: "comparison", show: "cash", cost: "all", by: "clients", clients: null, period },
      { part: "comparison", show: "spend", cost: "all", by: "periods", clientId: CLIENT_1, period, earlier: { from: "2026-10", to: "2026-10" } },
      { part: "figure", show: "profit", cost: "all", clientId: CLIENT_1, period },
      { part: "trend", show: "spend", cost: "all", clientId: CLIENT_1, period: { from: "2026-10", to: MONTH } },
      { part: "ranking", show: "spend", cost: "all", by: "costs", clientId: CLIENT_1, period },
    ];
    const CALLS: Record<string, object[]> = {
      what_needs_me: [M],
      open_document: [{ ...M, sha256: SHA }],
      draft_entry: [draftArgs(M, SHA, { vendor: "Sample Fuel Stop", date: "2026-11-14", total: "12.00", currency: "USD", account: "51100" })],
      answer_question: [{ ...M, questionId: "q_none", answer: "Fuel", moveTo: null, nothingToBook: false }],
      explain_balance: [{ ...M, recon: null }, { ...M, recon: "R09" }],
      ask_books: [...["spend", "profit", "cash", "customers_owe", "suppliers_owed"].map((ask) => ({ ...spend, ask })), { ...spend, ask: "spend", account: "24100" }],
      start_month: [M, M],
      send_feedback: [{ kind: "request", description: "Show the month's name in words." }],
      search_documents: [{ clientId: CLIENT_1, question: "Is a receipt needed?" }],
      my_clients: [{}],
      try_sample_client: [{}],
      show_dashboard: PARTS.map((part) => ({ parts: [part] })),
      save_review_marks: [{ ...M, marks: { p1: "ok" } }],
      get_job_status: [{ jobId: workflowIdFor({ firmId: FIRM_A, ...M }) }, { jobId: "nothing" }],
    };
    const asked = new Set<string>();
    const well = new Set<string>();
    for (const proved of [false, true]) {
      if (proved) { await propose(f); await prove(f); at(f, "waiting_approval"); }
      for (const person of PEOPLE) {
        const says = await described(f, person);
        for (const name of says.keys()) {
          expect(CALLS[name], `${name} is a tool this test doesn't ask: add a call`).toBeTruthy();
          for (const args of CALLS[name]!) if ((await fits(f, person, says, name, args, proved ? "proved" : "not proved")).status === "ok") well.add(name);
          asked.add(name);
        }
      }
    }
    expect([...asked].sort()).toEqual(Object.keys(CALLS).sort());
    // All answered well at least once, but for these two: this made-up firm has no search and keeps no feedback, so they refuse.
    expect(Object.keys(CALLS).filter((n) => !well.has(n)).sort()).toEqual(["search_documents", "send_feedback"]);
  });
});

// Assumed by Claude:
// - The checker used is the one the MCP library offers for Workers. Claude Code's own may differ in small ways, but an unlisted field fails in both.
