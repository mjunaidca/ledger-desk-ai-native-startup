// Step 30's last open part: deleting one conversation also deletes the files that back nothing in the books
// (src/deletion/conversation-files.ts and .sql), over a real Postgres with every part production has. Made-up firms only.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { clearCloud, cloudStepsOver } from "../../src/deletion/cloud";
import { keepSentFile, letFilesGo } from "../../src/deletion/conversation-files";
import { finishConversation, runStage, startRun } from "../../src/deletion/delete-firm";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import type { Proposal } from "../../src/dsor/types";
import { freshLedger } from "./harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
const [A, B, C1, M] = ["firm-a", "firm-b", "client-1", "2026-11"];
const sha = (c: string) => c.repeat(64);
const chat = (user: string, firm = A, month = M) => `chat:${firm}:${user}:${C1}:${month}:whatsapp`;
const keyOf = (c: string, firm = A) => `evidence/${firm}/${C1}/${sha(c)}`;
const open: Array<() => Promise<void>> = [];
afterEach(async () => { for (const c of open.splice(0)) await c(); });

async function world() {
  const d = await freshLedger();
  const q = (t: string, p?: unknown[]) => d.ownerPool.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  const worker = `t_cf_${process.pid}_${Math.random().toString(36).slice(2, 8)}`;
  await setUpDatabase(q, read, {}, { worker, auth: `${worker}_a` });
  for (const x of WORKER_ROLE_SQL) await q(x.replaceAll("ledger_worker", worker).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  for (const f of [A, B]) {
    await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '1000.00')", [f]);
    await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{}')", [f, C1]);
  }
  const records = recordsOver(d.connectionStringFor(worker));
  const other = recordsOver(d.connectionStringFor(worker));
  open.push(async () => { await records.close(); await other.close(); await q(`GRANT ${worker} TO CURRENT_USER`); await q(`DROP OWNED BY ${worker}`); await q(`DROP ROLE ${worker}`); await d.close(); });
  const store = postgresStore(records);
  const held = new Map<string, string>();
  const state = { failDelete: false, onDelete: async () => undefined as void };
  const bucket = {
    head: async (k: string) => (held.has(k) ? { key: k } : null),
    put: async (k: string, v: Uint8Array) => { held.set(k, new TextDecoder().decode(v)); return {}; },
    delete: async (ks: string[]) => { await state.onDelete(); if (state.failDelete) throw new Error("R2 is not answering"); for (const k of ks) held.delete(k); },
  } as unknown as R2Bucket;
  const keep = keepSentFile(records, bucket);
  /** A file sent in a conversation, and received for the client as the door does. */
  const send = async (c: string, user = "pat", o: { firm?: string; words?: string; month?: string } = {}) => {
    const firm = o.firm ?? A;
    await keep({ firmId: firm, clientId: C1, conversation: chat(user, firm, o.month), sha256: sha(c) }, new TextEncoder().encode(`made-up ${c}`), "image/jpeg", o.words);
    return (await store.saveDocument(firm, C1, { name: `${c}.jpg`, mediaType: "image/jpeg", sha256: sha(c) }, user)).documentId;
  };
  let n = 0;
  const propose = (documentId: string, on = store) => on.claimProposal({ firmId: A, clientId: C1, callerId: "ai", operation: "propose", key: `k${n++}` }, `h${n}`, (id) => ({
    id, clientId: C1, month: M, payloadHash: `h${n}`, state: "PENDING_APPROVAL", lane: "batch", exceptionReasons: [], preparedBy: "ai",
    entry: { clientId: C1, month: M, date: `${M}-10`, memo: "Fuel", currency: "USD", lines: [], ruleId: "C2.1", rulebookVersion: "v", evidenceIds: [documentId] },
  }) as unknown as Proposal);
  const go = (user = "pat", firm = A, month = M) => letFilesGo(records, bucket, firm, chat(user, firm, month));
  return { d, q, records, other, store, bucket, held, state, send, propose, go };
}

describe("the files of a deleted conversation", () => {
  it("a file nothing needs goes, with a voice note's words; the product no longer offers it, and its record stays", async () => {
    const w = await world();
    await w.send("a");
    await w.send("b", "pat", { words: "made-up words" });
    expect([...w.held.keys()]).toEqual([keyOf("a"), keyOf("b"), `${keyOf("b")}.txt`]);
    expect(await w.go()).toEqual({ sent: 2, kept: 0 });
    expect([...w.held.keys()]).toEqual([]);
    expect(await w.store.receivedDocument(A, C1, sha("a"))).toBeNull();
    expect(await w.store.documentsFor(A, C1)).toEqual([]);
    expect(await w.q("SELECT count(*)::int AS n FROM door_documents")).toEqual([{ n: 2 }]);
  });

  it("what a record of the firm leans on stays: an entry, a rejected one too, a question, a workpaper, the case file", async () => {
    const w = await world();
    const ids = Object.fromEntries(await Promise.all(["1", "2", "3", "4", "5", "6"].map(async (c) => [c, await w.send(c)] as const)));
    const p = await w.propose(ids["1"]!);
    await w.store.markDocumentUsed(A, ids["2"]!, "proposal" in p ? p.proposal.id : "");
    await w.store.saveQuestion(A, { clientId: C1, month: M, sha256: sha("3"), ask: "What was this for?", seen: "a receipt", askedBy: "ai", at: "2026-11-10T10:00:00Z" } as never);
    await w.q("INSERT INTO door_workpapers (workpaper_id, n, firm_id, client_id, month, body) VALUES ('wp', 9001, $1, $2, $3, $4)", [A, C1, M, JSON.stringify({ from: sha("4") })]);
    await w.q("INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ('m1', $1, $2, $3, 'wf', 'starting', now())", [A, C1, M]);
    await w.q("INSERT INTO case_records (record_id, seq, firm_id, matter_id, kind, source, origin, occurred_at, body, evidence, idempotency_key) VALUES ('r1', 9002, $1, 'm1', 'episode', 'door', 'observed', now(), '{}', $2, 'x')", [A, [ids["5"]]]);
    expect(await w.go()).toEqual({ sent: 6, kept: 5 });
    expect([...w.held.keys()]).toEqual(["1", "2", "3", "4", "5"].map((c) => keyOf(c)));
  });

  it("what somebody else sent too stays until their conversation goes as well", async () => {
    const w = await world();
    await w.send("a", "pat");
    await w.send("a", "kim");
    expect(await w.go("pat")).toEqual({ sent: 1, kept: 1 });
    expect(w.held.size).toBe(1);
    expect(await w.go("kim")).toEqual({ sent: 1, kept: 0 });
    expect(w.held.size).toBe(0);
    // Also when the other one sent it outside a conversation we have on the list.
    await w.send("a", "pat");
    await w.store.saveDocument(A, C1, { name: "a.jpg", mediaType: "image/jpeg", sha256: sha("a") }, "somebody");
    expect((await w.go("pat")).kept).toBe(1);
    // The same person in two months: the second one takes it.
    await w.send("b", "pat");
    await w.send("b", "pat", { month: "2026-12" });
    expect(await w.go("pat")).toEqual({ sent: 2, kept: 2 });
    expect(await w.go("pat", A, "2026-12")).toEqual({ sent: 1, kept: 0 });
    expect([...w.held.keys()]).toEqual([keyOf("a")]);
  });

  it("another firm's file of the same bytes, and one that came in no conversation, are never touched", async () => {
    const w = await world();
    await w.send("a");
    await w.send("a", "bea", { firm: B });
    w.held.set(keyOf("c"), "from before");
    await w.store.saveDocument(A, C1, { name: "c.jpg", mediaType: "image/jpeg", sha256: sha("c") }, "pat");
    await w.go();
    expect([...w.held.keys()]).toEqual([keyOf("a", B), keyOf("c")]);
    await expect(letFilesGo(w.records, w.bucket, A, chat("bea", B))).resolves.toEqual({ sent: 0, kept: 0 });
    expect(await w.store.receivedDocument(B, C1, sha("a"))).not.toBeNull();
    // Nor can a file be put on another firm's list.
    await expect(w.records.tx(A, (q) => q("SELECT conversation_file_sent($1, $2, $3)", [chat("bea", B), C1, sha("d")]))).rejects.toThrow(/row-level security/);
  });

  it("the store fails: nothing is said to be deleted, the run waits, and the next one finishes it once", async () => {
    const w = await world();
    await w.send("a");
    const run = await startRun(w.d.ownerPool, { firmId: A, stage: "conversation", askedBy: "founder", conversation: chat("pat") });
    let forgot = 0;
    const clear = () => clearCloud(cloudStepsOver((fn) => w.records.noFirm(fn)), { oldSavesEnd: async () => 0, evidence: w.bucket, filesOf: (f, c) => letFilesGo(w.records, w.bucket, f, c), coordinator: () => ({ conversations: async () => [], dropConversation: async () => undefined, forget: async () => ({ left: 0 }) }), conversation: () => ({ forget: async () => { forgot += 1; return { left: 0 }; } }) });
    w.state.failDelete = true;
    await clear();
    expect([w.held.size, forgot]).toEqual([1, 0]);
    expect(await w.store.receivedDocument(A, C1, sha("a"))).not.toBeNull();
    expect((await finishConversation(w.d.ownerPool, A, chat("pat"))).finished).toBe(false);
    w.state.failDelete = false;
    await clear();
    expect([w.held.size, forgot]).toEqual([0, 1]);
    expect(await w.q("SELECT store, action, before_count::int AS b, after_count::int AS a FROM deletion_steps WHERE run_id = $1 AND store NOT LIKE '%failed%' ORDER BY store", [run])).toEqual([{ store: "cloud", action: "deleted", b: 1, a: 0 }, { store: "cloud:conversation-files", action: "deleted", b: 1, a: 0 }]);
    expect((await finishConversation(w.d.ownerPool, A, chat("pat"))).finished).toBe(true);
  });

  it("an entry drafted while the file is being deleted is refused, and one drafted just before keeps the file", async () => {
    const w = await world();
    const id = await w.send("a");
    const late = postgresStore(w.other);
    let drafting: Promise<unknown> | undefined;
    // The file is on its way out: the entry waits for that, then hears that the document is gone.
    w.state.onDelete = async () => { drafting = w.propose(id, late).then(() => "saved", (e: Error) => e.message); await new Promise((r) => setTimeout(r, 300)); };
    await w.go();
    expect(await drafting).toMatch(/FILE_GONE/);
    expect(await w.q("SELECT count(*)::int AS n FROM door_proposals")).toEqual([{ n: 0 }]);
    w.state.onDelete = async () => undefined;
    // The other way round: the entry is saved but not finished yet when the deletion asks.
    const second = await w.send("b", "pat", { month: "2026-12" });
    let finish!: () => void;
    const held = new Promise<void>((r) => (finish = r));
    const saving = w.other.tx(A, async (q) => {
      await q("INSERT INTO door_proposals (proposal_id, n, firm_id, client_id, month, prepared_by, payload_hash, body) VALUES ('prop_x', 9100, $1, $2, $3, 'ai', 'h', $4::jsonb)", [A, C1, M, JSON.stringify({ entry: { evidenceIds: [second] } })]);
      await held;
    });
    await new Promise((r) => setTimeout(r, 200));
    const going = w.go("pat", A, "2026-12");
    await new Promise((r) => setTimeout(r, 200));
    finish();
    await saving;
    expect(await going).toEqual({ sent: 1, kept: 1 });
    expect(w.held.has(keyOf("b"))).toBe(true);
  });

  it("sent again after it was deleted, the file is there again and can back an entry", async () => {
    const w = await world();
    await w.send("a");
    await w.go();
    const again = await w.send("a");
    expect([...w.held.keys()]).toEqual([keyOf("a")]);
    expect((await w.store.receivedDocument(A, C1, sha("a")))?.documentId).toBeTruthy();
    expect((await w.propose(again)).status).toBe("created");
  });

  it("a file that can't be stored is on no list, and a leaving firm's is refused and its list goes with it", async () => {
    const w = await world();
    const broken = keepSentFile(w.records, { head: async () => null, put: async () => { throw new Error("R2 is not answering"); } } as unknown as R2Bucket);
    await expect(broken({ firmId: A, clientId: C1, conversation: chat("pat"), sha256: sha("a") }, new Uint8Array(1), "image/jpeg")).rejects.toThrow("R2");
    expect(await w.q("SELECT count(*)::int AS n FROM conversation_files")).toEqual([{ n: 0 }]);
    await w.send("b");
    await startRun(w.d.ownerPool, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    await expect(w.send("c")).rejects.toThrow("This firm is leaving. Nothing was kept.");
    await runStage(w.d.ownerPool, A, "content");
    expect(await w.q("SELECT count(*)::int AS n FROM conversation_files")).toEqual([{ n: 0 }]);
  });
});

// Assumed by Claude:
// - The stand-in for the bucket keeps and deletes by key as R2 does.
