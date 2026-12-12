// Step 18 spike (research, not product code): does Pi Durable 1.8 on a Durable Object give us
// (1) an approval that waits with no code running, through a signed expiring link, with approve,
// reject and expiry handled, and (2) a posting that never happens twice after a crash?
// Docs read first: node_modules/@earendil-works/pi-durable/README.md ("Signals", "Tools that park",
// "Gates before a tool runs") and node_modules/agents/docs/harnesses/pi.md ("Tools that wait").
import { DurableObject } from "cloudflare:workers";
import { createModels } from "@earendil-works/pi-ai/models";
import { fauxAssistantMessage, fauxProvider, fauxText, fauxToolCall, InMemoryCredentialStore } from "@earendil-works/pi-ai";
import { createRegistry, defineSignal, Harness, hook, ToolTask, type ToolRegistration } from "@earendil-works/pi-durable";
import { bool, int, obj, str } from "@earendil-works/pi-schema";
import { PiHarness } from "agents/harness/pi";
import { Lifecycle } from "agents/lifecycle";
import { pickRecordedTurn, type RecordedScript } from "./recorded";
import { sha256, signLink, verifyLink } from "./link";

interface Env {
  SPIKE: DurableObjectNamespace;
  OUTSIDE: DurableObjectNamespace;
  LINK_SECRET: string;
}

export const Approval = defineSignal({ name: "app.approval", version: 1, schema: obj({ allow: bool(), by: str() }) });

const PostParams = obj({ entryId: str(), amountCents: int(), account: str() });

/** Stands in for the books outside the conversation (Neon or QuickBooks later): it keeps postings by idempotency key. */
export class OutsideBooks extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS postings (idem TEXT PRIMARY KEY, entry_id TEXT, amount_cents INTEGER, calls INTEGER)");
  }
  async post(idem: string, entryId: string, amountCents: number): Promise<"posted" | "already_posted"> {
    const existing = this.ctx.storage.sql.exec("SELECT idem FROM postings WHERE idem = ?", idem).toArray();
    if (existing.length) {
      this.ctx.storage.sql.exec("UPDATE postings SET calls = calls + 1 WHERE idem = ?", idem);
      return "already_posted";
    }
    this.ctx.storage.sql.exec("INSERT INTO postings VALUES (?, ?, ?, 1)", idem, entryId, amountCents);
    return "posted";
  }
  async all() {
    return this.ctx.storage.sql.exec<{ idem: string; entry_id: string; amount_cents: number; calls: number }>("SELECT * FROM postings").toArray();
  }
}

export class SpikeWorker extends DurableObject<Env> {
  private holdAfterPost = false;
  private ttlMs = 7 * 24 * 60 * 60 * 1000; // draft: 7 days, as in the step 17 spec draft
  private registry = this.makeRegistry();
  private faux = fauxProvider({ provider: "recorded", models: [{ id: "recorded-claude" }] });

  harness = new PiHarness({
    harness: async ({ storage, context, instrument }) => {
      const models = createModels({ credentials: new InMemoryCredentialStore() });
      models.setProvider(this.faux.provider);
      return Harness.open(storage, instrument({ models, registry: this.registry }), context);
    },
    defaults: { model: { provider: "recorded", id: "recorded-claude" }, maxTurns: 4 },
  });
  lifecycle = Lifecycle.install(this).use(this.harness);

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS approval_requests (key TEXT PRIMARY KEY, task_id TEXT, args_hash TEXT, until INTEGER, asked INTEGER)",
    );
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS tool_runs (seq INTEGER PRIMARY KEY AUTOINCREMENT, idem TEXT, result TEXT)");
    this.faux.appendResponses(Array.from({ length: 200 }, () => (c) => this.recordedTurn(c)));
  }

  private outside() {
    return this.env.OUTSIDE.get(this.env.OUTSIDE.idFromName("books")) as unknown as DurableObjectStub & OutsideBooks;
  }

  private makeRegistry() {
    const registry = createRegistry();
    const postEntries: ToolRegistration<typeof PostParams> = {
      name: "post_entries",
      description: "Post one entry to the books. Needs the reviewer's approval first.",
      parameters: PostParams,
      replay: "safe", // safe only because the idempotency key is memoized before the outside call
      execute: async (args, api, context) => {
        const idem = await api.memo<string>("post_entries.idem", crypto.randomUUID(), context);
        const result = await this.outside().post(idem, args.entryId, args.amountCents);
        this.ctx.storage.sql.exec("INSERT INTO tool_runs (idem, result) VALUES (?, ?)", idem, result);
        if (this.holdAfterPost) await new Promise<never>(() => {}); // test only: die here, after the side effect
        return { output: [{ type: "text", text: `${args.entryId}: ${result}` }] };
      },
    };
    registry.install({
      name: "ledger-desk-spike",
      tools: [postEntries],
      hooks: [
        hook(ToolTask, {
          // The approval gate: every destructive call waits for the named reviewer. It runs again on every
          // wake, so everything it does must be idempotent (README, "Gates before a tool runs").
          beforeTool: async (call, api, context) => {
            if (call.name !== "post_entries") return undefined;
            const argsHash = await sha256(JSON.stringify(call.arguments));
            const key = `approval-${argsHash}`; // other arguments, another question
            const until = await api.memo<number>(`approval.until.${key}`, api.now() + this.ttlMs, context);
            const state = await api.readSignal(Approval, key, context);
            if (state === undefined) {
              this.ctx.storage.sql.exec(
                "INSERT INTO approval_requests (key, task_id, args_hash, until, asked) VALUES (?, ?, ?, ?, 1) ON CONFLICT(key) DO UPDATE SET asked = asked + 1",
                key, String(api.taskId), argsHash, until,
              );
              return { sleep: { signals: [Approval.key(key)], until } };
            }
            if (state.kind === "expired") return { block: "No approval before the link expired; nothing was posted." };
            return state.value.allow ? undefined : { block: `Rejected by ${state.value.by}; nothing was posted.` };
          },
        }),
      ],
    } as never);
    return registry;
  }

  private async recordedTurn(context: { messages: unknown[] }) {
    const script = (await this.ctx.storage.get<RecordedScript>("recorded-script")) ?? {};
    const turn = pickRecordedTurn(script, context.messages).turn;
    if (turn.toolCall) return fauxAssistantMessage(fauxToolCall(turn.toolCall.name, turn.toolCall.args), { stopReason: "toolUse" });
    return fauxAssistantMessage(fauxText(turn.text ?? ""));
  }

  // ---- test controls ----
  async useRecording(script: RecordedScript) { await this.ctx.storage.put("recorded-script", script); }
  async setHoldAfterPost(on: boolean) { this.holdAfterPost = on; }
  async setTtl(ms: number) { this.ttlMs = ms; }

  // ---- the worker's surface ----
  async send(text: string, requestId: string) { await this.harness.submit(text, { operationId: requestId }); }
  async result(requestId: string) { return this.harness.wait(requestId); }

  /** What a person (or a test) can see while it waits. */
  async waiting() {
    const pi = await this.harness.pi();
    return {
      requests: this.ctx.storage.sql.exec("SELECT * FROM approval_requests").toArray(),
      wake: pi.wake(),
      alarm: await this.ctx.storage.getAlarm(),
      toolRuns: this.ctx.storage.sql.exec("SELECT idem, result FROM tool_runs ORDER BY seq").toArray(),
    };
  }

  /** Every tool result text the model saw, in order (to check what a block said). */
  async toolResults(): Promise<string[]> {
    const out: string[] = [];
    const walk = (x: unknown, d = 0): void => {
      if (!x || typeof x !== "object" || d > 4) return;
      const o = x as Record<string, unknown>;
      if (o.role === "toolResult" && Array.isArray(o.content)) {
        out.push((o.content as Array<{ text?: string }>).map((c) => c.text ?? "").join(""));
        return;
      }
      for (const v of Object.values(o)) walk(v, d + 1);
    };
    for (const e of (await this.harness.messages()) as unknown[]) walk(e);
    return out;
  }

  /** Mint the link the reviewer would get by email (step 20 sends it). */
  async mintLink(key: string, reviewer: string, conversation: string) {
    const row = this.ctx.storage.sql.exec<{ task_id: string; args_hash: string; until: number }>(
      "SELECT task_id, args_hash, until FROM approval_requests WHERE key = ?", key).toArray()[0];
    if (!row) throw new Error("no such approval request");
    return signLink({ conversation, taskId: row.task_id, key, reviewer, argsHash: row.args_hash, exp: row.until }, this.env.LINK_SECRET);
  }

  /** The reviewer opens the link and chooses. The link is the only proof of who decided. */
  async decide(token: string, allow: boolean, expectedReviewer: string) {
    const check = await verifyLink(token, this.env.LINK_SECRET, Date.now());
    if (!check.ok) return { refused: check.reason };
    const p = check.payload;
    if (p.reviewer !== expectedReviewer) return { refused: "wrong_reviewer" as const };
    const row = this.ctx.storage.sql.exec<{ args_hash: string }>("SELECT args_hash FROM approval_requests WHERE key = ?", p.key).toArray()[0];
    if (!row || row.args_hash !== p.argsHash) return { refused: "not_this_posting" as const };
    const delivered = await this.harness.signal(p.taskId as never, Approval, p.key, { allow, by: p.reviewer });
    return { signal: delivered };
  }
}

export default { fetch: () => new Response("step 18 spike") };

// Assumed by Claude:
// - This is a throwaway research spike for step 18, not product code; the real worker is built in venture/product/.
// - The local test runtime's "kill every object" stands in for a real eviction on Cloudflare.
