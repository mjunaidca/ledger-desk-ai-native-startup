// The coordinator: one Durable Object per firm, named `firm:<firmId>`. It holds the three things
// that must be decided in one place: the lock on a month while it is being started, the firm's
// budget for the calendar month, and the stop switch. Each is one step in this object's own SQLite,
// with nothing awaited between the check and the write, so two callers cannot both pass.
//
// The lock is short. What stops a month from ever starting twice is the month's row in the case
// file; the lock only keeps two starts from working on it at the same moment.
//
// It also does each month's work when that month's Workflow asks (work.ts), because the made-up books
// and the stand-in records live here. Each client's books are opened by the adapter its settings name.
// Until sign-in exists (step 20), only tests load a firm.
import type { Hook } from "../mcp/webhooks";
import { conversationOfFirm } from "./ids";
import { addressOf, type ReadyHook } from "../platform/webhook";
import type { Position } from "../mcp/events";
import { applyChange, draftKey, type Mark, type Marks } from "../needs/drafts";
import type { ApprovalRequest } from "../tools/index";
import { DurableObject } from "cloudflare:workers";
import { paidEntries } from "../billing/gate";
import { billingOn, mayBill } from "../billing/in-worker";
import { recordsOver } from "../db/records-connection";
import { withQuickbooks } from "../dsor/adapters/quickbooks/in-worker";
import { recordsStore } from "../platform/postgres-api-keys";
import { nativeLedgerAdapter } from "../dsor/adapters";
import { correctionsOn } from "../dsor/correction";
import { createDoorAndSettler } from "../dsor/door";
import type { BooksRef, LedgerPort } from "../dsor/types";
import { fingerprintOf } from "../dsor/money";
import type { DoorStore } from "../dsor/store";
import { admittedRules } from "../rules/admitted";
import { briefOrNull, memoryCaseFile } from "../ssor/case-file";
import { postgresCaseFile } from "../ssor/postgres-case-file";
import type { DevWorld } from "../worker/contract";
import { openStandIn, type StandIn } from "../worker/dev-world";
import { DEFAULT_BUDGET_USD, fromMicros, toMicros } from "./budget";
import { checkFirm, LOOK_BACK_MS, SETTLED_MS, statusOf, type WaitingEntry } from "./check";
import type { Announcement, CaseFile, Coordinator, PressMarks, EventAnswer, ExportArrived, MatterState, MonthBrief, MonthKey, MonthPages, MonthView, MonthWorld, Notice, ResumeAnswer, SharedAnswer, Told, WorkInput, WorkStep } from "./contract";
import { matterIdFor, workflowIdFor } from "./ids";
import { hasRole, may } from "../auth/roles";
import { eventFrom, signedBy } from "./events";
import { monthBefore } from "./schedule";
import { eventOf, type MonthLink, MonthLinks } from "./links";
import { MonthDesk } from "./work";
import { keepMonth } from "../learning/experience";
import { suggesterIn } from "../learning/in-worker";
import { cleaner } from "../privacy/clean";
import { filterFrom, hasFilter } from "../privacy/filter";
import { realFirmWorld } from "./real-firm";
import { jobOutcomes } from "../usage/outcome";
import { writeUsage } from "../usage/postgres-usage";
import { type AssignAsk, controlPlane } from "../platform/control-plane";
import { coordinatorPlaneStore, type Refusal } from "../platform/coordinator-store";
import { DEFINITIONS } from "../platform/definitions";
import type { Assignment, Decision, Lifecycle, Place } from "../platform/types";
import { companyDefinitions, companyDesk, isOurFirm } from "../operations/in-worker";
import { CUT_OFF } from "../operations/notes";
import { checkOurs, type Facts, factsFrom, type Ours } from "../operations/ours";
import type { Answer, Answered, Case, Filed, Taken } from "../operations/case";
import { runDesk } from "../operations/look";
import type { OperationsDesk } from "../operations/desk";
import { type CallRow, isSampleClient, logJob, microsToDecimal, monthJobId, type MonthSignedRow, type UsageBatch, type UsageIn } from "../usage/usage";
import { inSpan, recordSpan } from "../trace/span";

/** What the month says when a real client is not set up to run (stage 8b). */
const NOT_READY = {
  no_firm: "This firm has no records yet.",
  no_client: "This firm has no such client.",
  no_reviewer: "This client has no reviewer assigned, so nobody could approve or sign its month.",
  no_ai_preparer: "This client needs exactly one AI preparer assigned before its month can run.",
} as const;

/** Longer than a start takes; short enough that a start that died does not hold the month up. */
const LOCK_MS = 60_000;

type Row = Record<string, SqlStorageValue>;
/** What the month's worker may ask of the made-up books. Posting is not on the list. */
const WORKER_MAY: ReadonlySet<string> = new Set(["trialBalance", "ledgerLines", "agingList", "attachDocument"]);

/** Steps that give out, read or close a link. None may run beside a link being followed. */
const A_DAY_MS = 24 * 60 * 60 * 1000;
const ONE_AT_A_TIME: ReadonlySet<WorkStep> = new Set(["open-approval", "read-approval", "open-signature", "read-signature", "end-month"]);

export class FirmCoordinator extends DurableObject<Env> implements Coordinator {
  private standInFile: ReturnType<typeof memoryCaseFile> | undefined;
  private standInWorld: StandIn | undefined;
  private links: MonthLinks;
  /** Step 29: this firm's worker states, assignments and refusals (src/platform/). */
  private planeStore: ReturnType<typeof coordinatorPlaneStore>;
  /** Posts under way, by month: a second request for the same month joins the first instead of racing it. */
  private posting = new Map<string, Promise<Told>>();
  private queue: Promise<unknown> = Promise.resolve();
  /** Test-only: how the next post's step dies, and the call that makes it die. */
  private crash: "step" | "object" | "before-landing" | undefined;
  private die: (() => void) | undefined;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    sql.exec("CREATE TABLE IF NOT EXISTS locks (client_id TEXT, month TEXT, holder TEXT NOT NULL, until INTEGER NOT NULL, PRIMARY KEY (client_id, month))");
    // Every pull of the switch is kept, with who pulled it. The last row is where it stands.
    sql.exec("CREATE TABLE IF NOT EXISTS switch (n INTEGER PRIMARY KEY AUTOINCREMENT, stopped INTEGER NOT NULL, by TEXT NOT NULL, at INTEGER NOT NULL)");
    // Millionths of a dollar, as text: larger than JavaScript's safe whole numbers would allow in time.
    sql.exec("CREATE TABLE IF NOT EXISTS spending (month TEXT PRIMARY KEY, micros TEXT NOT NULL, refused INTEGER NOT NULL DEFAULT 0)");
    // What the firm has been told, by the announcement's own ID, so one that is delivered twice is listed once.
    sql.exec("CREATE TABLE IF NOT EXISTS notices (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, topic TEXT NOT NULL, client_id TEXT NOT NULL, month TEXT NOT NULL, at INTEGER NOT NULL, about TEXT)");
    // Entries a check saw waiting with nobody asked, and when it first did. Gone again once they are asked about.
    sql.exec("CREATE TABLE IF NOT EXISTS seen_waiting (entry_id TEXT PRIMARY KEY, since INTEGER NOT NULL)");
    // Step 25: the firm's usage rows. This object is the only writer in the Worker: a model call's row is kept in the
    // same step as its charge, so the budget and the rows never disagree here. Without a database these tables are the
    // usage rows; with one they are also its outbox, and `sent` says what has reached Postgres.
    sql.exec("CREATE TABLE IF NOT EXISTS usage_jobs (correlation_id TEXT PRIMARY KEY, row TEXT NOT NULL, sent INTEGER NOT NULL DEFAULT 0)");
    sql.exec("CREATE TABLE IF NOT EXISTS usage_calls (call_id TEXT PRIMARY KEY, row TEXT NOT NULL, sent INTEGER NOT NULL DEFAULT 0)");
    sql.exec("CREATE TABLE IF NOT EXISTS usage_entries (correlation_id TEXT NOT NULL, proposal_id TEXT NOT NULL, client_id TEXT NOT NULL, month TEXT NOT NULL, sent INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (correlation_id, proposal_id))");
    // Step 25 (the founder's Day 7, 19 December 2026): when each entry was proposed. Added to an object made before it.
    try {
      sql.exec("ALTER TABLE usage_entries ADD COLUMN proposed_at TEXT");
    } catch (e) {
      if (!/duplicate column/i.test(String((e as Error)?.message))) throw e;
    }
    sql.exec("CREATE TABLE IF NOT EXISTS usage_outcomes (outcome_key TEXT PRIMARY KEY, row TEXT NOT NULL, sent INTEGER NOT NULL DEFAULT 0)");
    // Activation (the founder's rule, 19 December 2026): each client month signed, once.
    sql.exec("CREATE TABLE IF NOT EXISTS usage_signed (client_id TEXT NOT NULL, month TEXT NOT NULL, row TEXT NOT NULL, sent INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (client_id, month))");
    this.links = new MonthLinks(sql);
    this.planeStore = coordinatorPlaneStore(sql, (firmId) => this.own(firmId));
  }

  // ----- who this object is -----

  private firmId(): string {
    const name = this.ctx.id.name ?? "";
    if (!name.startsWith("firm:")) throw new Error("This coordinator was not opened by a firm's name.");
    return name.slice("firm:".length);
  }
  private own(firmId: string): void {
    if (firmId !== this.firmId()) throw new Error("This coordinator belongs to another firm.");
  }
  /** Step 22: a reviewer's marks on the month screen, kept here under the person's key. The firm is this object's own. */
  async draftGet(firmId: string, userId: string, clientId: string, month: string): Promise<Marks> {
    this.own(firmId);
    return this.ctx.storage.kv.get<Marks>(draftKey(userId, clientId, month)) ?? {};
  }
  /** Read, change and write with no await between: one step in this object, so two screens never erase each other's marks. */
  async draftChange(firmId: string, userId: string, clientId: string, month: string, change: Record<string, Mark | null>, waiting: string[]): Promise<Marks> {
    this.own(firmId);
    const key = draftKey(userId, clientId, month);
    const next = applyChange(this.ctx.storage.kv.get<Marks>(key) ?? {}, change, waiting);
    this.ctx.storage.kv.put(key, next);
    return next;
  }
  // ----- Step 23: webhook subscriptions for the firm's people, kept in the firm's own object -----
  async hookPut(firmId: string, hook: Hook): Promise<void> {
    this.own(firmId);
    this.ctx.storage.kv.put(`hook:${hook.id}`, hook);
  }
  async hookGet(firmId: string, id: string): Promise<Hook | null> {
    this.own(firmId);
    return this.ctx.storage.kv.get<Hook>(`hook:${id}`) ?? null;
  }
  async hookDrop(firmId: string, id: string): Promise<void> {
    this.own(firmId);
    this.ctx.storage.kv.delete(`hook:${id}`);
  }
  async hookAdvance(firmId: string, id: string, from: unknown, to: unknown): Promise<boolean> {
    this.own(firmId);
    // One call at a time in this object, so the read and the write below cannot interleave with another.
    const now = this.ctx.storage.kv.get<Hook>(`hook:${id}`);
    if (!now || JSON.stringify(now.after ?? null) !== JSON.stringify(from ?? null)) return false;
    this.ctx.storage.kv.put(`hook:${id}`, { ...now, after: to });
    return true;
  }
  /** Step 24 (F-15): read and write with no await between, so of two rounds asking at once one gets it. */
  async hookClaim(firmId: string, id: string, holder: string, now: number, until: number): Promise<boolean> {
    this.own(firmId);
    const held = this.ctx.storage.kv.get<{ holder: string; until: number }>(`hookheld:${id}`);
    if (held && held.holder !== holder && held.until > now) return false;
    this.ctx.storage.kv.put(`hookheld:${id}`, { holder, until });
    return true;
  }
  async hookRelease(firmId: string, id: string, holder: string): Promise<void> {
    this.own(firmId);
    if (this.ctx.storage.kv.get<{ holder: string }>(`hookheld:${id}`)?.holder === holder) this.ctx.storage.kv.delete(`hookheld:${id}`);
  }
  async hookList(firmId: string): Promise<Hook[]> {
    this.own(firmId);
    return [...this.ctx.storage.kv.list<Hook>({ prefix: "hook:" })].map(([, h]) => h);
  }
  // ----- Step 29: the firm's own software: webhook addresses for close.ready, and each key's calls this minute -----
  /** Step 45: looked for and kept with nothing awaited between, so the same address sent twice at once is kept once. */
  async readyPut(firmId: string, hook: ReadyHook): Promise<boolean> {
    this.own(firmId);
    if (this.readyAll().some((h) => h.id !== hook.id && addressOf(h) === addressOf(hook))) return false;
    this.ctx.storage.kv.put(`${hook.tells ? "readysign" : "ready"}:${hook.id}`, hook);
    return true;
  }
  async readyList(firmId: string): Promise<ReadyHook[]> {
    this.own(firmId);
    return this.readyAll();
  }
  private readyAll(): ReadyHook[] {
    // Step 45: an accountant's address has a key of its own, which the release before this one never reads. Going back a
    // release then tells it nothing, instead of every client's months.
    return ["ready:", "readysign:"].flatMap((prefix) => [...this.ctx.storage.kv.list<ReadyHook>({ prefix })].map(([, h]) => h));
  }
  async readyDrop(firmId: string, id: string): Promise<void> {
    this.own(firmId);
    this.ctx.storage.kv.delete(`ready:${id}`);
    this.ctx.storage.kv.delete(`readysign:${id}`);
  }
  async readyAdvance(firmId: string, id: string, from: Position | null, to: Position, sent: string[]): Promise<boolean> {
    this.own(firmId);
    const key = this.ctx.storage.kv.get(`readysign:${id}`) ? `readysign:${id}` : `ready:${id}`;
    const now = this.ctx.storage.kv.get<ReadyHook>(key);
    if (!now || JSON.stringify(now.after ?? null) !== JSON.stringify(from ?? null)) return false;
    this.ctx.storage.kv.put(key, { ...now, after: to, sent });
    return true;
  }
  // ----- Step 30: the firm's conversations, so that a firm that leaves can have every one deleted -----
  /** A conversation of this firm, by its object's name. Kept once; noted before the conversation is first used. */
  async noteConversation(firmId: string, name: string): Promise<void> {
    this.own(firmId);
    if (!conversationOfFirm(name, firmId)) throw new Error("A conversation is noted only under its own firm's name.");
    this.ctx.storage.kv.put(`conversation:${name}`, 1);
  }
  /** A conversation deleted on its own (scripts/delete-conversation.ts): taken off the list once its object is empty. */
  async dropConversation(firmId: string, name: string): Promise<void> {
    this.own(firmId);
    this.ctx.storage.kv.delete(`conversation:${name}`);
  }
  async conversations(firmId: string): Promise<string[]> {
    this.own(firmId);
    return [...this.ctx.storage.kv.list({ prefix: "conversation:" })].map(([k]) => k.slice("conversation:".length));
  }
  /**
   * Deletes everything this object keeps for its firm: locks, the switch, spending, links, usage waiting to be sent,
   * webhook addresses, assignments, drafts and the list of conversations. Answers how much is left, which must be 0.
   * Called only by the deletion of a firm (src/deletion/cloud.ts), after the firm's own deletion run started.
   */
  async forget(firmId: string): Promise<{ left: number }> {
    this.own(firmId);
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
    const tables = this.ctx.storage.sql.exec<{ n: number }>("SELECT count(*) AS n FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\' AND name NOT LIKE 'sqlite\\_%' ESCAPE '\\'").one().n;
    return { left: Number(tables) + [...this.ctx.storage.kv.list()].length };
  }
  /** Counts one call of a key in this minute. One row for each key, so nothing piles up. */
  async countKeyCall(firmId: string, keyId: string, minute: number): Promise<number> {
    this.own(firmId);
    const was = this.ctx.storage.kv.get<{ minute: number; calls: number }>(`keycalls:${keyId}`);
    const calls = was?.minute === minute ? was.calls + 1 : 1;
    this.ctx.storage.kv.put(`keycalls:${keyId}`, { minute, calls });
    return calls;
  }
  private world(): MonthWorld | undefined {
    return this.ctx.storage.kv.get<MonthWorld>("world");
  }
  private now(): number {
    return this.ctx.storage.kv.get<number>("clock") ?? Date.now();
  }

  /** The firm's people and clients, from the database when it is bound and from the loaded set-up otherwise. */
  private async firm<T>(read: (s: Pick<DoorStore, "member" | "memberFor" | "client" | "closeDays" | "assigned">, firmId: string) => Promise<T>): Promise<T> {
    const url = this.env.RECORDS_DB?.connectionString;
    if (url) {
      const sql = recordsOver(url);
      try {
        return await read(recordsStore(sql), this.firmId());
      } finally {
        await sql.close();
      }
    }
    const seed = this.world()?.firm;
    return read(
      {
        member: async (_f, userId) => seed?.members.find((m) => m.userId === userId) ?? null,
        memberFor: async (_f, userId, clientId) => (seed?.assignments.some((x) => x.userId === userId && x.clientId === clientId) ? (seed.members.find((m) => m.userId === userId) ?? null) : null),
        client: async (_f, clientId) => (seed?.clients.find((c) => c.clientId === clientId) ?? null) as Awaited<ReturnType<DoorStore["client"]>>,
        closeDays: async () => (seed?.clients ?? []).flatMap(({ clientId, closeDay }) => (closeDay === undefined ? [] : [{ clientId, closeDay }])),
        assigned: async (_f, userId, clientId) => Boolean(seed?.assignments.some((x) => x.userId === userId && x.clientId === clientId)),
      },
      this.firmId(),
    );
  }

  // ----- the lock -----

  async acquire(clientId: string, month: string, holder: string) {
    if (!(await this.firm((s, f) => s.client(f, clientId)))) throw new Error("This firm has no such client.");
    const now = this.now();
    const sql = this.ctx.storage.sql;
    const held = sql.exec<Row>("SELECT holder FROM locks WHERE client_id = ? AND month = ? AND until > ?", clientId, month, now).toArray()[0];
    if (held && held.holder !== holder) return { granted: false, holder: String(held.holder) };
    sql.exec("INSERT INTO locks (client_id, month, holder, until) VALUES (?, ?, ?, ?) ON CONFLICT (client_id, month) DO UPDATE SET holder = excluded.holder, until = excluded.until", clientId, month, holder, now + LOCK_MS);
    return { granted: true, holder };
  }
  async release(clientId: string, month: string, holder: string) {
    this.ctx.storage.sql.exec("DELETE FROM locks WHERE client_id = ? AND month = ? AND holder = ?", clientId, month, holder);
  }

  // ----- the stop switch -----

  private stopped(): boolean {
    return Boolean(this.ctx.storage.sql.exec<Row>("SELECT stopped FROM switch ORDER BY n DESC LIMIT 1").toArray()[0]?.stopped);
  }
  /** The role is read from the firm's records, never taken from the caller. */
  private async person(userId: string) {
    const m = await this.firm((s, f) => s.member(f, userId));
    if (m?.kind !== "human") throw new Error("Only a person of this firm can use the stop switch.");
    return m;
  }
  private pull(stopped: boolean, by: string) {
    this.ctx.storage.sql.exec("INSERT INTO switch (stopped, by, at) VALUES (?, ?, ?)", stopped ? 1 : 0, by, this.now());
  }
  async stop(by: string) {
    await this.person(by);
    this.pull(true, by);
  }
  async resume(by: string) {
    if (!hasRole((await this.person(by)).roles, "reviewer")) throw new Error("Only a reviewer can let the firm's work go on.");
    this.pull(false, by);
  }

  // ----- step 29: the control plane (src/platform/control-plane.ts) -----

  private plane() {
    return controlPlane(this.planeStore, [...DEFINITIONS, ...(this.oursNow ? companyDefinitions(this.env, this.firmId()) : [])]);
  }
  /**
   * Pauses the worker, or only its month work, lets it go on, or retires it. As with the stop switch: whoever may stop
   * the firm's work may pause; only a reviewer lets it go on; only the owner retires, and that is final.
   */
  async setWorker(by: string, state: Lifecycle, place: Place | null, worker = "close"): Promise<Decision> {
    const m = await this.firm((s, f) => s.member(f, by));
    if (m?.kind !== "human") return { allow: false, reason: "Only a person of this firm can pause the worker or let it go on." };
    const { roles } = m;
    const allowed = state === "suspended" ? may(roles, "stop_switch_on") : state === "active" ? hasRole(roles, "reviewer") : hasRole(roles, "owner");
    if (!allowed) return { allow: false, reason: state === "active" ? "Only a reviewer can let the worker go on." : state === "retired" ? "Only the firm's owner can retire the worker." : "Your role cannot pause the worker." };
    if (isOurFirm(this.env, this.firmId())) await this.ours();
    const d = this.plane().setState(this.firmId(), worker, state, place);
    if (d.allow) this.planeStore.log(worker, place, state, by, this.now());
    return d;
  }
  /** The worker's state in this firm: as a whole, and in each of its two places. */
  async workerStates(): Promise<{ worker: Lifecycle; chat: Lifecycle; month: Lifecycle }> {
    const at = (place: Place | null) => this.planeStore.state(this.firmId(), "close", place);
    return { worker: at(null), chat: at("chat"), month: at("month") };
  }
  /** Gives one piece of work to the worker, once for each ID. The firm is this object's own. */
  async assignWork(firmId: string, ask: AssignAsk): Promise<{ ok: true; assignment: Assignment } | { ok: false; reason: string }> {
    this.own(firmId);
    return this.plane().assign(firmId, ask);
  }
  /** Asked before each tool: is this still this firm's work, exactly as given, and is the worker still active? */
  async mayAct(a: Assignment): Promise<Decision> {
    if (a.firmId !== this.firmId()) return { allow: false, reason: "this work belongs to another firm" };
    const given = this.planeStore.assignment(a.firmId, a.id);
    if (!given || JSON.stringify(given) !== JSON.stringify(a)) return { allow: false, reason: "this work was not given out by this firm" };
    const now = this.plane().mayRun(given, { firmId: this.firmId() });
    // The AI alone in a month works on its starter's word. A model run can last minutes, so the starter is asked about again.
    if (!now.allow || given.place !== "month" || !given.clientId || !given.month) return now;
    const key = { firmId: given.firmId, clientId: given.clientId, month: given.month };
    if (!(await this.atDesk(key, (desk) => desk.starterMayStill()))) return { allow: false, reason: "the person who started this month can no longer do that in this firm" };
    // The worker may have been paused while the starter was looked up, so that question is asked last.
    return this.plane().mayRun(given, { firmId: this.firmId() });
  }
  async refuseAction(a: Assignment, action: string, reason: string): Promise<void> {
    this.own(a.firmId);
    this.planeStore.refuse({ at: new Date(this.now()).toISOString(), correlationId: a.correlationId, worker: a.worker, version: a.version, place: a.place, action, reason });
  }
  async refusals(): Promise<Refusal[]> {
    return this.planeStore.refusals();
  }
  async assignmentsGiven(): Promise<Assignment[]> {
    return this.planeStore.given();
  }
  // ----- step 46: our own company's workers, in our own firm's object only (src/operations/) -----

  /** The last answer of ours(). False until it was asked, so the platform knows no worker of ours before that. */
  private oursNow = false;
  /** Is this firm really our own? Asked before every use of the desk. The setting alone never opens it (src/operations/ours.ts).
   *  With `late`, a yes of the last day counts while the check can't be made: only so that reminders go on. Nobody sees the desk on it. */
  private async ours(late = false): Promise<Ours> {
    const [firmId, kv] = [this.firmId(), this.ctx.storage.kv];
    if (!isOurFirm(this.env, firmId)) return (this.oursNow = false), { ok: false, why: "no_setting" };
    let r: Ours;
    try {
      r = await checkOurs(firmId, await this.ourFacts(firmId), this.env.EVIDENCE);
      if (r.ok) kv.put("operations:ours", this.now());
      else kv.delete("operations:ours");
    } catch {
      // The database or the store is down.
      r = late && this.now() - (kv.get<number>("operations:ours") ?? -Infinity) < 24 * 60 * 60_000 ? { ok: true } : { ok: false, why: "not_checked" };
    }
    this.oursNow = r.ok;
    return r;
  }
  private async ourFacts(firmId: string): Promise<Facts> {
    const url = this.env.RECORDS_DB?.connectionString;
    if (!url) {
      const seed = this.world()?.firm;
      return seed ? { marked: seed.rehearsal === true, clients: seed.clients.length } : null;
    }
    const sql = recordsOver(url);
    try {
      return await factsFrom(sql, firmId);
    } finally {
      await sql.close();
    }
  }
  /** For the page, and with `late` for the scheduled check. */
  async operationOurs(firmId: string, late = false): Promise<Ours> {
    this.own(firmId);
    return this.ours(late);
  }
  private async openDesk(firmId: string, late = false): Promise<OperationsDesk> {
    this.own(firmId);
    if (!(await this.ours(late)).ok) throw new Error("This firm has no company workers.");
    return this.desk(firmId);
  }
  /** Only through openDesk. */
  private desk(firmId: string): OperationsDesk {
    return companyDesk(this.env, firmId, {
      sql: this.ctx.storage.sql,
      together: (change) => this.ctx.storage.transactionSync(change),
      now: () => this.now(),
      assign: (ask) => this.plane().assign(firmId, ask),
      assignment: (id) => this.planeStore.assignment(firmId, id),
      mayAct: (a) => (this.stopped() ? { allow: false, reason: "the firm's work is stopped" } : this.plane().mayRun(a, { firmId })),
      refused: (a, action, reason) => this.planeStore.refuse({ at: new Date(this.now()).toISOString(), correlationId: a.correlationId, worker: a.worker, version: a.version, place: a.place, action, reason }),
      // The assistant's one power, and its end when a person has answered. Neither touches a worker of a customer's firm.
      pause: (worker) => this.planeStore.state(firmId, worker, "operation") === "active" && this.setOperation(worker, "suspended", "assistant"),
      goOn: (worker, by) => void this.setOperation(worker, "active", by),
    });
  }
  private setOperation(worker: string, state: Lifecycle, by: string): boolean {
    const d = this.plane().setState(this.firmId(), worker, state, "operation");
    if (d.allow) this.planeStore.log(worker, "operation", state, by, this.now());
    return d.allow;
  }
  /** Runs one thing at the desk, and wakes this object when the next deadline comes, also when that one thing failed. */
  private async atOperations<T>(firmId: string, use: (desk: OperationsDesk) => T | Promise<T>, late = false): Promise<T> {
    const desk = await this.openDesk(firmId, late);
    try {
      return await use(desk);
    } finally {
      const next = desk.next();
      if (next !== null) await this.ctx.storage.setAlarm(Date.now() + Math.max(1_000, next - this.now()));
    }
  }
  /** One item and the worker's answer to it. Called by our own code only: no route leads here. */
  async operationTake(firmId: string, worker: string, item: string, answer: string): Promise<Taken> {
    return this.atOperations(firmId, (desk) => desk.take(worker, item, answer));
  }
  async operationCases(firmId: string): Promise<Case[]> {
    const desk = await this.openDesk(firmId);
    // Opening the page starts the half-hourly looks, so nobody waits for the daily check. A wake-up already set is left as it is.
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + 1_000);
    return desk.cases();
  }
  /** What our workers did alone, for the page. */
  async operationFiled(firmId: string): Promise<Filed[]> {
    return (await this.openDesk(firmId)).filed();
  }
  /** Why a worker of ours can take no work, such as a person with no address. */
  async operationFaults(firmId: string): Promise<string[]> {
    return (await this.openDesk(firmId)).faults();
  }
  async operationAnswer(firmId: string, userId: string, n: number, answer: Answer): Promise<Answered> {
    this.own(firmId);
    const m = await this.firm((s, f) => s.member(f, userId));
    if (!m) return { ok: false, status: 403, reason: "This case is not yours to answer." };
    return this.atOperations(firmId, (desk) => desk.answer(n, answer, { userId, kind: m.kind, roles: m.roles }));
  }
  /** Only our own firm's object ever sets an alarm. One that is no longer ours stops waking itself. */
  override async alarm(): Promise<void> {
    if (!isOurFirm(this.env, this.firmId())) return;
    // First of all, because a wake-up that the platform cuts off never reaches the end of atOperations, where the next one is
    // set. Without this, nobody would be told of anything until the next daily check.
    await this.ctx.storage.setAlarm(Date.now() + CUT_OFF);
    if (!(await this.ours(true)).ok) await this.ctx.storage.deleteAlarm();
    else await this.atOperations(this.firmId(), (desk) => runDesk(this.env, desk, { firmId: this.firmId(), now: () => this.now(), spend: this }), true);
  }
  /** Whether the worker's month work is paused or retired in this firm. */
  private monthsPaused(): boolean {
    return [null, "month" as const].some((place) => this.planeStore.state(this.firmId(), "close", place) !== "active");
  }
  /** As mayStart, for a month: also no while the worker, or its month work, is paused. */
  async mayStartMonth(): Promise<{ ok: true } | { ok: false; reason: "stopped" | "over_budget" | "paused" }> {
    return this.monthsPaused() ? { ok: false, reason: "paused" } : this.mayStart();
  }

  async resumeMonth(key: MonthKey, by: string): Promise<ResumeAnswer> {
    this.own(key.firmId);
    return this.inTurn(async () => {
      // Who may: read from the firm's records on this call, never taken from the caller.
      const person = await this.firm((s, f) => s.memberFor(f, by, key.clientId));
      if (person?.kind !== "human" || !may(person.roles, "resume_month")) return { ok: false, reason: "not_allowed" };
      if (this.stopped()) return { ok: false, reason: "firm_stopped" };
      return this.withCaseFile(async (c): Promise<ResumeAnswer> => {
        const matter = await c.matter(key);
        if (!matter) return { ok: false, reason: "no_month" };
        // Step 45: "outcome_unknown" too. The month reads the books again first, and never sends an entry whose outcome nobody knows.
        if (matter.state !== "stopped" && matter.state !== "outcome_unknown") return { ok: false, reason: "not_stopped" };
        const records = await c.records(key.firmId, matter.id);
        // One press per stop: the number of stops so far is in the key, so a later stop can be carried on again.
        const stops = records.filter((r) => r.body.action === "stopped" || r.body.action === "outcome_unknown").length;
        const pressKey = `resumed:${stops}`;
        const instance = await this.env.MONTHLY_CLOSE?.get(workflowIdFor(key)).catch(() => undefined);
        if (!instance) return { ok: false, reason: "not_restarted" };
        if (records.some((r) => r.body.action === "resumed" && r.body.stop === stops)) {
          // Pressed already. If the Workflow did not take the first restart, run it again; otherwise leave it.
          const { status } = await instance.status();
          if (["queued", "running", "waiting"].includes(status)) return { ok: false, reason: "already_resumed" };
        }
        // On record before the Workflow runs again: the reviewer's own act, through the approval page.
        await c.append(key.firmId, { matterId: matter.id, kind: "episode", source: "reviewer_link", occurredAt: new Date(this.now()).toISOString(), idempotencyKey: pressKey, body: { action: "resumed", by, stop: stops } });
        try {
          await instance.restart();
        } catch {
          return { ok: false, reason: "not_restarted" };
        }
        return { ok: true };
      });
    });
  }

  // ----- the budget -----

  private budget(): string {
    // A test's made-up firm sets its own; a real firm has the Worker's setting (MONTH_BUDGET_USD), or the default.
    const set = this.env.MONTH_BUDGET_USD;
    return this.world()?.budgetUsd ?? (set && /^\d+\.\d{2}$/.test(set) ? set : DEFAULT_BUDGET_USD);
  }
  /** The calendar month in UTC: the same for every firm, wherever it is. */
  private spending() {
    const month = new Date(this.now()).toISOString().slice(0, 7);
    const r = this.ctx.storage.sql.exec<Row>("SELECT micros, refused FROM spending WHERE month = ?", month).toArray()[0];
    return { month, micros: BigInt(String(r?.micros ?? "0")), refused: Boolean(r?.refused) };
  }
  async charge(usd: string) {
    const cost = toMicros(usd);
    if (cost === 0n) throw new Error("A charge needs an amount above zero.");
    return { allowed: this.count(cost).allowed };
  }
  /** The budget's one count, used by charge() and by recordUsage(). Nothing is awaited inside it. */
  private count(cost: bigint): { allowed: boolean; month: string } {
    const s = this.spending();
    const allowed = s.micros + cost <= toMicros(this.budget());
    // A refused charge closes the month to new work, even when a little of the budget is left.
    if (cost > 0n) {
      this.ctx.storage.sql.exec(
        "INSERT INTO spending (month, micros, refused) VALUES (?, ?, ?) ON CONFLICT (month) DO UPDATE SET micros = excluded.micros, refused = max(refused, excluded.refused)",
        s.month, String(allowed ? s.micros + cost : s.micros), allowed ? 0 : 1,
      );
    }
    return { allowed, month: s.month };
  }

  // ----- step 25: usage rows -----

  /**
   * Keeps a job, its model calls and the entries it proposed, and charges the calls' cost to the budget, all in one
   * step with nothing awaited, so the spending and the rows agree. A call already kept is not counted again, so a
   * worker that sends the same calls twice (its answer was lost) is charged once. Every call is kept, also one whose
   * charge is refused: the money was spent, and its row says it was not counted.
   */
  async recordUsage(firmId: string, u: UsageIn): Promise<{ allowed: boolean; month: string }> {
    this.own(firmId);
    const sql = this.ctx.storage.sql;
    // One transaction (Codex's review of step 25): a write that fails part way leaves neither the charge nor any row.
    const counted = this.ctx.storage.transactionSync(() => {
      const seen = new Set<string>();
      const fresh = u.calls.filter((c) => {
        if (seen.has(c.callId)) return false;
        seen.add(c.callId);
        return sql.exec<Row>("SELECT 1 AS x FROM usage_calls WHERE call_id = ?", c.callId).toArray().length === 0;
      });
      for (const c of fresh) if (!/^\d{1,18}$/.test(c.costMicros)) throw new Error("A model call's cost must be a whole number of millionths, never below zero.");
      // Kept and charged all the same: the money was spent. The log says whose cost can't be told, so it is found that day.
      const unnamed = fresh.filter((c) => !c.worker);
      if (unnamed.length) logJob(unnamed[0]!.correlationId, { event: "usage_without_worker", firm: firmId, calls: unnamed.length, say: "A model call was kept without its worker's name." }, "warn");
      const counted = this.count(fresh.reduce((sum, c) => sum + BigInt(c.costMicros), 0n));
      for (const { costMicros, ...c } of fresh) {
        const row: CallRow = { ...c, cost: microsToDecimal(BigInt(costMicros)), budgetMonth: counted.month, counted: counted.allowed };
        sql.exec("INSERT INTO usage_calls (call_id, row) VALUES (?, ?)", c.callId, JSON.stringify(row));
      }
      for (const j of u.jobs) sql.exec("INSERT INTO usage_jobs (correlation_id, row) VALUES (?, ?) ON CONFLICT DO NOTHING", j.correlationId, JSON.stringify(j));
      // Stamped here when the sender gave no time: a chat turn or a tool call sends its links straight after the request.
      const takenAt = new Date(this.now()).toISOString();
      for (const e of u.entries) sql.exec("INSERT INTO usage_entries (correlation_id, proposal_id, client_id, month, proposed_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING", e.correlationId, e.proposalId, e.clientId, e.month, e.proposedAt ?? takenAt);
      return counted;
    });
    void this.sendUsage();
    return counted;
  }

  /** Sends what is not yet in Postgres, oldest first, one batch at a time. Without a database there is nowhere to send. */
  private sending: Promise<void> = Promise.resolve();
  private sendUsage(): Promise<void> {
    const url = this.env.RECORDS_DB?.connectionString;
    if (!url) return Promise.resolve();
    const next = this.sending.then(async () => {
      const sql = this.ctx.storage.sql;
      const take = (table: string, key: string) => sql.exec<Row>(`SELECT ${key} AS k, * FROM ${table} WHERE sent = 0 ORDER BY rowid LIMIT 500`).toArray();
      const jobs = take("usage_jobs", "correlation_id");
      const calls = take("usage_calls", "call_id");
      const entries = take("usage_entries", "correlation_id || '|' || proposal_id");
      const outcomes = take("usage_outcomes", "outcome_key");
      const signed = take("usage_signed", "client_id || '|' || month");
      if (jobs.length + calls.length + entries.length + outcomes.length + signed.length === 0) return;
      const batch: UsageBatch = {
        jobs: jobs.map((r) => JSON.parse(String(r.row))),
        calls: calls.map((r) => JSON.parse(String(r.row))),
        entries: entries.map(entryOf),
        outcomes: outcomes.map((r) => JSON.parse(String(r.row))),
        signed: signed.map((r) => JSON.parse(String(r.row))),
      };
      const db = recordsOver(url);
      try {
        await writeUsage(db, this.firmId(), batch);
      } finally {
        await db.close();
      }
      const mark = (table: string, key: string, rows: Row[]) => { for (const r of rows) sql.exec(`UPDATE ${table} SET sent = 1 WHERE ${key} = ?`, r.k); };
      mark("usage_jobs", "correlation_id", jobs);
      mark("usage_calls", "call_id", calls);
      mark("usage_entries", "correlation_id || '|' || proposal_id", entries);
      mark("usage_outcomes", "outcome_key", outcomes);
      mark("usage_signed", "client_id || '|' || month", signed);
    });
    // Rows that could not be sent stay here and go with the next ones (or the daily check). Not a job's line: no ID.
    this.sending = next.catch(() => console.warn(JSON.stringify({ event: "usage_waiting", firm: this.firmId(), say: "Usage rows could not reach the database yet. They are kept and sent with the next ones." })));
    return this.sending;
  }

  /** Test-only, and for the founder's own checks: every usage row this firm's object holds, sent or not, oldest first. */
  async usageRows(): Promise<UsageBatch> {
    const sql = this.ctx.storage.sql;
    const all = (table: string) => sql.exec<Row>(`SELECT * FROM ${table} ORDER BY rowid`).toArray();
    return {
      jobs: all("usage_jobs").map((r) => JSON.parse(String(r.row))),
      calls: all("usage_calls").map((r) => JSON.parse(String(r.row))),
      entries: all("usage_entries").map(entryOf),
      outcomes: all("usage_outcomes").map((r) => JSON.parse(String(r.row))),
      signed: all("usage_signed").map((r) => JSON.parse(String(r.row))),
    };
  }

  /**
   * The month's own job, written when its Workflow records that it started. A later run of the same month keeps the first.
   * Step 25 (Day 30): it says whether a person at the firm or the system started the month.
   */
  private async monthJobStarted(key: MonthKey, correlationId: string, startedBy: "person" | "system" | undefined): Promise<void> {
    await this.recordUsage(key.firmId, { jobs: [{ correlationId, kind: "month_close", clientId: key.clientId, month: key.month, what: null, startedAt: new Date(this.now()).toISOString(), ...(startedBy ? { startedBy } : {}) }], calls: [], entries: [] });
  }

  /** Step 25 (Day 7): the entries the month proposed, linked to its own job as they are proposed, with the time. */
  private async monthEntriesProposed(key: MonthKey, correlationId: string, proposed: string[]): Promise<void> {
    if (proposed.length === 0) return;
    await this.recordUsage(key.firmId, { jobs: [], calls: [], entries: proposed.map((proposalId) => ({ correlationId, proposalId, clientId: key.clientId, month: key.month })) });
  }

  /**
   * At a month's end: each job that proposed one of its entries, accepted or corrected (src/usage/outcome.ts). A job
   * with an entry still undecided gets no row now; a later end of the same month writes it. Never fails the month.
   */
  private async monthOutcomes(key: MonthKey, correlationId: string): Promise<void> {
    try {
      const facts = await this.atDesk(key, (desk) => desk.usageFacts());
      const links = this.ctx.storage.sql.exec<Row>("SELECT correlation_id, proposal_id FROM usage_entries WHERE client_id = ? AND month = ?", key.clientId, key.month).toArray()
        .map((r) => ({ correlationId: String(r.correlation_id), proposalId: String(r.proposal_id) }));
      const { signed, ...decisions } = facts;
      const rows = jobOutcomes({ clientId: key.clientId, month: key.month, monthJob: correlationId, links, ...decisions, now: new Date(this.now()).toISOString() });
      for (const o of rows) this.ctx.storage.sql.exec("INSERT INTO usage_outcomes (outcome_key, row) VALUES (?, ?) ON CONFLICT DO NOTHING", o.key, JSON.stringify(o));
      // Activation: a month handed over with a balance signed, or stopped after the reviewer's signature (the founder's
      // row 8), is a signed month. A month is signed once: the first row stands.
      if (signed) {
        const row: MonthSignedRow = { correlationId, clientId: key.clientId, month: key.month, ...signed, sample: isSampleClient(key.clientId) };
        this.ctx.storage.sql.exec("INSERT INTO usage_signed (client_id, month, row) VALUES (?, ?, ?) ON CONFLICT DO NOTHING", key.clientId, key.month, JSON.stringify(row));
      }
      void this.sendUsage();
    } catch {
      logJob(correlationId, { event: "month_outcome_not_kept", firm: key.firmId, say: "The month's outcome for the autonomy rate could not be worked out. The month itself is not affected." }, "warn");
    }
  }
  async mayStart(): Promise<{ ok: true } | { ok: false; reason: "stopped" | "over_budget" }> {
    return this.stopped() ? { ok: false, reason: "stopped" } : this.canSpend();
  }
  private canSpend(): { ok: true } | { ok: false; reason: "over_budget" } {
    const s = this.spending();
    return s.refused || s.micros >= toMicros(this.budget()) ? { ok: false, reason: "over_budget" } : { ok: true };
  }
  async status() {
    const locks = this.ctx.storage.sql.exec<Row>("SELECT client_id, month, holder FROM locks WHERE until > ? ORDER BY client_id, month", this.now()).toArray();
    return {
      stopped: this.stopped(),
      spentUsd: fromMicros(this.spending().micros),
      budgetUsd: this.budget(),
      locks: locks.map((l) => ({ clientId: String(l.client_id), month: String(l.month), holder: String(l.holder) })),
    };
  }

  // ----- the stand-in case file -----

  async standIn<K extends keyof CaseFile>(op: K, args: Parameters<CaseFile[K]>): Promise<Awaited<ReturnType<CaseFile[K]>>> {
    // Two copies of a case file would disagree sooner or later, so there is only ever one.
    if (this.env.RECORDS_DB) throw new Error("The case file is in the database; the stand-in is closed.");
    const first = args[0] as string | { firmId: string };
    this.own(typeof first === "string" ? first : first.firmId);
    this.standInFile ??= memoryCaseFile(() => new Date(this.now()), this.ctx.storage.kv.get("case-file"));
    const run = this.standInFile[op] as (...a: unknown[]) => Promise<Awaited<ReturnType<CaseFile[K]>>>;
    const out = await run(...args);
    this.ctx.storage.kv.put("case-file", this.standInFile.dump());
    return out;
  }

  /** The firm's case file: in the database when it is bound, and the stand-in otherwise. */
  private async withCaseFile<T>(use: (c: CaseFile) => Promise<T>): Promise<T> {
    const url = this.env.RECORDS_DB?.connectionString;
    if (!url) return use(this.standInCaseFile());
    const sql = recordsOver(url);
    try {
      return await use(postgresCaseFile(sql));
    } finally {
      await sql.close();
    }
  }
  private standInCaseFile(): CaseFile {
    const op = <K extends keyof CaseFile>(name: K) => ((...a: Parameters<CaseFile[K]>) => this.standIn(name, a)) as CaseFile[K];
    return { openMatter: op("openMatter"), matter: op("matter"), setState: op("setState"), append: op("append"), records: op("records"), standing: op("standing"), outbox: op("outbox"), waitingToSend: op("waitingToSend"), markSent: op("markSent"), claimEvent: op("claimEvent"), events: op("events"), monthsToCheck: op("monthsToCheck"), lostEvents: op("lostEvents"), recordMismatch: op("recordMismatch"), mismatches: op("mismatches") };
  }

  // ----- web events -----

  async receiveEvent(raw: string, signature: string | null): Promise<EventAnswer> {
    const event = eventFrom(raw);
    const world = this.world();
    // An unknown firm is checked against a secret nobody has, so it takes the same path to the same words.
    const proved = await signedBy(world?.webhookSecret ?? crypto.randomUUID(), raw, signature);
    if (!proved || !world || event?.firmId !== this.firmId()) return { answer: "refused" };
    if (!(await this.firm((s, f) => s.client(f, event.clientId)))) return { answer: "no_client" };
    const hash = await fingerprintOf({ ...event });
    return this.withCaseFile(async (c) => {
      const claim = await c.claimEvent(event, hash);
      if (claim === "different") return { answer: "conflict" };
      if (claim === "new") return { answer: "new", handled: false };
      const [records, matter] = [await c.records(event.firmId, matterIdFor(event)), await c.matter(event)];
      // On record is not enough: the start it asked for may have been lost after that.
      const started = !!matter && matter.state !== "starting";
      return { answer: "repeat", handled: started && records.some((r) => r.body.eventId === event.eventId) };
    });
  }

  async noteArrival(event: ExportArrived): Promise<{ noted: boolean }> {
    this.own(event.firmId);
    if (!(await this.firm((s, f) => s.client(f, event.clientId)))) return { noted: false };
    const key = { firmId: event.firmId, clientId: event.clientId, month: event.month };
    const at = new Date(this.now()).toISOString();
    await this.withCaseFile(async (c) => {
      const { matter } = await c.openMatter(key, at);
      // Reported: someone told us so. What the export says is read and judged elsewhere.
      await c.append(event.firmId, {
        matterId: matter.id, kind: "claim", source: "document", occurredAt: at, idempotencyKey: `event:${event.eventId}`,
        body: { action: "export-arrived", eventId: event.eventId, exportRef: event.exportRef, monthWas: matter.state },
      });
    });
    return { noted: true };
  }

  // ----- the firm's notice list -----

  async notify(firmId: string, row: Announcement): Promise<void> {
    this.own(firmId);
    this.ctx.storage.sql.exec("INSERT INTO notices (id, topic, client_id, month, at, about) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING", row.id, row.topic, row.clientId, row.month, this.now(), row.about ? JSON.stringify(row.about) : null);
  }
  async notices(): Promise<Notice[]> {
    return this.ctx.storage.sql.exec<Row>("SELECT id, topic, client_id, month, at, about FROM notices ORDER BY n").toArray()
      .map((r) => ({ id: String(r.id), topic: r.topic as Notice["topic"], clientId: String(r.client_id), month: String(r.month), at: new Date(Number(r.at)).toISOString(), ...(r.about ? { about: JSON.parse(String(r.about)) as NonNullable<Notice["about"]> } : {}) }));
  }

  // ----- the schedule -----

  async hasClient(clientId: string): Promise<boolean> {
    return Boolean(await this.firm((s, f) => s.client(f, clientId)));
  }

  async dueClients(atMs: number): Promise<string[]> {
    const at = new Date(atMs);
    const month = monthBefore(at);
    const reached = (await this.firm((s, f) => s.closeDays(f))).filter((c) => c.closeDay <= at.getUTCDate());
    if (reached.length === 0) return [];
    return this.withCaseFile(async (c) => {
      const due: string[] = [];
      for (const { clientId } of reached) {
        const matter = await c.matter({ firmId: this.firmId(), clientId, month });
        // "starting": a start died before its Workflow was confirmed. It may be started again.
        if (!matter || matter.state === "starting") due.push(clientId);
      }
      return due;
    });
  }

  // ----- the check that both sides agree -----

  async checkMonths(): Promise<{ recorded: number }> {
    const firmId = this.firmId();
    // Step 25: usage rows that could not reach the database before go now, once a day at least.
    await this.sendUsage();
    // Step 46: a deadline whose alarm was lost is caught up here. It never stops the check of the months.
    await this.alarm().catch((e: unknown) => console.error(JSON.stringify({ event: "operations_tick_failed", error: e instanceof Error ? e.name : "unknown" })));
    const url = this.env.RECORDS_DB?.connectionString;
    const sql = url ? recordsOver(url) : undefined;
    const caseFile = sql ? postgresCaseFile(sql) : this.standInCaseFile();
    const store = sql ? recordsStore(sql) : this.standInFor(this.loaded()).store;
    const before = (ms: number) => new Date(this.now() - ms).toISOString();
    try {
      const months = await caseFile.monthsToCheck(firmId, before(LOOK_BACK_MS));
      await this.signedMonthsWithoutARow(firmId, months, before(LOOK_BACK_MS));
      return await checkFirm({
        now: () => new Date(this.now()),
        months: async () => months,
        current: (m) => caseFile.matter(m),
        workflow: (id) => statusOf(this.env.MONTHLY_CLOSE, id),
        waitingEntries: async (m) => this.waitingEntries(m, (await store.proposalsFor(firmId, m.clientId, m.month)).filter((p) => p.state === "PENDING_APPROVAL").map((p) => p.id)),
        neverOpened: async () => {
          // As of a day ago, so every client's day has had all of its runs. The calendar has not moved on by then.
          const at = this.now() - A_DAY_MS;
          const month = monthBefore(new Date(at));
          const due: string[] = [];
          for (const clientId of await this.dueClients(at)) if (!(await caseFile.matter({ firmId, clientId, month }))) due.push(clientId);
          return due.map((clientId) => ({ clientId, month }));
        },
        lostEvents: () => caseFile.lostEvents(firmId, before(SETTLED_MS)),
        record: (m) => caseFile.recordMismatch(firmId, m),
      });
    } finally {
      await sql?.close();
    }
  }
  /**
   * Codex's review of step 25: a month's outcome is read at its hand-over and again as it is announced, and both can
   * fail. Each day, a finished month (it reached its hand-over, so a reviewer signed) with no signed row here is read
   * again. Every row is kept once, so a month already counted adds nothing.
   */
  private async signedMonthsWithoutARow(firmId: string, months: ReadonlyArray<{ matter: { clientId: string; month: string; state: string }; movedAt: string }>, since: string): Promise<void> {
    const db = this.ctx.storage.sql;
    for (const { matter: m, movedAt } of months) {
      // A finished month was signed. A month that stopped (or whose outcome is unknown) may have been signed before it
      // stopped (the founder's row 8, 19 December 2026); it is read again only while it is recent, so a month that
      // stopped unsigned is not read every day for good.
      const signable = m.state === "finished" || ((m.state === "stopped" || m.state === "outcome_unknown") && Date.parse(movedAt) >= Date.parse(since));
      if (!signable) continue;
      if (db.exec<Row>("SELECT 1 AS x FROM usage_signed WHERE client_id = ? AND month = ?", m.clientId, m.month).toArray().length > 0) continue;
      const key: MonthKey = { firmId, clientId: m.clientId, month: m.month };
      await this.monthOutcomes(key, await monthJobId(key));
    }
  }
  /** Step 43: the 03:00 run keeps an ended month's experience, once the firm's learning is on. Its words pass the privacy filter first, or nothing is kept. */
  async keepExperience(key: MonthKey): Promise<"kept" | "already" | "not_over" | "off"> {
    this.own(key.firmId);
    const url = this.env.RECORDS_DB?.connectionString;
    if (!url || !hasFilter(this.env)) throw new Error("Experience needs the records database and the privacy filter.");
    const sql = recordsOver(url);
    try {
      return await keepMonth({ sql, clean: cleaner(filterFrom(this.env)), facts: () => this.atDesk(key, (desk) => desk.experienceFacts()) }, key);
    } finally {
      await sql.close();
    }
  }
  /** An entry carries no time of its own, so the first check to see it unasked starts its hour. */
  private waitingEntries(m: MonthKey, ids: string[]): WaitingEntry[] {
    const asked = new Set(this.links.all(m.clientId, m.month).filter((l) => l.status === "open").flatMap((l) => Object.keys(l.payloadHashes)));
    const db = this.ctx.storage.sql;
    return ids.map((id) => {
      if (asked.has(id)) {
        db.exec("DELETE FROM seen_waiting WHERE entry_id = ?", id);
        return { id, asked: true, seenSince: this.now() };
      }
      db.exec("INSERT INTO seen_waiting (entry_id, since) VALUES (?, ?) ON CONFLICT (entry_id) DO NOTHING", id, this.now());
      return { id, asked: false, seenSince: Number(db.exec<Row>("SELECT since FROM seen_waiting WHERE entry_id = ?", id).one().since) };
    });
  }

  // ----- one month's work -----

  /**
   * The month's set-up (step 20, stage 8b): a test's made-up firm when one is loaded, otherwise the real firm,
   * read from its own records with this Worker's link secret. Read again for each piece of work, so a changed
   * assignment counts at once. Never kept, so a real firm can never be taken for a test's.
   */
  private async worldFor(key: MonthKey): Promise<MonthWorld> {
    const test = this.world();
    if (test) return test;
    const url = this.env.RECORDS_DB?.connectionString;
    const secret = this.env.LINK_SECRET;
    if (!url || !secret || secret.length < 32) throw new Error("This firm is not loaded: the Worker needs its records database and link secret to run a real firm's month.");
    const sql = recordsOver(url);
    try {
      const r = await realFirmWorld(sql, key, { linkSecret: secret, budgetUsd: this.budget(), nowMs: this.now() });
      if (!r.ok) throw new Error(NOT_READY[r.reason]);
      return r.world;
    } finally {
      await sql.close();
    }
  }
  private loaded(): MonthWorld {
    const world = this.world();
    if (!world) throw new Error("This firm is not loaded. Until sign-in is built (step 20), only tests can load one.");
    return world;
  }
  private standInFor(world: MonthWorld): StandIn {
    this.standInWorld ??= openStandIn(world.books, {
      load: (k) => this.ctx.storage.kv.get(`dev:${k}`),
      save: (k, v) => this.ctx.storage.kv.put(`dev:${k}`, v),
      beforePost: async () => {
        if (this.crash === "before-landing") await this.dieNow();
      },
      afterPost: async () => {
        if (this.crash) await this.dieNow();
      },
    }, undefined, world.exports);
    return this.standInWorld;
  }
  /** Test-only: from here on the post's step never answers, and nothing after this line runs. */
  private async dieNow(): Promise<never> {
    const how = this.crash;
    this.crash = undefined;
    if (how === "object") {
      await this.ctx.storage.sync();
      this.ctx.abort("test: the object was killed during a post");
    }
    this.die?.();
    return new Promise<never>(() => {});
  }

  /** Opens one month's desk, with its records in the database when it is bound and in the stand-in otherwise. */
  private async atDesk<T>(key: MonthKey, use: (desk: MonthDesk) => Promise<T>): Promise<T> {
    this.own(key.firmId);
    const world = await this.worldFor(key);
    const url = this.env.RECORDS_DB?.connectionString;
    const sql = url ? recordsOver(url) : undefined;
    const standIn = this.standInFor(world);
    const store = sql ? recordsStore(sql) : standIn.store;
    const caseFile = sql ? postgresCaseFile(sql) : this.standInCaseFile();
    const now = () => new Date(this.now());
    const rules = admittedRules();
    const lessons = sql ? suggesterIn(this.env, sql, () => this) : undefined;
    try {
      return await use(
        new MonthDesk(key, {
          ...createDoorAndSettler({ store, adapterFor: withQuickbooks(this.env, sql, (b, name) => (sql && name === "native-postgres" ? nativeLedgerAdapter(sql.ledger) : standIn.adapterFor(b, name))), rules, linkSecret: world.linkSecret, now, corrections: correctionsOn(this.env) }),
          store, caseFile, links: this.links, ai: world.ai, reviewer: world.reviewer, rulebookVersion: rules.version, linkSecret: world.linkSecret, now,
          documents: world.documents[key.clientId] ?? [],
          prepared: world.prepared[key.clientId] ?? [],
          ...(lessons ? { lessons } : {}),
          mayWork: (callsModel) => {
            if (this.stopped()) return { ok: false, reason: "stopped" };
            if (this.monthsPaused()) return { ok: false, reason: "paused" };
            return callsModel ? this.canSpend() : { ok: true };
          },
        }),
      );
    } finally {
      await sql?.close();
    }
  }

  /** One at a time: a link being followed and a wait running out must not both decide. */
  private inTurn<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.queue.then(fn, fn);
    this.queue = next.catch(() => undefined);
    return next;
  }

  /** Each piece of the month's work is one log line, with the month's job ID (step 25). */
  async work(key: MonthKey, step: WorkStep, input?: WorkInput): Promise<Told> {
    const job = await monthJobId(key);
    const started = Date.now();
    const span = (status: "ok" | "error", outcome: string) => recordSpan({ correlation: job, part: "coordinator", name: "month_step", start: started, end: Date.now(), status, attributes: { firm: key.firmId, step, outcome } });
    let told: Told;
    try {
      told = await this.workNow(key, step, input);
    } catch (e) {
      span("error", "error");
      logJob(job, { event: "month_step", firm: key.firmId, step, ms: Date.now() - started, outcome: "error" }, "warn");
      throw e;
    }
    const outcome = told.halt ? `halt:${told.halt.state}` : told.over ? "over" : "ok";
    logJob(job, { event: "month_step", firm: key.firmId, step, ms: Date.now() - started, outcome });
    span("ok", outcome);
    // Step 25: who started the month and the entries it proposed are for the usage rows here, never for the Workflow.
    const { startedBy, proposed, ...forTheWorkflow } = told;
    if (step === "record-started" && !told.over && !told.halt) await this.monthJobStarted(key, job, startedBy);
    if (step === "prepare-entries" && proposed) await this.monthEntriesProposed(key, job, proposed);
    // The month's outcome, and whether it was signed (activation). Read again as the month is announced, in case the
    // read at the hand-over failed: every row is kept once, so a second read adds nothing new.
    if (step === "hand-over" || step === "announce-finished" || step === "end-month") await this.monthOutcomes(key, job);
    return forTheWorkflow;
  }
  private async workNow(key: MonthKey, step: WorkStep, input?: WorkInput): Promise<Told> {
    const run = () => this.atDesk(key, (desk) => desk.run(step, input));
    if (ONE_AT_A_TIME.has(step)) return this.inTurn(run);
    const id = matterIdFor(key);
    const before = this.posting.get(id);
    // A post that is still under way has no outcome to settle. Its step may have given up on it; the post has not ended.
    if (step === "settle-unknown") await before?.catch(() => undefined);
    if (step !== "post-entries") return run();
    // The step's engine may restart and ask again while the first post is still under way.
    if (before) return before;
    const dead = new Promise<never>((_, reject) => {
      this.die = () => reject(new Error("test: the post's step died"));
    });
    const post = Promise.race([run(), dead]).finally(() => this.posting.delete(id));
    this.posting.set(id, post);
    return post;
  }

  async followLink(token: string, decision: "approve" | "reject" | "sign", marks?: PressMarks): Promise<{ ok: boolean; reason?: string }> {
    const known = this.links.byToken(token);
    if (!known) return { ok: false, reason: "unknown_link" };
    const key = { firmId: this.firmId(), clientId: known.clientId, month: known.month };
    // Step 35: a person's approval, rejection or signature is a span of the month's own trace, never with the link itself.
    const r = await inSpan({ correlation: await monthJobId(key), part: "coordinator", name: "month_link", attributes: { firm: key.firmId, step: decision } }, async (span) => {
      const done = await this.inTurn(() => this.atDesk(key, (desk) => desk.follow(this.links.byToken(token) ?? known, decision, marks)));
      span.set({ outcome: done.ok ? "ok" : "refused" });
      return done;
    });
    if (r.wake) await this.wake(key, known);
    return r.ok ? { ok: true } : { ok: false, ...(r.reason ? { reason: r.reason } : {}) };
  }
  async linkItems(token: string): Promise<Record<string, string> | null> {
    return this.links.byToken(token)?.payloadHashes ?? null;
  }
  async rejectEntry(token: string, proposalId: string, why: string, marks?: PressMarks): Promise<{ ok: boolean; reason?: string; next?: string }> {
    const known = this.links.byToken(token);
    if (!known) return { ok: false, reason: "unknown_link" };
    const key = { firmId: this.firmId(), clientId: known.clientId, month: known.month };
    const { wake, ...r } = await inSpan({ correlation: await monthJobId(key), part: "coordinator", name: "month_link", attributes: { firm: key.firmId, step: "reject_one" } }, async (span) => {
      const done = await this.inTurn(() => this.atDesk(key, (desk) => desk.rejectEntry(this.links.byToken(token) ?? known, proposalId, why, marks)));
      span.set({ outcome: done.ok ? "ok" : "refused" });
      return done;
    });
    if (wake) await this.wake(key, known);
    return r;
  }
  /**
   * Tells the month's Workflow to look. The decision is on record already, so a message that is lost
   * loses no decision: following the link again sends it again, and the end of the wait reads it too.
   */
  private async wake(key: MonthKey, link: MonthLink): Promise<void> {
    try {
      const instance = await this.env.MONTHLY_CLOSE?.get(workflowIdFor(key));
      if (!instance) return;
      await instance.sendEvent({ type: eventOf(link), payload: {} });
      this.links.woke(link.token);
    } catch {
      logJob(await monthJobId(key), { event: "month_warning", firm: key.firmId, say: "A month's Workflow could not be told that a link was followed. The decision is on record." }, "warn");
    }
  }

  /**
   * The month's own open approval link, for the chat to show (step 20, C+): the batch's, or one
   * exception's. The chat signs none of its own; these are the Workflow's.
   */
  async openLink(key: MonthKey, proposalId?: string): Promise<ApprovalRequest | null> {
    this.own(key.firmId);
    const links = this.links.forTool();
    const l = proposalId ? await links.forProposal(proposalId) : await links.latest(key.clientId, key.month);
    return l && l.clientId === key.clientId && l.month === key.month ? l : null;
  }

  /** Every link this month still waits on, newest last, with the decision its page takes. Read-only. */
  async openPages(key: MonthKey): Promise<Array<{ decision: "approve" | "sign"; token: string; proposalId?: string }>> {
    this.own(key.firmId);
    const now = this.now();
    return this.links
      .all(key.clientId, key.month)
      .filter((l) => l.status === "open" && l.expiresAt > now)
      .map((l) => ({ decision: l.kind === "workpapers" ? ("sign" as const) : ("approve" as const), token: l.token, ...(l.proposalId ? { proposalId: l.proposalId } : {}) }));
  }

  /** The month's links already decided on, oldest first (19 December 2026: the task says what was done on the page). */
  async decidedPages(key: MonthKey): Promise<Array<{ decision: "approve" | "sign"; token: string; status: "approved" | "rejected" | "signed" }>> {
    this.own(key.firmId);
    return this.links
      .all(key.clientId, key.month)
      .filter((l): l is typeof l & { status: "approved" | "rejected" | "signed" } => l.status === "approved" || l.status === "rejected" || l.status === "signed")
      .map((l) => ({ decision: l.kind === "workpapers" ? ("sign" as const) : ("approve" as const), token: l.token, status: l.status }));
  }

  /** The four answers above and the person's own marks, in one call: a board asked for them one by one (26 December 2026). */
  async monthPages(key: MonthKey, userId: string): Promise<MonthPages> {
    this.own(key.firmId);
    const byEntry: MonthPages["byEntry"] = {};
    for (const id of new Set(this.links.all(key.clientId, key.month).flatMap((l) => (l.proposalId ? [l.proposalId] : [])))) {
      const link = await this.openLink(key, id);
      if (link) byEntry[id] = link;
    }
    return { batch: await this.openLink(key), byEntry, open: await this.openPages(key), decided: await this.decidedPages(key), marks: await this.draftGet(key.firmId, userId, key.clientId, key.month) };
  }

  // ----- an entry drafted in a chat -----

  async brief(key: MonthKey): Promise<MonthBrief | null> {
    this.own(key.firmId);
    return this.withCaseFile((c) => briefOrNull(c, key));
  }
  /** On its own so a test can give each of its answers. */
  protected draftBill(sql: ReturnType<typeof recordsOver> | undefined, key: MonthKey) {
    return mayBill(this.env, sql, key, "draft");
  }
  async takesEntries(key: MonthKey): Promise<{ ok: true } | { ok: false; say: string }> {
    const r = await this.atDesk(key, (desk) => desk.takesEntries());
    if (!r.ok || !billingOn(this.env)) return r;
    // Step 40: work drafted for a month that never started would be free. Asked here, where every chat and app comes through.
    const url = this.env.RECORDS_DB?.connectionString;
    const sql = url ? recordsOver(url) : undefined;
    try {
      return paidEntries(await this.draftBill(sql, key));
    } finally {
      await sql?.close();
    }
  }
  /** `cause`: the job (a chat turn, an MCP call) whose entry this is, so its log line names both (step 25). */
  async entryArrived(key: MonthKey, proposalId: string, cause?: string): Promise<"told" | "waiting" | "too_late"> {
    const r = await this.inTurn(() => this.atDesk(key, (desk) => desk.arrived(proposalId)));
    if (r !== "tell") return r;
    const open = this.links.all(key.clientId, key.month).filter((l) => l.status === "open");
    // Nobody is being waited for: the month asks about the entry when it next gets to the approval or the signature.
    if (open.length === 0) return "waiting";
    try {
      const instance = await this.env.MONTHLY_CLOSE?.get(workflowIdFor(key));
      if (!instance) return "waiting";
      // The month waits for one link at a time and does not say which, so each is told, once until it has looked.
      for (const l of open.filter((x) => !x.nudged)) {
        await instance.sendEvent({ type: eventOf(l), payload: {} });
        this.links.nudge(l.token, true);
      }
      return "told";
    } catch {
      logJob(await monthJobId(key), { event: "month_warning", firm: key.firmId, cause: cause ?? null, say: "A month's Workflow could not be told of a new entry. The month finds it before anyone can sign." }, "warn");
      return "waiting";
    }
  }

  // ----- the month's worker -----

  async devWorld(key: MonthKey) {
    this.own(key.firmId);
    const world = await this.worldFor(key);
    if (!(await this.firm((s, f) => s.client(f, key.clientId)))) throw new Error("This firm has no such client.");
    // A client whose books are not the made-up ones has no seed. The worker reads them through `shared` either way.
    const books = world.books.find((b) => b.books.clientId === key.clientId) ?? { books: { firmId: key.firmId, clientId: key.clientId }, month: key.month, currency: "", accounts: [], lines: [], receivables: [], payables: [] };
    const dev: DevWorld = { firm: world.firm, books, ...(world.exports ? { exports: world.exports.filter((e) => e.books.clientId === key.clientId) } : {}), documents: world.documents[key.clientId] ?? [], linkSecret: world.linkSecret, conversationCaller: world.ai, signedInReviewer: world.reviewer, prepared: [] };
    return { world: dev, script: world.script };
  }
  async shared(key: MonthKey, part: "store" | "books", op: string, args: unknown[]): Promise<SharedAnswer> {
    this.own(key.firmId);
    if (part === "store" && this.env.RECORDS_DB) throw new Error("The records are in the database; the stand-in is closed.");
    if (part === "books" && !WORKER_MAY.has(op)) throw new Error("The month's worker cannot do this to the books.");
    const standIn = this.standInFor(this.loaded());
    const target = (part === "store" ? standIn.store : await this.booksFor(standIn, args[0])) as unknown as Record<string, (...a: unknown[]) => Promise<unknown>>;
    const sent = op === "claimProposal" ? [args[0], args[1], (id: string) => ({ ...(args[2] as object), id })] : args;
    try {
      return { ok: true, value: await target[op]?.(...sent) };
    } catch (e) {
      const { name, message, code } = e as Error & { code?: string };
      return { ok: false, name, message, ...(code ? { code } : {}) };
    }
  }

  /** Whose books, from the firm's own settings: the caller names a client and never an adapter. */
  private async booksFor(standIn: StandIn, ref: unknown): Promise<LedgerPort> {
    const { firmId, clientId } = ref as BooksRef;
    this.own(firmId);
    const client = await this.firm((s, f) => s.client(f, clientId));
    if (!client) throw new Error("This firm has no such client.");
    return standIn.adapterFor({ firmId, clientId }, client.adapter);
  }

  // ----- test-only -----

  async setUp(world: MonthWorld) {
    this.own(world.firm.firmId);
    this.ctx.storage.kv.put("world", world);
    this.ctx.storage.kv.put("clock", world.nowMs);
    if (!this.env.RECORDS_DB) await this.standInFor(world).store.seed(world.firm);
  }
  async crashAfterNextPost(how: "step" | "object" | "before-landing" = "step") {
    this.crash = how;
  }
  async setClock(ms: number) {
    this.ctx.storage.kv.put("clock", ms);
  }
  /**
   * A link was followed and the month's Workflow has been told, but has not moved on yet. Waits for
   * that, for at most ten seconds, so a test reads the month at rest and not halfway through a step.
   */
  private async atRest(key: MonthKey, state: () => Promise<MatterState | undefined>): Promise<void> {
    for (let i = 0; i < 500; i++) {
      const s = await state();
      const links = this.links.all(key.clientId, key.month).filter((l) => (l.kind === "workpapers") === (s === "waiting_signature"));
      if (!s?.startsWith("waiting_") || links.some((l) => l.status === "open") || !links.some((l) => l.woken)) return;
      await scheduler.wait(20);
    }
  }
  async inspect(clientId: string, month: string): Promise<MonthView> {
    const firmId = this.firmId();
    const key = { firmId, clientId, month };
    const url = this.env.RECORDS_DB?.connectionString;
    const sql = url ? recordsOver(url) : undefined;
    const db = sql && postgresCaseFile(sql);
    try {
      const id = matterIdFor(key);
      const matter = () => (db ? db.matter(key) : this.standIn("matter", [key]));
      await this.atRest(key, async () => (await matter())?.state);
      const world = this.world();
      const standIn = world && this.standInFor(world);
      const store = sql ? recordsStore(sql) : standIn?.store;
      const books = standIn?.books;
      const proposals = (await store?.proposalsFor(firmId, clientId, month)) ?? [];
      const linkOf = (kind: MonthLink["kind"]) => this.links.all(clientId, month).findLast((l) => l.kind === kind)?.token;
      const [batch, signature] = [linkOf("batch"), linkOf("workpapers")];
      const outbox = await (db ? db.outbox(firmId) : this.standIn("outbox", [firmId]));
      return {
        matter: await matter(),
        records: await (db ? db.records(firmId, id) : this.standIn("records", [firmId, id])),
        outbox: outbox.filter((o) => o.matterId === id),
        posted: (books?.posted() ?? []).filter((p) => p.clientId === clientId && p.month === month),
        proposals: proposals.map((p) => ({ id: p.id, state: p.state })),
        doorDecisions: ((await store?.decisions()) ?? []).filter((d) => d.firmId === firmId && d.clientId === clientId).map((d) => ({ id: d.id, at: d.at, operation: d.operation, outcome: d.outcome })),
        doorIntents: ((await store?.intents()) ?? []).filter((i) => proposals.some((p) => p.id === i.proposalId)).map((i) => ({ id: i.id, at: i.at, proposalId: i.proposalId })),
        links: {
          ...(batch ? { batch } : {}),
          ...(signature ? { signature } : {}),
          exceptions: this.links.all(clientId, month).flatMap((l) => (l.proposalId ? [{ proposalId: l.proposalId, link: l.token }] : [])),
        },
        workpapers: ((await store?.workpapersFor(firmId, clientId, month)) ?? []).map((w) => ({ id: w.id, recon: w.recon, status: w.status, booksMoved: w.booksMoved, ...(w.signedBy ? { signedBy: w.signedBy } : {}) })),
        webEvents: await (db ? db.events(firmId, clientId, month) : this.standIn("events", [firmId, clientId, month])),
      };
    } finally {
      await sql?.close();
    }
  }
}

// Assumed by Claude (step 25, usage rows):
// - This object is the only writer of usage rows in the Worker; recordUsage counts and keeps in one step with nothing
//   awaited, so a crash leaves either both or neither.
// - The rows are sent to Postgres after the step, not in it; until then this object's storage holds them, and the daily
//   check sends whatever is left. A row may reach Postgres twice; the writer keeps the first.
// - A month's outcome is worked out at its hand-over, again as it is announced, and at its early end; a failure there is
//   logged and never stops the month.
// - Activation (the founder's rule, 19 December 2026): a month handed over with a balance signed is a signed month, kept
//   once per client and month. No test forces the hand-over's read to fail, so the second read is untested as a retry;
//   it is safe to repeat because every row is kept once. It adds one more read decision to the door's record per month.
// - Step 30 (22 December 2026): the list of conversations is kept here because every conversation of a firm already
//   passes through the firm's name; a conversation opened before step 30 is not on it (docs/deletion.md).

/** One entry link as the coordinator keeps it. A link kept before step 25's second part has no proposed time. */
function entryOf(r: Row) {
  return { correlationId: String(r.correlation_id), proposalId: String(r.proposal_id), clientId: String(r.client_id), month: String(r.month), ...(r.proposed_at ? { proposedAt: String(r.proposed_at) } : {}) };
}
// Assumed by Claude (25 December 2026, one entry rejected by itself):
// - A rejection of one entry takes the same turn and lock as any decision by link, so the two never run at once.
// - linkItems answers with IDs and hashes only, and the page has checked the person, the firm and the client before it asks.
