// The small API for the slice (step 20, stage 6). Every route asks the tenant module who is calling, once
// per request; the firm is the session's, and nothing in the URL, a header or the body can name another.
// A client is named in the URL, and the person's assignment to it is read again on every call.
// Nothing here approves, rejects or signs: that is the approval page only (src/approval/page.ts).
//
//   GET  /api/v1/me
//   GET  /api/v1/spending   (owner or admin: this month's AI cost and budget, step 24)
//   GET  /api/v1/clients                                  the clients this person is assigned to
//   GET  /api/v1/months/:clientId/:month                  where the month stands
//   POST /api/v1/months/:clientId/:month/start            starts the month's Workflow (C+)
//   GET  /api/v1/months/:clientId/:month/approval-links   the month's own link, as the page's address
//   POST /api/v1/stop                                     the firm's stop switch
//   POST /api/v1/chat                                     a message to the person's own conversation about one client's month
//   POST /api/v1/channels/confirm                         shows which number a code is for; with that number, links it to this person
//   GET  /api/v1/channels                                 this person's own linked numbers (the end of each)
//   POST /api/v1/channels/unlink                          removes one of this person's own numbers
import type { TouchOptions } from "../channels/link-touch";
import { type Action, may } from "../auth/roles";
import type { Resolved } from "../auth/tenant";
import type { Caller } from "../dsor/types";
import type { MonthBrief, MonthKey } from "../month/contract";
import type { CloseReply } from "../worker/contract";

export interface ApiDeps {
  /** This Worker's own origin. A press with a cookie from anywhere else is refused. */
  origin: string;
  caller(headers: Headers): Promise<Resolved>;
  assigned(firmId: string, userId: string, clientId: string): Promise<boolean>;
  /** The clients this person is assigned to in their own firm, read from the records each time. */
  myClients(firmId: string, userId: string): Promise<string[]>;
  /** The firm's coordinator. Only ever called with the session's own firm. */
  coordinator(firmId: string): {
    brief(key: MonthKey): Promise<MonthBrief | null>;
    /** The open links the month waits on, each with the decision its page takes (sign for the workpapers). */
    openPages(key: MonthKey): Promise<Array<{ decision: "approve" | "sign"; token: string; proposalId?: string }>>;
    stop(by: string): Promise<void>;
    /** Step 24: what the firm's AI work has cost this month, its budget and whether it is stopped. */
    status(): Promise<{ stopped: boolean; spentUsd: string; budgetUsd: string }>;
  };
  /** Starts the month's Workflow as this person (startMonthAs reads the role and assignment again). */
  start(caller: Caller, clientId: string, month: string): Promise<{ started: true; workflowId: string } | { started: false; reason: string; workflowId?: string }>;
  /** Which number a code is for; links nothing (step 24, F-02). */
  previewChannel(caller: Caller, channel: "whatsapp" | "telegram", code: string): Promise<{ ok: true; number: string; touch?: TouchOptions } | { ok: false; reason: string }>;
  /** The person's own linked numbers, and removing one (step 24, F-03). */
  myChannels(caller: Caller): Promise<Array<{ id: string; channel: "whatsapp" | "telegram"; number: string }>>;
  unlinkChannel(caller: Caller, id: string): Promise<boolean>;
  /** Links the phone or Telegram account that was sent this code to this person, who was shown its number (src/channels/links.ts). */
  confirmChannel(caller: Caller, channel: "whatsapp" | "telegram", code: string, number: string, touch: unknown): Promise<{ ok: true } | { ok: false; reason: string }>;
  /** The person's own conversation about one client's month (CloseWorker.askAsIn). */
  chat(caller: Caller, desk: { clientId: string; month: string }, conversation: string, input: { text: string; requestId: string }): Promise<CloseReply>;
}

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const ID = /^[A-Za-z0-9_-]{1,64}$/;
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: 400 | 401 | 403 | 404 | 409 | 429, error: string) => json(status, { error });

export function apiV1(deps: ApiDeps): { handle(request: Request): Promise<Response | null> } {
  async function bodyOf(request: Request): Promise<Record<string, unknown> | Response> {
    const text = await request.text();
    if (text.length > 64_000) return refuse(400, "Too much was sent.");
    if (!text) return {};
    try {
      const v: unknown = JSON.parse(text);
      if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("not an object");
      return v as Record<string, unknown>;
    } catch {
      return refuse(400, "The body is not JSON.");
    }
  }
  /** The person, and for a client's month: the role table and the assignment. */
  async function allowed(caller: Caller, action: Action, clientId?: string): Promise<Response | null> {
    if (!may(caller.roles, action)) return refuse(403, "Your role cannot do this.");
    if (clientId !== undefined && !(await deps.assigned(caller.firmId, caller.userId, clientId))) return refuse(403, "You are not assigned to this client.");
    return null;
  }

  return {
    async handle(request) {
      const url = new URL(request.url);
      if (!url.pathname.startsWith("/api/v1/")) return null;
      const parts = url.pathname.slice("/api/v1/".length).split("/");
      const { method } = request;
      // Routes first, so an unknown path is a 404 for everyone and says nothing about who is asking.
      const route =
        method === "GET" && parts.length === 1 && parts[0] === "me" ? "me"
        : method === "GET" && parts.length === 1 && parts[0] === "clients" ? "clients"
        : method === "GET" && parts.length === 1 && parts[0] === "spending" ? "spending"
        : method === "GET" && parts.length === 3 && parts[0] === "months" ? "month"
        : method === "POST" && parts.length === 4 && parts[0] === "months" && parts[3] === "start" ? "start"
        : method === "GET" && parts.length === 4 && parts[0] === "months" && parts[3] === "approval-links" ? "links"
        : method === "POST" && parts.length === 1 && parts[0] === "stop" ? "stop"
        : method === "POST" && parts.length === 1 && parts[0] === "chat" ? "chat"
        : method === "POST" && parts.length === 2 && parts[0] === "channels" && parts[1] === "confirm" ? "confirm"
        : method === "GET" && parts.length === 1 && parts[0] === "channels" ? "channels"
        : method === "POST" && parts.length === 2 && parts[0] === "channels" && parts[1] === "unlink" ? "unlink"
        : null;
      if (!route) return refuse(404, "No such route.");
      // A cookie travels with a press from any website; only our own pages may press.
      if (method !== "GET" && request.headers.get("origin") !== deps.origin) return refuse(403, "This press did not come from our page.");

      const who = await deps.caller(request.headers);
      if (!who.ok) return refuse(who.status, who.reason);
      const caller = who.caller;

      // Step 24 (founder's decision, 18 December 2026): roles are a list, as the tenant module read them.
      if (route === "me") return json(200, { userId: caller.userId, firmId: caller.firmId, roles: caller.roles });
      if (route === "clients") return json(200, { clients: await deps.myClients(caller.firmId, caller.userId) });
      if (route === "spending") {
        // The firm's own figure, for the people who run the firm (the same roles that change its settings).
        const no = await allowed(caller, "change_settings");
        if (no) return no;
        const { spentUsd, budgetUsd, stopped } = await deps.coordinator(caller.firmId).status();
        return json(200, { spentUsd, budgetUsd, stopped });
      }

      if (route === "stop") {
        const no = await allowed(caller, "stop_switch_on");
        if (no) return no;
        await deps.coordinator(caller.firmId).stop(caller.userId);
        return json(200, { stopped: true });
      }

      // A person's own numbers: no role is asked, so someone whose role changed can still remove a lost phone.
      if (route === "channels") return json(200, { channels: await deps.myChannels(caller) });
      if (route === "unlink") {
        const body = await bodyOf(request);
        if (body instanceof Response) return body;
        if (typeof body.id !== "string" || !/^[0-9a-f]{64}$/.test(body.id)) return refuse(400, "Name the number to remove.");
        return (await deps.unlinkChannel(caller, body.id)) ? json(200, { unlinked: true }) : refuse(404, "That number is not linked to you.");
      }

      if (route === "confirm") {
        const body = await bodyOf(request);
        if (body instanceof Response) return body;
        const { channel, code, number } = body;
        if ((channel !== "whatsapp" && channel !== "telegram") || typeof code !== "string" || code.length > 20 || (number !== undefined && (typeof number !== "string" || number.length > 20))) return refuse(400, "Name the channel (whatsapp or telegram) and the code you were sent.");
        const no = await allowed(caller, "link_channel");
        if (no) return no;
        const r: { ok: true; number?: string; touch?: TouchOptions } | { ok: false; reason: string } = number === undefined ? await deps.previewChannel(caller, channel, code) : await deps.confirmChannel(caller, channel, code, number, body.touch);
        if (r.ok) return json(200, r.number ? { linked: false, number: r.number, ...(r.touch ? { touch: r.touch } : {}) } : { linked: true });
        if (r.reason === "touch_needed") return refuse(403, "Touch your passkey to link this number. Nothing was linked.");
        if (r.reason === "too_many_tries") return refuse(429, "Too many wrong codes. Try again in an hour.");
        return refuse(409, r.reason === "taken" ? "That number is linked to someone else." : "That code is wrong or has run out. Write to us again for a new one.");
      }

      if (route === "chat") {
        const body = await bodyOf(request);
        if (body instanceof Response) return body;
        const { conversationId, text, requestId, clientId, month } = body;
        if (typeof conversationId !== "string" || !ID.test(conversationId) || typeof requestId !== "string" || !ID.test(requestId) || typeof text !== "string" || text.length === 0 || text.length > 4000) {
          return refuse(400, "The chat needs a conversationId and a requestId (letters, digits, - or _) and some text.");
        }
        if (typeof clientId !== "string" || !ID.test(clientId) || typeof month !== "string" || !MONTH.test(month)) return refuse(400, "A chat is about one client's month: name the client and the month as YYYY-MM.");
        const no = await allowed(caller, "month_status", clientId);
        if (no) return no;
        // The conversation is named after the session's firm and person and the client's month: nobody can reach another's by its ID.
        return json(200, await deps.chat(caller, { clientId, month }, `chat:${caller.firmId}:${caller.userId}:${clientId}:${month}:${conversationId}`, { text, requestId }));
      }

      // A client's month.
      const [, clientId = "", month = ""] = parts.map((p) => decodeURIComponent(p));
      if (!ID.test(clientId) || !MONTH.test(month)) return refuse(400, "Name a client and a month as YYYY-MM.");
      const key: MonthKey = { firmId: caller.firmId, clientId, month };

      if (route === "month") {
        const no = await allowed(caller, "month_status", clientId);
        if (no) return no;
        const brief = await deps.coordinator(caller.firmId).brief(key);
        return brief ? json(200, brief) : refuse(404, "This month has not started.");
      }
      if (route === "start") {
        const no = await allowed(caller, "start_month", clientId);
        if (no) return no;
        const r = await deps.start(caller, clientId, month);
        return r.started ? json(202, r) : refuse(r.reason === "not_allowed" ? 403 : 409, `The month did not start: ${r.reason}.`);
      }
      // route === "links"
      const no = await allowed(caller, "approval_links", clientId);
      if (no) return no;
      const open = await deps.coordinator(caller.firmId).openPages(key);
      if (!open.length) return json(200, { waiting: false });
      const pages = open.map((l) => ({ decision: l.decision, ...(l.proposalId ? { proposalId: l.proposalId } : {}), page: `${deps.origin}/approve?link=${encodeURIComponent(l.token)}&decision=${l.decision}` }));
      return json(200, { waiting: true, page: pages[0]!.page, pages });
    },
  };
}

// Assumed by Claude:
// - Each open link's page carries the decision its kind takes: sign for the workpapers, approve for a batch or a single break (the page also offers reject).
// - Chatting needs the same roles as reading a month's status (staff and the client's own owner); each tool then checks the person again.
