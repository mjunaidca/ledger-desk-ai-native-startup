// The close worker: one Durable Object per conversation, on Pi Durable. It gives the model the
// eleven tools of src/tools/ and nothing else. Every tool goes through the door.
// Pi docs read first (12 December 2026): node_modules/agents/docs/harnesses/pi.md ("Work with
// sessions", "Tools that wait", "How recovery works"), node_modules/agents/docs/lifecycle.md
// ("The job queue") and node_modules/@earendil-works/pi-durable/README.md ("Tools that park").
//
// NOT PRODUCTION YET, and said so plainly: without a database bound, the door's records and the
// made-up books are a development stand-in kept in this object's own storage (src/worker/dev-world.ts).
// Each client's books are opened by the adapter its settings name. Sign-in is step 20:
// until then the caller of a conversation is set by setUp(), which only tests call.
import { DurableObject } from "cloudflare:workers";
import { createModels } from "@earendil-works/pi-ai/models";
import { fauxAssistantMessage, fauxProvider, fauxText, fauxToolCall, InMemoryCredentialStore } from "@earendil-works/pi-ai";
import { anthropicProvider } from "@earendil-works/pi-ai/providers/anthropic";
import { checkLiveModel } from "../prices";
import { createRegistry, Harness, type ToolRegistration } from "@earendil-works/pi-durable";
import { PiHarness } from "agents/harness/pi";
import { Lifecycle, LifecycleCapability } from "agents/lifecycle";
import { z } from "zod";
import { readLink, verifyLink } from "../approval/link";
import { type Meter, type RecordsConnection, recordsOver } from "../db/records-connection";
import { admittedRules } from "../rules/admitted";
import { createDoorAndSettler } from "../dsor/door";
import type { Caller, Door } from "../dsor/types";
import { type ApprovalRequest, type Fact, runTool, TOOLS, type ToolContext, type ToolResult } from "../tools/index";
import type { CloseRecord, CloseReply, CloseScript, CloseWorker as CloseWorkerSurface, DevWorld } from "./contract";
import { type DevState, openDevWorld, sharedDevWorld } from "./dev-world";
import type { MonthKey, SharedAnswer } from "../month/contract";
import { CLOSE_INSTRUCTIONS } from "./instructions";

/** Arms the object's one alarm for an approval deadline, through Lifecycle's job queue. */
class ApprovalDeadlines extends LifecycleCapability {
  constructor(private readonly due: () => Promise<number | undefined>) {
    super("approval-deadlines");
  }
  async arm(time: number): Promise<void> {
    await this.lifecycle.jobs.push({ id: "next-deadline", fn: "expire", time });
  }
  async onJob(): Promise<{ rescheduleAt: number } | void> {
    const next = await this.due();
    if (next !== undefined) return { rescheduleAt: next };
  }
}

type Row = Record<string, SqlStorageValue>;

/** Inside a month, the worker reads and drafts. The month's Workflow does the rest, with no model on the way. */
const DRAFTING: ReadonlySet<string> = new Set(["month_status", "list_breaks", "get_workpaper", "ask_month", "record_expense", "reclassify_line"]);

export class CloseWorker extends DurableObject<Env> implements CloseWorkerSurface {
  // One registry per object, never at module scope (Pi keeps a Harness subscribed to it).
  private registry = this.createRegistry();
  private faux = fauxProvider({ provider: "recorded", models: [{ id: "recorded-claude" }] });
  /** Test-only: the next post lands in the books and then the object stops. */
  private stopAfterNextPost = false;
  private dev: DevState | undefined;
  private recordsSql: RecordsConnection | undefined;
  private dbMeter: Meter = { transactions: 0, queries: 0, ms: 0, connections: 0 };

  harness = new PiHarness({
    harness: async ({ storage, context, instrument }) => {
      // Live runs: Claude through the key in the environment (never in code). Tests: the recorded provider only.
      const credentials = new InMemoryCredentialStore();
      const key = this.env.LIVE_RUNS === "on" ? this.env.ANTHROPIC_API_KEY : undefined;
      if (key) await credentials.modify("anthropic", async () => ({ type: "api_key", key }));
      const models = createModels({ credentials });
      models.setProvider(this.faux.provider);
      if (key) models.setProvider(anthropicProvider());
      return Harness.open(storage, instrument({ models, registry: this.registry }), context);
    },
    defaults: { model: { provider: "recorded", id: "recorded-claude" }, maxTurns: 8 },
  });
  deadlines = new ApprovalDeadlines(() => this.expireDue());
  lifecycle = Lifecycle.install(this).use(this.harness).use(this.deadlines);

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    sql.exec("CREATE TABLE IF NOT EXISTS tool_calls (call_id TEXT PRIMARY KEY, seq INTEGER, name TEXT, runs INTEGER NOT NULL DEFAULT 0, finished INTEGER NOT NULL DEFAULT 0, facts TEXT NOT NULL DEFAULT '[]')");
    sql.exec("CREATE TABLE IF NOT EXISTS approval_requests (token TEXT PRIMARY KEY, seq INTEGER, client_id TEXT, month TEXT, proposal_id TEXT, hashes TEXT, expires_at INTEGER, status TEXT)");
    sql.exec("CREATE TABLE IF NOT EXISTS dev_state (k TEXT PRIMARY KEY, v BLOB)");
    this.faux.appendResponses(Array.from({ length: 1000 }, () => (context) => this.recordedTurn(context)));
  }

  // ---------- the development stand-in for our records and the client's books ----------

  private setting<T>(key: string): T | undefined {
    return this.ctx.storage.kv.get<T>(key);
  }
  private now(): Date {
    return new Date(this.setting<number>("clock") ?? Date.now());
  }
  private world(): DevState {
    const saved = this.setting<DevWorld>("dev-world");
    if (!saved) throw new Error("This conversation has no firm and client loaded. Until sign-in is built (step 20), only tests can load them.");
    const month = this.setting<MonthKey>("month");
    if (month) {
      const co = this.coordinatorOf(month);
      this.dev ??= sharedDevWorld(saved, month, async (...a) => (await co.shared(...a)) as SharedAnswer, this.records());
      return this.dev;
    }
    this.dev ??= openDevWorld(saved, {
      load: (k) => this.setting(`dev:${k}`),
      save: (k, v) => this.ctx.storage.kv.put(`dev:${k}`, v),
      afterPost: async () => {
        if (!this.stopAfterNextPost) return;
        // The post has landed and is saved. Stop here, before the door can record the outcome.
        await this.ctx.storage.sync();
        this.ctx.abort("test: stopped after the post landed");
        await new Promise<never>(() => {});
      },
    }, this.records());
    return this.dev;
  }
  /** The door's records in Postgres, when this Worker has the database binding. Otherwise the stand-in. */
  private records(): RecordsConnection | undefined {
    const url = this.env.RECORDS_DB?.connectionString;
    if (!url) return undefined;
    this.recordsSql ??= recordsOver(url, this.dbMeter);
    return this.recordsSql;
  }
  /** Every entry proposed for this conversation's client and month. */
  private async proposals() {
    const w = this.world();
    return w.store.proposalsFor(w.world.firm.firmId, w.world.books.books.clientId, w.world.books.month);
  }
  /** The firm's set-up: loaded here for the stand-in; in the database only its owner can write it. */
  private async loadFirm(world: DevWorld): Promise<string | null> {
    const w = this.world();
    if (!w.recordsInDatabase) { await w.store.seed(world.firm); return null; }
    const c = world.conversationCaller;
    const known = (await w.store.member(c.firmId, c.userId)) && (await w.store.assigned(c.firmId, c.userId, world.books.books.clientId));
    return known ? null : "This firm and client are not set up in the database. Only the database's owner can set them up; the Worker cannot.";
  }
  private door(): Door {
    return this.doorAndSettler().door;
  }
  private doorAndSettler() {
    const w = this.world();
    return createDoorAndSettler({ store: w.store, adapterFor: w.adapterFor, rules: admittedRules(), linkSecret: w.world.linkSecret, now: () => this.now() });
  }

  // ---------- tools ----------

  private createRegistry() {
    const registry = createRegistry();
    const tools = TOOLS.map((def): ToolRegistration => ({
      name: def.name,
      description: def.description,
      parameters: z.toJSONSchema(def.input) as object,
      // Safe to run again after a crash: reads change nothing, and every write goes through the
      // door with a key saved by api.memo() before the call, so a rerun cannot post twice.
      replay: "safe",
      execute: async (args, api, context) => {
        const month = this.setting<MonthKey>("month");
        if (month && !DRAFTING.has(def.name)) return { output: [{ type: "text", text: "Not available here: the month itself proves, asks for approval and posts. Read and draft only." }] };
        const attemptId = await api.memo<string>("attempt", crypto.randomUUID(), context);
        const sql = this.ctx.storage.sql;
        const before = sql.exec<Row>("SELECT runs, finished FROM tool_calls WHERE call_id = ?", attemptId).toArray()[0];
        if (before?.finished) {
          // The call finished and its result was lost with the object: give the same result, run nothing.
          return { output: [{ type: "text", text: String(this.setting<string>(`result:${attemptId}`) ?? "") }] };
        }
        // A call that was cut off had passed this already, and its entry may be recorded: it carries on.
        const no = month && !def.readOnly && !before ? await this.refusedByMonth(month, args) : undefined;
        if (no) return { output: [{ type: "text", text: no }] };
        sql.exec("INSERT INTO tool_calls (call_id, seq, name, runs) VALUES (?, (SELECT coalesce(max(seq), 0) + 1 FROM tool_calls), ?, 1) ON CONFLICT(call_id) DO UPDATE SET runs = runs + 1", attemptId, def.name);
        const w = this.world();
        const ctx: ToolContext = {
          door: this.door(),
          store: w.store,
          caller: w.world.conversationCaller,
          rulebookVersion: admittedRules().version,
          linkSecret: w.world.linkSecret,
          now: () => this.now(),
          documents: async (clientId, month) => w.world.documents.filter(() => clientId === w.world.books.books.clientId && month === w.world.books.month),
          approvals: { open: (req) => this.openRequest(req), latest: async (clientId, month) => this.latestRequest(clientId, month), forProposal: async (id) => this.requestFor(id) },
          attempt: { id: attemptId, resumed: Boolean(before) },
          ...(month ? { brief: async (clientId: string, m: string) => (clientId === month.clientId && m === month.month ? this.coordinatorOf(month).brief(month) : null) } : {}),
          ...(month && !this.isMonthsOwn() ? { drafted: (id: string) => this.tellMonth(month, id) } : {}),
        };
        const result: ToolResult = await runTool(def, ctx, args);
        this.ctx.storage.kv.put(`result:${attemptId}`, result.text);
        sql.exec("UPDATE tool_calls SET finished = 1, facts = ? WHERE call_id = ?", JSON.stringify(result.facts), attemptId);
        return { output: [{ type: "text", text: result.text }], details: { callId: attemptId } };
      },
    }));
    registry.install({ name: "ledger-desk-close", sections: [{ key: "role", render: () => CLOSE_INSTRUCTIONS, tag: false }], tools } as never);
    return registry;
  }

  // ---------- a chat about a month that is under way ----------

  /** The worker the month's Workflow asks. What it drafts is the month's own work, so nobody needs telling. */
  private isMonthsOwn(): boolean {
    return (this.ctx.id.name ?? "").startsWith("month:");
  }
  /** Why this month takes no entry from here, if it does not. */
  private async refusedByMonth(month: MonthKey, args: unknown): Promise<string | undefined> {
    const a = args as { clientId?: unknown; month?: unknown };
    if (a.clientId !== month.clientId || a.month !== month.month) return "Not recorded: that is another client or month than the one this conversation is about.";
    if (this.isMonthsOwn()) return undefined;
    const r = await this.coordinatorOf(month).takesEntries(month);
    return r.ok ? undefined : r.say;
  }
  private async tellMonth(month: MonthKey, proposalId: string): Promise<string | undefined> {
    try {
      const r = await this.coordinatorOf(month).entryArrived(month, proposalId);
      return r === "too_late" ? "The month was signed before this entry reached it, so it will not be posted. The reviewer must say what to do with it." : undefined;
    } catch {
      // The entry is on record at the door, and the month looks there before it lets anyone sign.
      console.warn("A month could not be told of a new entry. The entry is on record.");
      return undefined;
    }
  }

  // ---------- approval links ----------

  private async openRequest(req: Omit<ApprovalRequest, "status">): Promise<void> {
    this.ctx.storage.sql.exec(
      "INSERT INTO approval_requests (token, seq, client_id, month, proposal_id, hashes, expires_at, status) VALUES (?, (SELECT coalesce(max(seq), 0) + 1 FROM approval_requests), ?, ?, ?, ?, ?, 'open') ON CONFLICT(token) DO NOTHING",
      req.token, req.clientId, req.month, req.proposalId ?? null, JSON.stringify(req.payloadHashes), req.expiresAt,
    );
    // The object's own alarm follows real time; the worker's clock can be moved in tests.
    await this.deadlines.arm(Date.now() + Math.max(0, req.expiresAt - this.now().getTime()));
  }
  private toRequest(r: Row): ApprovalRequest {
    return { token: String(r.token), clientId: String(r.client_id), month: String(r.month), ...(r.proposal_id ? { proposalId: String(r.proposal_id) } : {}), payloadHashes: JSON.parse(String(r.hashes)) as Record<string, string>, expiresAt: Number(r.expires_at), status: r.status as ApprovalRequest["status"] };
  }
  private latestRequest(clientId: string, month: string): ApprovalRequest | null {
    const r = this.ctx.storage.sql.exec<Row>("SELECT * FROM approval_requests WHERE client_id = ? AND month = ? AND proposal_id IS NULL ORDER BY seq DESC LIMIT 1", clientId, month).toArray()[0];
    return r ? this.toRequest(r) : null;
  }
  private requestFor(proposalId: string): ApprovalRequest | null {
    const r = this.ctx.storage.sql.exec<Row>("SELECT * FROM approval_requests WHERE proposal_id = ? ORDER BY seq DESC LIMIT 1", proposalId).toArray()[0];
    return r ? this.toRequest(r) : null;
  }

  /** Marks every request whose deadline has passed as expired, through the door. Returns the next deadline in real time. */
  private async expireDue(): Promise<number | undefined> {
    if (!this.setting("dev-world")) return undefined;
    const sql = this.ctx.storage.sql;
    const now = this.now().getTime();
    let next: number | undefined;
    for (const row of sql.exec<Row>("SELECT * FROM approval_requests WHERE status = 'open'").toArray()) {
      const r = this.toRequest(row);
      if (now < r.expiresAt) {
        const at = Date.now() + (r.expiresAt - now);
        next = next === undefined ? at : Math.min(next, at);
        continue;
      }
      // The door checks the deadline again, from the link we signed and its own clock.
      const caller = this.world().world.conversationCaller;
      const done = r.proposalId
        ? await this.door().expireException(caller, { proposalId: r.proposalId, token: r.token })
        : await this.door().expireBatch(caller, { clientId: r.clientId, month: r.month, payloadHashes: r.payloadHashes, token: r.token });
      if (done.ok) sql.exec("UPDATE approval_requests SET status = 'expired' WHERE token = ?", r.token);
    }
    return next;
  }
  /** Lifecycle runs this on every alarm, after its due jobs. */
  async onAlarm(): Promise<void> {
    await this.expireDue();
  }

  /**
   * What the approval link's route does when the reviewer follows it. The reviewer is the
   * signed-in person (step 20; set by setUp until then), never a name inside the link. The door
   * checks that the link was signed for this very person, client, month and batch.
   */
  async followLink(token: string, decision: "approve" | "reject"): Promise<{ ok: boolean; reason?: string }> {
    await this.harness.pending(); // waits for the object to start
    await this.expireDue();
    const check = await verifyLink(token, this.world().world.linkSecret, this.now().getTime());
    if (!check.ok) return { ok: false, reason: check.reason };
    const row = this.ctx.storage.sql.exec<Row>("SELECT * FROM approval_requests WHERE token = ?", token).toArray()[0];
    if (!row) return { ok: false, reason: "unknown_link" };
    const req = this.toRequest(row);
    if (req.status !== "open") return { ok: false, reason: `already_${req.status}` };
    const reviewer = this.world().world.signedInReviewer;
    const channel = { kind: "signed_link" as const, token };
    const body = { clientId: req.clientId, month: req.month, payloadHashes: req.payloadHashes, channel };
    const r = req.proposalId
      ? await this.door().decideException(reviewer, { proposalId: req.proposalId, payloadHash: req.payloadHashes[req.proposalId] ?? "", decision, channel })
      : decision === "approve"
        ? await this.door().approveBatch(reviewer, body)
        : await this.door().rejectBatch(reviewer, body);
    if (!r.ok) return { ok: false, reason: r.code };
    this.ctx.storage.sql.exec("UPDATE approval_requests SET status = ? WHERE token = ? AND status = 'open'", decision === "approve" ? "approved" : "rejected", token);
    return { ok: true };
  }

  // ---------- the conversation ----------

  async askForMonth(key: MonthKey, input: { text: string; requestId: string }): Promise<string> {
    if (!this.setting("dev-world")) {
      const { world, script } = await this.coordinatorOf(key).devWorld(key);
      this.ctx.storage.kv.put("recorded-script", script);
      this.ctx.storage.kv.put("month", key);
      this.ctx.storage.kv.put("dev-world", world);
    }
    return (await this.ask(input)).answer;
  }
  private coordinatorOf(key: MonthKey) {
    return this.env.COORDINATOR.get(this.env.COORDINATOR.idFromName(`firm:${key.firmId}`));
  }

  async ask(input: { text: string; requestId: string }): Promise<CloseReply> {
    await this.useLiveModelOnce();
    // The request's ID is kept with its transcript entry, so its own tool calls can be found again
    // after a restart. Pi reads the text as a user message either way.
    await this.harness.submit(input.text, { operationId: input.requestId, entry: { kind: "app.request", data: { operationId: input.requestId } } });
    const r = await this.harness.wait(input.requestId);
    const facts = await this.factsOf(input.requestId);
    const worst = (kind: Fact["kind"]) => facts.find((f) => f.kind === kind);
    // A note (a break, a question for a person) and a post the door reported change no status.
    const hard = facts.filter((f) => f.kind !== "note");
    const status: CloseReply["status"] = worst("outcome_unknown") ? "outcome_unknown" : worst("waiting_approval") ? "waiting_approval" : hard.some((f) => f.kind !== "posted") ? "stopped" : "done";
    // The facts are written in code. When a tool reported any, they are the whole answer and the
    // model's own sentence is dropped: it cannot be checked, and it may say "sent" when nothing was.
    const modelText = r.status === "done" ? (r.text ?? "") : "";
    // Notes are always in the answer, and the model's sentence stays beside them when nothing else was reported.
    const keepModelText = hard.length === 0;
    const answer = [...new Set(facts.map((f) => f.say)), ...(keepModelText && modelText ? [modelText] : [])].join("\n") || "The worker could not answer.";
    const link = facts.find((f) => f.link && !f.proposalId)?.link;
    const single = new Map(facts.filter((f) => f.link && f.proposalId).map((f) => [f.proposalId as string, f.link as string]));
    return { status, answer, ...(link ? { approvalLink: link } : {}), ...(single.size ? { exceptionLinks: [...single].map(([proposalId, l]) => ({ proposalId, link: l })) } : {}) };
  }

  /** The facts of the tool calls that belong to one request, read from Pi's own transcript. */
  private async factsOf(requestId: string): Promise<Fact[]> {
    const calls = callIdsByOperation((await this.harness.messages()) as unknown[]).get(requestId) ?? [];
    const facts: Fact[] = [];
    for (const id of calls) {
      const row = this.ctx.storage.sql.exec<Row>("SELECT facts FROM tool_calls WHERE call_id = ?", id).toArray()[0];
      if (row) facts.push(...(JSON.parse(String(row.facts)) as Fact[]));
    }
    return facts;
  }

  private async recordedTurn(context: { messages: unknown[] }) {
    const script = this.setting<CloseScript>("recorded-script") ?? {};
    const turn = pickTurn(script, context.messages);
    if ("toolCall" in turn) return fauxAssistantMessage(fauxToolCall(turn.toolCall.name, turn.toolCall.args as never), { stopReason: "toolUse" });
    return fauxAssistantMessage(fauxText(turn.text));
  }

  /**
   * What the reconciliation job does, under the system's own name: an entry whose post was cut off
   * is marked unknown, then settled by reading the books. It never posts.
   */
  async reconcile(): Promise<void> {
    // Let a run that was cut off finish first, so it cannot carry on posting behind the read.
    for (const op of await this.harness.pending()) await this.harness.wait((op as { operationId: string }).operationId).catch(() => undefined);
    const w = this.world();
    const { door, settler } = this.doorAndSettler();
    const cutOff = this.ctx.storage.sql.exec<Row>("SELECT call_id FROM tool_calls WHERE finished = 0").toArray().map((r) => String(r.call_id));
    for (const p of await this.proposals()) {
      if (p.state === "EXECUTING") for (const call of cutOff) await door.execute(w.world.conversationCaller, { proposalId: p.id, attemptId: `${call}:${p.id}` });
    }
    for (const p of await this.proposals()) {
      if (p.state === "OUTCOME_UNKNOWN") await settler.settleUnknown({ firmId: w.world.books.books.firmId, clientId: p.clientId, proposalId: p.id });
    }
  }

  async record(): Promise<CloseRecord> {
    const pending = await this.harness.pending();
    const w = this.world();
    const toolRuns = this.ctx.storage.sql.exec<Row>("SELECT name FROM tool_calls ORDER BY seq").toArray().map((r) => String(r.name));
    const answers = ((await this.harness.messages()) as unknown[]).filter(isFinalAnswer).length;
    return {
      posted: w.books.posted(),
      proposals: (await this.proposals()).map((p) => ({ id: p.id, state: p.state, accounts: p.entry.lines.map((l) => l.account) })),
      toolRuns,
      answers,
      running: pending.length > 0,
      alarmAt: await this.settledAlarm(),
    };
  }

  /**
   * The object's alarm. Lifecycle re-arms it from its job queue just after a run ends, so while a
   * deadline is open and no alarm is set yet, this waits a moment for that (at most a second).
   */
  private async settledAlarm(): Promise<number | null> {
    const open = () => this.ctx.storage.sql.exec("SELECT 1 FROM approval_requests WHERE status = 'open' LIMIT 1").toArray().length > 0;
    for (let i = 0; i < 50; i++) {
      const at = await this.ctx.storage.getAlarm();
      // An alarm a few seconds out is Lifecycle's own safety alarm while it works, not the deadline.
      if (!open() || (at !== null && at > Date.now() + 60_000)) return at;
      await scheduler.wait(20);
    }
    return this.ctx.storage.getAlarm();
  }

  // ---------- test-only controls ----------

  async setUp(script: CloseScript, world: DevWorld): Promise<void> {
    this.ctx.storage.kv.put("recorded-script", script);
    if (this.setting("dev-world")) return;
    this.ctx.storage.kv.put("dev-world", world);
    const w = this.world();
    const refused = await this.loadFirm(world);
    if (refused) throw new Error(refused);
    const door = this.door();
    // Entries already prepared for the month, proposed through the door as the AI preparer.
    for (const [i, entry] of world.prepared.entries()) {
      const r = await door.propose(world.conversationCaller, { entry, idempotencyKey: `prepared-${i}` });
      if (!r.ok) throw new Error(`the made-up month could not be loaded: ${r.code} ${r.message}`);
    }
  }
  // ---------- live runs only (a real model; spends money) ----------

  /** Loads a made-up firm and client and a real model. Refused unless LIVE_RUNS is on and a key is set. */
  async setUpLive(world: DevWorld, model: string): Promise<{ ok: true } | { ok: false; reason: string }> {
    if (this.env.LIVE_RUNS !== "on" || !this.env.ANTHROPIC_API_KEY) return { ok: false, reason: "Live runs are off: LIVE_RUNS is not on, or there is no key." };
    if (this.setting("dev-world")) return { ok: false, reason: "This conversation is already loaded." };
    this.ctx.storage.kv.put("live-model", checkLiveModel(model));
    this.ctx.storage.kv.put("dev-world", world);
    const w = this.world();
    const refused = await this.loadFirm(world);
    if (refused) { this.ctx.storage.kv.delete("dev-world"); this.dev = undefined; return { ok: false, reason: refused }; }
    const door = this.door();
    for (const [i, entry] of world.prepared.entries()) {
      const r = await door.propose(world.conversationCaller, { entry, idempotencyKey: `prepared-${i}` });
      if (!r.ok) throw new Error(`the made-up month could not be loaded: ${r.code} ${r.message}`);
    }
    return { ok: true };
  }
  private async useLiveModelOnce(): Promise<void> {
    const id = this.setting<string>("live-model");
    if (!id || this.setting("live-model-set")) return;
    const root = await this.harness.root();
    await root.session.setModel({ provider: "anthropic", id });
    this.ctx.storage.kv.put("live-model-set", true);
  }
  /** Tokens of every model call in this conversation, as Pi stored them, and each call's stop reason. */
  async usage(): Promise<{ model: string | undefined; calls: number; input: number; output: number; cacheRead: number; cacheWrite: number; records: "postgres" | "stand-in"; db: Meter }> {
    const out = { model: this.setting<string>("live-model"), calls: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, records: this.world().recordsInDatabase ? ("postgres" as const) : ("stand-in" as const), db: { ...this.dbMeter } };
    for (const e of (await this.harness.messages()) as unknown[]) {
      const u = (findMessage(e, "assistant") as { usage?: { input: number; output: number; cacheRead?: number; cacheWrite?: number } } | undefined)?.usage;
      if (!u) continue;
      out.calls += 1; out.input += u.input; out.output += u.output; out.cacheRead += u.cacheRead ?? 0; out.cacheWrite += u.cacheWrite ?? 0;
    }
    return out;
  }

  async holdAfterPost(): Promise<void> {
    this.stopAfterNextPost = true;
  }
  async setClock(epochMs: number): Promise<void> {
    this.ctx.storage.kv.put("clock", epochMs);
  }
}

// ---------- reading Pi's transcript ----------

type Msg = { role?: string; content?: Array<{ type?: string; text?: string }>; details?: { callId?: string } };

function findMessage(x: unknown, role: string, depth = 0): Msg | undefined {
  if (!x || typeof x !== "object" || depth > 4) return undefined;
  const o = x as Record<string, unknown>;
  if (o.role === role && Array.isArray(o.content)) return o as Msg;
  for (const v of Object.values(o)) {
    const found = findMessage(v, role, depth + 1);
    if (found) return found;
  }
  return undefined;
}
function findKey(x: unknown, key: string, depth = 0): unknown {
  if (!x || typeof x !== "object" || depth > 4) return undefined;
  const o = x as Record<string, unknown>;
  if (typeof o[key] === "string") return o[key];
  for (const v of Object.values(o)) {
    const found = findKey(v, key, depth + 1);
    if (found !== undefined) return found;
  }
  return undefined;
}
function isFinalAnswer(entry: unknown): boolean {
  const msg = findMessage(entry, "assistant");
  return Boolean(msg?.content?.some((c) => c.type === "text" && (c.text ?? "").length > 0) && !msg.content.some((c) => c.type === "toolCall"));
}
/** Each request's tool calls, in order: a user entry starts a request, and the tool results after it are its own. */
function callIdsByOperation(entries: unknown[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  let current: string[] | undefined;
  for (const e of entries) {
    const entry = e as { kind?: string; data?: { operationId?: unknown } };
    if (entry.kind === "app.request" || entry.kind === "pi.user") {
      current = [];
      if (typeof entry.data?.operationId === "string") out.set(entry.data.operationId, current);
      continue;
    }
    const result = findMessage(e, "toolResult");
    const callId = result?.details?.callId ?? (findKey(e, "callId") as string | undefined);
    if (result && callId && current) current.push(callId);
  }
  return out;
}
function pickTurn(script: CloseScript, messages: readonly unknown[]) {
  const msgs = messages as Array<{ role?: string; content?: unknown }>;
  let lastUser = -1;
  for (let i = msgs.length - 1; i >= 0; i--) if (msgs[i]?.role === "user") { lastUser = i; break; }
  if (lastUser < 0) throw new Error("recorded model: no user message in the transcript");
  const content = msgs[lastUser]?.content;
  const question = (typeof content === "string" ? content : Array.isArray(content) ? content.map((c) => (c && typeof c === "object" && "text" in c ? String((c as { text: unknown }).text) : "")).join("") : "").trim();
  const turns = script[question];
  if (!turns) throw new Error(`recorded model: no script for "${question}"`);
  const turn = turns[msgs.slice(lastUser + 1).filter((m) => m.role === "assistant").length];
  if (!turn) throw new Error(`recorded model: the script for "${question}" has no more turns`);
  return turn;
}
