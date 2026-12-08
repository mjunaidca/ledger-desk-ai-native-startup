// The real Claude Managed Agents adapter (beta). Used only for live runs, never in tests.
// The agent (model, instructions, the get_spend custom tool, web tools off) and its environment
// are made once by scripts/managed-setup.ts; their ids come from .dev.vars, never from code.
// Each session gets a spend cap, so one runaway conversation can't use the workspace budget.
import Anthropic from "@anthropic-ai/sdk";
import type { ManagedSessions, SessionEvent, SessionUsage } from "./session-port";

/** Cap per conversation, in US cents, at list price. */
const SESSION_CAP_CENTS = "10";

export function anthropicSessions(env: Env): ManagedSessions {
  if (!env.ANTHROPIC_API_KEY || !env.MANAGED_AGENT_ID || !env.MANAGED_ENVIRONMENT_ID) {
    throw new Error("live Managed Agents runs need ANTHROPIC_API_KEY, MANAGED_AGENT_ID and MANAGED_ENVIRONMENT_ID in .dev.vars");
  }
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  return {
    async create() {
      const s = await client.beta.sessions.create({
        agent: env.MANAGED_AGENT_ID!,
        environment_id: env.MANAGED_ENVIRONMENT_ID!,
        title: "Ledger Desk step 16 (made-up books)",
        budget: { type: "limit", max_list_cost: { amount: SESSION_CAP_CENTS, currency: "USD" } },
      });
      return s.id;
    },
    async send(sessionId, events) {
      const r = await client.beta.sessions.events.send(sessionId, { events: events as never });
      return (r.data ?? []) as unknown as SessionEvent[];
    },
    async list(sessionId) {
      const all: SessionEvent[] = [];
      for await (const e of client.beta.sessions.events.list(sessionId)) all.push(e as unknown as SessionEvent);
      return all;
    },
    async usage(sessionId): Promise<SessionUsage> {
      const s = await client.beta.sessions.retrieve(sessionId);
      const u = s.usage;
      const cc = u.cache_creation as Record<string, number> | undefined;
      return {
        input: u.input_tokens ?? 0,
        output: u.output_tokens ?? 0,
        cacheRead: u.cache_read_input_tokens ?? 0,
        cacheWrite: cc ? Object.values(cc).reduce((a, b) => a + (typeof b === "number" ? b : 0), 0) : 0,
        activeSeconds: u.active_seconds ?? s.stats?.active_seconds ?? 0,
        listCostCents: u.list_cost?.amount ?? null,
      };
    },
  };
}
