// The parts-and-materials worker on Pi Durable, in a Cloudflare Durable Object.
// Spec: venture/product/spec.md. Pi docs read first: node_modules/agents/docs/harnesses/pi.md
// and node_modules/@earendil-works/pi-durable/README.md (pi-durable 1.8, agents 0.35).
import { DurableObject } from "cloudflare:workers";
import { createModels } from "@earendil-works/pi-ai/models";
import { fauxAssistantMessage, fauxProvider, fauxText, fauxToolCall, InMemoryCredentialStore } from "@earendil-works/pi-ai";
import { anthropicProvider } from "@earendil-works/pi-ai/providers/anthropic";
import { createRegistry, Harness, type ToolRegistration } from "@earendil-works/pi-durable";
import { obj, oneOf, str } from "@earendil-works/pi-schema";
import { PiHarness } from "agents/harness/pi";
import { Lifecycle } from "agents/lifecycle";
import type { AskInput, RecordedScript, RunRecord, WorkerReply } from "./contract";
import { CATEGORIES } from "./data/sample-books";
import { formatSpend, GET_SPEND_DESCRIPTION, getSpend } from "./tools/get-spend";
import { INSTRUCTIONS } from "./instructions";
import { pickRecordedTurn } from "./recorded";
import { checkLiveModel } from "./prices";

const GetSpendParams = obj({
  category: oneOf(CATEGORIES),
  month: str({ description: "Calendar month as YYYY-MM" }),
});

export class PiWorker extends DurableObject<Env> {
  /** Test-only: when true, the model's turn after a tool result waits until the object is killed. */
  private hold = false;

  // One registry per object, never at module scope (Pi keeps a Harness subscribed to it).
  private registry = this.createRegistry();

  private faux = fauxProvider({ provider: "recorded", models: [{ id: "recorded-claude" }] });

  harness = new PiHarness({
    harness: async ({ storage, context, instrument }) => {
      // Live runs: Claude through the key in .dev.vars (never in code). Tests: the recorded provider only.
      const credentials = new InMemoryCredentialStore();
      const key = this.env.ANTHROPIC_API_KEY;
      if (key) await credentials.modify("anthropic", async () => ({ type: "api_key", key }));
      const models = createModels({ credentials });
      models.setProvider(this.faux.provider);
      if (key) models.setProvider(anthropicProvider());
      return Harness.open(storage, instrument({ models, registry: this.registry }), context);
    },
    defaults: { model: { provider: "recorded", id: "recorded-claude" }, maxTurns: 4 },
  });

  lifecycle = Lifecycle.install(this).use(this.harness);

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS tool_runs (seq INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT, month TEXT)",
    );
    // Every model turn is answered from the stored script, so a restarted object answers the same way.
    this.faux.appendResponses(Array.from({ length: 1000 }, () => (context) => this.recordedTurn(context)));
  }

  private createRegistry() {
    const registry = createRegistry();
    const getSpendTool: ToolRegistration<typeof GetSpendParams> = {
      name: "get_spend",
      description: GET_SPEND_DESCRIPTION,
      parameters: GetSpendParams,
      replay: "safe", // read-only: running it again after a kill changes nothing
      execute: async (args) => {
        const result = getSpend(args);
        this.ctx.storage.sql.exec("INSERT INTO tool_runs (category, month) VALUES (?, ?)", args.category, args.month);
        return { output: [{ type: "text", text: formatSpend(result) }] };
      },
    };
    registry.install({
      name: "ledger-desk",
      sections: [{ key: "role", render: () => INSTRUCTIONS, tag: false }],
      tools: [getSpendTool],
    });
    return registry;
  }

  private async recordedTurn(context: { messages: unknown[] }) {
    const script = (await this.ctx.storage.get<RecordedScript>("recorded-script")) ?? {};
    const pick = pickRecordedTurn(script, context.messages);
    if (pick.afterTool && this.hold) await new Promise<never>(() => {}); // held until the object dies
    const turn = pick.turn;
    if (turn.toolCall) return fauxAssistantMessage(fauxToolCall(turn.toolCall.name, turn.toolCall.args), { stopReason: "toolUse" });
    return fauxAssistantMessage(fauxText(turn.text ?? ""));
  }

  async useRecording(script: RecordedScript): Promise<void> {
    await this.ctx.storage.put("recorded-script", script);
  }

  async holdAfterTool(on: boolean): Promise<void> {
    this.hold = on;
  }

  async ask(input: AskInput): Promise<WorkerReply> {
    await this.useLiveModelIfNotRecorded();
    await this.harness.submit(input.text, { operationId: input.requestId });
    return this.result(input.requestId);
  }

  /** Live runs only: the conversation's model, set once from LIVE_MODEL (default Sonnet 5.5). */
  private async useLiveModelIfNotRecorded(): Promise<void> {
    if (await this.ctx.storage.get("recorded-script")) return;
    if (await this.ctx.storage.get("live-model-set")) return;
    const id = checkLiveModel((await this.ctx.storage.get<string>("live-model")) ?? this.env.LIVE_MODEL ?? "claude-sonnet-5-5");
    const root = await this.harness.root();
    await root.session.setModel({ provider: "anthropic", id });
    await this.ctx.storage.put({ "live-model": id, "live-model-set": true });
  }

  /** Live runs only: choose this conversation's model before its first question. */
  async setLiveModel(id: string): Promise<void> {
    if (await this.ctx.storage.get("live-model-set")) throw new Error("this conversation already has its model");
    await this.ctx.storage.put("live-model", checkLiveModel(id));
  }

  /** Live runs only: tokens and cost of every model call in this conversation, as Pi stored them. */
  async usage(): Promise<{ model: string | undefined; calls: number; input: number; output: number; cacheRead: number; cacheWrite: number; piCatalogCostUsd: number }> {
    const entries = (await this.harness.messages()) as unknown[];
    let calls = 0, input = 0, output = 0, cacheRead = 0, cacheWrite = 0, costUsd = 0;
    for (const e of entries) {
      const msg = findAssistantMessage(e) as (Msg & { usage?: { input: number; output: number; cacheRead: number; cacheWrite: number; cost: { total: number } } }) | undefined;
      if (!msg?.usage) continue;
      calls += 1; input += msg.usage.input; output += msg.usage.output; cacheRead += msg.usage.cacheRead; cacheWrite += msg.usage.cacheWrite ?? 0; costUsd += msg.usage.cost.total;
    }
    return { model: await this.ctx.storage.get<string>("live-model"), calls, input, output, cacheRead, cacheWrite, piCatalogCostUsd: costUsd };
  }

  async result(requestId: string): Promise<WorkerReply> {
    const r = await this.harness.wait(requestId);
    return r.status === "done"
      ? { requestId, status: "done", answer: r.text ?? "" }
      : { requestId, status: "unanswered", answer: "", reason: r.reason ?? "unknown" };
  }

  async record(): Promise<RunRecord> {
    const toolRuns = this.ctx.storage.sql
      .exec<{ category: string; month: string }>("SELECT category, month FROM tool_runs ORDER BY seq")
      .toArray()
      .map((r) => ({ category: r.category, month: r.month }));
    const entries = (await this.harness.messages()) as unknown as Array<{ kind?: string; type?: string; value?: unknown; data?: unknown }>;
    const answers = entries.filter((e) => isFinalAnswer(e)).length;
    return { toolRuns, answers };
  }
}

function isFinalAnswer(entry: unknown): boolean {
  const msg = findAssistantMessage(entry);
  if (!msg) return false;
  return msg.content.some((c) => c.type === "text" && (c.text ?? "").length > 0) && !msg.content.some((c) => c.type === "toolCall");
}

type Msg = { role: string; content: Array<{ type: string; text?: string }> };
function findAssistantMessage(x: unknown, depth = 0): (Msg & { content: Array<{ type: string; text: string }> }) | undefined {
  if (!x || typeof x !== "object" || depth > 3) return undefined;
  const o = x as Record<string, unknown>;
  if (o.role === "assistant" && Array.isArray(o.content)) return o as never;
  for (const v of Object.values(o)) {
    const found = findAssistantMessage(v, depth + 1);
    if (found) return found;
  }
  return undefined;
}
