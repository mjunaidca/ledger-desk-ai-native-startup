// Step 46: the page's API, with Better Auth for real and a stand-in passkey that takes only a touch for that person and case.
import { expect, it } from "vitest";
import { approveCasePurpose, operationsApi } from "../../src/api/operations";
import { resolveCaller } from "../../src/auth/tenant";
import { authWorld, BASE } from "../tenant/auth-kit";

async function setUp() {
  const a = await authWorld();
  const [olu, bri] = [await a.person("Olu"), await a.person("Bri")];
  const us = await a.firm(olu.headers, "Us");
  const them = await a.firm(bri.headers, "Them");
  const answers: unknown[] = [];
  const api = operationsApi({
    origin: BASE,
    caller: (h) => resolveCaller(a.auth, h, a.store),
    isOurFirm: async (f) => f === us,
    stepUp: { begin: async (_u, purpose) => ({ ok: true, options: { challenge: purpose } as never }), finish: async (u, purpose, touch) => (touch === `${u}:${purpose}` ? { ok: true } : { ok: false, reason: "not_verified" }) },
    desk: (firmId) => ({ cases: async () => [], filed: async () => [], faults: async () => [], answer: async (u, n, answer) => (answers.push([firmId, u, n, answer]), { ok: true, state: answer, act: null }) }),
  });
  const call = async (method: string, path: string, who: typeof olu | null, body?: unknown, origin = BASE) => {
    const headers = new Headers(method === "GET" ? {} : { origin });
    if (who) headers.set("cookie", who.headers.get("cookie") ?? "");
    return (await api.handle(new Request(`${BASE}/api/v1/operations${path}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })))!.status;
  };
  return { olu, bri, us, them, answers, call };
}

it("a yes needs a touch for this very case; a no and a handled do not", async () => {
  const s = await setUp();
  const touch = (n: number, firm = s.us) => `${s.olu.userId}:${approveCasePurpose(firm, n)}`;
  for (const t of [undefined, touch(2), touch(1, s.them)]) expect(await s.call("POST", "/1", s.olu, { answer: "approved", touch: t })).toBe(403);
  expect(s.answers).toEqual([]);
  expect(await s.call("POST", "/1", s.olu, { answer: "approved", touch: touch(1) })).toBe(200);
  expect(await s.call("POST", "/2", s.olu, { answer: "refused" })).toBe(200);
  expect(await s.call("POST", "/3", s.olu, { answer: "yes" })).toBe(400);
  expect(s.answers).toEqual([[s.us, s.olu.userId, 1, "approved"], [s.us, s.olu.userId, 2, "refused"]]);
});
it("a customer's owner is told that there is no such page, and nobody signed out or from another website gets in", async () => {
  const s = await setUp();
  expect(await s.call("GET", "", s.olu)).toBe(200);
  expect(await s.call("GET", "", s.bri)).toBe(404);
  for (const path of ["/1", "/1/touch"]) expect(await s.call("POST", path, s.bri, { answer: "handled" })).toBe(404);
  expect(await s.call("GET", "", null)).toBe(401);
  expect(await s.call("POST", "/1", s.olu, { answer: "handled" }, "https://evil.example")).toBe(403);
  expect(s.answers).toEqual([]);
});
// Assumed by Claude: the real passkey check has its own tests (test/tenant).
