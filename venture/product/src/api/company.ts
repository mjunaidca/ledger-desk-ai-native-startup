// Step 29: the pages behind the public API: company keys, close.ready addresses, and pausing the worker. The firm and
// the person come from the session, as in src/api/v1.ts; the role table decides, and a key is made only with a passkey
// touch, because it goes on working without anyone being signed in.
//
//   GET  /api/v1/keys               the firm's keys (never a key or its hash), its clients, and the passkey request
//   POST /api/v1/keys               makes one; the answer is the only time it is shown
//   POST /api/v1/keys/:id/cancel
//   GET  /api/v1/webhooks           POST adds one (its secret is shown once); POST /:id/remove. Step 45: with event
//                                   "month.ready_to_sign" and clientIds, an address for those clients' accountant
//   GET  /api/v1/worker             the worker's state; POST pauses it or lets it go on
import { may } from "../auth/roles";
import type { StepUp } from "../auth/step-up";
import type { Resolved } from "../auth/tenant";
import type { Position } from "../mcp/events";
import { sign, validUrl, WEBHOOKS_OFF } from "../mcp/webhooks";
import type { ApiKeys } from "../platform/api-keys";
import type { Decision, Lifecycle, Place } from "../platform/types";
import { addressOf, MOST_CLIENTS_TOLD, READY_TO_SIGN, type ReadyHook } from "../platform/webhook";
import type { FirmRole } from "../auth/roles";

export const makeKeyPurpose = (firmId: string) => `make-company-key:${firmId}`;
const MOST_HOOKS = 5;
const THERE = "This address already gets this event, so nothing was added.";

export interface CompanyApiDeps {
  origin: string;
  caller(headers: Headers): Promise<Resolved>;
  keys: Pick<ApiKeys, "create" | "list" | "revoke">;
  /** Every client of the firm, for the owner to choose from. */
  clients(firmId: string): Promise<string[]>;
  stepUp: Pick<StepUp, "begin" | "finish">;
  /** Step 45: whether webhooks are on here (webhooksOn). Absent: off, so an address is refused in words; seeing and removing one still work. */
  webhooks?: boolean;
  hooks(firmId: string): { list(): Promise<ReadyHook[]>; put(h: ReadyHook): Promise<boolean>; drop(id: string): Promise<void> };
  /** Step 33: keeps in the firm's log who added or removed an address: its host only, never the whole address or the secret. */
  noted(firmId: string, who: string, what: "webhook_added" | "webhook_removed", about: string): Promise<void>;
  /** The firm's newest month change, so a new address hears only what comes after it. */
  newest(firmId: string): Promise<Position | null>;
  fetch(url: string, init: RequestInit): Promise<Response>;
  now(): number;
  worker(firmId: string): { states(): Promise<{ worker: Lifecycle; chat: Lifecycle; month: Lifecycle }>; set(by: string, state: Lifecycle, place: Place | null): Promise<Decision> };
}
const hostOf = (url: string) => new URL(url).hostname.slice(0, 200);
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: number, error: string) => json(status, { error });

async function bodyOf(request: Request): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > 16_000) return {};
  try {
    const v: unknown = JSON.parse(text || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Before an address is kept it must echo a fresh, signed challenge, which proves it wants these posts. */
async function answers(d: CompanyApiDeps, url: string, secret: string): Promise<boolean> {
  const challenge = crypto.randomUUID();
  const id = `verify_${challenge}`;
  const ts = Math.floor(d.now() / 1000);
  const body = JSON.stringify({ type: "verification", challenge });
  try {
    const res = await d.fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", "webhook-id": id, "webhook-timestamp": String(ts), "webhook-signature": await sign(secret, id, ts, body) },
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok && ((await res.json()) as { challenge?: unknown }).challenge === challenge;
  } catch {
    return false;
  }
}

export function companyApi(d: CompanyApiDeps): { handle(request: Request): Promise<Response | null> } {
  return {
    async handle(request) {
      const m = /^\/api\/v1\/(keys|webhooks|worker)(?:\/([A-Za-z0-9_-]{1,64})\/(cancel|remove))?$/.exec(new URL(request.url).pathname);
      if (!m) return null;
      const [, what, id, act] = m;
      const get = request.method === "GET" && !id;
      const post = request.method === "POST";
      if (!get && !(post && (!id || (what === "keys" && act === "cancel") || (what === "webhooks" && act === "remove")))) return refuse(404, "No such route.");
      if (post && request.headers.get("origin") !== d.origin) return refuse(403, "This press did not come from our page.");
      const who = await d.caller(request.headers);
      if (!who.ok) return refuse(who.status, who.reason);
      const { caller } = who;

      if (what === "worker") {
        if (!may(caller.roles, "month_status") || (caller.roles as FirmRole[]).includes("client")) return refuse(403, "Your role cannot do this.");
        const worker = d.worker(caller.firmId);
        if (get) return json(200, await worker.states());
        const { place, state } = await bodyOf(request);
        if ((place !== "month" && place !== "chat") || (state !== "active" && state !== "suspended")) return refuse(400, "Say which work (month or chat), and whether to pause it (suspended) or let it go on (active).");
        const r = await worker.set(caller.userId, state, place);
        return r.allow ? json(200, await worker.states()) : refuse(403, r.reason);
      }

      if (!may(caller.roles, "manage_company_api")) return refuse(403, "Only the firm's owner can do this.");
      if (what === "keys") {
        if (get) {
          const touch = await d.stepUp.begin(caller.userId, makeKeyPurpose(caller.firmId));
          return json(200, { keys: await d.keys.list(caller), clients: await d.clients(caller.firmId), ...(touch.ok ? { touch: touch.options } : {}) });
        }
        if (id) return (await d.keys.revoke(caller, id)) ? json(200, { cancelled: true }) : refuse(404, "Your firm has no such key, or it was already cancelled.");
        const { name, scope, clientIds, touch } = await bodyOf(request);
        if (typeof name !== "string" || typeof scope !== "string" || !Array.isArray(clientIds) || clientIds.length > 200 || !clientIds.every((c) => typeof c === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(c))) return refuse(400, "Give the key a name, a scope and its clients. No key was made.");
        if (!(await d.stepUp.finish(caller.userId, makeKeyPurpose(caller.firmId), touch)).ok) return refuse(403, "Touch your passkey to make a key. No key was made.");
        const made = await d.keys.create(caller, { name, scope: scope as FirmRole, clientIds });
        return made.ok ? json(201, { id: made.id, key: made.key }) : refuse(400, made.reason);
      }

      const hooks = d.hooks(caller.firmId);
      if (get) return json(200, { sending: d.webhooks === true, webhooks: (await hooks.list()).map((h) => ({ id: h.id, url: h.url, event: h.tells?.event ?? "close.ready", ...(h.tells ? { clientIds: h.tells.clientIds } : {}), madeAt: h.madeAt })) });
      if (id) {
        const gone = (await hooks.list()).find((h) => h.id === id);
        if (!gone) return refuse(404, "Your firm has no such address.");
        await hooks.drop(id);
        await d.noted(caller.firmId, caller.userId, "webhook_removed", hostOf(gone.url));
        return json(200, { removed: true });
      }
      if (d.webhooks !== true) return refuse(409, WEBHOOKS_OFF);
      const { url, event = "close.ready", clientIds } = await bodyOf(request);
      let tells: ReadyHook["tells"];
      if (event === READY_TO_SIGN) {
        const ours = new Set(await d.clients(caller.firmId));
        if (!Array.isArray(clientIds) || !clientIds.length || clientIds.length > MOST_CLIENTS_TOLD || !clientIds.every((c) => typeof c === "string" && ours.has(c))) return refuse(400, "Name the clients this address may hear about, each one of your firm's. Nothing was added.");
        tells = { event, clientIds: [...new Set(clientIds as string[])] };
      } else if (event !== "close.ready" || clientIds !== undefined) return refuse(400, `An address hears close.ready for every client, or ${READY_TO_SIGN} for the clients you name. Nothing was added.`);
      if (!validUrl(url, d.origin)) return refuse(400, "Give a public https address of your own. Nothing was added.");
      const have = await hooks.list();
      // A reply can be lost and the same request sent again: the address is there, and is not added a second time.
      const same = have.find((h) => addressOf(h) === addressOf({ url, ...(tells ? { tells } : {}) }));
      if (same) return refuse(409, `${THERE} It was added on ${same.madeAt.slice(0, 10)}. If you never saw its secret, or want other clients for it, remove it and add it again.`);
      if (have.length >= MOST_HOOKS) return refuse(409, `A firm may have ${MOST_HOOKS} addresses. Remove one first.`);
      const secret = `whsec_${btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))}`;
      if (!(await answers(d, url, secret))) return refuse(400, 'This address did not answer our check. It must answer our post {"type":"verification","challenge":"..."} with the same challenge. Nothing was added.');
      const start = await d.newest(caller.firmId);
      const hook: ReadyHook = { id: crypto.randomUUID(), url, secret, by: caller.userId, madeAt: new Date(d.now()).toISOString(), after: start, start, ...(tells ? { tells } : {}) };
      try {
        await d.noted(caller.firmId, caller.userId, "webhook_added", hostOf(url));
      } catch {
        return refuse(503, "This could not be kept in your firm's activity log, so nothing was added. Try again.");
      }
      if (!(await hooks.put(hook))) return refuse(409, THERE);
      return json(201, { id: hook.id, secret });
    },
  };
}

// Assumed by Claude:
// - Five webhook addresses are enough for a firm.
// - Cancelling a key, or removing an address, needs no passkey touch: it only takes access away.
// - The signing secret stays readable in the firm's coordinator, because we need it to sign.
