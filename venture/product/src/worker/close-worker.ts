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
import { DurableObject } from "cloudflare:workers";
import { createModels } from "@earendil-works/pi-ai/models";
import { fauxAssistantMessage, fauxProvider, fauxText, fauxToolCall, InMemoryCredentialStore } from "@earendil-works/pi-ai";
import { anthropicProvider } from "@earendil-works/pi-ai/providers/anthropic";
import { checkLiveModel, costUsd } from "../prices";
import { createRegistry, defineExtension, GenerationTask, Harness, hook, type ToolRegistration } from "@earendil-works/pi-durable";
import { PiHarness } from "agents/harness/pi";
import { Lifecycle } from "agents/lifecycle";
import { z } from "zod";
import { type Meter, type RecordsConnection, recordsOver } from "../db/records-connection";
import { admittedRules } from "../rules/admitted";
import { createDoorAndSettler } from "../dsor/door";
import type { Caller, Door } from "../dsor/types";
import { type Fact, MONTH_TOOLS, PERSON_TOOLS, runTool, type ToolContext, type ToolResult } from "../tools/index";
import { startMonthAs, startMonthIn } from "../month/start";
import { proveMonth } from "../prove/prove";
import type { CloseRecord, CloseReply, CloseScript, CloseWorker as CloseWorkerSurface, DevWorld } from "./contract";
import { type DevState, openDevWorld, sharedDevWorld } from "./dev-world";
import type { MonthKey, SharedAnswer } from "../month/contract";
import { aboutMonth } from "../month/for-person";
import { documentBlocks } from "./document-blocks";
import { CLOSE_INSTRUCTIONS } from "./instructions";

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
  private dbMeter: Meter = { transactions: 0, queries: 0, ms: 0, connections: 0 };

  harness = new PiHarness({
    harness: async ({ storage, context, instrument }) => {
      // Live runs: Claude through the key in the environment (never in code). Tests: the recorded provider only.
      const credentials = new InMemoryCredentialStore();
      // A real firm's month and chat (MONTH_MODEL=live) use the same key; LIVE_RUNS stays for the founder's own computer.
      const key = this.env.LIVE_RUNS === "on" || this.env.MONTH_MODEL === "live" ? this.env.ANTHROPIC_API_KEY : undefined;
      if (key) await credentials.modify("anthropic", async () => ({ type: "api_key", key }));
      const models = createModels({ credentials });
      models.setProvider(this.faux.provider);
      if (key) models.setProvider(anthropicProvider());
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
    // The month's own worker has nobody to talk to, so it gets its own small set; every person gets the same seven.
    const tools = (this.isMonthsOwn() ? MONTH_TOOLS : PERSON_TOOLS).map((def): ToolRegistration => ({
      name: def.name,
      description: def.description,
      parameters: z.toJSONSchema(def.input) as object,
      // Safe to run again after a crash: reads change nothing, and every write goes through the
      // door with a key saved by api.memo() before the call, so a rerun cannot post twice.
      replay: "safe",
      execute: async (args, api, context) => {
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
        const no = about && !def.readOnly && def.name !== "start_month" && !before ? await this.refusedByMonth(about, args) : undefined;
        const running = about ? aboutMonth(this.coordinatorOf(about), about) : undefined;
        if (no) return { output: [{ type: "text", text: no }] };
        sql.exec("INSERT INTO tool_calls (call_id, seq, name, runs) VALUES (?, (SELECT coalesce(max(seq), 0) + 1 FROM tool_calls), ?, 1) ON CONFLICT(call_id) DO UPDATE SET runs = runs + 1", attemptId, def.name);
        const w = this.world();
        const ctx: ToolContext = {
          door: this.door(),
          store: w.store,
          caller: w.world.conversationCaller,
          ...(this.speaker() ? { speaker: this.speaker() } : {}),
          rulebookVersion: admittedRules().version,
          linkSecret: w.world.linkSecret,
          now: () => this.now(),
          documents: async (clientId, month) => w.world.documents.filter(() => clientId === w.world.books.books.clientId && month === w.world.books.month),
          file: (clientId, sha256) => this.keptFile(clientId, sha256),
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
          ...(!month && this.env.MONTHLY_CLOSE ? { startMonth: (clientId: string, m: string) => startMonthAs({ store: w.store, start: (key, by) => startMonthIn(this.env, key, by) }, this.speaker() ?? w.world.conversationCaller, clientId, m) } : {}),
        };
        const result: ToolResult = await runTool(def, ctx, args);
        this.ctx.storage.kv.put(`result:${attemptId}`, result.text);
        sql.exec("UPDATE tool_calls SET finished = 1, facts = ? WHERE call_id = ?", JSON.stringify(result.facts), attemptId);
        return { output: [{ type: "text", text: result.text }, ...(result.file ? [{ type: "image" as const, ...result.file }] : [])], details: { callId: attemptId } };
      },
    }));
    registry.install({ name: "ledger-desk-close", sections: [{ key: "role", render: () => CLOSE_INSTRUCTIONS, tag: false }], tools } as never);
    registry.install(defineExtension({ name: "ledger-desk-pdf", hooks: [hook(GenerationTask, { beforeProviderRequest: ({ model, payload }) => (model.api === "anthropic-messages" ? { payload: documentBlocks(payload) } : undefined) })] }));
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
    return (await this.ask(input)).answer;
  }

  /**
   * A signed-in person's chat about one client's month (step 20, stage 8b). The conversation is bound to that
   * client's month and to the first person who opens it. The firm's set-up comes from the coordinator: a test's
   * made-up firm, or the real firm from its records. The caller (the API or a channel) has already checked that
   * the person is assigned to the client; every tool checks it again.
   */
  async askAsIn(person: Caller, key: MonthKey, input: { text: string; requestId: string }): Promise<CloseReply> {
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
    // A live model spends the firm's money: asked first, counted after (the founder's cap, step 20).
    const closed = await this.spendingClosed();
    if (closed) return { status: "stopped", answer: closed };
    await this.useLiveModelOnce();
    try {
      return await this.askNow(input);
    } finally {
      await this.chargeSpending();
    }
  }
  /** The firm whose budget a live model call is charged to: the conversation's own firm. */
  private spenderOf(): ReturnType<CloseWorker["coordinatorOf"]> | undefined {
    if (!this.setting("live-model")) return undefined;
    const firmId = this.setting<DevWorld>("dev-world")?.firm.firmId;
    return firmId ? this.coordinatorOf({ firmId, clientId: "", month: "" }) : undefined;
  }
  private async spendingClosed(): Promise<string | undefined> {
    const co = this.spenderOf();
    if (!co) return undefined;
    const r = await co.mayStart();
    if (r.ok) return undefined;
    return r.reason === "over_budget" ? "This firm's model budget for the month is used up, so nothing was done. A reviewer can raise it." : "The firm's work is stopped, so nothing was done.";
  }
  /** Charges what this conversation's model calls cost since the last charge, in millionths of a dollar, rounded up. */
  private async chargeSpending(): Promise<void> {
    const co = this.spenderOf();
    const model = this.setting<string>("live-model");
    if (!co || !model) return;
    const u = await this.usage();
    const total = BigInt(Math.ceil(costUsd(model, u) * 1_000_000));
    const before = BigInt(this.setting<string>("charged-micros") ?? "0");
    if (total <= before) return;
    const delta = total - before;
    await co.charge(`${delta / 1_000_000n}.${(delta % 1_000_000n).toString().padStart(6, "0")}`);
    // Counted even when the charge was refused: the money is spent, and the refusal closes the month to new work.
    this.ctx.storage.kv.put("charged-micros", total.toString());
  }

  private async askNow(input: { text: string; requestId: string }): Promise<CloseReply> {
    // The request's ID is kept with its transcript entry, so its own tool calls can be found again
    // after a restart. Pi reads the text as a user message either way.
    await this.harness.submit(input.text, { operationId: input.requestId, entry: { kind: "app.request", data: { operationId: input.requestId } } });
    const r = await this.harness.wait(input.requestId);
    const facts = await this.factsOf(input.requestId);
    const worst = (kind: Fact["kind"]) => facts.find((f) => f.kind === kind);
    // A note (a break, a question for a person) and a post the door reported change no status.
    const hard = facts.filter((f) => f.kind !== "note");
    const status: CloseReply["status"] = worst("outcome_unknown") ? "outcome_unknown" : worst("waiting_approval") ? "waiting_approval" : hard.some((f) => !QUIET.has(f.kind)) ? "stopped" : "done";
    // The facts are written in code. When a tool reported any, they are the whole answer and the
    // model's own sentence is dropped: it cannot be checked, and it may say "sent" when nothing was.
    const modelText = r.status === "done" ? (r.text ?? "") : "";
    // Notes are always in the answer, and the model's sentence stays beside them when nothing else was reported.
    const keepModelText = hard.length === 0;
    const answer = [...new Set(facts.map((f) => f.say)), ...(keepModelText && modelText ? [modelText, ...(CLAIMS_A_DECISION.test(modelText) ? [CANNOT_DECIDE] : [])] : [])].join("\n") || "The worker could not answer.";
    const link = facts.find((f) => f.link && !f.proposalId && f.decision !== "sign")?.link;
    const sign = facts.find((f) => f.link && f.decision === "sign")?.link;
    const single = new Map(facts.filter((f) => f.link && f.proposalId).map((f) => [f.proposalId as string, f.link as string]));
    return { status, answer, ...(link ? { approvalLink: link } : {}), ...(sign ? { signLink: sign } : {}), ...(single.size ? { exceptionLinks: [...single].map(([proposalId, l]) => ({ proposalId, link: l })) } : {}) };
  }

  async askAs(person: Caller, input: { text: string; requestId: string }): Promise<CloseReply> {
    const no = (answer: string): CloseReply => ({ status: "stopped", answer });
    const w = this.world();
    if (person.kind !== "human" || person.firmId !== w.world.firm.firmId) return no("This conversation is not in your firm.");
    const owner = this.setting<{ firmId: string; userId: string }>("speaker");
    if (owner && (owner.firmId !== person.firmId || owner.userId !== person.userId)) return no("This conversation belongs to another person.");
    if (!owner) this.ctx.storage.kv.put("speaker", { firmId: person.firmId, userId: person.userId });
    return this.ask(input);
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
    const key = `evidence/${this.world().world.firm.firmId}/${clientId}/${sha256}`;
    const kept = await this.env.EVIDENCE?.get(key);
    return kept ? new Uint8Array(await kept.arrayBuffer()) : (this.setting<Uint8Array>(`file:${key}`) ?? null);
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
    return facts.filter((f, i) => !f.unlessLater || !facts.slice(i + 1).some((x) => x.kind === "drafted" || x.kind === "question"));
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
    const toolRuns = this.ctx.storage.sql.exec<Row>("SELECT name FROM tool_calls ORDER BY seq").toArray().map((r) => String(r.name));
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
