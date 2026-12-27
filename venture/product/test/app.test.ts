// Step 20, stage 8 part 3: sign-in, the approval page, /api/v1 and the two channels, wired into the Worker.
// Written before src/app.ts. Nothing here reaches a database: every request below is answered before one
// is needed (an unknown route, a webhook's own secret check, Meta's verify call), so the wiring is checked
// without Postgres. The routes themselves are tested in test/api, test/approval and test/channels.
import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { appFromEnv, CORE_SETTINGS, channelsOn, composeApp, outboundFetch } from "../src/app";
import { authsBuilt } from "../src/auth/auth";
import worker from "../src/index";

const ORIGIN = "https://ledger-desk-dev.example.workers.dev";
const fakeHyperdrive = (db: string) => ({ connectionString: `postgresql://nobody@db.invalid:5432/${db}` });
const fakeBucket = {} as R2Bucket;
const fakeAi = {} as Ai;

/** Every setting the app needs, with values that reach nothing. */
function full(over: Record<string, unknown> = {}): Env {
  return {
    ...env,
    AUTH_DB: fakeHyperdrive("auth"),
    RECORDS_DB: fakeHyperdrive("records"),
    BETTER_AUTH_SECRET: "test-only-auth-secret-0123456789abcdef",
    LINK_SECRET: "test-only-link-secret-0123456789abcdef",
    APP_ORIGIN: ORIGIN,
    WHATSAPP_TOKEN: "test-only-wa-token",
    WHATSAPP_PHONE_NUMBER_ID: "1000000001",
    WHATSAPP_APP_SECRET: "test-only-wa-app-secret",
    WHATSAPP_VERIFY_TOKEN: "test-only-verify",
    TELEGRAM_BOT_TOKEN: "123:test-only",
    TELEGRAM_SECRET: "test-only-telegram-secret",
    EVIDENCE: fakeBucket,
    AI: fakeAi,
    ...over,
  } as Env;
}
const ctx = { waitUntil: (_p: Promise<unknown>) => undefined };
const get = (path: string, init?: RequestInit) => new Request(`${ORIGIN}${path}`, init);

describe("the app is on only when every core setting is there", () => {
  it("names the five core settings", () => {
    expect([...CORE_SETTINGS].sort()).toEqual(["APP_ORIGIN", "AUTH_DB", "BETTER_AUTH_SECRET", "LINK_SECRET", "RECORDS_DB"]);
  });
  it("is on with all of them", () => {
    expect(appFromEnv(full(), ctx)).not.toBeNull();
  });
  for (const name of ["AUTH_DB", "RECORDS_DB", "BETTER_AUTH_SECRET", "LINK_SECRET", "APP_ORIGIN"]) {
    it(`is off without ${name}`, () => {
      expect(appFromEnv(full({ [name]: undefined }), ctx)).toBeNull();
    });
  }
  it("is off with an empty secret", () => {
    expect(appFromEnv(full({ BETTER_AUTH_SECRET: "" }), ctx)).toBeNull();
    expect(appFromEnv(full({ LINK_SECRET: "" }), ctx)).toBeNull();
  });
  it("is off with a short secret, so a placeholder is never used to sign", () => {
    expect(appFromEnv(full({ BETTER_AUTH_SECRET: "short" }), ctx)).toBeNull();
    expect(appFromEnv(full({ LINK_SECRET: "short" }), ctx)).toBeNull();
  });
  it("is off when the origin is not plain https (a passkey is bound to it)", () => {
    for (const bad of ["http://ledger.example", "ledger.example", "https://ledger.example/path", "https://user@ledger.example"]) {
      expect(appFromEnv(full({ APP_ORIGIN: bad }), ctx), bad).toBeNull();
    }
  });
});

describe("each channel is on only with all of its own settings", () => {
  it("both on with everything", () => {
    expect(channelsOn(full())).toEqual({ whatsapp: true, telegram: true });
  });
  for (const name of ["WHATSAPP_TOKEN", "WHATSAPP_PHONE_NUMBER_ID", "WHATSAPP_APP_SECRET", "WHATSAPP_VERIFY_TOKEN"]) {
    it(`WhatsApp off without ${name}, Telegram still on`, () => {
      expect(channelsOn(full({ [name]: undefined }))).toEqual({ whatsapp: false, telegram: true });
    });
  }
  for (const name of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_SECRET"]) {
    it(`Telegram off without ${name}, WhatsApp still on`, () => {
      expect(channelsOn(full({ [name]: undefined }))).toEqual({ whatsapp: true, telegram: false });
    });
  }
  it("both off without the evidence bucket (a file must be kept before anything else)", () => {
    expect(channelsOn(full({ EVIDENCE: undefined }))).toEqual({ whatsapp: false, telegram: false });
  });
  it("both off without speech to text (a voice note must have its words saved)", () => {
    expect(channelsOn(full({ AI: undefined }))).toEqual({ whatsapp: false, telegram: false });
  });
});

describe("sign-in is built once per copy of the Worker, not on every request (step 26)", () => {
  // Measured 19 December 2026: rebuilding Better Auth was about half of an everyday call's CPU, and the Workers Free
  // plan allows 10 ms a request. src/index.ts makes a new app object for every request, as here.
  it("two requests, each through its own app object, build Better Auth at most once", async () => {
    const before = authsBuilt();
    await appFromEnv(full(), ctx)!.handle(get("/api/v1/nothing-here"));
    await appFromEnv(full(), ctx)!.handle(get("/api/v1/nothing-here"));
    expect(authsBuilt() - before).toBeLessThanOrEqual(1);
  });
  it("a new owner list builds a new one, so a firm owner added or removed counts at once", async () => {
    await appFromEnv(full(), ctx)!.handle(get("/api/v1/nothing-here"));
    const before = authsBuilt();
    await appFromEnv(full({ FIRM_OWNERS: "someone-new@example.test" }), ctx)!.handle(get("/api/v1/nothing-here"));
    expect(authsBuilt() - before).toBe(1);
  });
});

describe("the wired app answers without reaching a database where it should", () => {
  it("an unknown /api/v1 route is a 404 before anyone is asked who they are", async () => {
    const app = appFromEnv(full(), ctx)!;
    const res = await app.handle(get("/api/v1/nothing-here"));
    expect(res?.status).toBe(404);
  });
  it("a path the app does not own is left to the rest of the Worker", async () => {
    const app = appFromEnv(full(), ctx)!;
    expect(await app.handle(get("/live/ask"))).toBeNull();
  });
  it("Meta's verify call gets the challenge back only with the right token", async () => {
    const app = appFromEnv(full(), ctx)!;
    const ok = await app.handle(get("/channels/whatsapp?hub.mode=subscribe&hub.verify_token=test-only-verify&hub.challenge=42"));
    expect(ok?.status).toBe(200);
    expect(await ok?.text()).toBe("42");
    const bad = await app.handle(get("/channels/whatsapp?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=42"));
    expect(bad?.status).toBe(403);
  });
  it("a Telegram call without the bot's secret is a 401", async () => {
    const app = appFromEnv(full(), ctx)!;
    const res = await app.handle(get("/channels/telegram", { method: "POST", body: "{}", headers: { "x-telegram-bot-api-secret-token": "wrong" } }));
    expect(res?.status).toBe(401);
  });
  it("step 45: QuickBooks' three addresses are there only with every setting, and Intuit's return without a session goes to our own page", async () => {
    const on = { QUICKBOOKS: "on", QUICKBOOKS_ENVIRONMENT: "sandbox", QUICKBOOKS_CLIENT_ID: "made-up-app", QUICKBOOKS_CLIENT_SECRET: "made-up-app-word", CONNECTIONS_KEY: btoa("k".repeat(32)) };
    const ask = async (over: object, path: string) => appFromEnv(full({ ...over }), ctx)!.handle(get(path));
    for (const over of [{}, { ...on, QUICKBOOKS: "off" }, { ...on, QUICKBOOKS_ENVIRONMENT: undefined }, { ...on, QUICKBOOKS_ENVIRONMENT: "production" }, { ...on, CONNECTIONS_KEY: undefined }]) {
      expect(await ask(over, "/connect/quickbooks/back?state=x&code=y&realmId=1")).toBeNull();
      for (const path of ["/api/v1/quickbooks", "/api/v1/unsettled"]) expect((await ask(over, path))?.status, path).toBe(404);
    }
    const back = (await ask(on, "/connect/quickbooks/back?state=x&code=y&realmId=1"))!;
    expect([back.status, back.headers.get("location")]).toEqual([303, "/connect/quickbooks?said=signed_out"]);
    for (const path of ["/api/v1/quickbooks", "/api/v1/unsettled"]) expect((await ask(on, path))?.status, path).toBe(401);
  });
  it("a channel that is off is not there at all, even with its secret", async () => {
    const app = appFromEnv(full({ TELEGRAM_BOT_TOKEN: undefined }), ctx)!;
    const res = await app.handle(get("/channels/telegram", { method: "POST", body: "{}", headers: { "x-telegram-bot-api-secret-token": "test-only-telegram-secret" } }));
    expect(res).toBeNull();
    const wa = appFromEnv(full({ WHATSAPP_VERIFY_TOKEN: undefined }), ctx)!;
    expect(await wa.handle(get("/channels/whatsapp?hub.mode=subscribe&hub.verify_token=test-only-verify&hub.challenge=42"))).toBeNull();
  });
});

describe("composeApp sends each path to its one part", () => {
  const calls: string[] = [];
  const part = (name: string, owns: string) => ({
    async handle(r: Request) {
      if (!new URL(r.url).pathname.startsWith(owns)) return null;
      calls.push(name);
      return new Response(name);
    },
  });
  const app = composeApp({
    auth: { handler: async () => (calls.push("auth"), new Response("auth")) },
    api: part("api", "/api/v1/"),
    page: part("page", "/approve"),
    channels: part("channels", "/channels/"),
  });
  it("sign-in's own routes go to Better Auth and nowhere else", async () => {
    calls.length = 0;
    expect(await (await app.handle(get("/api/auth/sign-in/email")))!.text()).toBe("auth");
    expect(calls).toEqual(["auth"]);
  });
  it("where an AI app reads how to sign in goes to Better Auth, and other well-known paths do not (step 21)", async () => {
    calls.length = 0;
    for (const p of ["oauth-protected-resource/mcp", "oauth-authorization-server/api/auth", "openid-configuration/api/auth"]) await app.handle(get(`/.well-known/${p}`));
    expect(calls).toEqual(["auth", "auth", "auth"]);
    expect(await app.handle(get("/.well-known/security.txt"))).toBeNull();
  });
  it("/api/authx is not sign-in", async () => {
    calls.length = 0;
    expect(await app.handle(get("/api/authx"))).toBeNull();
    expect(calls).toEqual([]);
  });
  it("the API, the page and the channels each get their own paths", async () => {
    calls.length = 0;
    await app.handle(get("/api/v1/me"));
    await app.handle(get("/approve"));
    await app.handle(get("/channels/telegram"));
    expect(calls).toEqual(["api", "page", "channels"]);
  });
});

describe("the Worker without the settings keeps today's behaviour", () => {
  it("sign-in, the API, the page and the channels are 404 when the app is off", async () => {
    for (const path of ["/api/auth/get-session", "/api/v1/me", "/approve", "/channels/telegram", "/mcp", "/.well-known/oauth-protected-resource/mcp"]) {
      const res = await worker.fetch(get(path), env, ctx as unknown as ExecutionContext);
      expect(res.status, path).toBe(404);
    }
  });
});

// Found live on staging, 14 December 2026: the channel adapters call fetch as c.fetch(...), and the
// Workers runtime refuses its own fetch called that way ("Illegal invocation"), so connecting Telegram
// answered 502. The stand-in fetch in the adapter tests could not see this; these run the real one.
describe("the fetch handed to the channel adapters", () => {
  const nowhere = "http://127.0.0.1:9/";
  const errorOf = async (call: () => Promise<Response>) => { try { await call(); return ""; } catch (e) { return String(e); } };

  it("the runtime refuses its own fetch called as a method (the bug this guards)", async () => {
    const c = { fetch };
    expect(await errorOf(() => c.fetch(nowhere))).toMatch(/Illegal invocation/);
  });

  it("outboundFetch works when called as a method, as the adapters call it", async () => {
    const c = { fetch: outboundFetch };
    expect(await errorOf(() => c.fetch(nowhere))).not.toMatch(/Illegal invocation/);
  });
});
