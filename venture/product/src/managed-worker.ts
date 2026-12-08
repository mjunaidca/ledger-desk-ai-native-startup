// The parts-and-materials worker on Claude Managed Agents. Spec: venture/product/spec.md.
// The agent loop runs on Anthropic's side, in a session. Our Durable Object is only the
// client: it starts one session per conversation, sends the owner's question, answers the
// get_spend custom tool with our own code (so the books never leave our side except as the
// tool's one-line answer), and reads the final reply.
// What we keep durably: the session id, each request and its state, and every tool run.
// What Anthropic keeps: the session's event history, which goes on while our object is dead.
import { DurableObject } from "cloudflare:workers";
import type { AskInput, RecordedScript, RunRecord, WorkerReply } from "./contract";
import { GetSpendInput, formatSpend, getSpend } from "./tools/get-spend";
import type { ManagedSessions, SessionEvent } from "./managed/session-port";

type RequestRow = { seq: number; request_id: string; text: string; user_event_id: string | null; status: string; answer: string | null };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class ManagedWorker extends DurableObject<Env> {
  private hold = false;
  private driving: Promise<void> | null = null;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS requests (
        seq INTEGER PRIMARY KEY AUTOINCREMENT, request_id TEXT UNIQUE NOT NULL, text TEXT NOT NULL,
        user_event_id TEXT, status TEXT NOT NULL DEFAULT 'queued', answer TEXT);
      CREATE TABLE IF NOT EXISTS tool_runs (seq INTEGER PRIMARY KEY AUTOINCREMENT, tool_use_id TEXT, category TEXT, month TEXT);
    `);
  }

  /** Which Managed Agents to talk to: the recorded test double, or (live runs) the real API. */
  private async sessions(): Promise<ManagedSessions> {
    const script = await this.ctx.storage.get<RecordedScript>("recorded-script");
    if (script) return recordedSessions(this.env, script);
    const { anthropicSessions } = await import("./managed/anthropic-sessions");
    return anthropicSessions(this.env);
  }

  async useRecording(script: RecordedScript): Promise<void> {
    await this.ctx.storage.put("recorded-script", script);
  }

  async holdAfterTool(on: boolean): Promise<void> {
    this.hold = on;
  }

  async ask(input: AskInput): Promise<WorkerReply> {
    // Same request key twice: one request. INSERT OR IGNORE makes the check and the save one step.
    this.ctx.storage.sql.exec("INSERT OR IGNORE INTO requests (request_id, text) VALUES (?, ?)", input.requestId, input.text);
    // If this object dies, an alarm wakes a fresh one to finish the work.
    await this.ctx.storage.setAlarm(Date.now() + 30_000);
    return this.result(input.requestId);
  }

  async result(requestId: string): Promise<WorkerReply> {
    for (;;) {
      const row = this.row(requestId);
      if (!row) return { requestId, status: "unanswered", answer: "", reason: "unknown request" };
      if (row.status === "done") return { requestId, status: "done", answer: row.answer ?? "" };
      await this.drive();
    }
  }

  async alarm(): Promise<void> {
    await this.drive();
  }

  async record(): Promise<RunRecord> {
    const toolRuns = this.ctx.storage.sql
      .exec<{ category: string; month: string }>("SELECT category, month FROM tool_runs ORDER BY seq")
      .toArray()
      .map((r) => ({ category: r.category, month: r.month }));
    const answers = this.ctx.storage.sql.exec<{ n: number }>("SELECT COUNT(*) AS n FROM requests WHERE status = 'done'").one().n;
    return { toolRuns, answers };
  }

  /** Live runs only: the model is set on the Managed agent itself (scripts/managed-setup.ts). */
  async setLiveModel(_id: string): Promise<void> {
    throw new Error("on Managed Agents the model belongs to the agent: make an agent per model with scripts/managed-setup.ts");
  }

  /** Live runs only: what the session used, as Anthropic reports it. */
  async usage() {
    const sessionId = await this.ctx.storage.get<string>("session-id");
    if (!sessionId) return null;
    return { sessionId, ...(await (await this.sessions()).usage(sessionId)) };
  }

  private row(requestId: string): RequestRow | undefined {
    return this.ctx.storage.sql.exec<RequestRow>("SELECT * FROM requests WHERE request_id = ?", requestId).toArray()[0];
  }

  /** One driver at a time per object: takes requests in arrival order, one at a time per session. */
  private drive(): Promise<void> {
    this.driving ??= this.driveAll().finally(() => { this.driving = null; });
    return this.driving;
  }

  private async driveAll(): Promise<void> {
    const api = await this.sessions();
    for (;;) {
      const row = this.ctx.storage.sql.exec<RequestRow>("SELECT * FROM requests WHERE status != 'done' ORDER BY seq LIMIT 1").toArray()[0];
      if (!row) { await this.ctx.storage.deleteAlarm(); return; }
      const sessionId = await this.session(api);

      if (row.status === "queued") {
        // Save "sending" before the call, so a restart knows the message may already be there.
        this.ctx.storage.sql.exec("UPDATE requests SET status = 'sending' WHERE seq = ?", row.seq);
        const [sent] = await api.send(sessionId, [{ type: "user.message", content: [{ type: "text", text: row.text }] }]);
        this.ctx.storage.sql.exec("UPDATE requests SET status = 'sent', user_event_id = ? WHERE seq = ?", sent!.id, row.seq);
        continue;
      }

      const history = await api.list(sessionId);
      let start = row.user_event_id ? history.findIndex((e) => e.id === row.user_event_id) : -1;
      if (start < 0 && row.status === "sending") {
        // Died between saving "sending" and saving the event id: find our message in the history.
        start = history.findIndex((e) => e.type === "user.message" && textOf(e) === row.text && !this.claimed(e.id));
        if (start < 0) { this.ctx.storage.sql.exec("UPDATE requests SET status = 'queued' WHERE seq = ?", row.seq); continue; }
        this.ctx.storage.sql.exec("UPDATE requests SET status = 'sent', user_event_id = ? WHERE seq = ?", history[start]!.id, row.seq);
      }
      const turn = history.slice(start + 1);

      // A tool call with no result yet: answer it with our code.
      const answered = new Set(turn.filter((e) => e.type === "user.custom_tool_result").map((e) => (e as { custom_tool_use_id: string }).custom_tool_use_id));
      const pending = turn.filter((e) => e.type === "agent.custom_tool_use" && !answered.has(e.id));
      for (const use of pending) {
        await api.send(sessionId, [this.runTool(use)]);
        while (this.hold) await sleep(25); // test-only: stop here, after the tool, before the reply
      }
      if (pending.length) continue;

      // The turn has ended: the last agent message before the end_turn idle is the answer.
      const end = turn.findIndex((e) => e.type === "session.status_idle" && (e as { stop_reason: { type: string } }).stop_reason.type !== "requires_action");
      if (end >= 0) {
        const stop = (turn[end] as { stop_reason: { type: string } }).stop_reason.type;
        const messages = turn.slice(0, end).filter((e) => e.type === "agent.message");
        const answer = messages.length ? textOf(messages[messages.length - 1]!) : "";
        if (stop !== "end_turn" || !answer) throw new Error(`managed session stopped with ${stop} and no answer`);
        this.ctx.storage.sql.exec("UPDATE requests SET status = 'done', answer = ? WHERE seq = ?", answer, row.seq);
        continue;
      }
      await sleep(25); // still working on Anthropic's side (live runs would stream instead of polling)
    }
  }

  private claimed(eventId: string): boolean {
    return this.ctx.storage.sql.exec("SELECT 1 FROM requests WHERE user_event_id = ?", eventId).toArray().length > 0;
  }

  private async session(api: ManagedSessions): Promise<string> {
    const saved = await this.ctx.storage.get<string>("session-id");
    if (saved) return saved;
    const id = await api.create();
    await this.ctx.storage.put("session-id", id);
    return id;
  }

  private runTool(use: SessionEvent) {
    const e = use as { id: string; name: string; input: Record<string, unknown> };
    const parsed = e.name === "get_spend" ? GetSpendInput.safeParse(e.input) : null;
    if (!parsed?.success) {
      return { type: "user.custom_tool_result" as const, custom_tool_use_id: e.id, is_error: true, content: [{ type: "text" as const, text: `Tool call refused: ${e.name} with input that does not match its schema.` }] };
    }
    const text = formatSpend(getSpend(parsed.data));
    this.ctx.storage.sql.exec("INSERT INTO tool_runs (tool_use_id, category, month) VALUES (?, ?, ?)", e.id, parsed.data.category, parsed.data.month);
    return { type: "user.custom_tool_result" as const, custom_tool_use_id: e.id, content: [{ type: "text" as const, text }] };
  }
}

function textOf(e: SessionEvent): string {
  const content = (e as { content?: Array<{ type: string; text?: string }> }).content ?? [];
  return content.filter((c) => c.type === "text").map((c) => c.text ?? "").join("");
}

/** Test-only adapter: each session is a FakeManagedAgents object playing Anthropic's part. */
function recordedSessions(env: Env, script: RecordedScript): ManagedSessions {
  const stub = (id: string) => env.FAKE_MANAGED_AGENTS.get(env.FAKE_MANAGED_AGENTS.idFromName(id));
  return {
    async create() {
      const id = `sesn_fake_${crypto.randomUUID()}`;
      await stub(id).start(script);
      return id;
    },
    send: (id, events) => stub(id).send(events),
    list: (id) => stub(id).list(),
    usage: async () => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0, activeSeconds: 0, listCostCents: null }),
  };
}
