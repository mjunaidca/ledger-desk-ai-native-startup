// The parts-and-materials worker on the OpenAI Agents SDK, in a Cloudflare Durable Object.
// Spec: venture/product/spec.md. Built as the academy asks: the SDK's own run loop, with NO durability
// added by us. The conversation and its runs live in memory, so a kill loses them. That is the point.
import { DurableObject } from "cloudflare:workers";
import { Agent, run, setTracingDisabled, tool, Usage, type Model, type ModelRequest, type ModelResponse } from "@openai/agents";
import { aisdk } from "@openai/agents-extensions/ai-sdk";
import { createAnthropic } from "@ai-sdk/anthropic";
import type { AskInput, RecordedScript, RunRecord, WorkerReply } from "./contract";
import { GetSpendInput, formatSpend, GET_SPEND_DESCRIPTION, getSpend } from "./tools/get-spend";
import { INSTRUCTIONS } from "./instructions";
import { pickRecordedTurn } from "./recorded";
import { checkLiveModel } from "./prices";

// The SDK sends traces to OpenAI by default. Ledger Desk's data rule: no data leaves for a
// vendor we haven't chosen, so tracing is off.
setTracingDisabled(true);

type Item = Record<string, unknown>;

export class SdkWorker extends DurableObject<Env> {
  private hold = false;
  /** In memory only: the replies by request key, and the conversation so far. */
  private runs = new Map<string, Promise<WorkerReply>>();
  private history: Item[] = [];
  private queue: Promise<unknown> = Promise.resolve();
  private tokens = { calls: 0, input: 0, output: 0 };

  /** Live runs only: Claude through the AI SDK adapter, key from .dev.vars, model from LIVE_MODEL. */
  private liveModel(): Model {
    if (!this.env.ANTHROPIC_API_KEY) throw new Error("live runs need ANTHROPIC_API_KEY in .dev.vars");
    const anthropic = createAnthropic({ apiKey: this.env.ANTHROPIC_API_KEY });
    return aisdk(anthropic(this.liveModelId())) as unknown as Model;
  }

  private chosenModel: string | undefined;

  private liveModelId(): string {
    return checkLiveModel(this.chosenModel ?? this.env.LIVE_MODEL ?? "claude-sonnet-5-5");
  }

  /** Live runs only: choose this conversation's model before its first question. */
  async setLiveModel(id: string): Promise<void> {
    if (this.tokens.calls > 0) throw new Error("this conversation already has its model");
    this.chosenModel = checkLiveModel(id);
  }

  /** Live runs only: tokens of every model call in this conversation (in memory, like the rest). */
  async usage() {
    return { model: this.liveModelId(), ...this.tokens, cacheRead: 0, cacheWrite: 0 };
  }

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS tool_runs (seq INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT, month TEXT)",
    );
  }

  private agent(model: Model) {
    const getSpendTool = tool({
      name: "get_spend",
      description: GET_SPEND_DESCRIPTION,
      parameters: GetSpendInput,
      execute: async (args) => {
        const result = getSpend(args);
        this.ctx.storage.sql.exec("INSERT INTO tool_runs (category, month) VALUES (?, ?)", args.category, args.month);
        return formatSpend(result);
      },
    });
    return new Agent({ name: "Ledger Desk spend worker", instructions: INSTRUCTIONS, model, tools: [getSpendTool] });
  }

  async useRecording(script: RecordedScript): Promise<void> {
    await this.ctx.storage.put("recorded-script", script);
  }

  async holdAfterTool(on: boolean): Promise<void> {
    this.hold = on;
  }

  async ask(input: AskInput): Promise<WorkerReply> {
    const existing = this.runs.get(input.requestId);
    if (existing) return existing;
    // One run at a time per conversation, in arrival order.
    const reply = this.queue.then(() => this.runOnce(input));
    this.queue = reply.catch(() => undefined);
    this.runs.set(input.requestId, reply);
    return reply;
  }

  private async runOnce(input: AskInput): Promise<WorkerReply> {
    const script = await this.ctx.storage.get<RecordedScript>("recorded-script");
    const model = script ? new RecordedModel(script, () => this.hold) : this.liveModel();
    const result = await run(this.agent(model), [...this.history, { role: "user", content: input.text }] as never);
    this.tokens.input += result.state.usage.inputTokens;
    this.tokens.output += result.state.usage.outputTokens;
    this.tokens.calls += result.state.usage.requests;
    this.history = result.history as unknown as Item[];
    return { requestId: input.requestId, status: "done", answer: String(result.finalOutput ?? "") };
  }

  async result(requestId: string): Promise<WorkerReply> {
    const run = this.runs.get(requestId);
    if (!run) return { requestId, status: "unanswered", answer: "", reason: "unknown request: nothing in memory" };
    return run;
  }

  async record(): Promise<RunRecord> {
    const toolRuns = this.ctx.storage.sql
      .exec<{ category: string; month: string }>("SELECT category, month FROM tool_runs ORDER BY seq")
      .toArray()
      .map((r) => ({ category: r.category, month: r.month }));
    // Count final answers in the conversation itself, not runs finished: a run whose answer
    // dropped out of the history does not count.
    const answers = this.history.filter((it) => it.type === "message" && it.role === "assistant").length;
    return { toolRuns, answers };
  }
}

/** Test-only: an Agents SDK model that replays recorded turns instead of calling a model. */
class RecordedModel implements Model {
  constructor(private script: RecordedScript, private hold: () => boolean) {}

  async getResponse(request: ModelRequest): Promise<ModelResponse> {
    const items = (typeof request.input === "string" ? [{ role: "user", content: request.input }] : request.input) as Item[];
    // Put SDK items in the shape the shared picker reads: user, assistant (a reply or a tool call), tool result.
    const messages = items.map((it) =>
      it.type === "function_call" ? { role: "assistant" } : it.type === "function_call_result" ? { role: "toolResult" } : it,
    );
    const pick = pickRecordedTurn(this.script, messages);
    if (pick.afterTool && this.hold()) await new Promise<never>(() => {}); // held until the object dies
    const t = pick.turn;
    const output = t.toolCall
      ? [{ type: "function_call", callId: `call_${crypto.randomUUID()}`, name: t.toolCall.name, arguments: JSON.stringify(t.toolCall.args), status: "completed" }]
      : [{ type: "message", role: "assistant", status: "completed", content: [{ type: "output_text", text: t.text ?? "" }] }];
    return { usage: new Usage(), output: output as never };
  }

  // eslint-disable-next-line require-yield
  async *getStreamedResponse(): AsyncIterable<never> {
    throw new Error("recorded model: streaming is not used");
  }
}
