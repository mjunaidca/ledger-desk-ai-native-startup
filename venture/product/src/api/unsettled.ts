// Step 45 (27 December 2026): the reviewer says what became of an entry that we sent to QuickBooks and can't find there. The door
// decides whether that may be said (settleByHand in src/dsor/door.ts): a reviewer of this client, never the AI, and only after the
// books were read again. This page adds the passkey, for exactly that entry and exactly that answer.
//
//   GET  /api/v1/unsettled           the entries of this reviewer's QuickBooks clients whose outcome nobody knows
//   POST /api/v1/unsettled/look      { firmId, proposalId }: read the books again; settles it when it is there as approved
//   POST /api/v1/unsettled/touch     { firmId, proposalId, answer }: the passkey request for that answer
//   POST /api/v1/unsettled/settle    { firmId, proposalId, answer, touch }
import { may } from "../auth/roles";
import type { StepUp } from "../auth/step-up";
import type { Resolved } from "../auth/tenant";
import type { Door } from "../dsor/types";
import type { UnfinishedEntry } from "../dsor/unfinished";

type Answer = Parameters<Door["settleByHand"]>[1]["answer"];
export interface UnsettledApiDeps {
  origin: string;
  /** Off with the QuickBooks pages: no other books need this. */
  on: boolean;
  caller(headers: Headers): Promise<Resolved>;
  /** The QuickBooks clients this person reviews. */
  clients(firmId: string, userId: string): Promise<string[]>;
  unfinished(firmId: string, clientIds: string[]): Promise<UnfinishedEntry[]>;
  confirmedKeys(firmId: string, userId: string): Promise<string[]>;
  stepUp: Pick<StepUp, "begin" | "finish">;
  door: Pick<Door, "reconcileUnknown" | "settleByHand">;
}

const HERE = "/api/v1/unsettled";
const POSTS = ["look", "touch", "settle"] as const;
const NUMBER = /^[A-Za-z0-9-]{1,40}$/;
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: number, error: string) => json(status, { error });

export const settlePurpose = (firmId: string, proposalId: string, a: Answer) => `settle:${JSON.stringify([firmId, proposalId, a.is, a.is === "posted" ? a.entryId : [...(a.notOurs ?? [])].sort()])}`;

function answerOf(v: unknown): Answer | null {
  const a = v as { is?: unknown; entryId?: unknown; notOurs?: unknown } | null;
  if (a?.is === "posted") return typeof a.entryId === "string" && NUMBER.test(a.entryId) ? { is: "posted", entryId: a.entryId } : null;
  if (a?.is !== "not_posted") return null;
  const others = a.notOurs ?? [];
  return Array.isArray(others) && others.length <= 50 && others.every((x) => typeof x === "string" && NUMBER.test(x)) ? { is: "not_posted", notOurs: [...new Set(others as string[])] } : null;
}

export function unsettledApi(d: UnsettledApiDeps): { handle(request: Request): Promise<Response | null> } {
  return {
    async handle(request) {
      const { pathname } = new URL(request.url);
      const act = request.method === "POST" ? POSTS.find((p) => pathname === `${HERE}/${p}`) : undefined;
      if (!d.on || !(act || (request.method === "GET" && pathname === HERE))) return null;
      if (act && request.headers.get("origin") !== d.origin) return refuse(403, "This press did not come from our page.");
      const who = await d.caller(request.headers);
      if (!who.ok) return refuse(who.status, who.reason);
      const { caller } = who;
      const { firmId, userId } = caller;
      if (caller.kind !== "human" || !may(caller.roles, "settle_by_hand")) return refuse(403, "Only the firm's reviewer can say what became of an entry.");
      const mine = await d.clients(firmId, userId);
      const open = mine.length ? (await d.unfinished(firmId, mine)).filter((e) => e.state === "OUTCOME_UNKNOWN") : [];
      if (!act) return json(200, { firmId, entries: open.map(({ proposalId, clientId, month, entry }) => ({ proposalId, clientId, month, date: entry.date, memo: entry.memo, vendor: entry.vendor ?? null, lines: entry.lines.map((l) => ({ account: l.account, amount: l.amount })) })) });

      const body = (await request.json().catch(() => null)) as { firmId?: unknown; proposalId?: unknown; answer?: unknown; touch?: unknown } | null;
      if (body?.firmId !== firmId) return refuse(409, "You are now working in another firm. Open this page again. Nothing was changed.");
      const entry = open.find((e) => e.proposalId === body.proposalId);
      // One answer for another client's entry, one that is settled, and one that does not exist.
      if (!entry) return refuse(404, "No entry of yours waits for this answer. It may be settled already. Load the page again.");
      const { proposalId } = entry;
      if (act === "look") {
        const r = await d.door.reconcileUnknown(caller, { proposalId });
        return r.ok ? json(200, { state: r.value.state }) : refuse(409, r.message);
      }
      const answer = answerOf(body.answer);
      if (!answer) return refuse(400, "Give the entry's number in QuickBooks, or say that it is not there. Nothing was changed.");
      const keys = await d.confirmedKeys(firmId, userId);
      if (!keys.length) return refuse(403, "Your firm's owner has not confirmed you as a reviewer with your passkey yet. Nothing was changed.");
      const purpose = settlePurpose(firmId, proposalId, answer);
      if (act === "touch") {
        const t = await d.stepUp.begin(userId, purpose, keys);
        return t.ok ? json(200, { touch: t.options }) : refuse(409, "Add a passkey to your account first, on the home page. Nothing was changed.");
      }
      if (!(await d.stepUp.finish(userId, purpose, body.touch, keys)).ok) return refuse(403, "Touch your passkey to say this. Nothing was changed.");
      const r = await d.door.settleByHand(caller, { proposalId, answer });
      return r.ok ? json(200, { state: r.value.state }) : refuse(409, r.message);
    },
  };
}

// Assumed by Claude:
// - An answer the door refuses costs the reviewer one touch. The refusal says which entries look like ours, so the second answer can be the right one.
