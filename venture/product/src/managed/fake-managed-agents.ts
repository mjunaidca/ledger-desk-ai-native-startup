// Test double of Anthropic's Managed Agents servers. Not Ledger Desk code: it stands where the
// real API would be, so the contract tests run with no key and no model call.
// One Durable Object per session. It keeps the session's events in its own storage, as the
// real service keeps them on Anthropic's side, and it keeps working while our worker is dead:
// when a tool result arrives, it writes the model's next turn at once, whether or not anyone
// is listening. The model turns come from the recorded script given at session start.
import { DurableObject } from "cloudflare:workers";
import type { RecordedScript } from "../contract";
import type { SendEvent, SessionEvent } from "./session-port";

export class FakeManagedAgents extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS events (seq INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT)");
  }

  async start(script: RecordedScript): Promise<void> {
    await this.ctx.storage.put("script", script);
  }

  async list(): Promise<SessionEvent[]> {
    return this.ctx.storage.sql
      .exec<{ body: string }>("SELECT body FROM events ORDER BY seq")
      .toArray()
      .map((r) => JSON.parse(r.body) as SessionEvent);
  }

  async send(events: SendEvent[]): Promise<SessionEvent[]> {
    const sent: SessionEvent[] = [];
    for (const e of events) {
      const history = await this.list();
      const last = history[history.length - 1];
      const waiting = last?.type === "session.status_idle" && (last as { stop_reason: { type: string } }).stop_reason.type === "requires_action";
      // As the real API: while a tool call waits for its result, a new user.message is a 400.
      if (e.type === "user.message" && waiting) throw new Error("400: session is waiting on a custom tool result");
      if (e.type === "user.custom_tool_result") {
        const asked = history.some((h) => h.type === "agent.custom_tool_use" && h.id === e.custom_tool_use_id);
        if (!asked) throw new Error(`400: no custom tool use ${e.custom_tool_use_id}`);
      }
      sent.push(this.append(e));
      await this.modelTurn();
    }
    return sent;
  }

  private append(e: Record<string, unknown>): SessionEvent {
    const id = `sevt_${crypto.randomUUID().replaceAll("-", "").slice(0, 20)}`;
    const ev = { id, processed_at: new Date().toISOString(), ...e } as unknown as SessionEvent;
    this.ctx.storage.sql.exec("INSERT INTO events (body) VALUES (?)", JSON.stringify(ev));
    return ev;
  }

  /** The recorded model's next turn for the newest user message. */
  private async modelTurn(): Promise<void> {
    const script = (await this.ctx.storage.get<RecordedScript>("script")) ?? {};
    const history = await this.list();
    let u = -1;
    for (let i = history.length - 1; i >= 0; i--) if (history[i]!.type === "user.message") { u = i; break; }
    if (u < 0) return;
    const question = ((history[u] as { content: Array<{ text: string }> }).content[0]?.text ?? "").trim();
    const turns = script[question];
    if (!turns) throw new Error(`recorded model: no script for "${question}"`);
    const given = history.slice(u + 1).filter((h) => h.type === "agent.custom_tool_use" || h.type === "agent.message").length;
    const turn = turns[given];
    if (!turn) throw new Error(`recorded model: script for "${question}" has no turn ${given + 1}`);
    if (turn.toolCall) {
      const use = this.append({ type: "agent.custom_tool_use", name: turn.toolCall.name, input: turn.toolCall.args });
      this.append({ type: "session.status_idle", stop_reason: { type: "requires_action", event_ids: [use.id] } });
    } else {
      this.append({ type: "agent.message", content: [{ type: "text", text: turn.text ?? "" }] });
      this.append({ type: "session.status_idle", stop_reason: { type: "end_turn" } });
    }
  }
}
