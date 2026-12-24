// /mcp on this Worker (step 21): the sign-in is checked first, on every request, then the connector answers.
import type { LedgerAuth } from "../auth/auth";
import { resolveConnector } from "../auth/connector";
import { isChatGpt } from "../auth/known-apps";
import type { DoorStore } from "../dsor/store";
import type { Caller } from "../dsor/types";
import { answerMcp, type Connection } from "./server";

export function connectorRoute(p: { auth: LedgerAuth; store: DoorStore; connection(person: Caller, stands: () => Promise<boolean>): Connection }) {
  return {
    async handle(request: Request): Promise<Response | null> {
      if (new URL(request.url).pathname !== "/mcp") return null;
      const who = await resolveConnector(p.auth, request, p.store);
      if (!who.ok) return who.response;
      // Nothing is kept between calls, so there is no stream to open and no session to end.
      if (request.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST" } });
      const res = await answerMcp(request, { ...p.connection(who.person, who.stands), ...(isChatGpt(who.app) ? { noPayPage: true } : {}) });
      // The answer may be a stream that a tool is still writing. It is read to its end here, because the
      // database connections of this request are closed as soon as this returns.
      return new Response(await res.arrayBuffer(), res);
    },
  };
}

// Assumed by Claude:
// - Only POST is needed: the connector keeps nothing between calls, so the GET stream and the DELETE that ends a session have nothing to do.
