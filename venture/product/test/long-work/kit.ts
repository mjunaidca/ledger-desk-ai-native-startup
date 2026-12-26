// Step 23: the connector asked the way an AI app asks, on both protocol revisions. Made-up firm, people and books.
import { answerMcp, type Connection } from "../../src/mcp/server";
import { fakeAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { memoryStore } from "../../src/dsor/store";
import type { Caller } from "../../src/dsor/types";
import type { MatterState } from "../../src/month/contract";
import { workflowIdFor } from "../../src/month/ids";
import type { Position, Transition } from "../../src/mcp/events";
import type { Hook, HookStore } from "../../src/mcp/webhooks";
import { backends, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, NOW, RULES } from "../kit";
import { BASE } from "../tenant/auth-kit";

export const NEW = "2026-07-28";
export const OLD = "2025-11-25";

export interface Months {
  /** The case file's month rows, by "client:month". */
  rows: Map<string, { state: MatterState; startedAt: string }>;
  /** The approval pages open, by "client:month". */
  pages: Map<string, Array<{ decision: "approve" | "sign"; token: string }>>;
  /** The pages already decided on, by "client:month" (19 December 2026: the task says what was done there). */
  decided?: Map<string, Array<{ decision: "approve" | "sign"; token: string; status: "approved" | "rejected" | "signed" }>>;
  started: Array<{ clientId: string; month: string; by: string }>;
  /** The case file's facts for a month, by "client:month" (the hand-over says how many items are open). */
  facts?: Map<string, Array<{ kind: "episode"; origin: "observed"; body: Record<string, unknown> }>>;
  /** Every firm's month changes, as the database holds them; the reader returns only the asked firm's. */
  changes: Array<Transition & { firmId: string }>;
  /** A reader whose firm wall failed: it returns every firm's changes. */
  leak?: boolean;
}

/** Records one month change, as the case file's setState does. */
export function change(months: Months, firmId: string, clientId: string, month: string, toState: MatterState, at: string) {
  const matterId = `close:${firmId}:${clientId}:${month}`;
  const step = months.changes.filter((t) => t.matterId === matterId).length + 1;
  months.changes.push({ firmId, workflowId: workflowIdFor({ firmId, clientId, month }), clientId, month, step, toState, at, matterId });
}
const after = (t: Position, p: Position | null) => !p || t.at > p.at || (t.at === p.at && (t.matterId > p.matterId || (t.matterId === p.matterId && t.step > p.step)));

export function memoryHooks(): HookStore & { all: Map<string, Hook> } {
  const all = new Map<string, Hook>();
  const held = new Map<string, { holder: string; until: number }>();
  return {
    claim: async (f, id, holder, now, until) => {
      const h = held.get(`${f}/${id}`);
      if (h && h.holder !== holder && h.until > now) return false;
      held.set(`${f}/${id}`, { holder, until });
      return true;
    },
    release: async (f, id, holder) => {
      if (held.get(`${f}/${id}`)?.holder === holder) held.delete(`${f}/${id}`);
    },
    all,
    put: async (f, h) => void all.set(`${f}/${h.id}`, structuredClone(h)),
    get: async (f, id) => structuredClone(all.get(`${f}/${id}`) ?? null),
    drop: async (f, id) => void all.delete(`${f}/${id}`),
    list: async (f) => [...all.entries()].filter(([k]) => k.startsWith(`${f}/`)).map(([, h]) => structuredClone(h)),
    advance: async (f, id, from, to) => {
      const h = all.get(`${f}/${id}`);
      if (!h || JSON.stringify(h.after ?? null) !== JSON.stringify(from ?? null)) return false;
      all.set(`${f}/${id}`, { ...h, after: structuredClone(to) });
      return true;
    },
  };
}

/** A made-up webhook receiver: it echoes challenges and keeps what it was sent, unless told to refuse. */
export function receiver() {
  const got: Array<{ url: string; headers: Record<string, string>; body: any }> = [];
  const state = { refuse: false, echo: true };
  const fetch = async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    got.push({ url, headers: init.headers as Record<string, string>, body });
    if (body.type === "verification") return Response.json(state.echo ? { challenge: body.challenge } : {});
    return new Response(null, { status: state.refuse ? 503 : 200 });
  };
  return { got, state, fetch };
}

export async function longWorkFirm(over: Partial<Connection> = {}) {
  const store = (await backends().store?.()) ?? memoryStore();
  await store.seed(firmSeed(FIRM_A));
  const fake = fakeAdapter([booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), booksSeed({ firmId: FIRM_A, clientId: CLIENT_2 })]);
  const door = createDoor({ store, adapterFor: () => fake, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const months: Months = { rows: new Map(), pages: new Map(), started: [], changes: [] };
  const hooks = memoryHooks();
  const hook = receiver();
  const lines: Array<Record<string, string | number>> = [];
  const connection = (person: Caller): Connection => ({
    person, store, door, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, origin: BASE, now: () => NOW, stands: async () => true,
    desk: (clientId, month) => ({
      about: { firmId: person.firmId, clientId, month },
      desk: { openLink: async () => null, openPages: async () => months.pages.get(`${clientId}:${month}`) ?? [], decidedPages: async () => months.decided?.get(`${clientId}:${month}`) ?? [], brief: async () => {
        const facts = months.facts?.get(`${clientId}:${month}`);
        const row = months.rows.get(`${clientId}:${month}`);
        return facts && row ? ({ matter: { ...row }, waitingFor: null, facts, instructions: [] } as never) : null;
      }, takesEntries: async () => ({ ok: true }), entryArrived: async () => "told" },
    }),
    file: async () => null,
    startMonth: async (clientId, month) => {
      months.started.push({ clientId, month, by: person.userId });
      const k = `${clientId}:${month}`;
      if (months.rows.has(k)) return { started: false, reason: "already_started" };
      months.rows.set(k, { state: "started", startedAt: NOW.toISOString() });
      return { started: true, workflowId: "" };
    },
    matter: async (clientId, month) => months.rows.get(`${clientId}:${month}`) ?? null,
    transitions: async (p, limit) => months.changes.filter((t) => (months.leak || t.firmId === person.firmId) && after(t, p)).sort((a, b) => (after(a, b) ? 1 : -1)).slice(0, limit).map(({ firmId: _f, ...t }) => t),
    hooks,
    webhooks: true,
    fetch: hook.fetch,
    log: (l) => void lines.push(l),
    ...over,
  });
  return { store, months, lines, hooks, hook, connection, ask: (person: Caller, method: string, params: Record<string, unknown> = {}, era = NEW) => rpc(connection(person), method, params, era) };
}

export type Reply = { result?: any; error?: { code: number; message: string; data?: unknown } };
const envelope = (caps: Record<string, unknown>) => ({
  "io.modelcontextprotocol/protocolVersion": NEW,
  "io.modelcontextprotocol/clientInfo": { name: "sample-app", version: "1" },
  "io.modelcontextprotocol/clientCapabilities": caps,
});
/** A client that says it understands tasks and events, and can ask by URL. */
export const FULL = { extensions: { "io.modelcontextprotocol/tasks": {}, "io.modelcontextprotocol/events": {} }, elicitation: { url: {}, form: {} } };
/** A client that knows neither extension. */
export const PLAIN = {};

export async function rpc(c: Connection, method: string, params: Record<string, unknown>, era = NEW, caps: Record<string, unknown> = FULL): Promise<Reply> {
  const headers: Record<string, string> = { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": era };
  const body = era === NEW ? { ...params, _meta: { ...((params._meta as object) ?? {}), ...envelope(caps) } } : params;
  if (era === NEW) {
    headers["mcp-method"] = method;
    const name = (params.name ?? params.taskId) as string | undefined;
    if (name) headers["mcp-name"] = name;
  }
  const res = await answerMcp(new Request(`${BASE}/mcp`, { method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: body }) }), c);
  const text = await res.text();
  const data = text.startsWith("{") ? text : (text.split("\n").find((l) => l.startsWith("data: {")) ?? "").slice(6);
  return JSON.parse(data) as Reply;
}

/**
 * start_month as a person who says yes: the first call asks, with a form or with our start page's
 * address; the person then says yes there. Returns the first answer and the final one.
 */
export async function startSaidYes(c: Connection, args: Record<string, unknown>, era = NEW, caps: Record<string, unknown> = FULL) {
  const asked = await rpc(c, "tools/call", { name: "start_month", arguments: args }, era, caps);
  const r = asked.result as Record<string, any> | undefined;
  if (r?.resultType === "input_required") {
    const done = await rpc(c, "tools/call", { name: "start_month", arguments: args, inputResponses: { confirm: { action: "accept", content: { confirm: true } } }, requestState: r.requestState }, era, caps);
    return { asked, done };
  }
  // An app with no form: the person presses Start on our page, which calls the same start.
  await c.startMonth(String(args.clientId), String(args.month));
  return { asked, done: await rpc(c, "tools/call", { name: "start_month", arguments: args }, era, caps) };
}

// Assumed by Claude:
// - The Mcp-Method and Mcp-Name headers are what @modelcontextprotocol/server 2.4.0 requires on the 2026-07-28 revision
//   (it refuses a request without them); a real AI app sends them.
