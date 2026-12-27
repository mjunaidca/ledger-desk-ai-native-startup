// Step 30: deleting a firm that leaves (src/deletion/), on a throwaway Postgres with every table filled for two
// made-up firms and the append-only guards switched on. Firm A leaves; firm B must not lose or change one row.
// The founder's fear F (21 December 2026): the deletion stops halfway and nobody knows what is left.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { clearCloud, cloudStepsOver } from "../../src/deletion/cloud";
import { filesOfStayingFirms, oldSavesEnd } from "../../src/deletion/open-saves";
import { finishConversation, runStage, startRun } from "../../src/deletion/delete-firm";
import { CONTENT_STAGE } from "../../src/deletion/plan";
import { fillEveryTable } from "./fill-every-table";
import { freshLedger } from "./harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
type Row = Record<string, unknown>;
const A = "xt-firm-a";
const B = "xt-firm-b";
const open: Array<Awaited<ReturnType<typeof freshLedger>>> = [];
afterEach(async () => {
  for (const [i, d] of open.splice(0).entries()) {
    await d.ownerPool.query(`DROP OWNED BY t_dw_${process.pid}_${i + 1}`).catch(() => undefined);
    await d.ownerPool.query(`DROP ROLE IF EXISTS t_dw_${process.pid}_${i + 1}`).catch(() => undefined);
    await d.close();
  }
});

async function world() {
  const d = await freshLedger();
  open.push(d);
  const q = (t: string, p?: unknown[]) => d.ownerPool.query(t, p).then((r: { rows: Row[] }) => r.rows);
  const worker = `t_dw_${process.pid}_${open.length}`;
  await setUpDatabase(q, read, {}, { worker, auth: `t_da_${process.pid}_${open.length}` });
  // The Worker's own login, made the way production's is.
  await q(`DROP ROLE IF EXISTS ${worker}`);
  for (const x of WORKER_ROLE_SQL) await q(x.replaceAll("ledger_worker", worker).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  expect(await fillEveryTable(q, [A, B], { rows: 2 })).toEqual([]);
  // Sign-in: its copying triggers would write door rows that are filled already, so they are off while it is filled.
  await q(`ALTER TABLE "organization" DISABLE TRIGGER USER`);
  await q(`ALTER TABLE "member" DISABLE TRIGGER USER`);
  // Sign-in: each firm, its people, and one person (u-both) who belongs to both firms.
  for (const f of [A, B]) await q(`INSERT INTO "organization" (id, name, slug, "createdAt") VALUES ($1, $1, $1, now())`, [f]);
  for (const u of ["u-a1", "u-a2", "u-b1", "u-both"]) {
    await q(`INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ($1, $1, $1 || '@example.test', true, now(), now())`, [u]);
    await q(`INSERT INTO "account" (id, "accountId", "providerId", "userId", "createdAt", "updatedAt") VALUES ($1, $1, 'credential', $1, now(), now())`, [u]);
    await q(`INSERT INTO "session" (id, "expiresAt", token, "createdAt", "updatedAt", "userId") VALUES ($1, now() + interval '1 day', $1, now(), now(), $2)`, [`s-${u}`, u]);
  }
  for (const [u, f] of [["u-a1", A], ["u-a2", A], ["u-both", A], ["u-b1", B], ["u-both", B]]) await q(`INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $3, 'reviewer', now())`, [`m-${u}-${f}`, f, u]);
  // u-both was last in firm A, and gave an AI app its yes for each firm.
  await q(`UPDATE "session" SET "activeOrganizationId" = $1 WHERE id = 's-u-both'`, [A]);
  await q(`INSERT INTO "oauthClient" (id, "clientId", "redirectUris", "createdAt", "updatedAt") VALUES ('app-1', 'app-1', '[]', now(), now())`);
  for (const f of [A, B]) await q(`INSERT INTO "oauthConsent" (id, "clientId", "userId", "referenceId", scopes, "createdAt", "updatedAt") VALUES ($1, 'app-1', 'u-both', $2, '[]', now(), now())`, [`yes-${f}`, f]);
  await q(`INSERT INTO "invitation" (id, "organizationId", email, role, status, "expiresAt", "createdAt", "inviterId") VALUES ('inv-a', $1, 'someone@example.test', 'preparer', 'pending', now() + interval '1 day', now(), 'u-a1')`, [A]);
  // The guards are on from here, as in production.
  for (const r of await q(`SELECT c.relname AS t FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace WHERE s.nspname = 'public' AND c.relkind = 'r'`)) await q(`ALTER TABLE public."${String(r.t)}" ENABLE TRIGGER USER`);
  return { d, q, db: d.ownerPool };
}

/** Every row of one firm, table by table, as text: firm B's must be the same before and after. */
async function snapshot(q: (t: string, p?: unknown[]) => Promise<Row[]>, firm: string) {
  const out: Record<string, string> = {};
  for (const r of await q(`SELECT c.relname AS t FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace WHERE s.nspname = 'public' AND c.relkind = 'r' AND c.relname NOT LIKE 'deletion_%' AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname = 'firm_id')`)) {
    const t = String(r.t);
    out[t] = JSON.stringify(await q(`SELECT * FROM public."${t}" WHERE firm_id = $1 ORDER BY 1, 2`, [firm]));
  }
  out.signIn = JSON.stringify(await q(`SELECT (SELECT json_agg(m ORDER BY id) FROM "member" m WHERE "organizationId" = $1) AS m, (SELECT json_agg(u ORDER BY id) FROM "user" u WHERE id IN (SELECT "userId" FROM "member" WHERE "organizationId" = $1)) AS u, (SELECT json_agg(a ORDER BY id) FROM "account" a WHERE "userId" IN (SELECT "userId" FROM "member" WHERE "organizationId" = $1)) AS a`, [firm]));
  return out;
}
const rows = async (q: (t: string, p?: unknown[]) => Promise<Row[]>, t: string, firm = A) => Number((await q(`SELECT count(*)::int AS n FROM public."${t}" WHERE firm_id = $1`, [firm]))[0]!.n);
/** What the Worker does after clearing Cloudflare: one line, through its one function. */
const workerCleared = (q: (t: string, p?: unknown[]) => Promise<Row[]>, runId: string) => q("SELECT deletion_cloud_done($1, 'cloud', 'deleted', 3, 0, 'made-up: files, objects and Workflows')", [runId]);
/** Moves the content stage's finish 31 days back: the 30 days count from the day the content stage finished. */
const backdate = async (q: (t: string, p?: unknown[]) => Promise<Row[]>, runId: string) => {
  await q("ALTER TABLE deletion_steps DISABLE TRIGGER deletion_steps_no_change");
  await q("UPDATE deletion_steps SET done_at = done_at - interval '31 days' WHERE run_id = $1 AND store = 'finished'", [runId]);
  await q("ALTER TABLE deletion_steps ENABLE TRIGGER deletion_steps_no_change");
};

describe("deleting a firm: the content stage", () => {
  it("needs the firm's export first, and a firm that exists", async () => {
    const { db } = await world();
    await expect(startRun(db, { firmId: A, stage: "content", askedBy: "founder" })).rejects.toThrow(/content_needs_export/);
    await expect(startRun(db, { firmId: "xt-no-such", stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22" })).rejects.toThrow(/No such firm/);
  });

  it("deletes the clients' data, erases what the approvals keep, appends an erasure record, and leaves firm B exactly as it was", async () => {
    const { q, db } = await world();
    const bBefore = await snapshot(q, B);
    const matters = await rows(q, "matters");
    const run = await startRun(db, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    const first = await runStage(db, A, "content");
    // Cloudflare is the Worker's part: until it has cleared that, the run is not finished, and says so.
    expect(first.finished).toBe(false);
    expect(first.waiting).toHaveLength(1);
    expect(first.left).toEqual([]);
    for (const [t, a] of Object.entries(CONTENT_STAGE)) {
      if (a === "delete") expect(await rows(q, t), t).toBe(0);
      if (a === "keep") expect(await rows(q, t), t).toBeGreaterThan(0);
    }
    // The case file keeps its shape: every record still there, its words gone, and one erasure record per matter.
    const recs = await q("SELECT body, record_id FROM case_records WHERE firm_id = $1", [A]);
    expect(recs.filter((r: Row) => JSON.stringify(r.body).includes("Bluefin"))).toEqual([]);
    expect(recs.filter((r: Row) => String(r.record_id).startsWith("erasure-"))).toHaveLength(matters);
    expect(JSON.stringify(await q("SELECT * FROM door_proposals WHERE firm_id = $1", [A]))).not.toContain("Bluefin");
    // Sign-in: nobody can sign in to firm A; the person in both firms keeps their sign-in for firm B.
    expect(await q(`SELECT "userId" FROM "account" ORDER BY 1`)).toEqual([{ userId: "u-b1" }, { userId: "u-both" }]);
    expect(await q(`SELECT count(*)::int AS n FROM "invitation" WHERE "organizationId" = $1`, [A])).toEqual([{ n: 0 }]);
    // u-both keeps their session, no longer pointing at firm A, and their app's yes for firm B only.
    expect(await q(`SELECT id, "activeOrganizationId" FROM "session" ORDER BY 1`)).toEqual([{ id: "s-u-b1", activeOrganizationId: null }, { id: "s-u-both", activeOrganizationId: null }]);
    expect(await q(`SELECT id FROM "oauthConsent" ORDER BY 1`)).toEqual([{ id: `yes-${B}` }]);
    expect(await snapshot(q, B)).toEqual(bBefore);

    await workerCleared(q, run);
    const second = await runStage(db, A, "content");
    expect(second.finished).toBe(true);
    // Each store was done once: the second pass only checked.
    expect(second.done).toEqual(["finished"]);
    const lineage = await q("SELECT store, action, before_count, after_count FROM deletion_steps WHERE run_id = $1 ORDER BY done_at, store", [run]);
    expect(lineage.filter((l: Row) => l.action === "deleted" && String(l.store).startsWith("db:")).every((l: Row) => Number(l.after_count) === 0)).toBe(true);
    expect(lineage.map((l: Row) => l.store)).toContain("cloud");
    expect(lineage.at(-1)).toMatchObject({ store: "finished", action: "finished" });
  });

  it("fear F: stopped after five stores, it leaves each one done and recorded or untouched, and the next run finishes the rest", async () => {
    const { q, db } = await world();
    const run = await startRun(db, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    const cut = await runStage(db, A, "content", { stopAfter: 5 });
    expect(cut.done).toHaveLength(5);
    expect(cut.finished).toBe(false);
    const recorded = (await q("SELECT store, after_count FROM deletion_steps WHERE run_id = $1", [run]));
    expect(recorded).toHaveLength(5);
    // What the record says is what the tables show: each recorded store has nothing left.
    for (const r of recorded) {
      const t = String(r.store).replace(/^db:/, "");
      if (CONTENT_STAGE[t] === "delete") expect(await rows(q, t), t).toBe(0);
    }
    await workerCleared(q, run);
    const rest = await runStage(db, A, "content");
    expect(rest.skipped.slice(0, 5).sort()).toEqual(recorded.map((r: Row) => String(r.store)).sort());
    expect(rest.finished).toBe(true);
    // No store has two lines: the primary key would refuse it, and the count shows none was tried.
    expect(await q("SELECT store, count(*)::int AS n FROM deletion_steps WHERE run_id = $1 GROUP BY store HAVING count(*) > 1", [run])).toEqual([]);
  });
});

describe("the guards still hold for everyone else", () => {
  it("the Worker can't change the case file, can't become the eraser, and can record only a Cloudflare store", async () => {
    const { q, db, d } = await world();
    const run = await startRun(db, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    const worker = `t_dw_${process.pid}_${open.length}`;
    /** Signed in as the Worker's own login; `asApp` first steps into ledger_app, as every Worker transaction does. */
    const asWorker = async (sql: string, p: unknown[] = [], asApp = false) => {
      const c = await d.ownerPool.connect();
      try {
        await c.query("BEGIN");
        await c.query(`SET LOCAL SESSION AUTHORIZATION ${worker}`);
        if (asApp) await c.query("SET LOCAL ROLE ledger_app");
        await c.query("SELECT set_config('app.firm_id', $1, true), set_config('app.erasing', $1, true)", [A]);
        return await c.query(sql, p).then(() => "done", (e: Error) => e.message);
      } finally { await c.query("ROLLBACK"); c.release(); }
    };
    expect(await asWorker("DELETE FROM case_records WHERE firm_id = $1", [A])).toMatch(/permission denied/);
    for (const t of ["case_records", "door_approvals", "door_documents"]) expect(await asWorker(`DELETE FROM ${t} WHERE firm_id = $1`, [A], true), t).toMatch(/permission denied/);
    expect(await asWorker("UPDATE case_records SET body = '{}' WHERE firm_id = $1", [A], true)).toMatch(/permission denied/);
    expect(await asWorker("SET LOCAL ROLE firm_eraser")).toMatch(/permission denied/);
    expect(await asWorker("SET LOCAL ROLE firm_eraser", [], true)).toMatch(/permission denied/);
    expect(await asWorker("SELECT deletion_cloud_done($1, 'db:door_documents', 'deleted', 0, 0, null)", [run], true)).toMatch(/NOT_CLOUD/);
    expect(await asWorker("SELECT deletion_cloud_done($1, 'cloud', 'deleted', 0, 0, null)", [run], true)).toBe("done");
    void q;
  });

  it("the eraser itself is refused for a firm with no open run, for TRUNCATE, and once the run is finished", async () => {
    const { q, db } = await world();
    const asEraser = async (firm: string, sql: string) => {
      const c = await db.connect();
      try {
        await c.query("BEGIN");
        await c.query("SET LOCAL ROLE firm_eraser");
        await c.query("SELECT set_config('app.erasing', $1, true)", [firm]);
        return await c.query(sql, [firm]).then(() => "done", (e: Error) => e.message);
      } finally { await c.query("ROLLBACK"); c.release(); }
    };
    // With no run open for the firm, the eraser sees none of its rows, and has no right on sign-in at all.
    expect(await asEraser(B, "WITH d AS (DELETE FROM case_records WHERE firm_id = $1 RETURNING 1) SELECT CASE WHEN count(*) > 0 THEN 1/(count(*) - count(*)) END FROM d")).toBe("done");
    expect(await asEraser(B, "WITH d AS (DELETE FROM door_approvals WHERE firm_id = $1 RETURNING 1) SELECT CASE WHEN count(*) > 0 THEN 1/(count(*) - count(*)) END FROM d")).toBe("done");
    expect(await asEraser(B, `DELETE FROM "organization" WHERE id = $1`)).toMatch(/permission denied/);
    expect(await asEraser(B, "SELECT deletion_sign_in('auth:organization') WHERE $1::text IS NOT NULL")).toMatch(/NO_OPEN_RUN/);
    // Single sign-on's provider is deleted by step 47's own part of the function, which has a check of its own.
    expect(await asEraser(B, "SELECT deletion_sign_in('auth:ssoProvider') WHERE $1::text IS NOT NULL")).toMatch(/NO_OPEN_RUN/);
    const run = await startRun(db, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    expect(await asEraser(A, "TRUNCATE case_records")).not.toBe("done");
    // The second wall, under the table policies: with runs open for both firms, erasing A opens no guard of B's.
    // Proved on the function itself, because the policies already stop the eraser before any trigger runs.
    await startRun(db, { firmId: B, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    const opens = async (firm: string) => {
      const c = await db.connect();
      try {
        await c.query("BEGIN");
        await c.query("SET LOCAL ROLE firm_eraser");
        await c.query("SELECT set_config('app.erasing', $1, true)", [A]);
        return (await c.query("SELECT erasing_this($1) AS yes", [firm])).rows[0]!.yes as boolean;
      } finally { await c.query("ROLLBACK"); c.release(); }
    };
    expect(await opens(B)).toBe(false);
    expect(await opens(A)).toBe(true);
    await workerCleared(q, run);
    expect((await runStage(db, A, "content")).finished).toBe(true);
    expect(await asEraser(A, "WITH d AS (DELETE FROM door_approvals WHERE firm_id = $1 RETURNING 1) SELECT CASE WHEN count(*) > 0 THEN 1/(count(*) - count(*)) END FROM d")).toBe("done");
    expect(await asEraser(A, "SELECT deletion_sign_in('auth:organization') WHERE $1::text IS NOT NULL")).toMatch(/NO_OPEN_RUN/);
    // The record of the deletion is never changed, by anyone.
    expect(await q("DELETE FROM deletion_steps WHERE run_id = $1", [run]).then(() => "done", (e: Error) => e.message)).toMatch(/IMMUTABLE/);
  });
});

describe("deleting one conversation", () => {
  it("opens no table to the eraser, names only the firm's own conversation, and finishes once the Worker has cleared it", async () => {
    const { q, db } = await world();
    const name = `chat:${A}:u-a1:c1:2026-11:web`;
    await expect(startRun(db, { firmId: A, stage: "conversation", askedBy: "founder", conversation: `chat:${B}:u-b1:c1:2026-11:web` })).rejects.toThrow(/not this firm's/);
    const run = await startRun(db, { firmId: A, stage: "conversation", askedBy: "founder", conversation: name });
    expect(await startRun(db, { firmId: A, stage: "conversation", askedBy: "founder", conversation: name })).toBe(run);
    const c = await db.connect();
    try {
      await c.query("BEGIN");
      await c.query("SET LOCAL ROLE firm_eraser");
      await c.query("SELECT set_config('app.erasing', $1, true)", [A]);
      expect(await c.query("DELETE FROM case_records WHERE firm_id = $1", [A]).then((r: { rowCount: number | null }) => r.rowCount, (e: Error) => e.message)).toBe(0);
    } finally { await c.query("ROLLBACK"); c.release(); }
    expect(await finishConversation(db, A, name)).toEqual({ runId: run, finished: false, cloud: null });
    await workerCleared(q, run);
    expect(await finishConversation(db, A, name)).toEqual({ runId: run, finished: true, cloud: "deleted" });
  });
});

describe("a save that was under way when the firm's deletion was asked for", () => {
  it("lands after its table was cleared: the next run clears it, records it as its own line, and only then finishes", async () => {
    const { q, db, d } = await world();
    const who = String((await q("SELECT user_id FROM door_members WHERE firm_id = $1 ORDER BY user_id LIMIT 1", [A]))[0]!.user_id);
    await q("UPDATE door_members SET roles = '{owner}', kind = 'human' WHERE firm_id = $1 AND user_id = $2", [A, who]);
    const saving = await d.ownerPool.connect();
    let run: string;
    try {
      await saving.query("BEGIN");
      await saving.query(`SET LOCAL SESSION AUTHORIZATION t_dw_${process.pid}_${open.length}`);
      await saving.query("SET LOCAL ROLE ledger_app");
      await saving.query("SELECT set_config('app.firm_id', $1, true)", [A]);
      await saving.query("SELECT skill_write($1, 'late-rules', NULL, $2::jsonb)", [who, JSON.stringify({ "SKILL.md": "made-up words" })]);
      run = await startRun(db, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
      expect((await runStage(db, A, "content")).finished).toBe(false);
      await saving.query("COMMIT");
    } finally { saving.release(); }
    expect(await rows(q, "firm_skills")).toBe(1);
    await workerCleared(q, run);
    const next = await runStage(db, A, "content");
    expect(next.done).toEqual(["db:sweep:1", "finished"]);
    expect(await rows(q, "firm_skills")).toBe(0);
  });
});

describe("a save still open when the last check is made (Codex)", () => {
  async function openSave() {
    const w = await world();
    const who = String((await w.q("SELECT user_id FROM door_members WHERE firm_id = $1 ORDER BY user_id LIMIT 1", [A]))[0]!.user_id);
    await w.q("UPDATE door_members SET roles = '{owner}', kind = 'human' WHERE firm_id = $1 AND user_id = $2", [A, who]);
    const saving = await w.d.ownerPool.connect();
    await saving.query("BEGIN");
    await saving.query(`SET LOCAL SESSION AUTHORIZATION t_dw_${process.pid}_${open.length}`);
    await saving.query("SET LOCAL ROLE ledger_app");
    await saving.query("SELECT set_config('app.firm_id', $1, true)", [A]);
    await saving.query("SELECT skill_write($1, 'late-rules', NULL, $2::jsonb)", [who, JSON.stringify({ "SKILL.md": "made-up words" })]);
    const run = await startRun(w.db, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    await runStage(w.db, A, "content");
    await workerCleared(w.q, run);
    return { ...w, saving };
  }
  it("the last check waits for it, clears what it saved, and only then finishes", async () => {
    const { q, db, saving } = await openSave();
    const last = runStage(db, A, "content");
    await new Promise((r) => setTimeout(r, 1500));
    await saving.query("COMMIT");
    saving.release();
    const r = await last;
    expect(await rows(q, "firm_skills")).toBe(0);
    expect(r).toMatchObject({ finished: true, done: ["db:sweep:1", "finished"] });
  });
  it("one that does not end in time: the run is not finished and says why; the next run clears it", async () => {
    const { q, db, saving } = await openSave();
    const r = await runStage(db, A, "content", { waitMs: 300 });
    expect(r.finished).toBe(false);
    expect(r.waiting).toEqual([expect.stringMatching(/^database: 1 transaction/)]);
    expect(await q("SELECT 1 FROM deletion_steps WHERE store = 'finished'")).toEqual([]);
    await saving.query("COMMIT");
    saving.release();
    expect((await runStage(db, A, "content")).finished).toBe(true);
    expect(await rows(q, "firm_skills")).toBe(0);
  });
});

describe("a file on its way in when the firm's deletion is asked for (Codex)", () => {
  async function arriving() {
    const { q, db, d } = await world();
    const records = recordsOver(d.connectionStringFor(`t_dw_${process.pid}_${open.length}`));
    const clearing = recordsOver(d.connectionStringFor(`t_dw_${process.pid}_${open.length}`));
    const held = new Set<string>();
    let land!: () => void;
    const storing = new Promise<void>((r) => (land = r));
    let begun!: () => void;
    const started = new Promise<void>((r) => (begun = r));
    const bucket = { head: async () => null, get: async () => null, put: async (k: string) => { begun(); await storing; held.add(k); return {}; }, list: async ({ prefix = "" }: R2ListOptions) => ({ objects: [...held].filter((k) => k.startsWith(prefix)).map((key) => ({ key })), truncated: false }), delete: async (k: string[]) => { for (const x of k) held.delete(x); } } as unknown as R2Bucket;
    const files = filesOfStayingFirms(records, bucket);
    const none = { conversations: async () => [], dropConversation: async () => undefined, forget: async () => ({ left: 0 }) };
    const clear = (waitMs = 60_000) => clearCloud(cloudStepsOver((fn) => clearing.noFirm(fn)), { oldSavesEnd: () => clearing.noFirm((x) => oldSavesEnd(x, waitMs)), evidence: bucket, workflow: { get: async () => { throw new Error("instance.not_found"); } }, filesOf: async () => ({ sent: 0, kept: 0 }), coordinator: () => none, conversation: () => none });
    const ask = () => startRun(db, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    return { q, db, files, held, land, started, clear, ask, close: async () => { await records.close(); await clearing.close(); } };
  }
  const KEY = (firm: string) => `evidence/${firm}/c1/documents/${"a".repeat(64)}`;
  it("is waited for and deleted; the next one is refused, and another firm's is kept", async () => {
    const w = await arriving();
    try {
      const writing = w.files.put(KEY(A), "made-up words");
      await w.started;
      await w.ask();
      const cleared = w.clear();
      await new Promise((r) => setTimeout(r, 800));
      w.land();
      await writing;
      await cleared;
      expect([...w.held]).toEqual([]);
      await expect(w.files.put(KEY(A), "made-up words")).rejects.toThrow(/leaving/);
      await w.files.put(KEY(B), "made-up words");
      expect([...w.held]).toEqual([KEY(B)]);
      expect((await runStage(w.db, A, "content")).finished).toBe(true);
    } finally { await w.close(); }
  });
  it("one that takes too long: the files are not called cleared, and the deletion does not finish until the next time", async () => {
    const w = await arriving();
    try {
      const writing = w.files.put(KEY(A), "made-up words");
      await w.started;
      await w.ask();
      await w.clear(300);
      expect((await runStage(w.db, A, "content")).finished).toBe(false);
      w.land();
      await writing;
      await w.clear();
      expect([...w.held]).toEqual([]);
      expect((await runStage(w.db, A, "content")).finished).toBe(true);
    } finally { await w.close(); }
  });
  it("a name outside a firm's evidence folder is not written", async () => {
    const w = await arriving();
    try { await expect(w.files.put(`elsewhere/${A}/c1/${"a".repeat(64)}`, "x")).rejects.toThrow(/not the name of a kept file/); } finally { await w.close(); }
  });
});

describe("a person of two firms who chooses the leaving firm again after sign-in was cleared", () => {
  // Found on production, 22 December 2026: two sessions pointed at the firm again, and every later run said "Not finished".
  const chooseAgain = (q: (t: string, p?: unknown[]) => Promise<Row[]>) => q(`UPDATE "session" SET "activeOrganizationId" = $1 WHERE id = 's-u-both'`, [A]);
  const sessions = (q: (t: string, p?: unknown[]) => Promise<Row[]>) => q(`SELECT id, "activeOrganizationId" FROM "session" ORDER BY 1`);
  const unpointed = [{ id: "s-u-b1", activeOrganizationId: null }, { id: "s-u-both", activeOrganizationId: null }];

  it("content stage: the next run clears it, records it as its own line, and finishes", async () => {
    const { q, db } = await world();
    const run = await startRun(db, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    await runStage(db, A, "content");
    await workerCleared(q, run);
    const bBefore = await snapshot(q, B);
    await chooseAgain(q);
    const next = await runStage(db, A, "content");
    expect(next.left).toEqual([]);
    expect(next.finished).toBe(true);
    expect(next.done).toEqual(["auth:sweep:1", "finished"]);
    expect(await sessions(q)).toEqual(unpointed);
    expect(await q("SELECT action, before_count, after_count FROM deletion_steps WHERE run_id = $1 AND store = 'auth:sweep:1'", [run])).toMatchObject([{ action: "deleted", before_count: expect.anything(), after_count: expect.anything() }]);
    expect(await snapshot(q, B)).toEqual(bBefore);
  });

  it("proof stage: a firm chosen during the 30 days does not stop the last stage", async () => {
    const { q, db } = await world();
    const content = await startRun(db, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    await workerCleared(q, content);
    expect((await runStage(db, A, "content")).finished).toBe(true);
    await backdate(q, content);
    await chooseAgain(q);
    const proof = await startRun(db, { firmId: A, stage: "proof", askedBy: "founder" });
    await workerCleared(q, proof);
    const r = await runStage(db, A, "proof");
    expect(r.left).toEqual([]);
    expect(r.finished).toBe(true);
    expect(await sessions(q)).toEqual(unpointed);
  });
});

describe("deleting a firm: the proof stage, 30 days later", () => {
  it("is refused before the 30 days, then deletes every row left, the firm and its people who belong nowhere else", async () => {
    const { q, db } = await world();
    const bBefore = await snapshot(q, B);
    const content = await startRun(db, { firmId: A, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
    await workerCleared(q, content);
    expect((await runStage(db, A, "content")).finished).toBe(true);
    await expect(startRun(db, { firmId: A, stage: "proof", askedBy: "founder" })).rejects.toThrow(/TOO_EARLY/);
    await backdate(q, content);
    const proof = await startRun(db, { firmId: A, stage: "proof", askedBy: "founder" });
    await workerCleared(q, proof);
    const r = await runStage(db, A, "proof");
    expect(r.left).toEqual([]);
    expect(r.finished).toBe(true);
    for (const t of Object.keys(CONTENT_STAGE)) expect(await rows(q, t), t).toBe(0);
    expect(await q(`SELECT id FROM "organization" ORDER BY 1`)).toEqual([{ id: B }]);
    expect(await q(`SELECT id FROM "user" ORDER BY 1`)).toEqual([{ id: "u-b1" }, { id: "u-both" }]);
    expect(await snapshot(q, B)).toEqual(bBefore);
    // The record of both stages stays: firm A's ID, stores, counts and times, and none of its data.
    const kept = await q("SELECT r.stage, count(s.*)::int AS steps FROM deletion_runs r JOIN deletion_steps s USING (run_id) WHERE r.firm_id = $1 GROUP BY r.stage ORDER BY 1", [A]);
    expect(kept.map((k: Row) => k.stage)).toEqual(["content", "proof"]);
    expect(JSON.stringify(await q("SELECT * FROM deletion_steps WHERE firm_id = $1", [A]))).not.toContain("Bluefin");
  });
});

// Assumed by Claude:
// - Moving a run's date back 31 days (with its guard off for that one statement) stands in for waiting 30 days.
