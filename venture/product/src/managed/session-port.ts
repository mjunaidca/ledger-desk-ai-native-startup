// The slice of Claude Managed Agents that the Ledger Desk worker uses: one session per
// conversation, send events, read the session's event history. Two adapters:
// - anthropic-sessions.ts: the real API (live runs only, needs a key and an agent made once);
// - fake-managed-agents.ts: a test double of Anthropic's servers that replays recorded turns.
// The session (and its event history) lives on Anthropic's side, not in our Durable Object.

export type SessionEvent =
  | { id: string; type: "user.message"; content: Array<{ type: "text"; text: string }> }
  | { id: string; type: "user.custom_tool_result"; custom_tool_use_id: string; content: Array<{ type: "text"; text: string }>; is_error?: boolean }
  | { id: string; type: "agent.custom_tool_use"; name: string; input: Record<string, unknown> }
  | { id: string; type: "agent.message"; content: Array<{ type: string; text?: string }> }
  | { id: string; type: "session.status_idle"; stop_reason: { type: string } }
  | { id: string; type: string; [k: string]: unknown };

export type SendEvent =
  | { type: "user.message"; content: Array<{ type: "text"; text: string }> }
  | { type: "user.custom_tool_result"; custom_tool_use_id: string; content: Array<{ type: "text"; text: string }>; is_error?: boolean };

export interface ManagedSessions {
  /** Start a session for one conversation. Returns its id. */
  create(): Promise<string>;
  /** Send events; returns them with the ids the server gave them. */
  send(sessionId: string, events: SendEvent[]): Promise<SessionEvent[]>;
  /** The session's whole event history, oldest first. */
  list(sessionId: string): Promise<SessionEvent[]>;
  /** What the session has used so far, as Anthropic counts it (live runs; the test double returns zeros). */
  usage(sessionId: string): Promise<SessionUsage>;
}

export interface SessionUsage {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  activeSeconds: number;
  /** Anthropic's own list-price total for the session, in US cents (a string, as the API gives it), if it reports one. */
  listCostCents: string | null;
}
