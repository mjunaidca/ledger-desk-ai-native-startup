// Step 30: deletes a firm that leaves, one store at a time, as the founder's own script (scripts/delete-company.ts).
// Never run by the Worker: it needs the owner's connection, to step into firm_eraser.
//
// Fear F (the founder's, 21 December 2026): the deletion stops halfway and nobody knows what is left. So each store is
// cleared in its own transaction, and that transaction also writes the store's line in deletion_steps. A run that
// stops leaves every store either cleared and recorded, or untouched and not recorded. Running it again skips what
// is recorded and does the rest. The run is finished only when every store is checked, including what the Worker
// clears in Cloudflare, and the check finds nothing left.
import { conversationOfFirm } from "../month/ids";
import { type Action, actionFor, deleteOrder, NEVER_DELETED, type Stage } from "./plan";

type Row = Record<string, unknown>;
export interface Conn { query(text: string, params?: unknown[]): Promise<{ rows: Row[] }>; release(): void }
export interface Db { connect(): Promise<Conn> }

export interface RunAsk { firmId: string; stage: Stage | "conversation"; askedBy: string; exportGivenAt?: string; conversation?: string }
export interface Report { runId: string; stage: Stage; done: string[]; skipped: string[]; waiting: string[]; left: string[]; finished: boolean }

const ID = /^[A-Za-z0-9_-]{1,64}$/;
const quoted = (t: string) => `"${t.replace(/"/g, '""')}"`;
/** SQL true for a row that still holds what an erase removes. */
const notErased = (a: Exclude<Action, string>) =>
  `(${Object.entries(a.erase).map(([col, v]) => `${quoted(col)} IS DISTINCT FROM ${v}`).join(" OR ")})${a.except ? ` AND NOT (${a.except})` : ""}`;

/** One transaction as the eraser of one firm. */
async function asEraser<T>(db: Db, firmId: string, work: (c: Conn) => Promise<T>): Promise<T> {
  const c = await db.connect();
  try {
    await c.query("BEGIN");
    await c.query("SET LOCAL ROLE firm_eraser");
    await c.query("SELECT set_config('app.erasing', $1, true)", [firmId]);
    const out = await work(c);
    await c.query("COMMIT");
    return out;
  } catch (e) {
    await c.query("ROLLBACK").catch(() => undefined);
    throw e;
  } finally {
    c.release();
  }
}

/**
 * The transactions open in this database now, but our own. Each holds a lock on its own number, which any role may see. A save
 * that looked before the firm's run was recorded can only be in one of these: a later one is refused (firm_leaving).
 */
const openNow = async (c: Conn) => (await c.query(`SELECT l.virtualtransaction AS t FROM pg_locks l
    WHERE l.locktype = 'virtualxid' AND l.virtualxid = l.virtualtransaction AND l.granted AND l.pid <> pg_backend_pid()
      AND NOT EXISTS (SELECT 1 FROM pg_stat_activity a WHERE a.pid = l.pid AND a.datname <> current_database())`)).rows.map((r) => String(r.t));
/** Waits until every transaction that is open now has ended. Answers how many had not, in the time given. */
async function oldSavesEnd(db: Db, waitMs: number): Promise<number> {
  const c = await db.connect();
  try {
    let old = await openNow(c);
    for (const until = Date.now() + waitMs; old.length && Date.now() < until; ) {
      await new Promise((r) => setTimeout(r, 200));
      const now = new Set(await openNow(c));
      old = old.filter((t) => now.has(t));
    }
    return old.length;
  } finally {
    c.release();
  }
}

/** The firm's tables and how they point to each other, read from the database itself. */
async function shape(db: Db): Promise<{ tables: string[]; links: Array<{ from: string; to: string }> }> {
  const c = await db.connect();
  try {
    const tables = (await c.query(`SELECT c.relname AS t FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace
        WHERE s.nspname = 'public' AND c.relkind = 'r' AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname = 'firm_id' AND NOT a.attisdropped)`)).rows
      .map((r) => String(r.t)).filter((t) => !(NEVER_DELETED as readonly string[]).includes(t));
    const links = (await c.query(`SELECT a.relname AS "from", b.relname AS "to" FROM pg_constraint k JOIN pg_class a ON a.oid = k.conrelid JOIN pg_class b ON b.oid = k.confrelid
        WHERE k.contype = 'f' AND k.connamespace = 'public'::regnamespace`)).rows.map((r) => ({ from: String(r.from), to: String(r.to) }));
    return { tables, links };
  } finally {
    c.release();
  }
}

/** Starts the stage's run, or finds the one already started. */
export async function startRun(db: Db, ask: RunAsk): Promise<string> {
  if (!ID.test(ask.firmId)) throw new Error("A firm ID holds only letters, digits, - and _.");
  return asEraser(db, ask.firmId, async (c) => {
    if (ask.stage === "conversation" && !conversationOfFirm(ask.conversation ?? "", ask.firmId)) throw new Error("That conversation's name is not this firm's. Nothing was started.");
    const was = (await c.query("SELECT run_id FROM deletion_runs WHERE firm_id = $1 AND stage = $2 AND conversation IS NOT DISTINCT FROM $3", [ask.firmId, ask.stage, ask.conversation ?? null])).rows[0];
    if (was) return String(was.run_id);
    const id = crypto.randomUUID();
    await c.query("INSERT INTO deletion_runs (run_id, firm_id, stage, asked_by, export_given_at, conversation) VALUES ($1, $2, $3, $4, $5, $6)", [id, ask.firmId, ask.stage, ask.askedBy, ask.exportGivenAt ?? null, ask.conversation ?? null]);
    // Only now, with its run open, may the eraser see the firm's rows; a firm that isn't there undoes the run.
    if (ask.stage === "content" && !(await c.query("SELECT 1 FROM door_firms WHERE firm_id = $1", [ask.firmId])).rows[0]) throw new Error("No such firm. Nothing was started.");
    // A conversation's run opens no table, so the firm is not looked up; its name must be the firm's (above).
    return id;
  });
}

const stepsOf = async (c: Conn, runId: string) => new Map((await c.query("SELECT store, action, after_count FROM deletion_steps WHERE run_id = $1", [runId])).rows.map((r) => [String(r.store), r]));

/** A conversation's run: the Worker deletes its object; this finishes the run once the Worker has recorded that. */
export async function finishConversation(db: Db, firmId: string, conversation: string): Promise<{ runId: string; finished: boolean; cloud: string | null }> {
  return asEraser(db, firmId, async (c) => {
    const run = (await c.query("SELECT run_id FROM deletion_runs WHERE firm_id = $1 AND stage = 'conversation' AND conversation = $2", [firmId, conversation])).rows[0];
    if (!run) throw new Error("No run for that conversation. Start one first.");
    const runId = String(run.run_id);
    const steps = await stepsOf(c, runId);
    const cloud = steps.get("cloud");
    if (steps.has("finished")) return { runId, finished: true, cloud: String(cloud?.action) };
    if (!cloud || cloud.action === "could_not") return { runId, finished: false, cloud: cloud ? "could_not" : null };
    await c.query("INSERT INTO deletion_steps (run_id, firm_id, store, action, before_count, after_count, note) VALUES ($1, $2, 'finished', 'finished', 0, 0, 'the conversation''s object is empty')", [runId, firmId]);
    return { runId, finished: true, cloud: "deleted" };
  });
}

/**
 * Runs the stage: each table, then sign-in, then the check. `stopAfter` stops after that many stores, as a crash
 * would (the tests use it; the script never does). `waitMs` is how long the last check waits for saves still open.
 */
export async function runStage(db: Db, firmId: string, stage: Stage, opts: { stopAfter?: number; waitMs?: number } = {}): Promise<Report> {
  const run = await asEraser(db, firmId, async (c) => (await c.query("SELECT run_id FROM deletion_runs WHERE firm_id = $1 AND stage = $2 AND conversation IS NULL", [firmId, stage])).rows[0]);
  if (!run) throw new Error(`No ${stage} run for this firm. Start one first. Nothing was deleted.`);
  const runId = String(run.run_id);
  const report: Report = { runId, stage, done: [], skipped: [], waiting: [], left: [], finished: false };
  const { tables, links } = await shape(db);
  const order = deleteOrder(tables, links);
  let budget = opts.stopAfter ?? Infinity;

  const once = async (store: string, work: (c: Conn) => Promise<{ action: string; before: number; after: number; note?: string }>) => {
    if (budget <= 0) return false;
    const did = await asEraser(db, firmId, async (c) => {
      if ((await stepsOf(c, runId)).has(store)) return false; // recorded by an earlier try: never done twice
      const r = await work(c);
      await c.query("INSERT INTO deletion_steps (run_id, firm_id, store, action, before_count, after_count, note) VALUES ($1, $2, $3, $4, $5, $6, $7)", [runId, firmId, store, r.action, r.before, r.after, r.note ?? null]);
      return true;
    });
    if (did) { report.done.push(store); budget -= 1; } else report.skipped.push(store);
    return true;
  };
  const count = async (c: Conn, t: string, where = "") => Number((await c.query(`SELECT count(*)::bigint AS n FROM public.${quoted(t)} WHERE firm_id = $1 ${where}`, [firmId])).rows[0]!.n);

  // 1. The firm's tables. Erasing first (it needs the rows the deletes below remove nothing of), then deleting,
  // children before the tables they point to.
  const erasing = order.filter((t) => typeof actionFor(stage, t) === "object");
  for (const t of erasing) {
    const a = actionFor(stage, t) as Exclude<Action, string>;
    const cols = a.erase;
    const differs = notErased(a);
    if (!(await once(`db:${t}`, async (c) => {
      const before = await count(c, t, `AND (${differs})`);
      await c.query(`UPDATE public.${quoted(t)} SET ${Object.entries(cols).map(([col, v]) => `${quoted(col)} = ${v}`).join(", ")} WHERE firm_id = $1 AND (${differs})`, [firmId]);
      return { action: "erased", before, after: await count(c, t, `AND (${differs})`) };
    }))) return report;
  }
  if (stage === "content") {
    // One erasure record appended to each matter's case file: the history keeps its order and says what was erased.
    if (!(await once("db:case_records:erasure", async (c) => {
      const r = await c.query(`INSERT INTO case_records (record_id, seq, firm_id, matter_id, kind, source, origin, occurred_at, body, idempotency_key)
          SELECT 'erasure-' || m.matter_id, nextval('case_seq'), m.firm_id, m.matter_id, 'episode', 'door', 'observed', clock_timestamp(),
                 jsonb_build_object('erasure', jsonb_build_object('run', $2::text, 'stage', 'content', 'what', 'the content of every record of this matter')), 'erasure:' || $2::text
          FROM matters m WHERE m.firm_id = $1 RETURNING 1`, [firmId, runId]);
      return { action: "erased", before: 0, after: r.rows.length, note: "one erasure record appended to each matter" };
    }))) return report;
  }
  for (const t of order.filter((x) => actionFor(stage, x) === "delete")) {
    if (!(await once(`db:${t}`, async (c) => {
      const before = await count(c, t);
      await c.query(`DELETE FROM public.${quoted(t)} WHERE firm_id = $1`, [firmId]);
      return { action: "deleted", before, after: await count(c, t) };
    }))) return report;
  }

  // 2. Sign-in, through the one database function that may touch it (deletion_sign_in): the fixed statements live
  // there, with the rule that a person who also belongs to another firm keeps every way in to that firm.
  const CONTENT_SIGN_IN = ["auth:invitation", "auth:session", "auth:oauthConsent", "auth:oauthAccessToken", "auth:oauthRefreshToken", "auth:passkey", "auth:account"];
  const signIn = stage === "content"
    ? CONTENT_SIGN_IN
    : ["auth:reviewerCheck", "auth:user", "auth:member", "auth:organization"];
  for (const store of signIn) {
    if (!(await once(store, async (c) => {
      const n = Number((await c.query("SELECT deletion_sign_in($1) AS n", [store])).rows[0]!.n);
      return { action: "deleted", before: n, after: 0 };
    }))) return report;
  }

  // 2-. Before the sweeps and the check that may finish the run: a save let in before the deletion was asked for may still be
  // open, and its rows can't be seen until it ends. So it is waited for, and what it saved is swept below.
  const cleared = (await asEraser(db, firmId, (c) => stepsOf(c, runId))).get("cloud");
  const stillOpen = cleared && cleared.action !== "could_not" ? await oldSavesEnd(db, opts.waitMs ?? 60_000) : 0;
  if (stillOpen) report.waiting.push(`database: ${stillOpen} transaction(s) that were open before the last check have not ended, and may still save something. Run this again`);

  // 2a. The same for sign-in, in both stages: a person of two firms can still choose the leaving firm until the proof
  // stage removes it, and their session points at it again. The app refuses them; this clears the pointer. One line a run.
  const waysIn = async (c: Conn) => Number((await c.query("SELECT deletion_sign_in('check:content') AS n")).rows[0]!.n);
  if ((await asEraser(db, firmId, waysIn)) > 0) {
    const sweeps = await asEraser(db, firmId, async (c) => [...(await stepsOf(c, runId)).keys()].filter((k) => k.startsWith("auth:sweep:")).length);
    if (!(await once(`auth:sweep:${sweeps + 1}`, async (c) => {
      const before = await waysIn(c);
      for (const store of CONTENT_SIGN_IN) await c.query("SELECT deletion_sign_in($1)", [store]);
      return { action: "deleted", before, after: await waysIn(c), note: "ways in that came back after sign-in was cleared" };
    }))) return report;
  }

  // 2b. A sweep: anything that reached a store after it was cleared (a request admitted just before the deletion was
  // asked for) is cleared again, and recorded as its own line. After the run is asked for, the app can't write.
  const leftNow = await asEraser(db, firmId, async (c) => {
    let n = 0;
    for (const t of order) {
      const act = actionFor(stage, t);
      if (act === "keep") continue;
      n += act === "delete" ? await count(c, t) : await count(c, t, `AND (${notErased(act)})`);
    }
    return n;
  });
  if (leftNow > 0) {
    const sweeps = await asEraser(db, firmId, async (c) => [...(await stepsOf(c, runId)).keys()].filter((k) => k.startsWith("db:sweep:")).length);
    if (sweeps < 3) {
      await once(`db:sweep:${sweeps + 1}`, async (c) => {
        for (const t of order.filter((x) => typeof actionFor(stage, x) === "object")) {
          const act = actionFor(stage, t) as Exclude<Action, string>;
          await c.query(`UPDATE public.${quoted(t)} SET ${Object.entries(act.erase).map(([col, v]) => `${quoted(col)} = ${v}`).join(", ")} WHERE firm_id = $1 AND (${notErased(act)})`, [firmId]);
        }
        for (const t of order.filter((x) => actionFor(stage, x) === "delete")) await c.query(`DELETE FROM public.${quoted(t)} WHERE firm_id = $1`, [firmId]);
        return { action: "deleted", before: leftNow, after: 0, note: "rows that arrived after their store was cleared" };
      });
    }
  }

  // 3. The check: every table again, sign-in again, and what the Worker cleared in Cloudflare.
  const check = await asEraser(db, firmId, async (c) => {
    const left: string[] = [];
    for (const t of order) {
      const a = actionFor(stage, t);
      if (a === "keep") continue;
      const n = a === "delete" ? await count(c, t) : await count(c, t, `AND (${notErased(a)})`);
      if (n > 0) left.push(`${t}: ${n} row(s) ${a === "delete" ? "not deleted" : "not erased"}`);
    }
    const ways = Number((await c.query("SELECT deletion_sign_in('check:content') AS n")).rows[0]!.n);
    if (ways > 0) left.push(`sign-in: ${ways} way(s) in still there`);
    if (stage === "proof") {
      const there = Number((await c.query("SELECT deletion_sign_in('check:proof') AS n")).rows[0]!.n);
      if (there > 0) left.push(`sign-in: the firm or its members, ${there} row(s), still there`);
    }
    const steps = await stepsOf(c, runId);
    const cloud = steps.get("cloud");
    return { left, cloud };
  });
  report.left = check.left;
  if (!check.cloud) report.waiting.push("cloud: the Worker has not yet cleared the firm's files, objects and Workflows (it looks at each scheduled run: 03:00, 12:00 and 18:00 UTC)");
  if (check.cloud?.action === "could_not") report.waiting.push(`cloud: the Worker could not clear one store; see the lines starting "cloud:"`);
  if (check.left.length === 0 && cleared && cleared.action !== "could_not" && !stillOpen) {
    await once("finished", async () => ({ action: "finished", before: 0, after: 0, note: "every store checked: nothing left" }));
    report.finished = true;
  }
  return report;
}

// Assumed by Claude:
// - The eraser is asked for one firm at a time; the walls (test/cross-tenant/every-table.node.ts) stop it reaching another.
// - The wait for open saves counts every transaction in the database, whichever firm it is for: a lock does not say. The
//   product's own last seconds. Prepared transactions are not counted: nothing here makes one.
// - A person in two firms keeps their own sign-in; only their sessions in this firm end. In the proof stage their
//   membership of this firm is deleted and their user row stays.
// - Clearing sign-in again on a later run is safe: it only ends what points at the leaving firm, or belongs to people
//   of no other firm.
