// Step 45 (27 December 2026): the firm's owner connects a client to its QuickBooks company, and disconnects it. The firm and the
// person come from the session. Only a client whose own settings say QuickBooks can be connected, so this page never moves a
// client from one set of books to another. Coming back from Intuit connects nothing: the owner sees the company's own name
// first, and says yes with their passkey, for that client and that very sign-in.
//
//   GET  /connect/quickbooks/back        where Intuit sends the owner back; answers with our own page
//   GET  /api/v1/quickbooks              the firm's QuickBooks clients, and how each one stands
//   POST /api/v1/quickbooks/start        { firmId, clientId }: the address at Intuit
//   POST /api/v1/quickbooks/touch        { firmId, clientId, holdId }: the passkey request for that yes
//   POST /api/v1/quickbooks/confirm      { firmId, clientId, holdId, anyway?, touch }
//   POST /api/v1/quickbooks/cancel       { firmId, clientId }
//   POST /api/v1/quickbooks/disconnect   { firmId, clientId, anyway? }
import { may } from "../auth/roles";
import type { StepUp } from "../auth/step-up";
import type { Resolved } from "../auth/tenant";
import type { ConnectingPart } from "../dsor/adapters/quickbooks/connecting";
import type { UnfinishedEntry } from "../dsor/unfinished";

export interface QuickbooksApiDeps {
  origin: string;
  caller(headers: Headers): Promise<Resolved>;
  /** Null where the pages are off. Then there is no such page and no such route. */
  part: ConnectingPart | null;
  /** The firm's clients whose own settings name QuickBooks. */
  clients(firmId: string): Promise<string[]>;
  unfinished(firmId: string, clientIds: string[]): Promise<UnfinishedEntry[]>;
  stepUp: Pick<StepUp, "begin" | "finish">;
}

export const BACK = "/connect/quickbooks/back";
const HERE = "/api/v1/quickbooks";
const POSTS = ["start", "touch", "confirm", "cancel", "disconnect"] as const;
/** A touch for one client and one sign-in never confirms another. */
export const connectPurpose = (firmId: string, clientId: string, holdId: string) => `quickbooks:${JSON.stringify([firmId, clientId, holdId])}`;

const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: number, error: string, more: object = {}) => json(status, { error, ...more });
/** Back to our own page, with nothing of Intuit's in the address. */
const toPage = (said: string, clientId?: string) => new Response(null, { status: 303, headers: { location: `/connect/quickbooks?said=${said}${clientId ? `&client=${encodeURIComponent(clientId)}` : ""}`, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
const OWNER_ONLY = "Only the firm's owner can connect a client's QuickBooks.";

export function quickbooksApi(d: QuickbooksApiDeps): { handle(request: Request): Promise<Response | null> } {
  return {
    async handle(request) {
      const url = new URL(request.url);
      const back = request.method === "GET" && url.pathname === BACK;
      const get = request.method === "GET" && url.pathname === HERE;
      const act = request.method === "POST" ? POSTS.find((p) => url.pathname === `${HERE}/${p}`) : undefined;
      const { part } = d;
      if (!part || !(back || get || act)) return null;
      if (act && request.headers.get("origin") !== d.origin) return refuse(403, "This press did not come from our page.");
      const who = await d.caller(request.headers);
      if (!who.ok) return back ? toPage("signed_out") : refuse(who.status, who.reason);
      const { firmId, userId, roles, kind } = who.caller;
      if (kind !== "human" || !may(roles, "connect_books")) return back ? toPage("not_owner") : refuse(403, OWNER_ONLY);

      if (back) {
        try {
          const r = await part.back(url.searchParams, { firmId, userId }, async (clientId) => (await d.clients(firmId)).includes(clientId));
          return toPage(r.said, r.clientId);
        } catch (e) {
          // Its message only: nothing of Intuit's address or answer is written to a log.
          console.error(JSON.stringify({ event: "quickbooks_return_failed", why: (e as Error)?.name ?? "unknown" }));
          return toPage("not_kept");
        }
      }

      const mine = await d.clients(firmId);
      if (get) {
        const waiting = mine.length ? await d.unfinished(firmId, mine) : [];
        const clients = [];
        for (const clientId of mine) clients.push({ clientId, ...(await part.standing({ firmId, clientId }, userId)), unfinished: waiting.filter((e) => e.clientId === clientId).length });
        return json(200, { firmId, clients });
      }

      const body = (await request.json().catch(() => null)) as { firmId?: unknown; clientId?: unknown; holdId?: unknown; anyway?: unknown; touch?: unknown } | null;
      // Another tab may have moved the session to another firm.
      if (body?.firmId !== firmId) return refuse(409, "You are now working in another firm. Open this page again. Nothing was changed.");
      const clientId = typeof body.clientId === "string" && mine.includes(body.clientId) ? body.clientId : null;
      // One answer for another firm's client, one that keeps its books elsewhere, and one that does not exist.
      if (!clientId) return refuse(404, "Your firm has no such client on QuickBooks. Nothing was changed.");
      const person = { firmId, clientId, userId };

      /** What would be left behind if the client's company went away now. */
      const leftBehind = async () => {
        const n = (await d.unfinished(firmId, [clientId])).length;
        if (n === 0 || body.anyway === true) return null;
        return refuse(409, `${n === 1 ? "One entry is" : `${n} entries are`} approved and not in QuickBooks yet, or we don't know whether ${n === 1 ? "it" : "they"} arrived. Without this company we can't post or look for ${n === 1 ? "it" : "them"}. Nothing was changed.`, { unfinished: n });
      };

      if (act === "start") return json(200, { url: await part.begin(person) });
      if (act === "cancel") {
        await part.cancel(person);
        return json(200, { done: true });
      }
      if (act === "disconnect") {
        const stop = await leftBehind();
        return stop ?? json(200, await part.disconnect({ firmId, clientId }));
      }
      if (typeof body.holdId !== "string" || !/^[0-9a-f-]{36}$/.test(body.holdId)) return refuse(400, "Say which sign-in. Nothing was changed.");
      const purpose = connectPurpose(firmId, clientId, body.holdId);
      if (act === "touch") {
        const t = await d.stepUp.begin(userId, purpose);
        return t.ok ? json(200, { touch: t.options }) : refuse(409, "Add a passkey to your account first, on the home page. Nothing was changed.");
      }
      if ((await part.standing({ firmId, clientId }, userId)).hold?.replaces) {
        const stop = await leftBehind();
        if (stop) return stop;
      }
      if (!(await d.stepUp.finish(userId, purpose, body.touch)).ok) return refuse(403, "Touch your passkey to connect this company. Nothing was changed.");
      const r = await part.confirm(person, body.holdId);
      return r.ok ? json(200, { company: r.company, oldEnded: r.oldEnded }) : refuse(409, r.why);
    },
  };
}

// Assumed by Claude:
// - The owner only, not an admin: whoever connects a company gives us the client's whole books.
// - Disconnecting needs no touch, as cancelling a key doesn't: it only takes access away. It asks once more when entries would be left behind.
