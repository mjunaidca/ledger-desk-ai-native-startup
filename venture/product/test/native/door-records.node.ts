// The door's own records in Postgres. The first two imports run the door's tests and the
// cross-client suite again, unchanged, over the Postgres record store. The rest tests the guards
// in the database itself, by going around the store with plain SQL.
import { afterEach, describe, expect, it } from "vitest";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { AI, CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, LINK_SECRET, MONTH, NOW, proposed, REVIEWER, routineEntry, RULES, type TestBackends, world } from "../kit";
import { createDoor } from "../../src/dsor/door";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
let last: Db | undefined;
(globalThis as { __ledgerTestBackends?: TestBackends }).__ledgerTestBackends = {
  store: async () => {
    last = await freshLedger();
    open.push(last);
    return postgresStore(last.records);
  },
};
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});

await import("../dsor/door.test");
await import("../cross-client.test");
// 25 December 2026: one entry of a batch rejected by itself, over the same Postgres records.
await import("../dsor/reject-one.test");
// Codex's review of the new design, 25 December 2026, finding 1: a batch is decided together.
await import("../dsor/batch-together.test");
// Step 21: the worker's questions and "what needs me?", over the same Postgres records.
await import("../needs.test");
// Step 21: the connector's tools, resources and walls, over the same Postgres records.
await import("../mcp/server.test");

describe("a batch and a server that stops half-way (Codex, 25 December 2026, finding 1)", () => {
  /** Like the app's own connection, until the second row of this kind is written. */
  const stopsAt = (db: Db, table: string) => {
    let n = 0;
    return { ...db.records, tx: <T>(firmId: string, fn: (q: (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>) => Promise<T>) => db.records.tx(firmId, (q: (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>) => fn(async (text, params) => {
      if (text.startsWith(`INSERT INTO ${table}`) && ++n === 2) throw new Error("test: the server stopped");
      return q(text, params);
    })) } as typeof db.records;
  };
  for (const [decision, table] of [["approveBatch", "door_transitions"], ["approveBatch", "door_approvals"], ["rejectBatch", "door_transitions"]] as const) {
    it(`${decision}, stopped at the second row of ${table}: no entry is decided, and a second press decides them all`, async () => {
      const w = await world();
      const db = last as Db;
      const ps = [];
      for (let i = 0; i < 3; i++) ps.push(await proposed(w, routineEntry({ memo: `Part ${i}`, lines: [{ account: "51000", amount: `${100 + i}.10` }, { account: "20000", amount: `-${100 + i}.10` }] })));
      const req = { clientId: CLIENT_1, month: MONTH, payloadHashes: Object.fromEntries(ps.map((p) => [p.id, p.payloadHash])), channel: { kind: "screen" as const } };
      const states = async () => new Set((await w.store.proposalsFor(FIRM_A, CLIENT_1, MONTH)).map((p) => p.state));
      const cut = createDoor({ store: postgresStore(stopsAt(db, table)), adapterFor: () => { throw new Error("not used"); }, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
      await expect(cut[decision](REVIEWER, req)).rejects.toThrow("the server stopped");
      expect(await states()).toEqual(new Set(["PENDING_APPROVAL"]));
      expect((await Promise.all(ps.map((p) => w.store.approval(FIRM_A, p.id)))).filter(Boolean)).toEqual([]);
      expect((await w.door[decision](REVIEWER, req)).ok).toBe(true);
      expect(await states()).toEqual(new Set([decision === "approveBatch" ? "APPROVED" : "REJECTED"]));
    });
  }
});

const RECORD_TABLES = ["door_decisions", "door_proposals", "door_keys", "door_transitions", "door_approvals", "door_intents", "door_intent_outcomes", "door_confirmations", "door_documents", "door_document_uses", "door_workpapers", "door_workpaper_marks", "door_questions", "door_question_answers"];

async function withOneApprovedPost() {
  const w = await world();
  const db = last as Db;
  const p = await proposed(w);
  const ok = await w.door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "screen" } }).then((r) => r.ok, () => false);
  const batch = ok ? null : await w.door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.id]: p.payloadHash }, channel: { kind: "screen" } });
  if (!ok && !batch?.ok) throw new Error("the entry could not be approved");
  const posted = await w.door.execute(AI, { proposalId: p.id });
  if (!posted.ok) throw new Error(`the entry could not be posted: ${posted.code}`);
  return { w, db, p };
}

describe("the door's records in Postgres: the guards are in the database", () => {
  it("DSOR-AUD-04b: the app's role cannot update or delete any record, in any table", async () => {
    const { db } = await withOneApprovedPost();
    for (const t of RECORD_TABLES) {
      const rows = await db.records.owner(`SELECT count(*)::int AS n FROM ${t}`);
      const upd = await db.asAppOfFirm(`UPDATE ${t} SET firm_id = firm_id`, [], FIRM_A);
      const del = await db.asAppOfFirm(`DELETE FROM ${t}`, [], FIRM_A);
      expect([t, upd.ok, del.ok]).toEqual([t, false, false]);
      expect([t, upd.error, del.error].join(" ")).toContain("permission denied");
      expect((await db.records.owner(`SELECT count(*)::int AS n FROM ${t}`))[0]?.n).toBe(rows[0]?.n);
    }
  });

  it("DSOR-AUD-04c: the owner's update, delete or truncate of a decision is refused by the never-change rule itself", async () => {
    const { db } = await withOneApprovedPost();
    for (const text of ["UPDATE door_decisions SET body = '{}'::jsonb", "DELETE FROM door_decisions", "TRUNCATE door_decisions", "UPDATE door_transitions SET to_state = 'COMMITTED'", "DELETE FROM door_approvals", "DELETE FROM door_intents"]) {
      const err = await db.records.owner(text).then(() => "changed", (e) => String((e as Error).message));
      expect([text, err.includes("IMMUTABLE")]).toEqual([text, true]);
    }
  });

  it("the first wall: another firm's connection, or one with no firm set, sees none of these records", async () => {
    const { db } = await withOneApprovedPost();
    for (const t of RECORD_TABLES) {
      const own = await db.asAppOfFirm(`SELECT count(*)::int AS n FROM ${t}`, [], FIRM_A);
      const other = await db.asAppOfFirm(`SELECT count(*)::int AS n FROM ${t}`, [], FIRM_B);
      const none = await db.asAppOfFirm(`SELECT count(*)::int AS n FROM ${t}`, []);
      expect([t, other.rows?.[0]?.n, none.rows?.[0]?.n]).toEqual([t, 0, 0]);
      if (["door_decisions", "door_proposals", "door_transitions", "door_approvals", "door_intents"].includes(t)) expect(Number(own.rows?.[0]?.n)).toBeGreaterThan(0);
    }
  });

  // Step 20 review fix: only a document we received backs an expense. The lookup is behind the same walls.
  it("a received document is found only by its own firm and its own client", async () => {
    const w = await world();
    const sha = "d".repeat(64);
    const kept = await w.store.saveDocument(FIRM_A, CLIENT_1, { name: "receipt.png", mediaType: "image/png", sha256: sha });
    expect((await w.store.receivedDocument(FIRM_A, CLIENT_1, sha))?.documentId).toBe(kept.documentId);
    expect(await w.store.receivedDocument(FIRM_A, CLIENT_2, sha)).toBeNull();
    expect(await w.store.receivedDocument(FIRM_B, CLIENT_1, sha)).toBeNull();
    expect(await w.store.receivedDocument(FIRM_A, CLIENT_1, "e".repeat(64))).toBeNull();
  });

  it("who sent a document is kept with it, and an older one without a sender says nothing (step 24, F-20)", async () => {
    const w = await world();
    const doc = { name: "receipt.png", mediaType: "image/png", sha256: "d".repeat(64) };
    expect((await w.store.saveDocument(FIRM_A, CLIENT_1, doc, "u-sender")).sentBy).toBe("u-sender");
    await w.store.saveDocument(FIRM_A, CLIENT_1, doc);
    expect((await w.store.documentsFor(FIRM_A, CLIENT_1)).map((d) => d.sentBy)).toEqual(["u-sender", undefined]);
    // Step 24 (founder's decision, 18 December 2026): the month's own worker records the sender as who reported the
    // fact, so the lookup by fingerprint returns the sender too (it did not), and a document with none returns none.
    expect((await w.store.receivedDocument(FIRM_A, CLIENT_1, doc.sha256))?.sentBy).toBe("u-sender");
    await w.store.saveDocument(FIRM_A, CLIENT_1, { ...doc, sha256: "f".repeat(64) });
    expect(await w.store.receivedDocument(FIRM_A, CLIENT_1, "f".repeat(64))).not.toHaveProperty("sentBy");
  });

  it("a question is kept once, its first answer stays, and only its own firm and client find it", async () => {
    const w = await world();
    const q = { clientId: CLIENT_1, month: "2026-11", sha256: "d".repeat(64), ask: "What is the total?", seen: "a torn receipt", suggestion: null, askedBy: "svc-ai-client-1", at: "2026-12-05T09:00:00.000Z" };
    const [one, two] = await Promise.all([w.store.saveQuestion(FIRM_A, q), w.store.saveQuestion(FIRM_A, q)]);
    expect(two.id).toBe(one.id);
    const say = (text: string, by: string) => w.store.answerQuestion(FIRM_A, one.id, { text, by, at: "2026-12-05T09:01:00.000Z", nothingToBook: false });
    const won = await Promise.all([say("64.20", "u-reviewer"), say("640.20", "u-preparer")]);
    expect(won.filter(Boolean)).toHaveLength(1);
    const [kept] = await w.store.questionsFor(FIRM_A, CLIENT_1, "2026-11");
    expect(kept).toMatchObject({ ...q, id: one.id, answer: { text: won[0] ? "64.20" : "640.20" } });
    expect(await w.store.answerQuestion(FIRM_B, one.id, { text: "x", by: "u-reviewer-b", at: q.at, nothingToBook: true })).toBe(false);
    for (const [firm, client] of [[FIRM_B, CLIENT_1], [FIRM_A, CLIENT_2]] as const) expect(await w.store.questionsFor(firm, client, "2026-11")).toEqual([]);
  });

  it("the first wall: a connection set to one firm cannot write a record for another", async () => {
    const { db } = await withOneApprovedPost();
    const r = await db.asAppOfFirm("INSERT INTO door_decisions (decision_id, n, firm_id, body) VALUES ('dec_forged', 999999, $1, '{}'::jsonb)", [FIRM_A], FIRM_B);
    expect(r.ok).toBe(false);
    expect(r.error).toContain("row-level security");
  });

  it("the app's role cannot change who is a member, who is assigned or what a client's settings are", async () => {
    const { db } = await withOneApprovedPost();
    for (const text of ["UPDATE door_members SET role = 'reviewer'", "INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ('firm-a', 'svc-ai-client-1', 'client-2')", "DELETE FROM door_assignments", "UPDATE door_firms SET exception_limit = '999999.00'", "UPDATE door_clients SET settings = '{}'::jsonb"]) {
      const r = await db.asAppOfFirm(text, [], FIRM_A);
      expect([text, r.ok]).toEqual([text, false]);
    }
  });

  it("the records are still there for a new store object over the same database (a restart)", async () => {
    const { db, p } = await withOneApprovedPost();
    const again = postgresStore(db.records);
    const stored = await again.proposal(FIRM_A, p.id);
    expect(stored?.state).toBe("COMMITTED");
    expect(stored?.entryId).toBeTruthy();
    expect((await again.intentFor(FIRM_A, p.id))?.outcome).toBe("COMMITTED");
    expect((await again.approval(FIRM_A, p.id))?.approverId).toBe(REVIEWER.userId);
    expect(await again.proposal(FIRM_B, p.id)).toBeNull();
  });

  it("many moves of one entry at the same moment, again and again: one wins each time (step 20 found a flaky failure)", async () => {
    const w = await world();
    const db = last as Db;
    const store = postgresStore(db.records);
    for (let round = 0; round < 15; round++) {
      const p = await proposed(w, routineEntry({ memo: `race ${round}` }));
      const tries = await Promise.all(Array.from({ length: 12 }, (_, i) => store.moveProposal(FIRM_A, p.id, ["PENDING_APPROVAL"], i % 2 ? "REJECTED" : "EXPIRED", `actor-${i}`, "race")));
      expect(tries.filter(Boolean), `round ${round}`).toHaveLength(1);
    }
  });

  it("two moves of one entry at the same moment: one wins, and the entry has one state", async () => {
    const w = await world();
    const db = last as Db;
    const p = await proposed(w);
    const store = postgresStore(db.records);
    const tries = await Promise.all(Array.from({ length: 6 }, (_, i) => store.moveProposal(FIRM_A, p.id, ["PENDING_APPROVAL"], i % 2 ? "REJECTED" : "EXPIRED", `actor-${i}`, "race")));
    expect(tries.filter(Boolean)).toHaveLength(1);
    expect(Number((await db.records.owner("SELECT count(*)::int AS n FROM door_transitions WHERE proposal_id = $1", [p.id]))[0]?.n)).toBe(1);
    // And the database itself refuses a second row for the same step, whatever the code does.
    const forged = await db.asAppOfFirm("INSERT INTO door_transitions (proposal_id, step, firm_id, from_state, to_state, actor, cause) VALUES ($1, 1, $2, 'PENDING_APPROVAL', 'APPROVED', 'someone', 'a second writer')", [p.id, FIRM_A], FIRM_A);
    expect(forged.ok).toBe(false);
    expect(forged.error).toContain("duplicate key");
  });

  it("the same key claimed six times at the same moment makes one entry", async () => {
    const w = await world();
    const results = await Promise.all(Array.from({ length: 6 }, () => w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "same-key" })));
    expect(results.every((r) => r.ok)).toBe(true);
    expect(new Set(results.map((r) => (r.ok ? r.value.id : "refused"))).size).toBe(1);
    expect(await w.store.proposals()).toHaveLength(1);
  });

  it("an intent's outcome is written once: a second, different outcome does not replace the first", async () => {
    const { db, p } = await withOneApprovedPost();
    const store = postgresStore(db.records);
    const intent = await store.intentFor(FIRM_A, p.id);
    await store.finishIntent(FIRM_A, intent?.id as string, "FAILED");
    expect((await store.intentFor(FIRM_A, p.id))?.outcome).toBe("COMMITTED");
    expect(await db.records.owner("SELECT outcome FROM door_intent_outcomes WHERE intent_id = $1", [intent?.id])).toEqual([{ outcome: "COMMITTED" }]);
  });
});
