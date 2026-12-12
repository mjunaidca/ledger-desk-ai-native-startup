// The ledger-desk-dev Worker: three Durable Object classes, one per foundation.
export { PiWorker } from "./pi-worker";
export { SdkWorker } from "./sdk-worker";
export { ManagedWorker } from "./managed-worker";
// The close worker (step 18): one object per conversation, the ten tools, every one through the door.
export { CloseWorker } from "./worker/close-worker";
// Test double of Anthropic's Managed Agents servers, for the recorded contract tests.
export { FakeManagedAgents } from "./managed/fake-managed-agents";

const BINDINGS = { pi: "PI_WORKER", sdk: "SDK_WORKER", managed: "MANAGED_WORKER" } as const;
type Live = {
  ask(i: { text: string; requestId: string }): Promise<unknown>;
  usage(): Promise<unknown>;
  record(): Promise<unknown>;
  setLiveModel(id: string): Promise<void>;
};

export default {
  // Live runs only, from `cf dev` on the founder's own computer. Off unless LIVE_RUNS=on is in
  // the git-ignored .dev.vars, so a deployed Worker never answers (and never spends) for a stranger.
  async fetch(request: Request, env: Env): Promise<Response> {
    if (env.LIVE_RUNS !== "on") return new Response("not found", { status: 404 });
    const url = new URL(request.url);
    const foundation = url.searchParams.get("foundation") as keyof typeof BINDINGS | null;
    const conversation = url.searchParams.get("conversation");
    if (!foundation || !(foundation in BINDINGS) || !conversation) {
      return Response.json({ error: "foundation (pi, sdk or managed) and conversation are required" }, { status: 400 });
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
