// Step 33: the owner's activity log and monthly access list. The firm and the person come from the session, as in
// src/api/company.ts; the role table is checked here and the database checks the owner again.
//
//   GET  /api/v1/activity          one page, newest first. ?all=1 adds the AI's own steps; ?before= is the last page's mark
//   GET  /api/v1/access            this month's list
//   POST /api/v1/access/confirm    { month, firmId }: the owner's yes to the list on their screen
import { may } from "../auth/roles";
import type { Resolved } from "../auth/tenant";
import { type AccessReviews, type ActivityLog, BEFORE } from "../controls/records";

export interface ControlsApiDeps {
  origin: string;
  caller(headers: Headers): Promise<Resolved>;
  log: Pick<ActivityLog, "page">;
  reviews: Pick<AccessReviews, "latest" | "confirm">;
  /** Names of the people in one answer, by ID. Someone whose account is gone has none. */
  names(firmId: string, ids: string[]): Promise<Record<string, string>>;
}
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: number, error: string) => json(status, { error });
const OWNER_ONLY = "Only the firm's owner can see this.";
const idsOf = (ids: Array<string | null>) => [...new Set(ids.filter((x): x is string => Boolean(x) && !/^(key:|system:|ai:)/.test(x!)))];

export function controlsApi(d: ControlsApiDeps): { handle(request: Request): Promise<Response | null> } {
  return {
    async handle(request) {
      const url = new URL(request.url);
      const route = `${request.method} ${url.pathname}`;
      if (!["GET /api/v1/activity", "GET /api/v1/access", "POST /api/v1/access/confirm"].includes(route)) return null;
      if (request.method === "POST" && request.headers.get("origin") !== d.origin) return refuse(403, "This press did not come from our page.");
      const who = await d.caller(request.headers);
      if (!who.ok) return refuse(who.status, who.reason);
      const { firmId, userId, roles } = who.caller;
      if (!may(roles, "read_activity")) return refuse(403, OWNER_ONLY);

      if (route === "GET /api/v1/activity") {
        const before = url.searchParams.get("before");
        if (before !== null && !BEFORE.test(before)) return refuse(400, "That page mark is not one of ours.");
        const page = await d.log.page(firmId, userId, { everything: url.searchParams.get("all") === "1", ...(before ? { before } : {}) });
        if (!page) return refuse(403, OWNER_ONLY);
        return json(200, { ...page, names: await d.names(firmId, idsOf(page.rows.flatMap((r) => [r.who, r.what === "invited" || r.source !== "log" ? null : r.about]))) });
      }
      if (route === "GET /api/v1/access") {
        const review = await d.reviews.latest(firmId, userId);
        return json(200, { firmId, review, names: review ? await d.names(firmId, idsOf([...review.people.map((p) => p.userId), ...review.keys.map((k) => k.madeBy), review.confirmed?.by ?? null])) : {} });
      }
      const { month, firmId: shown } = (await request.json().catch(() => ({}))) as { month?: unknown; firmId?: unknown };
      if (typeof month !== "string" || !/^\d{4}-\d{2}$/.test(month)) return refuse(400, "Say which month's list you confirm.");
      // The firm is the session's. The page also says whose list it shows: another tab may have moved the session to another firm.
      if (shown !== firmId) return refuse(409, "You are now working in another firm. Open this page again. Nothing was confirmed.");
      const r = await d.reviews.confirm(firmId, userId, month);
      if (r === "not_owner") return refuse(403, OWNER_ONLY);
      if (r === "no_list") return refuse(404, "There is no list for that month. Nothing was confirmed.");
      return json(200, { confirmed: true, already: r === "already" });
    },
  };
}

// Assumed by Claude:
// - Confirming a list needs no passkey touch: it gives nobody any access.
