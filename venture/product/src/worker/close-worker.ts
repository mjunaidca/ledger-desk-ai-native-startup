// The close worker: one Durable Object per conversation, on Pi Durable. It gives the model the
// eleven tools of src/tools/ and nothing else. Every tool goes through the door.
// Pi docs read first (12 December 2026): node_modules/agents/docs/harnesses/pi.md ("Work with
// sessions", "Tools that wait", "How recovery works"), node_modules/agents/docs/lifecycle.md
// ("The job queue") and node_modules/@earendil-works/pi-durable/README.md ("Tools that park").
//
// NOT PRODUCTION YET, and said so plainly: without a database bound, the door's records and the
// made-up books are a development stand-in kept in this object's own storage (src/worker/dev-world.ts).
// Each client's books are opened by the adapter its settings name. Sign-in exists from step 20
// (src/auth/tenant.ts); until /api/v1 (step 20, stage 6) hands a signed-in caller to this object,
// the caller of a conversation is set by setUp(), which only tests call.
//
// Step 20, main decision C+ (14 December 2026): the chat drives the month and never writes to the
// books. Its approve_batch and decide_exception tools, its own approval links, their deadlines and
// its own reconciliation are gone: the month's Workflow does all of that (src/month/).
import type { Asked } from "../privacy/chat";
import { activityLog, notedFile } from "../controls/records";
import { DurableObject } from "cloudflare:workers";
import { conversationOfFirm } from "../month/ids";
import { evidenceKeyOrNull } from "../platform/evidence-key";
import { createModels } from "@earendil-works/pi-ai/models";
import { fauxAssistantMessage, fauxProvider, fauxText, fauxToolCall, InMemoryCredentialStore } from "@earendil-works/pi-ai";
import { anthropicProvider } from "@earendil-works/pi-ai/providers/anthropic";
import { checkLiveModel, PRICES_PER_MTOK } from "../prices";
import { createRegistry, defineExtension, GenerationTask, Harness, hook, type ToolRegistration } from "@earendil-works/pi-durable";
import { PiHarness } from "agents/harness/pi";
import { Lifecycle } from "agents/lifecycle";
import { z } from "zod";
import { type Meter, type RecordsConnection, recordsOver } from "../db/records-connection";
import { admittedRules } from "../rules/admitted";
import { correctionsOn } from "../dsor/correction";
import { createDoorAndSettler } from "../dsor/door";
import { proposeEntriesWithCorrections } from "../tools/accounting";
import type { Caller, Door } from "../dsor/types";
import { type Fact, runTool, type ToolContext, type ToolDef, type ToolResult, TOOLS } from "../tools/index";
import { type Action, authorize } from "../platform/contract";
import { DEFINITIONS } from "../platform/definitions";
import { fitMessages, tokensOf } from "../platform/context";
import { throughGateway } from "../platform/gateway";
import { type AccountFault, sayAccountFault } from "../platform/refusal";
import { MODEL_REGISTRY } from "../platform/models";
import { route } from "../platform/router";
import type { Activity, Assignment, DataClass, ModelRow, Place } from "../platform/types";
import { startMonthAs, startMonthIn } from "../month/start";
import { proveMonth } from "../prove/prove";
import type { CloseRecord, CloseReply, CloseScript, CloseWorker as CloseWorkerSurface, DevWorld } from "./contract";
import { withQuickbooks } from "../dsor/adapters/quickbooks/in-worker";
import { type DevState, openDevWorld, sharedDevWorld } from "./dev-world";
import type { MonthKey, SharedAnswer } from "../month/contract";
import { NOT_PREPARED } from "../month/prepare";
import { aboutMonth } from "../month/for-person";
import { cleaner } from "../privacy/clean";
import { filterFrom } from "../privacy/filter";
import { documentBlocks } from "./document-blocks";
import { CHAT_INSTRUCTIONS, CHAT_INSTRUCTIONS_WITH_CORRECTIONS, CLOSE_INSTRUCTIONS } from "./instructions";
import { type CallIn, costMicros, type EntryLink, type JobKind, type JobRow, logJob, monthJobId } from "../usage/usage";
import { recordSpan } from "../trace/span";
import { type FeedbackStore, memoryFeedback } from "../feedback/feedback";
import { postgresFeedback } from "../feedback/postgres-feedback";
import { searchIn } from "../search/in-worker";

/** A reply, and whether nothing was asked of the worker or no allowed model answered (step 29). */
type Told = CloseReply & { notDone?: true };

/** One model call, as Pi stored it in the transcript (step 25). */
export interface ModelCall {
  /** The conversation's object and the transcript entry: the same call is the same ID however often it is read. */
  callId: string;
  /** The request it answered, when the transcript says. */
  requestId: string | undefined;
  model: string;
  provider: string;
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  at: string;
}
/** The job one request belongs to, kept with the request so that asking again is the same job. */
interface WorkerJob extends JobRow {
  sent: boolean;
}

type Row = Record<string, SqlStorageValue>;
/** Facts that replace the model's own sentence but change no status: what the door reported posted or proposed, and a drafting tool's question. */
const QUIET: ReadonlySet<Fact["kind"]> = new Set(["posted", "drafted", "question"]);

/** Step 24 (F-29, found by Codex): the model's own words about a decision cannot be checked, so what is always true stands beside them. */
const CLAIMS_A_DECISION = /\b(?:approved|signed|posted|paid|finali[sz]ed|committed)\b/i;
const CANNOT_DECIDE = "(From Ledger Desk, not the AI: This chat cannot approve, sign, post or pay. Only the firm's reviewer approves and signs, on Ledger Desk's own page.)";

export class CloseWorker extends DurableObject<Env> implements CloseWorkerSurface {
  // One registry per object, never at module scope (Pi keeps a Harness subscribed to it).
  private registry = this.createRegistry();
  private faux = fauxProvider({ provider: "recorded", models: [{ id: "recorded-claude" }] });
  private dev: DevState | undefined;
  private recordsSql: RecordsConnection | undefined;
  /** Step 26: feedback items, in Postgres when the database is bound; otherwise kept in this object for its life (the stand-in). */
  private feedbackStore: FeedbackStore | undefined;
  private dbMeter: Meter = { transactions: 0, queries: 0, ms: 0, connections: 0 };

  harness = new PiHarness({
    harness: async ({ storage, context, instrument }) => {
      // Live runs: Claude through the key in the environment (never in code). Tests: the recorded provider only.
      const credentials = new InMemoryCredentialStore();
      // A real firm's month and chat (MONTH_MODEL=live) use the same key; LIVE_RUNS stays for the founder's own computer.
      const onOwnComputer = this.env.LIVE_RUNS === "on";
      const key = onOwnComputer || this.env.MONTH_MODEL === "live" ? this.env.ANTHROPIC_API_KEY : undefined;
      if (key) await credentials.modify("anthropic", async () => ({ type: "api_key", key }));
      const models = createModels({ credentials });
      models.setProvider(this.faux.provider);
      // Step 29: a real firm's calls go through AI Gateway and no other way. Without the gateway there is no provider,
      // so the worker says no model is available. Only the founder's own live runs, on made-up data, go direct.
      if (key && this.env.AI && this.env.AI_GATEWAY) {
        models.setProvider(throughGateway({ ai: this.env.AI, gateway: this.env.AI_GATEWAY, about: () => ({ job: this.jobNow ?? "unknown", worker: "close" }), refused: (f) => { this.lastFault = f; } }));
      } else if (key && onOwnComputer) models.setProvider(anthropicProvider());
      return Harness.open(storage, instrument({ models, registry: this.registry }), context);
    },
    defaults: { model: { provider: "recorded", id: "recorded-claude" }, maxTurns: 8 },
  });
  lifecycle = Lifecycle.install(this).use(this.harness);

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    sql.exec("CREATE TABLE IF NOT EXISTS tool_calls (call_id TEXT PRIMARY KEY, seq INTEGER, name TEXT, runs INTEGER NOT NULL DEFAULT 0, finished INTEGER NOT NULL DEFAULT 0, facts TEXT NOT NULL DEFAULT '[]')");
    sql.exec("CREATE TABLE IF NOT EXISTS dev_state (k TEXT PRIMARY KEY, v BLOB)");
    // Step 25: which model calls the firm's coordinator has (it counts them and keeps their rows), and the entries
    // a chat's tool calls proposed, to link to the chat's job.
    sql.exec("CREATE TABLE IF NOT EXISTS usage_sent (call_id TEXT PRIMARY KEY)");
    sql.exec("CREATE TABLE IF NOT EXISTS usage_drafts (attempt_id TEXT NOT NULL, proposal_id TEXT NOT NULL, client_id TEXT NOT NULL, month TEXT NOT NULL, sent INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (attempt_id, proposal_id))");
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
      // The chat posts nothing (C+), so nothing waits on a post here.
      afterPost: async () => undefined,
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
  /** Step 26: where send_feedback keeps an item. The firm is each transaction's own, from the person speaking. */
  private feedback(): FeedbackStore {
    const records = this.records();
    this.feedbackStore ??= records ? postgresFeedback(records) : memoryFeedback();
    return this.feedbackStore;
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
    return createDoorAndSettler({ store: w.store, adapterFor: withQuickbooks(this.env, this.records(), w.adapterFor), rules: admittedRules(), linkSecret: w.world.linkSecret, now: () => this.now(), corrections: correctionsOn(this.env) });
  }

  // ---------- tools ----------

  private createRegistry() {
    const registry = createRegistry();
    // Step 29: the tools are the ones the worker's definition lists for the place it works in (src/platform/definitions.ts).
    // A tool that is not listed is not shown, and the contract refuses it below if it is called anyway.
    const tools = toolsFor(this.place()).map((d) => (d.name === "propose_entries" && correctionsOn(this.env) ? proposeEntriesWithCorrections : d)).map((def): ToolRegistration => ({
      name: def.name,
      description: def.description,
      parameters: z.toJSONSchema(def.input) as object,
      // Safe to run again after a crash: reads change nothing, and every write goes through the
      // door with a key saved by api.memo() before the call, so a rerun cannot post twice.
      replay: "safe",
      execute: async (args, api, context) => {
        // Step 29: the role contract, before anything else, on every call.
        const refused = await this.refusedByContract({ kind: "tool", name: def.name, ...namedIn(args) });
        if (refused) {
          // Kept as a call that never ran, so the reply tells the person in our own words, whatever the model says.
          const callId = await api.memo<string>("attempt", crypto.randomUUID(), context);
          this.ctx.storage.sql.exec("INSERT INTO tool_calls (call_id, seq, name, runs, finished, facts) VALUES (?, (SELECT coalesce(max(seq), 0) + 1 FROM tool_calls), ?, 0, 1, ?) ON CONFLICT DO NOTHING", callId, def.name, JSON.stringify([{ kind: "refused", say: refused.say }] satisfies Fact[]));
          return { output: [{ type: "text", text: `${refused.say} Do not try it again; say what could not be done.` }], details: { callId } };
        }
        const month = this.setting<MonthKey>("month");
        if (month && def.name === "start_month") return { output: [{ type: "text", text: "This month has already started. It proves, asks for approval and posts by itself; ask what needs you to see where it is." }] };
        // A conversation bound to one client's month (askAsIn) acts on that desk only, whatever the model names.
        // Found by the independent review, 14 December 2026: the desk was told to the model but not enforced.
        const desk = this.setting<MonthKey>("desk");
        const named = args as { clientId?: unknown; month?: unknown };
        if (desk && ((named.clientId !== undefined && named.clientId !== desk.clientId) || (named.month !== undefined && named.month !== desk.month))) {
          return { output: [{ type: "text", text: `Not done: this conversation is about ${desk.clientId}, ${desk.month} only. Nothing was read or recorded for another client or month.` }] };
        }
        const attemptId = await api.memo<string>("attempt", crypto.randomUUID(), context);
        const sql = this.ctx.storage.sql;
        const before = sql.exec<Row>("SELECT runs, finished FROM tool_calls WHERE call_id = ?", attemptId).toArray()[0];
        if (before?.finished && def.name !== "open_document") {
          // The call finished and its result was lost with the object: give the same result, run nothing.
          // A document is opened again instead: its picture is not kept with the text.
          return { output: [{ type: "text", text: String(this.setting<string>(`result:${attemptId}`) ?? "") }] };
        }
        // A call that was cut off had passed this already, and its entry may be recorded: it carries on.
        // The month this conversation is about: the month's own worker, or the desk a signed-in person opened.
        const about = month ?? desk;
        // A tool that names no client (step 26: send_feedback) is not the month's to refuse.
        const no = about && !def.readOnly && !def.firmWide && def.name !== "start_month" && !before ? await this.refusedByMonth(about, args) : undefined;
        const running = about ? aboutMonth(this.coordinatorOf(about), about, this.jobNow) : undefined;
        if (no) return { output: [{ type: "text", text: no }] };
        sql.exec("INSERT INTO tool_calls (call_id, seq, name, runs) VALUES (?, (SELECT coalesce(max(seq), 0) + 1 FROM tool_calls), ?, 1) ON CONFLICT(call_id) DO UPDATE SET runs = runs + 1", attemptId, def.name);
        const w = this.world();
        const ctx: ToolContext = {
          door: this.drafting(this.door(), attemptId),
          store: w.store,
          caller: w.world.conversationCaller,
          ...(this.speaker() ? { speaker: this.speaker(), ...(correctionsOn(this.env) ? { move: this.moveByChat() } : {}) } : {}),
          rulebookVersion: admittedRules().version,
          linkSecret: w.world.linkSecret,
          now: () => this.now(),
          documents: async (clientId, month) => w.world.documents.filter(() => clientId === w.world.books.books.clientId && month === w.world.books.month),
          file: (clientId, sha256, by) => this.openedFile(clientId, sha256, by),
          // C+: the chat shows the month's own links and opens none.
          approvals: running?.approvals ?? {
            open: async () => { throw new Error("The chat opens no approval link: the month's Workflow does."); },
            latest: async () => null,
            forProposal: async () => null,
          },
          attempt: { id: attemptId, resumed: Boolean(before) },
          ...(running ? { brief: running.brief, signLink: running.signLink, monthState: running.monthState } : {}),
          // What the month's own worker drafts is the month's own work, so nobody needs telling.
          ...(running && !this.isMonthsOwn() ? { drafted: running.drafted } : {}),
          // C+: a person starts the month's Workflow from the chat; the role and assignment are read again first.
          feedback: this.feedback(),
          clean: cleaner(filterFrom(this.env)),
          search: this.search(),
          ...(this.isMonthsOwn() ? {} : { finishWith: "propose_entries" as const }),
          ...(!month && this.env.MONTHLY_CLOSE ? { startMonth: async (clientId: string, m: string) => (await this.refusedByContract({ kind: "process", name: "monthly-close" })) ? { started: false as const, reason: "not_allowed" as const } : startMonthAs({ store: w.store, start: (key, by) => startMonthIn(this.env, key, by) }, this.speaker() ?? w.world.conversationCaller, clientId, m) } : {}),
        };
        const result: ToolResult = await runTool(def, ctx, args);
        this.ctx.storage.kv.put(`result:${attemptId}`, result.text);
        sql.exec("UPDATE tool_calls SET finished = 1, facts = ? WHERE call_id = ?", JSON.stringify(result.facts), attemptId);
        return { output: [{ type: "text", text: result.text }, ...(result.file ? [{ type: "image" as const, ...result.file }] : [])], details: { callId: attemptId } };
      },
    }));
    registry.install({ name: "ledger-desk-close", sections: [{ key: "role", render: () => (this.isMonthsOwn() ? CLOSE_INSTRUCTIONS : correctionsOn(this.env) ? CHAT_INSTRUCTIONS_WITH_CORRECTIONS : CHAT_INSTRUCTIONS), tag: false }, { key: "desk", render: () => aboutDesk(this.setting<MonthKey>("desk")), tag: false }], tools } as never);
    registry.install(defineExtension({ name: "ledger-desk-pdf", hooks: [hook(GenerationTask, { beforeRequest: ({ messages }) => this.withinBudget(messages), beforeProviderRequest: ({ model, payload }) => (model.api === "anthropic-messages" ? { payload: documentBlocks(payload) } : undefined) })] }));
    return registry;
  }

  // ---------- a chat about a month that is under way ----------

  /** The worker the month's Workflow asks. What it drafts is the month's own work, so nobody needs telling. */
  private isMonthsOwn(): boolean {
    return (this.ctx.id.name ?? "").startsWith("month:");
  }
  private place(): Place {
    return this.isMonthsOwn() ? "month" : "chat";
  }
  /**
   * Step 29: why the worker may not do this, if it may not. The work it is doing is the assignment the firm's
   * coordinator gave it, kept here by our own code; the model's words only say what it asks for. With no assignment
   * nothing is allowed. The coordinator is asked each time, so a worker paused in the middle stops at its next tool.
   */
  private async refusedByContract(action: Action): Promise<{ say: string } | undefined> {
    const a = this.setting<Assignment>("assignment");
    if (!a) return { say: "Refused: this work was not given to the worker. Nothing was done." };
    const definition = DEFINITIONS.find((d) => d.worker === a.worker && d.version === a.version);
    const co = this.coordinatorOf({ firmId: a.firmId, clientId: "", month: "" });
    const d = !definition ? { allow: false as const, reason: "this version of the worker is not known" } : authorize(a, definition, action);
    const now = d.allow ? await co.mayAct(a) : d;
    if (now.allow) return undefined;
    await co.refuseAction(a, action.name, now.reason);
    return { say: `Refused: ${now.reason}. Nothing was done.` };
  }
  /** Why this month takes no entry from here, if it does not. */
  private async refusedByMonth(month: MonthKey, args: unknown): Promise<string | undefined> {
    const a = args as { clientId?: unknown; month?: unknown };
    if (a.clientId !== month.clientId || a.month !== month.month) return "Not recorded: that is another client or month than the one this conversation is about.";
    if (this.isMonthsOwn()) return undefined;
    return aboutMonth(this.coordinatorOf(month), month).refused();
  }

  // ---------- the conversation ----------

  async askForMonth(key: MonthKey, input: { text: string; requestId: string }): Promise<string> {
    if (!this.setting("dev-world")) {
      const { world, script } = await this.coordinatorOf(key).devWorld(key);
      this.ctx.storage.kv.put("recorded-script", script);
      this.ctx.storage.kv.put("month", key);
      this.useLiveModelIfSet();
      this.ctx.storage.kv.put("dev-world", world);
    }
    const reply = await this.askAndSay(input);
    return reply.notDone ? `${NOT_PREPARED}${reply.answer}` : reply.answer;
  }

  /**
   * A signed-in person's chat about one client's month (step 20, stage 8b). The conversation is bound to that
   * client's month and to the first person who opens it. The firm's set-up comes from the coordinator: a test's
   * made-up firm, or the real firm from its records. The caller (the API or a channel) has already checked that
   * the person is assigned to the client; every tool checks it again.
   */
  async askAsIn(person: Caller, key: MonthKey, input: Asked): Promise<CloseReply> {
    const no = (answer: string): CloseReply => ({ status: "stopped", answer });
    if (person.kind !== "human" || person.firmId !== key.firmId) return no("This conversation is not in your firm.");
    const desk = this.setting<MonthKey>("desk");
    if (desk && (desk.firmId !== key.firmId || desk.clientId !== key.clientId || desk.month !== key.month)) return no("This conversation is about another client's month.");
    if (!this.setting("dev-world")) {
      const { world, script } = await this.coordinatorOf(key).devWorld(key);
      this.ctx.storage.kv.put("desk", key);
      // The firm's recorded answers: a test firm's script; a real firm has none, so without a live model
      // the worker can only say it cannot answer.
      this.ctx.storage.kv.put("recorded-script", script ?? {});
      this.useLiveModelIfSet();
      this.ctx.storage.kv.put("dev-world", world);
      const refused = await this.loadFirm(world);
      if (refused) {
        this.ctx.storage.kv.delete("dev-world");
        this.ctx.storage.kv.delete("desk");
        this.dev = undefined;
        return no(refused);
      }
    }
    return this.askAs(person, input);
  }
  /** With MONTH_MODEL=live and a key, a conversation a real firm opens uses Claude (LIVE_MODEL, a priced model). */
  private useLiveModelIfSet(): void {
    if (this.env.MONTH_MODEL !== "live" || !this.env.ANTHROPIC_API_KEY || this.setting("live-model")) return;
    this.ctx.storage.kv.put("live-model", checkLiveModel(this.env.LIVE_MODEL ?? "claude-sonnet-5-5"));
  }
  private coordinatorOf(key: MonthKey) {
    return this.env.COORDINATOR.get(this.env.COORDINATOR.idFromName(`firm:${key.firmId}`));
  }

  async ask(input: { text: string; requestId: string }): Promise<CloseReply> {
    const { notDone: _ours, ...reply } = await this.askAndSay(input);
    return reply;
  }
  /** As ask, and whether the worker could not work at all, which a month must know before it goes on (step 29). */
  private async askAndSay(input: { text: string; requestId: string }): Promise<Told> {
    // Step 25: one request is one job, with one correlation ID on its usage rows and its log line.
    const job = await this.jobFor(input.requestId);
    this.ctx.storage.kv.put("current-job", { correlationId: job.correlationId, jobKind: job.kind });
    const started = Date.now();
    const line = (outcome: string) => {
      const name = job.kind === "month_close" ? "month_ask" : "chat_turn";
      const firm = this.firmOf() ?? "unknown";
      logJob(job.correlationId, { event: name, firm, ms: Date.now() - started, outcome });
      recordSpan({ correlation: job.correlationId, part: "worker", name, start: started, end: Date.now(), status: outcome === "error" ? "error" : "ok", attributes: { firm, outcome } });
    };
    // A live model spends the firm's money: asked first, counted after (the founder's cap, step 20). What an earlier
    // request spent and could not yet be counted is counted before this one may start.
    const owed = await this.sendUsage(input.requestId);
    if (owed) {
      line("not_counted");
      return { status: "stopped", answer: "This firm's spending could not be counted just now, so nothing was done. Try again in a minute.", notDone: true };
    }
    const closed = await this.spendingClosed();
    if (closed) {
      line("budget_closed");
      return { status: "stopped", answer: closed, notDone: true };
    }
    const firmId = this.firmOf();
    if (firmId) {
      // Step 29: the request is one assignment, with its job's own correlation ID.
      const given = await this.coordinatorOf({ firmId, clientId: "", month: "" }).assignWork(firmId, { id: `${this.ctx.id.toString()}:${input.requestId}`, worker: "close", place: this.place(), clientId: job.clientId, month: job.month, correlationId: job.correlationId });
      if (!given.ok) {
        line("not_assigned");
        return { status: "stopped", answer: `The worker is paused or cannot take this work (${given.reason}), so nothing was done. A reviewer can let it go on.`, notDone: true };
      }
      this.ctx.storage.kv.put("assignment", given.assignment);
    }
    let reply: Told | undefined;
    try {
      this.jobNow = job.correlationId;
      reply = await this.askNow(input);
      return reply;
    } finally {
      this.jobNow = undefined;
      await this.sendUsage(input.requestId);
      line(reply?.status ?? "error");
    }
  }
  /** Step 32: search by meaning, its cost beside the current request's other costs. */
  private search(): ToolContext["search"] {
    const search = searchIn(this.env, this.records(), (firmId) => this.coordinatorOf({ firmId, clientId: "", month: "" }));
    const job = this.setting<{ correlationId: string; jobKind: JobKind }>("current-job");
    return search && job ? (firmId, clientId, question, by) => search(firmId, clientId, question, job, by) : undefined;
  }
  /** The firm whose budget a live model call is charged to: the conversation's own firm. */
  private spenderOf(): ReturnType<CloseWorker["coordinatorOf"]> | undefined {
    if (!this.setting("live-model")) return undefined;
    const firmId = this.firmOf();
    return firmId ? this.coordinatorOf({ firmId, clientId: "", month: "" }) : undefined;
  }
  private firmOf(): string | undefined {
    return this.setting<DevWorld>("dev-world")?.firm.firmId;
  }
  private async spendingClosed(): Promise<string | undefined> {
    const co = this.spenderOf();
    if (!co) return undefined;
    const r = await co.mayStart();
    if (r.ok) return undefined;
    return r.reason === "over_budget" ? "This firm's model budget for the month is used up, so nothing was done. A reviewer can raise it." : "The firm's work is stopped, so nothing was done.";
  }

  // ---------- step 25: usage rows ----------

  /**
   * The job of the request being answered, for the log lines its tool calls cause in the month. Pi answers one request
   * of a conversation at a time, so while askNow runs this is its job.
   */
  private jobNow: string | undefined;

  /** The request's job: the month's own job for the month's worker; a new one for each request in a chat. */
  private async jobFor(requestId: string): Promise<WorkerJob> {
    const kept = this.setting<WorkerJob>(`job:${requestId}`);
    if (kept) return kept;
    const month = this.setting<MonthKey>("month");
    const about = month ?? this.setting<MonthKey>("desk");
    const kind: JobKind = this.isMonthsOwn() && month ? "month_close" : "chat_turn";
    const job: WorkerJob = {
      correlationId: kind === "month_close" ? await monthJobId(month!) : crypto.randomUUID(),
      kind,
      clientId: about?.clientId ?? null,
      month: about?.month ?? null,
      what: null,
      startedAt: this.now().toISOString(),
      // The month's job row is the coordinator's, written when the month records that it started.
      sent: kind === "month_close",
    };
    this.ctx.storage.kv.put(`job:${requestId}`, job);
    return job;
  }
  /**
   * Sends the firm's coordinator every model call it does not have yet, with its job and the entries the job's tool
   * calls proposed. The coordinator keeps the rows and charges the budget in one step, and takes the same call twice
   * as once. Before step 25 the conversation's calls were charged as one running total: those are not sent again.
   * Returns true when a call that cost money could not be counted.
   */
  private async sendUsage(requestId: string): Promise<boolean> {
    const firmId = this.firmOf();
    if (!firmId) return false;
    const sql = this.ctx.storage.sql;
    const all = await this.modelCalls();
    if (!this.setting("usage-from")) {
      // The first request since step 25: calls made before it (no job on record) were charged by the old running total.
      for (const c of all) if (!c.requestId || this.setting(`job:${c.requestId}`) === undefined) sql.exec("INSERT INTO usage_sent (call_id) VALUES (?) ON CONFLICT DO NOTHING", c.callId);
      this.ctx.storage.kv.put("usage-from", this.now().toISOString());
    }
    const sent = new Set(sql.exec<Row>("SELECT call_id FROM usage_sent").toArray().map((r) => String(r.call_id)));
    const live = this.setting<string>("live-model");
    const jobs = new Map<string, { job: WorkerJob; requestId: string }>();
    const jobOf = async (id: string | undefined) => {
      const r = id ?? requestId;
      const job = await this.jobFor(r);
      if (!jobs.has(job.correlationId)) jobs.set(job.correlationId, { job, requestId: r });
      return job;
    };
    const current = await jobOf(requestId);
    const calls: CallIn[] = [];
    for (const c of all.filter((x) => !sent.has(x.callId))) {
      const job = await jobOf(c.requestId);
      calls.push({
        callId: c.callId, correlationId: job.correlationId, jobKind: job.kind, clientId: job.clientId,
        model: c.model, provider: c.provider, tokensIn: c.input, tokensOut: c.output, cacheRead: c.cacheRead, cacheWrite: c.cacheWrite,
        // As before step 25: a conversation on a live model is charged at that model's price; recorded answers cost nothing.
        costMicros: live ? costMicros(c.model in PRICES_PER_MTOK ? c.model : live, c).toString() : "0",
        currency: "USD", calledAt: c.at,
        ...this.workOf(job.kind),
        ...this.handoverOf(c),
      });
    }
    // The entries this conversation's tool calls proposed, each linked to the job of the request that made the call.
    const drafts = sql.exec<Row>("SELECT attempt_id, proposal_id, client_id, month FROM usage_drafts WHERE sent = 0").toArray();
    const byRequest = drafts.length ? [...callIdsByOperation((await this.harness.messages()) as unknown[])] : [];
    const entries: EntryLink[] = [];
    for (const d of drafts) {
      const job = await jobOf(byRequest.find(([, ids]) => ids.includes(String(d.attempt_id)))?.[0]);
      entries.push({ correlationId: job.correlationId, proposalId: String(d.proposal_id), clientId: String(d.client_id), month: String(d.month) });
    }
    const newJobs = [...jobs.values()].filter((j) => !j.job.sent);
    if (calls.length === 0 && entries.length === 0 && newJobs.length === 0) return false;
    try {
      await this.coordinatorOf({ firmId, clientId: "", month: "" }).recordUsage(firmId, { jobs: newJobs.map(({ job: { sent: _s, ...j } }) => j), calls, entries });
    } catch {
      logJob(current.correlationId, { event: "usage_not_counted", firm: firmId, calls: calls.length, say: "The firm's coordinator did not take this conversation's usage rows. They are sent again before the next request." }, "warn");
      return calls.some((c) => c.costMicros !== "0");
    }
    for (const c of calls) sql.exec("INSERT INTO usage_sent (call_id) VALUES (?) ON CONFLICT DO NOTHING", c.callId);
    for (const d of drafts) sql.exec("UPDATE usage_drafts SET sent = 1 WHERE attempt_id = ? AND proposal_id = ?", d.attempt_id, d.proposal_id);
    for (const j of newJobs) this.ctx.storage.kv.put(`job:${j.requestId}`, { ...j.job, sent: true });
    return false;
  }
  /** Step 29: the model that should have answered this call, when another one took over. */
  private handoverOf(c: ModelCall): { fallbackFrom?: string; fallbackReason?: string } {
    const h = c.requestId ? this.setting<{ model: string; reason: string }>(`handover:${c.requestId}:${c.model}`) : undefined;
    return h ? { fallbackFrom: h.model, fallbackReason: h.reason } : {};
  }
  /** Step 29: what a call's row says about the work: its worker and version, the kind of work and the kind of data. */
  private workOf(kind: JobKind): { worker: string; workerVersion: number; activity: Activity; dataClass: DataClass } {
    const a = this.setting<Assignment>("assignment");
    return { worker: a?.worker ?? "close", workerVersion: a?.version ?? DEFINITIONS.at(-1)!.version, activity: kind === "month_close" ? "prepare_month" : "chat", dataClass: WORK_DATA };
  }
  /** In a chat, the door remembers which tool call proposed which entry, so the entry can be linked to the chat's job. */
  private drafting(door: Door, attemptId: string): Door {
    // The month's own job holds every entry of its month that no other job proposed, so its worker links nothing.
    if (this.isMonthsOwn()) return door;
    const sql = this.ctx.storage.sql;
    return {
      ...door,
      propose: async (caller, req) => {
        const r = await door.propose(caller, req);
        if (r.ok) sql.exec("INSERT INTO usage_drafts (attempt_id, proposal_id, client_id, month) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING", attemptId, r.value.id, r.value.clientId, r.value.month);
        return r;
      },
    };
  }

  private async askNow(input: { text: string; requestId: string }): Promise<Told> {
    this.tooLarge = false;
    this.ourFault = undefined;
    const r = await this.answered(input);
    if (this.tooLarge) {
      const before = (await this.factsOf(input.requestId)).map((f) => f.say);
      return { status: "stopped", answer: [...before, "There is more to read here than the worker may take in at once, so it stopped rather than leave something out. Ask about fewer documents at a time."].join("\n"), notDone: true };
    }
    if (!r) {
      const before = (await this.factsOf(input.requestId)).map((f) => f.say);
      const ours = this.ourFault;
      const none = ours ? sayAccountFault(ours, "nothing was done") : "No AI model that may see this client's data is answering just now, so nothing was done. Try again in a few minutes.";
      const rest = ours ? sayAccountFault(ours, "the rest was not done") : "Then the AI model stopped answering, so the rest was not done.";
      return { status: "stopped", answer: before.length ? [...before, rest].join("\n") : none, notDone: true };
    }
    const facts = await this.factsOf(input.requestId);
    const worst = (kind: Fact["kind"]) => facts.find((f) => f.kind === kind);
    // A note (a break, a question for a person) and a post the door reported change no status.
    const hard = facts.filter((f) => f.kind !== "note");
    // Pi ended the run without finishing it (too many turns, an error that is not the model's): never told as done.
    const unfinished = r.status !== "done";
    const told: CloseReply["status"] = worst("outcome_unknown") ? "outcome_unknown" : worst("waiting_approval") ? "waiting_approval" : hard.some((f) => !QUIET.has(f.kind)) ? "stopped" : "done";
    const status = unfinished && told === "done" ? "stopped" : told;
    // The facts are written in code. When a tool reported any, they are the whole answer and the
    // model's own sentence is dropped: it cannot be checked, and it may say "sent" when nothing was.
    const modelText = r.status === "done" ? (r.text ?? "") : "";
    // Notes are always in the answer, and the model's sentence stays beside them when nothing else was reported.
    const keepModelText = hard.length === 0;
    const answer = [...new Set(facts.map((f) => f.say)), ...(keepModelText && modelText ? [modelText, ...(CLAIMS_A_DECISION.test(modelText) ? [CANNOT_DECIDE] : [])] : []), ...(unfinished ? ["The worker stopped before it finished."] : [])].join("\n") || "The worker could not answer.";
    const link = facts.find((f) => f.link && !f.proposalId && f.decision !== "sign")?.link;
    const sign = facts.find((f) => f.link && f.decision === "sign")?.link;
    const single = new Map(facts.filter((f) => f.link && f.proposalId).map((f) => [f.proposalId as string, f.link as string]));
    return { status, answer, ...(unfinished ? { notDone: true as const } : {}), ...(link ? { approvalLink: link } : {}), ...(sign ? { signLink: sign } : {}), ...(single.size ? { exceptionLinks: [...single].map(([proposalId, l]) => ({ proposalId, link: l })) } : {}) };
  }

  async askAs(person: Caller, input: Asked): Promise<CloseReply> {
    const no = (answer: string): CloseReply => ({ status: "stopped", answer });
    const w = this.world();
    if (person.kind !== "human" || person.firmId !== w.world.firm.firmId) return no("This conversation is not in your firm.");
    const owner = this.setting<{ firmId: string; userId: string }>("speaker");
    if (owner && (owner.firmId !== person.firmId || owner.userId !== person.userId)) return no("This conversation belongs to another person.");
    if (!owner) this.ctx.storage.kv.put("speaker", { firmId: person.firmId, userId: person.userId });
    this.heard(input);
    const reply = await this.ask({ text: input.text, requestId: input.requestId });
    // A question counts as asked only when the person really gets it.
    const put = this.setting<Move>("move");
    if (put && put.in === input.requestId && !put.yes) {
      if (reply.answer.includes(put.say)) this.ctx.storage.kv.put("move", { ...put, shown: true } satisfies Move);
      else this.ctx.storage.kv.delete("move");
    }
    return reply;
  }
  /**
   * Step 45: keeps what the person typed, and whether it is their yes to the move we just put to them. Only their next
   * message can be that yes, once. The same request arriving again changes nothing.
   */
  private heard(input: Asked): void {
    const said = this.setting<Said[]>("said") ?? [];
    if (this.setting(`job:${input.requestId}`) || said.some((s) => s.requestId === input.requestId)) return;
    const kv = this.ctx.storage.kv;
    kv.put("said", [...said, { requestId: input.requestId, text: input.typed ?? "" }].slice(-SAID_KEPT));
    const put = this.setting<Move>("move");
    if (put?.shown && !put.yes && input.typed !== undefined && isYes(input.typed)) kv.put("move", { ...put, yes: input.typed.trim(), in: input.requestId } satisfies Move);
    else kv.delete("move");
  }
  private moveByChat(): NonNullable<ToolContext["move"]> {
    const now = () => (this.setting<Said[]>("said") ?? []).at(-1)?.requestId;
    return {
      said: () => (this.setting<Said[]>("said") ?? []).map((s) => s.text).filter((t) => t !== ""),
      ask: (key, say) => {
        const put = this.setting<Move>("move");
        const [request, same] = [now(), put?.key === key];
        if (!request || (put && put.in === request && !put.yes && !same)) return false;
        this.ctx.storage.kv.put("move", { key, say, in: request } satisfies Move);
        return true;
      },
      agreed: (key) => {
        const put = this.setting<Move>("move");
        return put?.yes && put.key === key && put.in === now() ? { asked: put.say, answer: put.yes } : null;
      },
    };
  }
  /**
   * A file a member sent and we kept, added to their client's documents through this conversation's door,
   * as them (step 20 review fix). The door checks their membership and assignment again. Only a document
   * received this way can back an expense the model records.
   */
  async receiveDocument(person: Caller, clientId: string, doc: { name: string; mediaType: string; sha256: string }): Promise<{ ok: true } | { ok: false; message: string }> {
    const w = this.world();
    if (person.kind !== "human" || person.firmId !== w.world.firm.firmId) return { ok: false, message: "This conversation is not in your firm." };
    const r = await this.door().attachDocument(person, { clientId, doc });
    return r.ok ? { ok: true } : { ok: false, message: r.message };
  }
  /** A kept file of this conversation's firm: from the evidence store, or put here by a test. */
  private async keptFile(clientId: string, sha256: string): Promise<Uint8Array | null> {
    const key = evidenceKeyOrNull(this.world().world.firm.firmId, clientId, sha256);
    const kept = key ? await this.env.EVIDENCE?.get(key) : null;
    return kept ? new Uint8Array(await kept.arrayBuffer()) : key ? (this.setting<Uint8Array>(`file:${key}`) ?? null) : null;
  }
  /** Step 33: the same file, opened by someone: kept in the firm's log first. Without a database there is no log and no real firm. */
  private openedFile(clientId: string, sha256: string, by: string | null): Promise<Uint8Array | null> {
    const records = this.records();
    if (!records) return this.keptFile(clientId, sha256);
    return notedFile(this.world().world.firm.firmId, activityLog(records).note, (c, s) => this.keptFile(c, s))(clientId, sha256, by);
  }
  /** Test-only: stands in for the evidence store. */
  async keepFile(key: string, bytes: Uint8Array): Promise<void> {
    this.ctx.storage.kv.put(`file:${key}`, bytes);
  }
  /** The person who owns this conversation, if a signed-in person opened it. Their role is read again by each tool. */
  private speaker(): Caller | undefined {
    const s = this.setting<{ firmId: string; userId: string }>("speaker");
    // The roles here are a placeholder: runTool reads the real ones from our records on every call.
    return s ? { ...s, roles: ["viewer"], kind: "human" } : undefined;
  }

  /** The facts of the tool calls that belong to one request, read from Pi's own transcript. */
  private async factsOf(requestId: string): Promise<Fact[]> {
    const calls = callIdsByOperation((await this.harness.messages()) as unknown[]).get(requestId) ?? [];
    const facts: Fact[] = [];
    for (const id of calls) {
      const row = this.ctx.storage.sql.exec<Row>("SELECT facts FROM tool_calls WHERE call_id = ?", id).toArray()[0];
      if (row) facts.push(...(JSON.parse(String(row.facts)) as Fact[]));
    }
    return finishedFirst(facts.filter((f, i) => !f.unlessLater || !facts.slice(i + 1).some((x) => x.kind === "drafted" || x.kind === "question")));
  }

  private async recordedTurn(context: { messages: unknown[] }) {
    const script = this.setting<CloseScript>("recorded-script") ?? {};
    const turn = pickTurn(script, context.messages);
    if ("toolCall" in turn) return fauxAssistantMessage(fauxToolCall(turn.toolCall.name, turn.toolCall.args as never), { stopReason: "toolUse" });
    return fauxAssistantMessage(fauxText(turn.text));
  }

  async record(): Promise<CloseRecord> {
    const pending = await this.harness.pending();
    const w = this.world();
    const toolRuns = this.ctx.storage.sql.exec<Row>("SELECT name FROM tool_calls WHERE runs > 0 ORDER BY seq").toArray().map((r) => String(r.name));
    const answers = ((await this.harness.messages()) as unknown[]).filter(isFinalAnswer).length;
    return {
      posted: w.books.posted(),
      proposals: (await this.proposals()).map((p) => ({ id: p.id, state: p.state, accounts: p.entry.lines.map((l) => l.account) })),
      toolRuns,
      answers,
      running: pending.length > 0,
      alarmAt: await this.ctx.storage.getAlarm(),
    };
  }

  /**
   * Step 30: deletes this conversation, for a firm that leaves: the chat, tool calls, drafts not sent and its alarm.
   * Only for the firm whose name the conversation carries. Answers how much is left, which must be 0.
   */
  async forget(firmId: string): Promise<{ left: number }> {
    const name = this.ctx.id.name ?? "";
    if (!conversationOfFirm(name, firmId)) throw new Error("This conversation belongs to another firm.");
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
    const tables = this.ctx.storage.sql.exec<{ n: number }>("SELECT count(*) AS n FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\' AND name NOT LIKE 'sqlite\\_%' ESCAPE '\\'").one().n;
    return { left: Number(tables) + [...this.ctx.storage.kv.list()].length };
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
    }    // Standing in for the month's Workflow, which proves the month (C+): the chat does not.
    if (world.proved) {
      const proved = await proveMonth({ door, store: w.store, rulebookVersion: admittedRules().version, now: () => this.now() }, world.conversationCaller, { clientId: world.books.books.clientId, month: world.books.month, documents: world.documents });
      if (proved.stopped) throw new Error(`the made-up month could not be proved: ${proved.stopped.reason}`);
    }
  }
  // ---------- live runs only (a real model; spends money) ----------

  /** Loads a made-up firm and client and a real model. Refused unless LIVE_RUNS is on and a key is set. */
  async setUpLive(world: DevWorld, model: string): Promise<{ ok: true } | { ok: false; reason: string }> {
    if (this.env.LIVE_RUNS !== "on" || !this.env.ANTHROPIC_API_KEY) return { ok: false, reason: "Live runs are off: LIVE_RUNS is not on, or there is no key." };
    if (this.setting("dev-world")) return { ok: false, reason: "This conversation is already loaded." };
    this.ctx.storage.kv.put("live-model", checkLiveModel(model));
    // An eval names the model it measures, so the router does not choose.
    this.ctx.storage.kv.put("live-model-named", true);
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
  // ---------- step 29: which model answers ----------

  /** The register of models, and which of Pi's providers serves each. Fields, so a test can stand in made-up models. */
  registryRows: readonly ModelRow[] = MODEL_REGISTRY;
  providerOf = (m: ModelRow): string => (m.host === "anthropic" ? "anthropic" : "cloudflare-workers-ai");
  contextBudget = (): number => DEFINITIONS.at(-1)!.places[this.place()]!.contextTokens;

  /** What the model's maker said to the newest call, when it was about our own account with them (src/platform/refusal.ts). */
  private lastFault: AccountFault | undefined;
  /** Set when that is why no model answered this request: every model we asked refused our account, so trying again won't help. */
  private ourFault: AccountFault | undefined;
  /** True once the request being answered needed more than its budget. */
  private tooLarge = false;
  /** Leaves out what earlier requests' tools returned when a request would pass the assignment's budget. */
  private withinBudget<M extends { role?: string; content?: unknown }>(messages: readonly M[]): { messages: M[] } {
    const fit = fitMessages(messages, this.contextBudget());
    if (fit.ok) return { messages: fit.messages };
    // Nothing the work must read is cut in silence. Pi carries on when a hook throws, so the model is asked for one
    // word instead, and askNow answers in our own words.
    this.tooLarge = true;
    return { messages: [{ role: "user", content: [{ type: "text", text: "Reply with the one word: stopped." }], timestamp: Date.now() } as unknown as M] };
  }
  /**
   * Hands the request to the first model the policy allows, and to the next one when that fails. The transcript goes on
   * as it is, so a tool that ran is not run again. Only the router's list is ever used: a model that may not see the
   * data, or has not passed this job's tests, is not on it. Returns undefined when no allowed model answered.
   */
  private async answered(input: { text: string; requestId: string }): Promise<{ status: string; text?: string } | undefined> {
    const send = async () => {
      // The request's ID is kept with its transcript entry, so its own tool calls can be found again
      // after a restart. Pi reads the text as a user message either way.
      await this.harness.submit(input.text, { operationId: input.requestId, entry: { kind: "app.request", data: { operationId: input.requestId } } });
      return this.harness.wait(input.requestId);
    };
    const live = this.setting<string>("live-model");
    // Recorded answers in tests. A conversation from before step 29 is routed like any other.
    if (!live) return send();
    const named = this.setting("live-model-named") === true;
    const root = await this.harness.root();
    const activity: Activity = this.isMonthsOwn() ? "prepare_month" : "chat";
    const tokens = Math.min(this.contextBudget(), tokensOf(await this.harness.messages()) + tokensOf(input.text)) + ANSWER_TOKENS;
    const down: string[] = [];
    const faults: Array<AccountFault | undefined> = [];
    let failed: { model: string; reason: string } | undefined;
    for (;;) {
      const r = named ? { kind: "route" as const, models: down.length ? [] : [live] } : route({ activity, dataClass: WORK_DATA, tokens, down }, this.registryRows);
      const id = r.kind === "route" ? r.models[0] : undefined;
      if (!id) {
        const a = this.setting<Assignment>("assignment");
        const why = `${r.kind === "wait" ? r.reason : "the model did not answer"}${failed ? ` (${failed.model}: ${failed.reason})` : ""}`;
        this.ourFault = faults.every((f) => f) ? faults.at(-1) : undefined;
        if (a) await this.coordinatorOf({ firmId: a.firmId, clientId: "", month: "" }).refuseAction(a, "model", why);
        return undefined;
      }
      const row = this.registryRows.find((m) => m.id === id);
      await root.session.setModel({ provider: named || !row ? "anthropic" : this.providerOf(row), id });
      // Kept before the call, so its usage row names the hand-over even if this object restarts in between.
      if (failed) this.ctx.storage.kv.put(`handover:${input.requestId}:${id}`, failed);
      this.lastFault = undefined;
      let out = await send();
      if (out.status !== "done" && MODEL_FAILED.has(out.reason ?? "")) {
        // The request was tried already (just now by another model, or earlier when none was up): go on from where it is.
        const again = (this.setting<number>(`tries:${input.requestId}`) ?? 0) + 1;
        const first = again === 1 && down.length === 0;
        this.ctx.storage.kv.put(`tries:${input.requestId}`, again);
        if (!first) {
          const operationId = `${input.requestId}:try-${again}`;
          await this.harness.continue({ operationId });
          out = await this.harness.wait(operationId);
        }
      }
      if (this.tooLarge || out.status === "done" || !MODEL_FAILED.has(out.reason ?? "")) return out;
      down.push(id);
      faults.push(this.lastFault);
      failed = { model: id, reason: out.reason === "no_model" ? "not available" : this.lastFault ? "refused our own account" : "did not answer" };
    }
  }
  /** Tokens of every model call in this conversation, as Pi stored them. */
  async usage(): Promise<{ model: string | undefined; calls: number; input: number; output: number; cacheRead: number; cacheWrite: number; records: "postgres" | "stand-in"; db: Meter }> {
    const out = { model: this.setting<string>("live-model"), calls: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, records: this.world().recordsInDatabase ? ("postgres" as const) : ("stand-in" as const), db: { ...this.dbMeter } };
    for (const c of await this.modelCalls()) {
      out.calls += 1; out.input += c.input; out.output += c.output; out.cacheRead += c.cacheRead; out.cacheWrite += c.cacheWrite;
    }
    return out;
  }
  /** Step 25: each model call in this conversation, in order, with the request it answered. */
  async modelCalls(): Promise<ModelCall[]> {
    const out: ModelCall[] = [];
    let requestId: string | undefined;
    for (const e of (await this.harness.messages()) as unknown[]) {
      const entry = e as { id?: unknown; kind?: string; data?: { operationId?: unknown } };
      if (entry.kind === "app.request" || entry.kind === "pi.user") {
        if (typeof entry.data?.operationId === "string") requestId = entry.data.operationId;
        continue;
      }
      const m = findMessage(e, "assistant") as { usage?: { input: number; output: number; cacheRead?: number; cacheWrite?: number }; model?: unknown; provider?: unknown; timestamp?: unknown } | undefined;
      if (!m?.usage) continue;
      out.push({
        callId: `${this.ctx.id.toString()}:${String(entry.id ?? out.length)}`,
        requestId,
        model: typeof m.model === "string" ? m.model : "unknown",
        provider: typeof m.provider === "string" ? m.provider : "unknown",
        input: m.usage.input, output: m.usage.output, cacheRead: m.usage.cacheRead ?? 0, cacheWrite: m.usage.cacheWrite ?? 0,
        at: new Date(typeof m.timestamp === "number" ? m.timestamp : this.now().getTime()).toISOString(),
      });
    }
    return out;
  }

  async setClock(epochMs: number): Promise<void> {
    this.ctx.storage.kv.put("clock", epochMs);
  }
}

// ---------- step 29: the worker's definition ----------

/** Both kinds of work read receipts and names, so both carry the strictest stamp (docs/platform-policy.md section 2). Set here, never by the model. */
const WORK_DATA: DataClass = "personal";
/** Room kept for an answer when a model's size is checked. */
const ANSWER_TOKENS = 8_000;
/** Pi's words for a run that ended because the model failed, after Pi's own retries. Anything else is not the model's fault. */
const MODEL_FAILED = new Set(["model_error", "no_model"]);
/**
 * Step 45: when a document was finished, its draft or question opens the reply, so a phone's limit cuts something else.
 * Then what was looked up before it: a rule the worker read for itself is left out, and the month's own lines are told as
 * they were, because by now that document has been looked at. Nothing else is dropped, and other replies keep their order.
 */
function finishedFirst(facts: Fact[]): Fact[] {
  const last = facts.findLastIndex((f) => f.kind === "drafted" || f.kind === "question");
  if (last < 0) return facts;
  const before = facts.slice(0, last + 1);
  const notes = before.filter((f) => f.kind === "note" && f.lookedUp !== "for_itself");
  return [
    ...before.filter((f) => f.kind !== "note"),
    ...notes.map((f) => (f.lookedUp === "how_it_stood" ? { ...f, say: `Before this document, the month stood like this:\n${f.say}` } : f)),
    ...facts.slice(last + 1),
  ];
}
function toolsFor(place: Place): ToolDef[] {
  return DEFINITIONS.at(-1)!.places[place]!.tools.map((name) => {
    const def = TOOLS.find((t) => t.name === name);
    if (!def) throw new Error(`the worker's definition names a tool that does not exist: ${name}`);
    return def;
  });
}
/** Step 45: a person's own messages, kept so a reviewer can read them beside an entry that rests on them. */
interface Said { requestId: string; text: string }
const SAID_KEPT = 3;
/** One move put to the person: in which request it was asked, and later the request that said yes. */
interface Move { key: string; say: string; in: string; shown?: true; yes?: string }
const YES = new Set(["yes", "yes please", "yes thanks", "yes thank you", "yes do it", "yes go ahead", "yes that is right", "yes thats right", "yes correct", "yep", "yeah", "ok", "okay", "confirm", "confirmed", "go ahead", "do it"]);
/** A plain yes and nothing more. "Yes, but only half" is not one, so the person is asked again. */
const isYes = (typed: string) => YES.has(typed.toLowerCase().replace(/['’]/g, "").replace(/[\s\p{P}\p{S}]+/gu, " ").trim());
/** Step 45: whose month this chat is about, from what we stored when it was opened, never from a message. The tools enforce it. */
const aboutDesk = (desk: MonthKey | undefined) => desk && `This conversation is about the client whose ID is ${desk.clientId}, and the month ${desk.month}. Give those to every tool that asks for a client or a month, and read a day without a year as a day of that month. Never ask the person for either.`;

/** The client and month a tool call names, when it names them as words. */
function namedIn(args: unknown): { clientId?: string; month?: string } {
  const a = (args ?? {}) as { clientId?: unknown; month?: unknown };
  return { ...(typeof a.clientId === "string" ? { clientId: a.clientId } : {}), ...(typeof a.month === "string" ? { month: a.month } : {}) };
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

// Assumed by Claude (step 25, usage rows):
// - Pi stores each model call as one transcript entry with its usage, model, provider and time; the entry's ID is
//   stable, so the conversation's ID and the entry's ID name the call for good.
// - The first request after step 25 marks calls made before it as sent: the old running total had charged them.
// - Pi answers one request of a conversation at a time, so jobNow is the request being answered while askNow runs.
// - Step 30 (22 December 2026): forget() clears the whole object, so it is called only for a conversation whose name is the firm's; a file kept in the conversation's own storage goes with it.
