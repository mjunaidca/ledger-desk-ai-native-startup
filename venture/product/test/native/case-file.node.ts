// Step 19, tests first: the case file in Postgres. The guards are in the database itself, so each
// is tested by going around the code with plain SQL. Failure tests 2, 9, 13 and 15 of the step's
// start review, and the outbox written in the same transaction as the change it announces.
// `src/ssor/postgres-case-file` and its tables do not exist yet: every test here fails until they do.
import { afterEach, describe, expect, it } from "vitest";
import type { ExportArrived, MonthKey, NewCaseRecord } from "../../src/month/contract";
import { startMonth } from "../../src/month/start";
import { postgresCaseFile } from "../../src/ssor/postgres-case-file";
import { CLIENT_1, FIRM_A, FIRM_B, MONTH, NOW, RULES } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});

const KEY: MonthKey = { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
const AT = NOW.toISOString();
const CASE_TABLES = ["matters", "matter_transitions", "case_records", "outbox", "web_events"];

async function opened() {
  const db = await freshLedger();
  open.push(db);
  const caseFile = postgresCaseFile(db.records);
  const { matter } = await caseFile.openMatter(KEY, AT);
  let n = 0;
  const record = (over: Partial<NewCaseRecord> = {}): NewCaseRecord => ({ matterId: matter.id, kind: "episode", source: "door", occurredAt: AT, body: { n }, idempotencyKey: `k-${n++}`, ...over });
  await caseFile.append(FIRM_A, record());
  return { db, caseFile, matter, record };
}

describe("failure test 15: the app's role cannot UPDATE or DELETE a case record", () => {
  it("an update, a delete or a truncate of case_records by the app's role is refused, and the rows are unchanged", async () => {
    const { db } = await opened();
    const before = await db.records.owner("SELECT record_id, body::text AS body FROM case_records ORDER BY seq");
    for (const text of ["UPDATE case_records SET body = '{}'::jsonb", "DELETE FROM case_records", "TRUNCATE case_records"]) {
      const r = await db.asAppOfFirm(text, [], FIRM_A);
      expect([text, r.ok]).toEqual([text, false]);
      expect([text, r.error].join(" ")).toContain("permission denied");
    }
    expect(await db.records.owner("SELECT record_id, body::text AS body FROM case_records ORDER BY seq")).toEqual(before);
  });

  it("the owner's update, delete or truncate of a case record is refused by the never-change rule itself", async () => {
    const { db } = await opened();
    for (const text of ["UPDATE case_records SET body = '{}'::jsonb", "DELETE FROM case_records", "TRUNCATE case_records"]) {
      const err = await db.records.owner(text).then(() => "changed", (e) => String((e as Error).message));
      expect([text, err.includes("IMMUTABLE")]).toEqual([text, true]);
    }
  });

  it("the app's role cannot delete a matter, or move it to another firm or client", async () => {
    const { db } = await opened();
    for (const text of ["DELETE FROM matters", "UPDATE matters SET firm_id = 'firm-b'", "UPDATE matters SET client_id = 'client-2'", "UPDATE matters SET month = '2026-12'"]) {
      const r = await db.asAppOfFirm(text, [], FIRM_A);
      // By the missing permission itself, so this still fails if only the never-change rule is left.
      expect([text, r.error]).toEqual([text, expect.stringContaining("permission denied")]);
    }
  });

  it("the app's role owns none of the case file's tables and cannot switch row-level security off", async () => {
    const { db } = await opened();
    const owned = await db.records.owner("SELECT tablename FROM pg_tables WHERE tablename = ANY($1) AND tableowner IN ('ledger_app', 'ledger_worker')", [CASE_TABLES]);
    expect(owned).toEqual([]);
    const r = await db.asAppOfFirm("ALTER TABLE case_records DISABLE ROW LEVEL SECURITY", [], FIRM_A);
    expect(r.ok).toBe(false);
  });

  it("row-level security is on and forced on every table of the case file", async () => {
    const { db } = await opened();
    const rows = await db.records.owner("SELECT relname, relrowsecurity, relforcerowsecurity FROM pg_class WHERE relname = ANY($1) ORDER BY relname", [CASE_TABLES]);
    expect(rows.map((r) => r.relname)).toEqual([...CASE_TABLES].sort());
    for (const r of rows) expect([r.relname, r.relrowsecurity, r.relforcerowsecurity]).toEqual([r.relname, true, true]);
  });
});

describe("the first wall: one firm's case file is invisible to another", () => {
  it("another firm's connection, or one with no firm set, sees no row in any table", async () => {
    const { db, caseFile } = await opened();
    await caseFile.setState(KEY, "started", AT);
    await db.asAppOfFirm("INSERT INTO web_events (event_id, firm_id, client_id, month, body_hash) VALUES ('evt-wall', $1, $2, $3, 'sha256:a')", [FIRM_A, CLIENT_1, MONTH], FIRM_A);
    for (const t of CASE_TABLES) {
      // Firm A sees its own row; without one, seeing nothing from firm B would prove nothing.
      expect([t, Number((await db.asAppOfFirm(`SELECT count(*)::int AS n FROM ${t}`, [], FIRM_A)).rows?.[0]?.n) > 0]).toEqual([t, true]);
      const other = await db.asAppOfFirm(`SELECT count(*)::int AS n FROM ${t}`, [], FIRM_B);
      const none = await db.asAppOfFirm(`SELECT count(*)::int AS n FROM ${t}`, []);
      expect([t, other.rows?.[0]?.n, none.rows?.[0]?.n]).toEqual([t, 0, 0]);
    }
  });

  it("a connection set to one firm cannot write a matter or a record for another", async () => {
    const { db, matter } = await opened();
    const forgedMatter = await db.asAppOfFirm("INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ('close:firm-a:client-9:2026-11', $1, 'client-9', '2026-11', 'close-x', 'starting', now())", [FIRM_A], FIRM_B);
    expect(forgedMatter.ok).toBe(false);
    expect(forgedMatter.error).toContain("row-level security");
    const forgedRecord = await db.asAppOfFirm("INSERT INTO case_records (record_id, seq, firm_id, matter_id, kind, source, origin, occurred_at, body, idempotency_key) VALUES ('rec_forged', 999999, $1, $2, 'episode', 'door', 'observed', now(), '{}'::jsonb, 'forged')", [FIRM_A, matter.id], FIRM_B);
    expect(forgedRecord.ok).toBe(false);
    expect(forgedRecord.error).toContain("row-level security");
  });

  it("the code path agrees: firm B's case file finds nothing of firm A's", async () => {
    const { caseFile, matter } = await opened();
    expect(await caseFile.matter({ ...KEY, firmId: FIRM_B })).toBeNull();
    expect(await caseFile.records(FIRM_B, matter.id)).toEqual([]);
    expect(await caseFile.outbox(FIRM_B)).toEqual([]);
  });
});

describe("failure tests 2 and 9: the row in Postgres is the lasting lock", () => {
  it("six starts of the same month at the same moment open it once, with one outbox row", async () => {
    const db = await freshLedger();
    open.push(db);
    const caseFile = postgresCaseFile(db.records);
    const results = await Promise.all(Array.from({ length: 6 }, () => caseFile.openMatter(KEY, AT)));
    expect(results.filter((r) => r.opened)).toHaveLength(1);
    expect(new Set(results.map((r) => r.matter.id)).size).toBe(1);
    expect(Number((await db.records.owner("SELECT count(*)::int AS n FROM matters"))[0]?.n)).toBe(1);
    expect(Number((await db.records.owner("SELECT count(*)::int AS n FROM outbox WHERE topic = 'month.started'"))[0]?.n)).toBe(1);
  });

  it("the same race thirty times over: a loser is always told 'already open', never given a database error", async () => {
    const db = await freshLedger();
    open.push(db);
    const caseFile = postgresCaseFile(db.records);
    for (let i = 0; i < 30; i++) {
      const key = { ...KEY, clientId: `client-race-${i}` };
      const results = await Promise.all(Array.from({ length: 4 }, () => caseFile.openMatter(key, AT)));
      expect(results.filter((r) => r.opened)).toHaveLength(1);
    }
    expect(Number((await db.records.owner("SELECT count(*)::int AS n FROM outbox"))[0]?.n)).toBe(30);
  });

  it("the same correction sent four times at once is one record, thirty times over", async () => {
    const { caseFile, record } = await opened();
    for (let i = 0; i < 30; i++) {
      const first = await caseFile.append(FIRM_A, record());
      const fix = record({ supersedes: first.id });
      const results = await Promise.all(Array.from({ length: 4 }, () => caseFile.append(FIRM_A, fix)));
      expect(new Set(results.map((r) => r.id)).size).toBe(1);
    }
  });

  it("the database itself refuses a second matter for the same firm, client and month, whatever the code does", async () => {
    const { db } = await opened();
    const r = await db.asAppOfFirm("INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ('close:other-id', $1, $2, $3, 'close-other', 'starting', now())", [FIRM_A, CLIENT_1, MONTH], FIRM_A);
    expect(r.ok).toBe(false);
    expect(r.error).toContain("duplicate key");
  });

  it("the matter is still there for a new case-file object over the same database (a restart, or the engine forgetting)", async () => {
    const { db, matter } = await opened();
    const again = postgresCaseFile(db.records);
    expect((await again.matter(KEY))?.id).toBe(matter.id);
    expect((await again.openMatter(KEY, AT)).opened).toBe(false);
  });
});

describe("the start of a month over Postgres, with the lock taken away (added in stage 3)", () => {
  it("six starts at once, twenty times over: one Workflow and one month each, and no start gets a database error", async () => {
    const db = await freshLedger();
    open.push(db);
    const ids: string[] = [];
    const deps = {
      mayStart: async () => ({ ok: true as const }),
      lock: async () => ({ granted: true }),
      caseFile: postgresCaseFile(db.records),
      createWorkflow: async (id: string) => (ids.includes(id) ? { created: false } : (ids.push(id), { created: true })),
      now: () => NOW,
    };
    for (let i = 0; i < 20; i++) await Promise.all(Array.from({ length: 6 }, () => startMonth(deps, { ...KEY, clientId: `client-start-${i}` })));
    expect(ids).toHaveLength(20);
    expect(await db.records.owner("SELECT count(*)::int AS n, max(step) AS s FROM matter_transitions")).toEqual([{ n: 20, s: 1 }]);
    expect(Number((await db.records.owner("SELECT count(*)::int AS n FROM outbox"))[0]?.n)).toBe(20);
  });
});

describe("the outbox is written in the same transaction as the change it announces", () => {
  it("opening a month writes the matter and its 'month.started' row together", async () => {
    const { db, matter } = await opened();
    const rows = await db.records.owner("SELECT topic, matter_id, sent_at FROM outbox");
    expect(rows).toEqual([{ topic: "month.started", matter_id: matter.id, sent_at: null }]);
  });

  it("when the matter cannot be written, no outbox row is left behind", async () => {
    const { db } = await opened();
    // A second matter for the same month is refused by the database; its announcement must go with it.
    await db.asAppOfFirm(
      "WITH m AS (INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ('close:dup', $1, $2, $3, 'close-dup', 'starting', now()) RETURNING matter_id) INSERT INTO outbox (outbox_id, firm_id, topic, matter_id) SELECT 'out_dup', $1, 'month.started', matter_id FROM m",
      [FIRM_A, CLIENT_1, MONTH],
      FIRM_A,
    );
    expect(Number((await db.records.owner("SELECT count(*)::int AS n FROM outbox"))[0]?.n)).toBe(1);
  });

  it("finishing a month writes 'month.finished' once, however many times the step runs", async () => {
    const { db, caseFile } = await opened();
    await caseFile.setState(KEY, "finished", AT);
    await caseFile.setState(KEY, "finished", AT);
    expect(Number((await db.records.owner("SELECT count(*)::int AS n FROM outbox WHERE topic = 'month.finished'"))[0]?.n)).toBe(1);
    expect((await caseFile.matter(KEY))?.state).toBe("finished");
  });

  it("the database refuses a second announcement of the same thing for one month", async () => {
    const { db, matter } = await opened();
    const r = await db.asAppOfFirm("INSERT INTO outbox (outbox_id, firm_id, topic, matter_id) VALUES ('out_twice', $1, 'month.started', $2)", [FIRM_A, matter.id], FIRM_A);
    expect(r.error).toContain("duplicate key");
  });

  it("an outbox row with no matter behind it is refused", async () => {
    const { db } = await opened();
    const r = await db.asAppOfFirm("INSERT INTO outbox (outbox_id, firm_id, topic, matter_id) VALUES ('out_orphan', $1, 'month.started', 'close:no-such-matter')", [FIRM_A], FIRM_A);
    expect(r.ok).toBe(false);
  });
});

describe("failure test 13 in the database: a correction is a new row; the old row is unchanged", () => {
  it("the superseded row is byte for byte what it was", async () => {
    const { db, caseFile, matter, record } = await opened();
    const first = await caseFile.append(FIRM_A, record({ kind: "claim", source: "document", body: { account: "10100", balance: "18550.40" } }));
    const before = await db.records.owner("SELECT * FROM case_records WHERE record_id = $1", [first.id]);
    const fixed = await caseFile.append(FIRM_A, record({ kind: "claim", source: "document", body: { account: "10100", balance: "18250.40" }, supersedes: first.id }));

    expect(await db.records.owner("SELECT * FROM case_records WHERE record_id = $1", [first.id])).toEqual(before);
    expect((await caseFile.standing(FIRM_A, matter.id)).map((r) => r.id)).not.toContain(first.id);
    expect((await caseFile.standing(FIRM_A, matter.id)).map((r) => r.id)).toContain(fixed.id);
  });

  it("the database refuses a correction that points at another matter's record or at nothing", async () => {
    const { db, matter } = await opened();
    const r = await db.asAppOfFirm("INSERT INTO case_records (record_id, seq, firm_id, matter_id, kind, source, origin, occurred_at, body, idempotency_key, supersedes) VALUES ('rec_x', 999998, $1, $2, 'claim', 'document', 'reported', now(), '{}'::jsonb, 'kx', 'rec_does_not_exist')", [FIRM_A, matter.id], FIRM_A);
    expect(r.ok).toBe(false);
  });
});

describe("a month's state is its last move, and some moves are final (added in stage 2)", () => {
  it("each move is a new row: the app's role cannot rewrite or remove one, and neither can the owner", async () => {
    const { db, caseFile } = await opened();
    await caseFile.setState(KEY, "started", AT);
    await caseFile.setState(KEY, "waiting_approval", AT);
    expect(await db.records.owner("SELECT step, from_state, to_state FROM matter_transitions ORDER BY step")).toEqual([
      { step: 1, from_state: "starting", to_state: "started" },
      { step: 2, from_state: "started", to_state: "waiting_approval" },
    ]);
    for (const text of ["UPDATE matter_transitions SET to_state = 'finished'", "DELETE FROM matter_transitions", "TRUNCATE matter_transitions"]) {
      expect([text, (await db.asAppOfFirm(text, [], FIRM_A)).error]).toEqual([text, expect.stringContaining("permission denied")]);
      const err = await db.records.owner(text).then(() => "changed", (e) => String((e as Error).message));
      expect([text, err.includes("IMMUTABLE")]).toEqual([text, true]);
    }
  });

  it.each(["finished", "expired", "rejected"] as const)("a %s month cannot be moved again, by the code or by plain SQL", async (final) => {
    const { db, caseFile, matter } = await opened();
    await caseFile.setState(KEY, final, AT);
    await expect(caseFile.setState(KEY, "waiting_approval", AT)).rejects.toThrow();
    const r = await db.asAppOfFirm("INSERT INTO matter_transitions (matter_id, step, firm_id, from_state, to_state, at) VALUES ($1, 2, $2, $3, 'started', now())", [matter.id, FIRM_A, final], FIRM_A);
    expect(r.ok).toBe(false);
    expect(r.error).toContain("FINAL");
    expect((await caseFile.matter(KEY))?.state).toBe(final);
  });

  it("no month goes back to 'starting', the one state that may be started again", async () => {
    const { db, caseFile, matter } = await opened();
    await caseFile.setState(KEY, "started", AT);
    await expect(caseFile.setState(KEY, "starting", AT)).rejects.toThrow();
    expect((await db.asAppOfFirm("INSERT INTO matter_transitions (matter_id, step, firm_id, from_state, to_state, at) VALUES ($1, 2, $2, 'started', 'starting', now())", [matter.id, FIRM_A], FIRM_A)).ok).toBe(false);
  });

  it("a move that skips a step, or names a state the month is not in, is refused by the database", async () => {
    const { db, caseFile, matter } = await opened();
    await caseFile.setState(KEY, "started", AT);
    const insert = "INSERT INTO matter_transitions (matter_id, step, firm_id, from_state, to_state, at) VALUES ($1, $2, $3, $4, 'waiting_approval', now())";
    expect((await db.asAppOfFirm(insert, [matter.id, 5, FIRM_A, "started"], FIRM_A)).ok).toBe(false);
    expect((await db.asAppOfFirm(insert, [matter.id, 2, FIRM_A, "waiting_signature"], FIRM_A)).ok).toBe(false);
  });

  it("six moves at the same moment leave one unbroken history", async () => {
    const { db, caseFile } = await opened();
    await Promise.all((["started", "waiting_answer", "waiting_approval", "waiting_signature", "stopped", "outcome_unknown"] as const).map((state) => caseFile.setState(KEY, state, AT)));
    const rows = await db.records.owner("SELECT step, from_state, to_state FROM matter_transitions ORDER BY step");
    expect(rows.map((r) => r.step)).toEqual([1, 2, 3, 4, 5, 6]);
    rows.forEach((r, i) => expect(r.from_state).toBe(i === 0 ? "starting" : rows[i - 1]?.to_state));
  });
});

describe("a move that must start from one state (added in stage 3)", () => {
  it("the start and a faster Workflow race thirty times: the month never ends up back at 'started'", async () => {
    const db = await freshLedger();
    open.push(db);
    const caseFile = postgresCaseFile(db.records);
    for (let i = 0; i < 30; i++) {
      const key = { ...KEY, clientId: `client-fast-${i}` };
      await caseFile.openMatter(key, AT);
      await Promise.all([caseFile.setState(key, "waiting_approval", AT), caseFile.setState(key, "started", AT, "starting")]);
      expect((await caseFile.matter(key))?.state).toBe("waiting_approval");
    }
  });
});

describe("what the app's role may not write for itself (added in stage 2)", () => {
  it("the time a record was written, and whether an outbox row was sent, are not the app's to set", async () => {
    const { db, matter } = await opened();
    const back = await db.asAppOfFirm("INSERT INTO case_records (record_id, seq, firm_id, matter_id, kind, source, origin, occurred_at, recorded_at, body, idempotency_key) VALUES ('rec_back', 999995, $1, $2, 'episode', 'door', 'observed', now(), '2020-01-01', '{}'::jsonb, 'kback')", [FIRM_A, matter.id], FIRM_A);
    expect(back.error).toContain("permission denied");
    const sent = await db.asAppOfFirm("INSERT INTO outbox (outbox_id, firm_id, topic, matter_id, sent_at) VALUES ('out_sent', $1, 'month.finished', $2, now())", [FIRM_A, matter.id], FIRM_A);
    expect(sent.error).toContain("permission denied");
  });

  it("a record that already has a correction cannot be given a second one", async () => {
    const { caseFile, matter, record } = await opened();
    const first = await caseFile.append(FIRM_A, record({ body: { balance: "1.00" } }));
    const tries = await Promise.allSettled([caseFile.append(FIRM_A, record({ body: { balance: "2.00" }, supersedes: first.id })), caseFile.append(FIRM_A, record({ body: { balance: "3.00" }, supersedes: first.id }))]);
    expect(tries.filter((t) => t.status === "fulfilled")).toHaveLength(1);
    expect((await caseFile.standing(FIRM_A, matter.id)).filter((r) => r.body.balance)).toHaveLength(1);
  });
});

describe("the origin and the decision's rules are checked by the database, not only by the code", () => {
  it("a row whose origin does not match its source is refused", async () => {
    const { db, matter } = await opened();
    const r = await db.asAppOfFirm("INSERT INTO case_records (record_id, seq, firm_id, matter_id, kind, source, origin, occurred_at, body, idempotency_key) VALUES ('rec_lie', 999997, $1, $2, 'claim', 'document', 'confirmed', now(), '{}'::jsonb, 'klie')", [FIRM_A, matter.id], FIRM_A);
    expect(r.ok).toBe(false);
  });

  it("a decision row with no rule IDs or no rulebook version is refused", async () => {
    const { db, matter } = await opened();
    const r = await db.asAppOfFirm("INSERT INTO case_records (record_id, seq, firm_id, matter_id, kind, source, origin, occurred_at, body, idempotency_key) VALUES ('rec_norule', 999996, $1, $2, 'decision', 'worker', 'inferred', now(), '{}'::jsonb, 'knorule')", [FIRM_A, matter.id], FIRM_A);
    expect(r.ok).toBe(false);
  });

  it("the same idempotency key twice in one matter is one row", async () => {
    const { db, caseFile, record } = await opened();
    const once = record({ body: { step: "read-books" } });
    const a = await caseFile.append(FIRM_A, once);
    const b = await caseFile.append(FIRM_A, once);
    expect(b.id).toBe(a.id);
    expect(Number((await db.records.owner("SELECT count(*)::int AS n FROM case_records WHERE idempotency_key = $1", [once.idempotencyKey]))[0]?.n)).toBe(1);
  });

  it("a decision is kept with its rule IDs and the rulebook build", async () => {
    const { db, caseFile, record } = await opened();
    const d = await caseFile.append(FIRM_A, record({ kind: "decision", source: "worker", body: { action: "post" }, ruleIds: ["C2.1"], rulebookVersion: RULES.version }));
    expect(await db.records.owner("SELECT rule_ids, rulebook_version FROM case_records WHERE record_id = $1", [d.id])).toEqual([{ rule_ids: ["C2.1"], rulebook_version: RULES.version }]);
  });
});

describe("a web event's ID is claimed once, in the database", () => {
  it("the same event ID inserted twice for a firm is refused the second time", async () => {
    const { db } = await opened();
    const insert = "INSERT INTO web_events (event_id, firm_id, client_id, month, body_hash) VALUES ('evt-1', $1, $2, $3, 'sha256:a')";
    expect((await db.asAppOfFirm(insert, [FIRM_A, CLIENT_1, MONTH], FIRM_A)).ok).toBe(true);
    const second = await db.asAppOfFirm(insert, [FIRM_A, CLIENT_1, MONTH], FIRM_A);
    expect(second.ok).toBe(false);
    expect(second.error).toContain("duplicate key");
  });

  const event = (over: Partial<ExportArrived> = {}): ExportArrived => ({ eventId: "evt-9", firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, exportRef: "exports/a.csv", ...over });

  it("the case file says new once, then the same, and says different for another body under that ID", async () => {
    const { caseFile } = await opened();
    expect(await caseFile.claimEvent(event(), "sha256:a")).toBe("new");
    expect(await caseFile.claimEvent(event(), "sha256:a")).toBe("same");
    expect(await caseFile.claimEvent(event(), "sha256:b")).toBe("different");
    expect(await caseFile.events(FIRM_A, CLIENT_1, MONTH)).toEqual(["evt-9"]);
  });

  it("ten copies at the same moment: one is new, nine are the same, and none gets a database error", async () => {
    const { caseFile } = await opened();
    const answers = await Promise.all(Array.from({ length: 10 }, () => caseFile.claimEvent(event(), "sha256:a")));
    expect(answers.filter((a) => a === "new")).toHaveLength(1);
    expect(answers.filter((a) => a === "same")).toHaveLength(9);
  });

  it("another firm's event with the same ID is its own, and neither firm sees the other's", async () => {
    const { caseFile } = await opened();
    expect(await caseFile.claimEvent(event(), "sha256:a")).toBe("new");
    expect(await caseFile.claimEvent(event({ firmId: FIRM_B }), "sha256:b")).toBe("new");
    expect(await caseFile.events(FIRM_B, CLIENT_1, MONTH)).toEqual(["evt-9"]);
    expect(await caseFile.events(FIRM_A, "client-2", MONTH)).toEqual([]);
  });

  it("the app's role cannot remove a claimed event ID to make room for a replay", async () => {
    const { db } = await opened();
    await db.asAppOfFirm("INSERT INTO web_events (event_id, firm_id, client_id, month, body_hash) VALUES ('evt-2', $1, $2, $3, 'sha256:a')", [FIRM_A, CLIENT_1, MONTH], FIRM_A);
    expect((await db.asAppOfFirm("DELETE FROM web_events", [], FIRM_A)).ok).toBe(false);
  });
});
