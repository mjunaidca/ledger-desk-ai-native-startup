// Plain http is never answered with a page, a file or an API's answer, and https answers tell the browser to stay on https
// (27 December 2026). Through the Worker's own door, with stand-in screens.
import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import config from "../../cloudflare.config.ts?raw";
import worker from "../../src/index";
import headers from "../../web/public/_headers?raw";

const SITE = "https://ledger-desk-dev.example.workers.dev";
const HTTP = SITE.replace("https:", "http:");
const YEAR_HALF = "max-age=15552000";
/** A site that serves screens; `asked` says which paths its files were asked for. */
function site(over: Record<string, unknown> = {}) {
  const asked: string[] = [];
  const ASSETS = { fetch: async (r: Request) => (asked.push(new URL(r.url).pathname), new Response("a page", { headers: { "x-frame-options": "DENY" } })) };
  return { asked, env: { ...env, APP_ORIGIN: SITE, ASSETS, ...over } as unknown as Env };
}
const ask = (url: string, e: Env, init?: RequestInit) => worker.fetch!(new Request(url, init) as never, e, undefined as never) as Promise<Response>;

describe("over plain http", () => {
  it.each(["/", "/sign-in", "/assets/index-abc.js", "/build.txt", "/api/v1/me", "/api/auth/get-session", "/mcp", "/approve?t=abc", "/contact", "/.well-known/oauth-protected-resource"])("%s is sent on to the same address with https, and nothing is served", async (path) => {
    const s = site();
    for (const method of ["GET", "HEAD"]) {
      const r = await ask(HTTP + path, s.env, { method });
      expect([r.status, r.headers.get("location"), await r.text()]).toEqual([308, SITE + path, ""]);
      // A browser ignores this header over http, and the standard says not to send it there.
      expect(r.headers.get("strict-transport-security")).toBeNull();
    }
    expect(s.asked).toEqual([]);
  });

  it.each(["/api/auth/sign-in/email", "/api/v1/months", "/mcp", "/contact", "/events/stripe", "/events/export-arrived", "/channels/telegram", "/"])("something sent to %s is refused, never sent on, and the answer says what to do", async (path) => {
    const s = site();
    for (const method of ["POST", "PUT", "PATCH", "DELETE", "OPTIONS"]) {
      const r = await ask(HTTP + path, s.env, { method, ...(method === "OPTIONS" ? {} : { body: "word=made-up" }) });
      expect([r.status, r.headers.get("location")]).toEqual([403, null]);
      const said = await r.text();
      expect(said).toMatch(/https only.*Nothing was done.*change that one now/s);
      expect(said).not.toContain("made-up");
    }
    expect(s.asked).toEqual([]);
  });

  it("the way on is always this same address, whatever the path looks like", async () => {
    const r = await ask(`${HTTP}//elsewhere.example/%2e%2e?next=http://elsewhere.example`, site().env, { redirect: "manual" });
    expect(new URL(r.headers.get("location")!).origin).toBe(SITE);
  });
});

describe("over https", () => {
  it.each([["a page", "/sign-in", 200], ["a file", "/assets/index-abc.js", 200], ["the API", "/api/nothing-here", 404], ["the connector's path", "/live/gone", 404], ["a refused message", "/events/stripe", 404]])("%s says to stay on https, for this address only", async (_n, path, status) => {
    const r = await ask(SITE + path, site().env);
    // Not for sub-addresses and not for browsers' built-in lists: both would bind addresses that are not ours.
    expect([r.status, r.headers.get("strict-transport-security")]).toEqual([status, YEAR_HALF]);
  });
  it("a page keeps the headers and the words it had", async () => {
    const r = await ask(`${SITE}/sign-in`, site().env);
    expect([r.headers.get("x-frame-options"), await r.text()]).toEqual(["DENY", "a page"]);
  });
  it("the screens never answer for a path that is the Worker's", async () => {
    const s = site();
    for (const p of ["/api/nothing-here", "/mcp", "/.well-known/nothing", "/approve", "/approve/x", "/resume", "/resume/x", "/channels/none", "/events/none", "/live/none", "/contact", "/connect/quickbooks/back"]) await ask(SITE + p, s.env);
    expect(s.asked).toEqual([]);
    for (const p of ["/", "/api", "/approver", "/contact-us", "/connect/quickbooks", "/support"]) await ask(SITE + p, s.env);
    expect(s.asked).toEqual(["/", "/api", "/approver", "/contact-us", "/connect/quickbooks", "/support"]);
  });
});

describe("on this computer", () => {
  it("local development stays on http, with no header", async () => {
    for (const e of [site({ APP_ORIGIN: undefined }).env, site().env]) {
      const r = await ask("http://localhost:8787/sign-in", e);
      expect([r.status, r.headers.get("strict-transport-security")]).toEqual([200, null]);
      expect((await ask("http://localhost:8787/api/nothing-here", e, { method: "POST" })).status).toBe(404);
    }
  });
});

it("a deploy asks the Worker first for every path but /assets/, whose files say themselves to stay on https", () => {
  expect(config.match(/\brunWorkerFirst: .*/g)).toEqual(['runWorkerFirst: ["/*", "!/assets/*"],']);
  expect(config).toContain("ASSETS: bindings.assets(),");
  expect(headers).toMatch(new RegExp(`^/assets/\\*\n  Strict-Transport-Security: ${YEAR_HALF}$`, "m"));
});

// Assumed by Claude:
// - The stand-in screens answer as Cloudflare's do. The real ones are tried in scripts/try-https.mjs and on staging.
