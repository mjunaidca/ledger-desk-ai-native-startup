// The ledger-desk-dev Worker: one Durable Object class per foundation (the OpenAI one was removed on 14 December 2026).
export { PiWorker } from "./pi-worker";
export { ManagedWorker } from "./managed-worker";
// The close worker (step 18): one object per conversation, the ten tools, every one through the door.
export { CloseWorker } from "./worker/close-worker";
// The coordinator (step 19): one object per firm, with the month's lock, the budget and the stop switch.
export { FirmCoordinator } from "./month/coordinator";
// One client's month (step 19): the order of the work and the waits, as a Workflow.
export { MonthlyClose } from "./month/monthly-close";
// Test double of Anthropic's Managed Agents servers, for the recorded contract tests.
export { FakeManagedAgents } from "./managed/fake-managed-agents";

import { CHECK_CRON, runCheck } from "./month/check";
import { consumeMonthEvents, EVENT_PATH, receiveExportArrived } from "./month/events";
import { runSchedule } from "./month/schedule";
import { appFromEnv } from "./app";

const BINDINGS = { pi: "PI_WORKER", managed: "MANAGED_WORKER" } as const;
type Live = {
  ask(i: { text: string; requestId: string }): Promise<unknown>;
  usage(): Promise<unknown>;
  record(): Promise<unknown>;
  setLiveModel(id: string): Promise<void>;
};

export default {
  queue: (batch: MessageBatch<unknown>, env: Env): Promise<void> => consumeMonthEvents(batch, env),
  scheduled: (controller: ScheduledController, env: Env): Promise<void> => (controller.cron === CHECK_CRON ? runCheck(env) : runSchedule(env, new Date(controller.scheduledTime))),

  // The signed web event is open to anyone and believes only a firm's own signature. The customer door
  // (src/app.ts) answers its own paths when it is set up.
  // Everything else is for live runs, from `cf dev` on the founder's own computer. Off unless LIVE_RUNS=on is in
  // the git-ignored .dev.vars, so a deployed Worker never answers (and never spends) for a stranger.
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    if (new URL(request.url).pathname === EVENT_PATH) return receiveExportArrived(request, env);
    // Step 20: sign-in, the approval page, /api/v1 and the channels, only when their settings are all there.
    const door = await appFromEnv(env, ctx ?? { waitUntil: (p) => void p })?.handle(request);
    if (door) return door;
    if (env.LIVE_RUNS !== "on") return new Response("not found", { status: 404 });
    const url = new URL(request.url);
    const foundation = url.searchParams.get("foundation") as keyof typeof BINDINGS | null;
    const conversation = url.searchParams.get("conversation");
    if (!foundation || !(foundation in BINDINGS) || !conversation) {
      return Response.json({ error: "foundation (pi or managed) and conversation are required" }, { status: 400 });
    }
    const ns = env[BINDINGS[foundation]] as DurableObjectNamespace;
    const worker = ns.get(ns.idFromName(conversation)) as unknown as Live;
    if (request.method === "POST" && url.pathname === "/live/ask") {
      const body = (await request.json()) as { text?: unknown; requestId?: unknown };
      if (typeof body.text !== "string" || typeof body.requestId !== "string") {
        return Response.json({ error: "text and requestId must be strings" }, { status: 400 });
      }
      const model = url.searchParams.get("model");
      if (model) {
        try {
          await worker.setLiveModel(model);
        } catch (e) {
          return Response.json({ error: String((e as Error).message ?? e) }, { status: 409 });
        }
      }
      const started = Date.now();
      const reply = await worker.ask({ text: body.text, requestId: body.requestId });
      return Response.json({ reply, ms: Date.now() - started, usage: await worker.usage(), record: await worker.record() });
    }
    if (request.method === "GET" && url.pathname === "/live/usage") return Response.json(await worker.usage());
    return new Response("not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
