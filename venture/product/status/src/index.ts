// The status Worker (step 35). GET / is the page; GET /status.json is the same look for the outside check in GitHub Actions
// (.github/workflows/status-watch.yml), which mails the founder when it fails. Nothing here can be written to.
import type { HealthNow } from "../../src/health/health";
import { look, page, sharedLook, type Look, type Notice } from "./page";
import notices from "../notices.json";

interface StatusEnv { PRODUCT: { now(): Promise<HealthNow> }; PRODUCT_ORIGIN: string }
/** The door for a signed-in page, and sign-in's own answer to somebody who is not signed in. Both must be right. */
async function front(origin: string): Promise<Response> {
  const [door, signIn] = await Promise.all(["/api/v1/me", "/api/auth/get-session"].map((p) => fetch(origin + p, { redirect: "manual" })));
  return signIn!.status === 200 ? door! : new Response(null, { status: 502 });
}
let ask: (() => Promise<Look>) | undefined;

export default {
  async fetch(request: Request, env: StatusEnv): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (request.method !== "GET" || (pathname !== "/" && pathname !== "/status.json")) return new Response("not found", { status: 404 });
    ask ??= sharedLook(() => look({ front: () => front(env.PRODUCT_ORIGIN), health: () => env.PRODUCT.now(), now: () => new Date() }), () => Date.now());
    const l = await ask();
    const headers = { "cache-control": "no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'" };
    if (pathname === "/status.json") return Response.json(l, { headers });
    return new Response(page(l, notices as Notice[]), { headers: { ...headers, "content-type": "text/html; charset=utf-8" } });
  },
};

// Assumed by Claude: a look that failed is kept for its minute too, so a struggling product is not asked more often.
