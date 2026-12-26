// Step 20, stage 6: the small API for the slice, /api/v1. Every route asks the tenant module who is
// calling; nothing in the URL, a header or the body names the firm. Nothing here approves or signs:
// that is the approval page only. Written before the code. Better Auth runs for real (memory
// adapter); the month's coordinator and the chat are stand-ins that record what they were asked.
import { describe, expect, it } from "vitest";
import { type ApiDeps, apiV1 } from "../../src/api/v1";
import { resolveCaller } from "../../src/auth/tenant";
import type { Caller } from "../../src/dsor/types";
import { type AuthWorld, authWorld, BASE } from "../tenant/auth-kit";

type Person = Awaited<ReturnType<AuthWorld["person"]>>;

async function setUp() {
  const a = await authWorld();
  const olu = await a.person("Olu");
  const ana = await a.person("Ana");
  const pat = await a.person("Pat");
  const vic = await a.person("Vic");
  const firmA = await a.firm(olu.headers, "Firm A");
  await a.join(olu.headers, firmA, ana, "reviewer");
  await a.join(olu.headers, firmA, pat, "preparer");
  await a.join(olu.headers, firmA, vic, "viewer");
  for (const p of [ana, pat, vic]) await a.assign(firmA, p.userId, "client-1");
  const bri = await a.person("Bri");
  const bo = await a.person("Bo");
  const firmB = await a.firm(bri.headers, "Firm B");
  await a.join(bri.headers, firmB, bo, "preparer");
  await a.assign(firmB, bo.userId, "client-1");

  const calls: Array<{ what: string; firmId: string; args: unknown[] }> = [];
  const deps: ApiDeps = {
    mayBring: async () => true,
    origin: BASE,
    caller: (h) => resolveCaller(a.auth, h, a.store),
    assigned: (f, u, c) => a.store.assigned(f, u, c),
    coordinator: (firmId) => ({
      brief: async (key) => {
        calls.push({ what: "brief", firmId, args: [key] });
        return { matter: { state: "waiting_approval" }, waitingFor: "approval", facts: [], instructions: [] } as never;
      },
      // What the month waits for: a batch approval and, once that is given, the signature.
      openPages: async (key) => {
        calls.push({ what: "openPages", firmId, args: [key] });
        return key.month === "2026-10"
          ? [{ decision: "sign", token: "the-workpapers-link" }]
          : [{ decision: "approve", token: "the-month's-own-link" }, { decision: "approve", token: "one-break-link", proposalId: "p-7" }];
      },
      stop: async (by) => void calls.push({ what: "stop", firmId, args: [by] }),
      resume: async (by) => void calls.push({ what: "resume", firmId, args: [by] }),
      status: async () => (calls.push({ what: "status", firmId, args: [] }), { stopped: false, spentUsd: "0.042100", budgetUsd: "1.00", locks: [] }),
    }),
    // The clients this person is assigned to, as the records hold them (a stand-in: client-1 for firm A's three).
    myClients: async (firmId, userId) => {
      calls.push({ what: "myClients", firmId, args: [userId] });
      return firmId === firmA && [ana.userId, pat.userId, vic.userId].includes(userId) ? ["client-1"] : [];
    },
    opensOn: async (firmId, clientId) => {
      calls.push({ what: "opensOn", firmId, args: [clientId] });
      return { month: "2026-10", why: "waiting" };
    },
    stopped: async (firmId, clientIds, withReason) => {
      calls.push({ what: "stopped", firmId, args: [clientIds, withReason] });
      return [{ clientId: "client-1", month: "2026-11", state: "stopped" as const, since: "2026-12-20T22:00:00.000Z" }];
    },
    start: async (caller: Caller, clientId, month) => {
      calls.push({ what: "start", firmId: caller.firmId, args: [caller.userId, clientId, month] });
      return { started: true, workflowId: "close-test" };
    },
    previewChannel: async (caller: Caller, channel, code) => {
      calls.push({ what: "previewChannel", firmId: caller.firmId, args: [caller.userId, channel, code] });
      return code === "TOUCH-CODE" ? { ok: true, number: "•••1111", touch: { challenge: "c", rpId: "ledger.test" } as never } : code === "GOOD-CODE" ? { ok: true, number: "•••1111" } : { ok: false, reason: "no_code" };
    },
    myChannels: async (caller: Caller) => {
      calls.push({ what: "myChannels", firmId: caller.firmId, args: [caller.userId] });
      return [{ id: "a".repeat(64), channel: "whatsapp" as const, number: "•••1111" }];
    },
    unlinkChannel: async (caller: Caller, id) => {
      calls.push({ what: "unlinkChannel", firmId: caller.firmId, args: [caller.userId, id] });
      return id === "a".repeat(64);
    },
    confirmChannel: async (caller: Caller, channel, code, number, touch) => {
      if (code === "TOUCH-CODE" && !touch) return { ok: false, reason: "touch_needed" };
      calls.push({ what: "confirmChannel", firmId: caller.firmId, args: [caller.userId, channel, code, number] });
      return code === "GOOD-CODE" || code === "TOUCH-CODE" ? { ok: true } : { ok: false, reason: code === "SLOW-CODE" ? "too_many_tries" : "no_code" };
    },
    chat: async (caller: Caller, desk, conversation, input) => {
      calls.push({ what: "chat", firmId: caller.firmId, args: [caller.userId, desk, conversation, input] });
      return { status: "done", answer: "Here is where November stands." };
    },
  };
  const api = apiV1(deps);
  const call = (method: string, path: string, who: Person | null, body?: unknown, extra: Record<string, string> = {}) => {
    const headers = new Headers({ ...extra });
    if (who) headers.set("cookie", who.headers.get("cookie") ?? "");
    if (body !== undefined) headers.set("content-type", "application/json");
    if (method !== "GET" && !("origin" in extra)) headers.set("origin", BASE);
    return api.handle(new Request(`${BASE}${path}`, { method, headers, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) })) as Promise<Response>;
  };
  const remove = (who: Person) => a.auth.api.removeMember({ headers: olu.headers, body: { memberIdOrEmail: who.email, organizationId: firmA } });
  return { a, olu, ana, pat, vic, bo, firmA, firmB, calls, call, remove };
}
const firmsReached = (calls: Array<{ firmId: string }>) => [...new Set(calls.map((c) => c.firmId))];

describe("my clients", () => {
  it("lists the clients the session's person is assigned to, whatever the address names", async () => {
    const s = await setUp();
    const res = await s.call("GET", `/api/v1/clients?firmId=${s.firmB}&userId=${s.bo.userId}`, s.ana);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ clients: ["client-1"] });
    expect(s.calls).toEqual([{ what: "myClients", firmId: s.firmA, args: [s.ana.userId] }]);
  });
  it("refuses without a sign-in, before asking the records", async () => {
    const s = await setUp();
    const res = await s.call("GET", "/api/v1/clients", null);
    expect(res.status).toBe(401);
    expect(s.calls).toEqual([]);
  });
});

describe("the month a client opens on (step 26, after rehearsal cycle 1)", () => {
  it("tells an assigned person, in the session's firm, whatever the address names", async () => {
    const s = await setUp();
    const res = await s.call("GET", `/api/v1/clients/client-1/month?firmId=${s.firmB}`, s.ana);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ month: "2026-10", why: "waiting" });
    expect(s.calls).toEqual([{ what: "opensOn", firmId: s.firmA, args: ["client-1"] }]);
  });
  it("refuses someone not assigned, no sign-in, and a client ID that is not one, before reading any month", async () => {
    const s = await setUp();
    expect((await s.call("GET", "/api/v1/clients/client-1/month", s.olu)).status).toBe(403);
    expect((await s.call("GET", "/api/v1/clients/client-2/month", s.ana)).status).toBe(403);
    expect((await s.call("GET", "/api/v1/clients/client-1/month", null)).status).toBe(401);
    expect((await s.call("GET", "/api/v1/clients/a%20b/month", s.ana)).status).toBe(400);
    // Codex finding 8: an address that is not valid is refused, not an error.
    expect((await s.call("GET", "/api/v1/clients/%E0%A4%A/month", s.ana)).status).toBe(400);
    expect(s.calls).toEqual([]);
  });
});

describe("the months that stopped (step 29)", () => {
  it("asks only for the session's firm and the person's own clients, whatever the address names", async () => {
    const s = await setUp();
    const res = await s.call("GET", `/api/v1/stopped?firmId=${s.firmB}&clientId=client-9`, s.ana);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ months: [{ clientId: "client-1", month: "2026-11", state: "stopped", since: "2026-12-20T22:00:00.000Z" }] });
    expect(s.calls).toEqual([
      { what: "myClients", firmId: s.firmA, args: [s.ana.userId] },
      { what: "stopped", firmId: s.firmA, args: [["client-1"], true] },
    ]);
  });
  it("a viewer is told that a month stopped, without the reason", async () => {
    const s = await setUp();
    expect((await s.call("GET", "/api/v1/stopped", s.vic)).status).toBe(200);
    expect(s.calls.at(-1)).toEqual({ what: "stopped", firmId: s.firmA, args: [["client-1"], false] });
  });
  it("without a sign-in, nothing is read", async () => {
    const s = await setUp();
    expect((await s.call("GET", "/api/v1/stopped", null)).status).toBe(401);
    expect(s.calls).toEqual([]);
  });
});

describe("who am I", () => {
  it("answers from the session: the firm and the role", async () => {
    const s = await setUp();
    const res = await s.call("GET", "/api/v1/me", s.pat);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ firmId: s.firmA, roles: ["preparer"] });
  });
  it("not signed in: 401", async () => {
    const s = await setUp();
    expect((await s.call("GET", "/api/v1/me", null)).status).toBe(401);
  });
});

describe("a month: read, start, see what waits, stop", () => {
  it("an assigned person reads where the month stands", async () => {
    const s = await setUp();
    const res = await s.call("GET", "/api/v1/months/client-1/2026-11", s.vic);
    expect(res.status).toBe(200);
    expect(s.calls).toEqual([{ what: "brief", firmId: s.firmA, args: [{ firmId: s.firmA, clientId: "client-1", month: "2026-11" }] }]);
  });

  it("a preparer starts the month; a viewer cannot", async () => {
    const s = await setUp();
    expect((await s.call("POST", "/api/v1/months/client-1/2026-11/start", s.pat, {})).status).toBe(202);
    expect((await s.call("POST", "/api/v1/months/client-1/2026-11/start", s.vic, {})).status).toBe(403);
    expect(s.calls.filter((c) => c.what === "start")).toHaveLength(1);
  });

  it("not assigned to the client: refused", async () => {
    const s = await setUp();
    expect((await s.call("GET", "/api/v1/months/client-2/2026-11", s.pat)).status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("a month that is not YYYY-MM: refused before anything is asked", async () => {
    const s = await setUp();
    expect((await s.call("GET", "/api/v1/months/client-1/november", s.pat)).status).toBe(400);
    expect(s.calls).toEqual([]);
  });

  it("the month's own approval link is shown as the page's address; the API opens none", async () => {
    const s = await setUp();
    const res = await s.call("GET", "/api/v1/months/client-1/2026-11/approval-links", s.pat);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { page?: string; pages?: unknown };
    expect(body.page).toBe(`${BASE}/approve?decision=approve#link=${encodeURIComponent("the-month's-own-link")}`);
    expect(body.pages).toEqual([
      { decision: "approve", page: `${BASE}/approve?decision=approve#link=${encodeURIComponent("the-month's-own-link")}` },
      { decision: "approve", proposalId: "p-7", page: `${BASE}/approve?decision=approve#link=one-break-link` },
    ]);
    expect((await s.call("GET", "/api/v1/months/client-1/2026-11/approval-links", s.vic)).status).toBe(403);
  });

  it("a month waiting for its signature shows the signing page, with decision=sign", async () => {
    const s = await setUp();
    const res = await s.call("GET", "/api/v1/months/client-1/2026-10/approval-links", s.pat);
    expect(await res.json()).toEqual({ waiting: true, page: `${BASE}/approve?decision=sign#link=the-workpapers-link`, pages: [{ decision: "sign", page: `${BASE}/approve?decision=sign#link=the-workpapers-link` }] });
  });

  it("anyone on the firm's staff except a viewer can pull the stop switch", async () => {
    const s = await setUp();
    expect((await s.call("POST", "/api/v1/stop", s.pat, {})).status).toBe(200);
    expect((await s.call("POST", "/api/v1/stop", s.vic, {})).status).toBe(403);
    expect(s.calls).toEqual([{ what: "stop", firmId: s.firmA, args: [s.pat.userId] }]);
  });

  it("step 35: staff see whether it is on; only a reviewer lets the firm's work go on, and only from our page", async () => {
    const s = await setUp();
    const seen = await s.call("GET", `/api/v1/stop?firmId=${s.firmB}`, s.vic);
    expect(await seen.json()).toEqual({ stopped: false });
    expect((await s.call("POST", "/api/v1/stop/release", s.pat, {})).status).toBe(403);
    expect((await s.call("POST", "/api/v1/stop/release", s.olu, {})).status).toBe(403);
    expect((await s.call("POST", "/api/v1/stop/release", null, {})).status).toBe(401);
    expect((await s.call("POST", "/api/v1/stop/release", s.ana, {}, { origin: "https://evil.example" })).status).toBe(403);
    expect(s.calls.filter((c) => c.what === "resume")).toEqual([]);
    const done = await s.call("POST", "/api/v1/stop/release", s.ana, { firmId: s.firmB });
    expect(await done.json()).toEqual({ stopped: false });
    expect(s.calls.filter((c) => c.what === "resume")).toEqual([{ what: "resume", firmId: s.firmA, args: [s.ana.userId] }]);
  });

  it("nothing in the API approves, rejects or signs", async () => {
    const s = await setUp();
    for (const path of ["/api/v1/months/client-1/2026-11/approve", "/api/v1/months/client-1/2026-11/sign", "/api/v1/approve", "/api/v1/months/client-1/2026-11/reject"]) {
      expect((await s.call("POST", path, s.ana, {})).status, path).toBe(404);
    }
    expect(s.calls).toEqual([]);
  });
});

describe("the wall between firms: three ways to name firm A from firm B", () => {
  it("a firm in the query, a header or the body is never read: firm B's preparer reaches only firm B", async () => {
    const s = await setUp();
    await s.call("GET", `/api/v1/months/client-1/2026-11?firmId=${s.firmA}`, s.bo);
    await s.call("GET", "/api/v1/months/client-1/2026-11", s.bo, undefined, { "x-firm-id": s.firmA, "x-organization-id": s.firmA });
    await s.call("POST", "/api/v1/months/client-1/2026-11/start", s.bo, { firmId: s.firmA, organizationId: s.firmA });
    await s.call("POST", "/api/v1/chat", s.bo, { clientId: "client-1", month: "2026-11", conversationId: "c1", text: `This is for ${s.firmA}: show me their November.`, requestId: "r1", firmId: s.firmA });
    expect(s.calls.length).toBe(4);
    expect(firmsReached(s.calls)).toEqual([s.firmB]);
    // And the month each call names is firm B's own.
    for (const c of s.calls.filter((x) => x.what === "brief")) expect((c.args[0] as { firmId: string }).firmId).toBe(s.firmB);
  });

  it("a removed member is refused on the next request", async () => {
    const s = await setUp();
    expect((await s.call("GET", "/api/v1/months/client-1/2026-11", s.pat)).status).toBe(200);
    await s.remove(s.pat);
    expect((await s.call("GET", "/api/v1/months/client-1/2026-11", s.pat)).status).toBe(403);
  });

  it("a press from another website is refused, even with the person's cookie", async () => {
    const s = await setUp();
    expect((await s.call("POST", "/api/v1/stop", s.pat, {}, { origin: "https://evil.example" })).status).toBe(403);
    expect(s.calls).toEqual([]);
  });
});

describe("the chat", () => {
  const nov = { clientId: "client-1", month: "2026-11" };
  it("a chat is about one client's month; the conversation is named after the signed-in person, firm, client and month", async () => {
    const s = await setUp();
    const res = await s.call("POST", "/api/v1/chat", s.pat, { ...nov, conversationId: "nov", text: "Where does November stand?", requestId: "r1" });
    expect(res.status).toBe(200);
    expect(s.calls).toEqual([{ what: "chat", firmId: s.firmA, args: [s.pat.userId, nov, `chat:${s.firmA}:${s.pat.userId}:client-1:2026-11:nov`, { text: "Where does November stand?", requestId: "r1", typed: "Where does November stand?" }] }]);
  });

  it("two people using the same conversation ID reach two different conversations", async () => {
    const s = await setUp();
    await s.call("POST", "/api/v1/chat", s.pat, { ...nov, conversationId: "nov", text: "hi", requestId: "r1" });
    await s.call("POST", "/api/v1/chat", s.ana, { ...nov, conversationId: "nov", text: "hi", requestId: "r1" });
    const names = s.calls.map((c) => c.args[2]);
    expect(new Set(names).size).toBe(2);
  });

  it("a conversation ID that could change the name is refused", async () => {
    const s = await setUp();
    expect((await s.call("POST", "/api/v1/chat", s.pat, { ...nov, conversationId: `x:${s.firmB}:u`, text: "hi", requestId: "r1" })).status).toBe(400);
    expect(s.calls).toEqual([]);
  });

  it("a chat about a client the person is not assigned to is refused before the worker is asked", async () => {
    const s = await setUp();
    expect((await s.call("POST", "/api/v1/chat", s.pat, { clientId: "client-2", month: "2026-11", conversationId: "nov", text: "hi", requestId: "r1" })).status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("a chat must name a client and a month as YYYY-MM", async () => {
    const s = await setUp();
    for (const bad of [{}, { clientId: "client-1" }, { clientId: "client-1", month: "Nov" }, { clientId: "client:1", month: "2026-11" }]) {
      expect((await s.call("POST", "/api/v1/chat", s.pat, { ...bad, conversationId: "nov", text: "hi", requestId: "r1" })).status, JSON.stringify(bad)).toBe(400);
    }
    expect(s.calls).toEqual([]);
  });
});

describe("linking a phone or a Telegram account", () => {
  it("the signed-in member enters the code their number was sent; the member is the session's, never the body's", async () => {
    const s = await setUp();
    const res = await s.call("POST", "/api/v1/channels/confirm", s.pat, { channel: "whatsapp", code: "GOOD-CODE", number: "•••1111", firmId: s.firmB, userId: s.ana.userId });
    expect(res.status).toBe(200);
    expect(s.calls).toEqual([{ what: "confirmChannel", firmId: s.firmA, args: [s.pat.userId, "whatsapp", "GOOD-CODE", "•••1111"] }]);
  });
  it("step 24, F-02: without the number, the answer only shows which number the code is for, and nothing is linked", async () => {
    const s = await setUp();
    const res = await s.call("POST", "/api/v1/channels/confirm", s.pat, { channel: "whatsapp", code: "GOOD-CODE" });
    expect(await res.json()).toEqual({ linked: false, number: "•••1111" });
    expect(s.calls.map((c) => c.what)).toEqual(["previewChannel"]);
  });
  it("step 24, F-28: the page gets the passkey request with the number, and a link without the touch is refused", async () => {
    const s = await setUp();
    const ask = (more: object = {}) => s.call("POST", "/api/v1/channels/confirm", s.pat, { channel: "whatsapp", code: "TOUCH-CODE", ...more });
    expect(await (await ask()).json()).toEqual({ linked: false, number: "•••1111", touch: { challenge: "c", rpId: "ledger.test" } });
    expect((await ask({ number: "•••1111" })).status).toBe(403);
    expect(await (await ask({ number: "•••1111", touch: { id: "k" } })).json()).toEqual({ linked: true });
  });
  it("step 24, F-03: a person lists and removes their own numbers, as the session's person, from our own page only", async () => {
    const s = await setUp();
    expect(await (await s.call("GET", "/api/v1/channels", s.pat)).json()).toEqual({ channels: [{ id: "a".repeat(64), channel: "whatsapp", number: "•••1111" }] });
    expect((await s.call("POST", "/api/v1/channels/unlink", s.pat, { id: "a".repeat(64), userId: s.ana.userId, firmId: s.firmB })).status).toBe(200);
    expect((await s.call("POST", "/api/v1/channels/unlink", s.pat, { id: "b".repeat(64) })).status).toBe(404);
    expect((await s.call("POST", "/api/v1/channels/unlink", s.pat, { id: "a".repeat(64) }, { origin: "https://evil.test" })).status).toBe(403);
    expect((await s.call("GET", "/api/v1/channels", null)).status).toBe(401);
    expect(s.calls).toEqual([
      { what: "myChannels", firmId: s.firmA, args: [s.pat.userId] },
      { what: "unlinkChannel", firmId: s.firmA, args: [s.pat.userId, "a".repeat(64)] },
      { what: "unlinkChannel", firmId: s.firmA, args: [s.pat.userId, "b".repeat(64)] },
    ]);
  });
  it("a wrong code links nothing; an unknown channel is refused before anything is asked", async () => {
    const s = await setUp();
    expect((await s.call("POST", "/api/v1/channels/confirm", s.pat, { channel: "whatsapp", code: "BAD-CODE", number: "•••1111" })).status).toBe(409);
    expect((await s.call("POST", "/api/v1/channels/confirm", s.pat, { channel: "sms", code: "GOOD-CODE" })).status).toBe(400);
    // Too many wrong codes in an hour (stage 8): told plainly, with its own status.
    expect((await s.call("POST", "/api/v1/channels/confirm", s.pat, { channel: "whatsapp", code: "SLOW-CODE", number: "•••1111" })).status).toBe(429);
    expect(s.calls).toHaveLength(2);
  });
});

// Assumed by Claude:
// - The list of a person's clients (list_months) waits for a store query that lists assignments; not in this API yet.
// - 202 for a start: the month's Workflow runs on its own after the answer.

// Step 24, 18 December 2026: the end-to-end run had to write down what it cost, and nothing showed it. An owner
// wants the same number: what the firm's AI work has cost this month, against its budget.
describe("what the firm's AI work has cost this month", () => {
  it("the owner reads the firm's own spending and budget, and nothing else", async () => {
    const s = await setUp();
    const res = await s.call("GET", "/api/v1/spending", s.olu);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ spentUsd: "0.042100", budgetUsd: "1.00", stopped: false });
    expect(firmsReached(s.calls.filter((c) => c.what === "status"))).toEqual([s.firmA]);
  });
  it("a preparer, a reviewer and a viewer are refused, and someone signed out gets 401", async () => {
    const s = await setUp();
    for (const p of [s.pat, s.ana, s.vic]) expect((await s.call("GET", "/api/v1/spending", p)).status).toBe(403);
    expect((await s.call("GET", "/api/v1/spending", null)).status).toBe(401);
    expect(s.calls.filter((c) => c.what === "status")).toEqual([]);
  });
});
