// The small API for the slice (step 20, stage 6). Every route asks the tenant module who is calling, once
// per request; the firm is the session's, and nothing in the URL, a header or the body can name another.
// A client is named in the URL, and the person's assignment to it is read again on every call.
// Nothing here approves, rejects or signs: that is the approval page only (src/approval/page.ts).
//
//   GET  /api/v1/me
//   GET  /api/v1/spending   (owner or admin: this month's AI cost and budget, step 24)
//   GET  /api/v1/clients                                  the clients this person is assigned to
//   GET  /api/v1/clients/:clientId/month                  the month to open this client on (step 26)
//   POST /api/v1/clients/:clientId/documents              gives one of the client's documents to the search (step 32)
//   POST /api/v1/clients/:clientId/documents/upload-id    gives the uploadId to send that document with, and to send it again with
//   GET  /api/v1/months/:clientId/:month                  where the month stands
//   POST /api/v1/months/:clientId/:month/start            starts the month's Workflow (C+)
//   GET  /api/v1/months/:clientId/:month/approval-links   the month's own link, as the page's address
//   GET  /api/v1/stop, POST /api/v1/stop                  the firm's stop switch: how it stands, and pulling it
//   POST /api/v1/stop/release                             a reviewer lets the firm's work go on (step 35)
//   POST /api/v1/chat                                     a message to the person's own conversation about one client's month
//   POST /api/v1/channels/confirm                         shows which number a code is for; with that number, links it to this person
//   GET  /api/v1/channels                                 this person's own linked numbers (the end of each)
//   POST /api/v1/channels/unlink                          removes one of this person's own numbers
import type { Asked } from "../privacy/chat";
import { NO_REAL_PAPERS, NOT_APPROVED } from "../auth/open-sign-up";
import { approvalUrl } from "../approval/press-flow";
import { billingPage, CANNOT_BILL, NOT_PAID } from "../billing/gate";
import type { TouchOptions } from "../channels/link-touch";
import { clientsWhere } from "../auth/clients-where";
import { type Action, may } from "../auth/roles";
import type { Resolved } from "../auth/tenant";
import type { Caller } from "../dsor/types";
import type { DoorStore } from "../dsor/store";
import type { TouchedImports } from "../import/touched";
import type { MonthBrief, MonthKey } from "../month/contract";
import type { OpensOn } from "../month/opens-on";
import type { StoppedMonth } from "../month/stopped-month";
import { isVisitor, VISITOR_ONLY_LOOKS, visitorMayOpen } from "../sandbox/enter";
import type { CloseReply } from "../worker/contract";
import { MOST_TEXT, newUploadId, type Received, type Upload } from "../search/upload";

export interface ApiDeps {
  /** This Worker's own origin. A press with a cookie from anywhere else is refused. */
  origin: string;
  caller(headers: Headers): Promise<Resolved>;
  /** The person's role, given only when this client is theirs: one look at our records (DoorStore.memberFor). */
  memberFor: DoorStore["memberFor"];
  /** The clients this person is assigned to in their own firm, read from the records each time. */
  myClients(firmId: string, userId: string): Promise<string[]>;
  /** Which month to open this client on: the one that waits for a person, if any (src/month/opens-on.ts). */
  opensOn(firmId: string, clientId: string): Promise<OpensOn>;
  /** Step 29: the months of these clients that stopped and need a person (src/month/stopped.ts). */
  stopped(firmId: string, clientIds: readonly string[], withReason: boolean): Promise<StoppedMonth[]>;
  /** The firm's coordinator. Only ever called with the session's own firm. */
  coordinator(firmId: string): {
    brief(key: MonthKey): Promise<MonthBrief | null>;
    /** The open links the month waits on, each with the decision its page takes (sign for the workpapers). */
    openPages(key: MonthKey): Promise<Array<{ decision: "approve" | "sign"; token: string; proposalId?: string }>>;
    stop(by: string): Promise<void>;
    resume(by: string): Promise<void>;
    /** Step 24: what the firm's AI work has cost this month, its budget and whether it is stopped. */
    status(): Promise<{ stopped: boolean; spentUsd: string; budgetUsd: string }>;
  };
  /** Starts the month's Workflow as this person (startMonthAs reads the role and assignment again). */
  start(caller: Caller, clientId: string, month: string): Promise<{ started: true; workflowId: string } | { started: false; reason: string; workflowId?: string }>;
  /** Which number a code is for; links nothing (step 24, F-02). */
  /** Step 40: may this firm bring in real books, documents or a phone (src/auth/open-sign-up.ts)? Asked before any of them is read. */
  mayBring(firmId: string): Promise<boolean>;
  previewChannel(caller: Caller, channel: "whatsapp" | "telegram", code: string): Promise<{ ok: true; number: string; touch?: TouchOptions } | { ok: false; reason: string }>;
  /** The person's own linked numbers, and removing one (step 24, F-03). */
  myChannels(caller: Caller): Promise<Array<{ id: string; channel: "whatsapp" | "telegram"; number: string }>>;
  unlinkChannel(caller: Caller, id: string): Promise<boolean>;
  /** Links the phone or Telegram account that was sent this code to this person, who was shown its number (src/channels/links.ts). */
  confirmChannel(caller: Caller, channel: "whatsapp" | "telegram", code: string, number: string, touch: unknown): Promise<{ ok: true } | { ok: false; reason: string }>;
  /** The person's own conversation about one client's month (CloseWorker.askAsIn). */
  chat(caller: Caller, desk: { clientId: string; month: string }, conversation: string, input: Asked): Promise<CloseReply>;
  /** Step 26: bringing a client's month in as a package, and confirming it (src/import/touched.ts). Unset: no such route. */
  imports?: Pick<TouchedImports, "bringIn" | "show" | "confirm">;
  /** Step 32: takes one of the client's documents for the search (src/search/upload.ts). Unset: no such route. */
  addDocument?(caller: Caller, clientId: string, upload: Upload): Promise<Received>;
}

/** Step 26: a package is up to 256,000 bytes of files (src/import/package.ts); JSON adds a little to that. */
const IMPORT_BODY_LIMIT = 400_000;
const DOOR_STATUS: Record<string, 400 | 401 | 403 | 404 | 409> = { AUTHENTICATION_REQUIRED: 401, AUTHORIZATION_DENIED: 403, VALIDATION_FAILED: 400, RESOURCE_NOT_FOUND: 404, TOUCH_NEEDED: 403, NO_CONFIRMED_PASSKEY: 403 };

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const ID = /^[A-Za-z0-9_-]{1,64}$/;
/** A part of the address as written; empty when it is not valid, so the route refuses it as it refuses any other bad name. */
const decoded = (part: string): string => {
  try {
    return decodeURIComponent(part);
  } catch {
    return "";
  }
};
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: 400 | 401 | 402 | 403 | 404 | 409 | 429 | 503, error: string) => json(status, { error });

export function apiV1(deps: ApiDeps): { handle(request: Request): Promise<Response | null> } {
  async function bodyOf(request: Request, limit = 64_000): Promise<Record<string, unknown> | Response> {
    const declared = Number(request.headers.get("content-length") ?? "0");
    if (declared > limit * 4) return refuse(400, "Too much was sent.");
    const text = await request.text();
    if (text.length > limit) return refuse(400, "Too much was sent.");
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
    if (clientId === undefined) return null;
    // The role counts as it is read together with the client. The one the session brought was read earlier (Codex, 26 December 2026).
    const member = await deps.memberFor(caller.firmId, caller.userId, clientId);
    if (!member) return refuse(403, "You are not assigned to this client.");
    if (!may(member.roles, action)) return refuse(403, "Your role cannot do this.");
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
        : method === "GET" && parts.length === 3 && parts[0] === "clients" && parts[2] === "month" ? "opens_on"
        : method === "GET" && parts.length === 1 && parts[0] === "spending" ? "spending"
        : method === "GET" && parts.length === 1 && parts[0] === "stopped" ? "stopped"
        : method === "GET" && parts.length === 3 && parts[0] === "months" ? "month"
        : method === "POST" && parts.length === 4 && parts[0] === "months" && parts[3] === "start" ? "start"
        : method === "GET" && parts.length === 4 && parts[0] === "months" && parts[3] === "approval-links" ? "links"
        : method === "POST" && parts.length === 1 && parts[0] === "stop" ? "stop"
        : method === "GET" && parts.length === 1 && parts[0] === "stop" ? "stop_show"
        : method === "POST" && parts.length === 2 && parts[0] === "stop" && parts[1] === "release" ? "stop_release"
        : method === "POST" && parts.length === 1 && parts[0] === "chat" ? "chat"
        : method === "POST" && parts.length === 2 && parts[0] === "channels" && parts[1] === "confirm" ? "confirm"
        : method === "GET" && parts.length === 1 && parts[0] === "channels" ? "channels"
        : method === "POST" && parts.length === 2 && parts[0] === "channels" && parts[1] === "unlink" ? "unlink"
        : method === "POST" && parts.length === 1 && parts[0] === "imports" && deps.imports ? "import"
        : method === "GET" && parts.length === 2 && parts[0] === "imports" && deps.imports ? "import_show"
        : method === "POST" && parts.length === 3 && parts[0] === "imports" && parts[2] === "confirm" && deps.imports ? "import_confirm"
        : method === "POST" && parts.length === 3 && parts[0] === "clients" && parts[2] === "documents" && deps.addDocument ? "add_document"
        : method === "POST" && parts.length === 4 && parts[0] === "clients" && parts[2] === "documents" && parts[3] === "upload-id" && deps.addDocument ? "upload_id"
        : null;
      if (!route) return refuse(404, "No such route.");
      // A cookie travels with a press from any website; only our own pages may press.
      if (method !== "GET" && request.headers.get("origin") !== deps.origin) return refuse(403, "This press did not come from our page.");

      const who = await deps.caller(request.headers);
      if (!who.ok) return refuse(who.status, who.reason);
      const caller = who.caller;
      // Step 47: a sandbox visitor looks. Our chat costs us money, and a linked phone would keep a real person's number.
      if (isVisitor(caller.userId) && !visitorMayOpen(route)) return refuse(403, VISITOR_ONLY_LOOKS);

      // Step 24 (founder's decision, 18 December 2026): roles are a list, as the tenant module read them.
      if (route === "me") return json(200, { userId: caller.userId, firmId: caller.firmId, roles: caller.roles });
      if (route === "clients") return json(200, { clients: await deps.myClients(caller.firmId, caller.userId) });
      if (route === "opens_on") {
        const clientId = decoded(parts[1] ?? "");
        if (!ID.test(clientId)) return refuse(400, "Name a client.");
        const no = await allowed(caller, "month_status", clientId);
        if (no) return no;
        return json(200, await deps.opensOn(caller.firmId, clientId));
      }
      if (route === "stopped") {
        const no = await allowed(caller, "get_job_status");
        if (no) return no;
        const mine = (action: Action) => clientsWhere({ clientsOf: deps.myClients, memberFor: deps.memberFor }, caller, action);
        // The reason can hold amounts and people's words, so it goes to those who work on the month.
        const working = await mine("answer_question");
        return json(200, { months: working.length ? await deps.stopped(caller.firmId, working, true) : await deps.stopped(caller.firmId, await mine("get_job_status"), false) });
      }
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
      if (route === "stop_show") {
        const no = await allowed(caller, "get_job_status");
        if (no) return no;
        return json(200, { stopped: (await deps.coordinator(caller.firmId).status()).stopped });
      }
      if (route === "stop_release") {
        // Step 35: until now nothing in the product could switch it off again. The coordinator reads the role once more.
        const no = await allowed(caller, "resume_month");
        if (no) return no;
        await deps.coordinator(caller.firmId).resume(caller.userId);
        return json(200, { stopped: false });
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
        if (!(await deps.mayBring(caller.firmId))) return refuse(403, NO_REAL_PAPERS);
        const r: { ok: true; number?: string; touch?: TouchOptions } | { ok: false; reason: string } = number === undefined ? await deps.previewChannel(caller, channel, code) : await deps.confirmChannel(caller, channel, code, number, body.touch);
        if (r.ok) return json(200, r.number ? { linked: false, number: r.number, ...(r.touch ? { touch: r.touch } : {}) } : { linked: true });
        if (r.reason === "touch_needed") return refuse(403, "Touch your passkey to link this number. Nothing was linked.");
        if (r.reason === "too_many_tries") return refuse(429, "Too many wrong codes. Try again in an hour.");
        return refuse(409, r.reason === "taken" ? "That number is linked to someone else." : "That code is wrong or has run out. Write to us again for a new one.");
      }

      // Step 26: a client's month brought in as one package, then confirmed by the client's reviewer with a passkey touch.
      if (deps.imports && (route === "import" || route === "import_show" || route === "import_confirm")) {
        const imports = deps.imports;
        const doorSays = (r: { ok: false; code: string; message: string }) => (r.code === "EVIDENCE_STORE_UNAVAILABLE" ? json(503, { error: r.message }) : refuse(DOOR_STATUS[r.code] ?? 409, r.message));
        if (route === "import") {
          const no = await allowed(caller, "import_month");
          if (no) return no;
          if (!(await deps.mayBring(caller.firmId))) return refuse(403, NOT_APPROVED);
          const body = await bodyOf(request, IMPORT_BODY_LIMIT);
          if (body instanceof Response) return body;
          const { clientId, clientName, month, reviewerUserId, files } = body;
          const fileList = Array.isArray(files) && files.length <= 40 && files.every((f) => f && typeof f === "object" && typeof (f as { name?: unknown }).name === "string" && typeof (f as { text?: unknown }).text === "string") ? (files as Array<{ name: string; text: string }>) : null;
          if (typeof clientId !== "string" || typeof clientName !== "string" || typeof month !== "string" || !MONTH.test(month) || typeof reviewerUserId !== "string" || !ID.test(reviewerUserId) || !fileList) {
            return refuse(400, "Send the client's ID and name, the month as YYYY-MM, the reviewer's ID and the files (up to 40, each a name and its text). Nothing was brought in.");
          }
          const r = await imports.bringIn(caller, { clientId, clientName, month, reviewerUserId, files: fileList.map((f) => ({ name: f.name, text: f.text })) });
          return r.ok ? json(201, r.value) : doorSays(r);
        }
        const clientId = decoded(parts[1] ?? "");
        if (!ID.test(clientId)) return refuse(400, "Name a client.");
        if (route === "import_show") {
          const no = await allowed(caller, "month_status", clientId);
          if (no) return no;
          const shown = await imports.show(caller, clientId);
          return shown ? json(200, shown) : refuse(404, "Nothing was brought in for this client.");
        }
        const no = await allowed(caller, "confirm_source", clientId);
        if (no) return no;
        const body = await bodyOf(request);
        if (body instanceof Response) return body;
        const { month, fingerprint, touch } = body;
        if (typeof month !== "string" || !MONTH.test(month) || typeof fingerprint !== "string" || !/^sha256:[0-9a-f]{64}$/.test(fingerprint)) return refuse(400, "Name the month as YYYY-MM and the package's fingerprint. Nothing was confirmed.");
        const r = await imports.confirm(caller, { clientId, month, fingerprint, touch });
        return r.ok ? json(200, { confirmed: true, fingerprint: r.value.fingerprint }) : doorSays(r);
      }

      if ((route === "add_document" || route === "upload_id") && deps.addDocument) {
        const clientId = decoded(parts[1] ?? "");
        if (!ID.test(clientId)) return refuse(400, "Name a client.");
        const no = await allowed(caller, "add_document", clientId);
        if (no) return no;
        if (!(await deps.mayBring(caller.firmId))) return refuse(403, NO_REAL_PAPERS);
        if (route === "upload_id") return json(200, { uploadId: newUploadId(new Date()) });
        // JSON writes some characters longer than they are.
        const body = await bodyOf(request, MOST_TEXT * 2);
        if (body instanceof Response) return body;
        const { uploadId, name, title, text } = body;
        if (typeof uploadId !== "string" || typeof name !== "string" || typeof title !== "string" || typeof text !== "string") return refuse(400, "Send an uploadId, the document's name, its title and its text. Nothing was kept.");
        const r = await deps.addDocument(caller, clientId, { pressId: uploadId, key: name, title, text });
        return r.ok ? json(202, { received: true, say: r.say }) : refuse(r.status, r.say);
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
        return json(200, await deps.chat(caller, { clientId, month }, `chat:${caller.firmId}:${caller.userId}:${clientId}:${month}:${conversationId}`, { text, requestId, typed: text }));
      }

      // A client's month.
      const [, clientId = "", month = ""] = parts.map(decoded);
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
        if (!r.started && r.reason === "source_not_confirmed") return refuse(409, "The month did not start: its package is not yet confirmed by the client's reviewer. Nothing was started.");
        // Step 37: 402, with where the owner pays.
        if (!r.started && (r.reason === "unpaid" || r.reason === "needs_plan")) return refuse(402, `The month did not start. ${NOT_PAID[r.reason]} The page: ${billingPage(deps.origin, caller.firmId)}`);
        if (!r.started && r.reason === "cannot_bill") return refuse(503, `The month did not start. ${CANNOT_BILL}`);
        return r.started ? json(202, r) : refuse(r.reason === "not_allowed" ? 403 : 409, `The month did not start: ${r.reason}.`);
      }
      // route === "links"
      const no = await allowed(caller, "approval_links", clientId);
      if (no) return no;
      const open = await deps.coordinator(caller.firmId).openPages(key);
      if (!open.length) return json(200, { waiting: false });
      const pages = open.map((l) => ({ decision: l.decision, ...(l.proposalId ? { proposalId: l.proposalId } : {}), page: approvalUrl(deps.origin, l.token, l.decision) }));
      return json(200, { waiting: true, page: pages[0]!.page, pages });
    },
  };
}

// Assumed by Claude:
// - Each open link's page carries the decision its kind takes: sign for the workpapers, approve for a batch or a single break (the page also offers reject).
// - Chatting needs the same roles as reading a month's status (staff and the client's own owner); each tool then checks the person again.
