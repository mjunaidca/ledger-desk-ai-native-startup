// Step 39, instruction 3: a firm's owner decides who may connect an AI app. Written before the code. Made-up firm.
// `connectRule` is what the firm's owner chose: the roles that may connect. The name is a proposal.
import { mayStillHear } from "../../src/mcp/deliver-in";
import { describe, expect, it } from "vitest";
import { createAuth } from "../../src/auth/auth";
import { resolveConnector } from "../../src/auth/connector";
import type { FirmRole } from "../../src/auth/roles";
import { APP_ID, clientDocument, connect, consent, follow, token } from "../mcp/connect";
import { authWorld, BASE, SECRET } from "../tenant/auth-kit";

const rule = (roles: FirmRole[]) => ({ connectRule: async (_firmId: string) => ({ roles }) });
async function firm() {
  const w = await authWorld();
  const owner = await w.person("Owner");
  const firmId = await w.firm(owner.headers, "Sample Firm");
  const prep = await w.person("Prep");
  await w.join(owner.headers, firmId, prep, "preparer");
  await w.assign(firmId, prep.userId, "client-1");
  return { w, prep };
}
const call = (jwt: string) => new Request(`${BASE}/mcp`, { method: "POST", headers: { authorization: `Bearer ${jwt}` } });

describe("the firm's owner decides who may connect", () => {
  it("someone the owner has not allowed cannot connect, even by pressing Allow", async () => {
    const { w, prep } = await firm();
    const auth = createAuth({ database: w.database, secret: SECRET, baseURL: BASE, knownApp: (id: unknown) => id === APP_ID, clientDocument, ...rule(["reviewer"]) } as Parameters<typeof createAuth>[0]);
    const strict = { ...w, auth };
    const got = await (async () => {
      const page = await follow(strict, prep.headers);
      return page.searchParams.get("code") ?? (await consent(strict, prep.headers, page)).searchParams.get("code");
    })().catch(() => null);
    expect(got).toBeNull();
  });
  it("someone connected before the owner changed the rule is refused on their next call", async () => {
    const { w, prep } = await firm();
    const { access } = await connect(w, prep.headers);
    const ask = (roles: FirmRole[]) => resolveConnector(w.auth, call(access), { ...w.store, ...rule(roles) });
    expect((await ask(["preparer"])).ok).toBe(true);
    const r = await ask(["reviewer"]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(await r.response.text()).toMatch(/owner/i);
  });
  it("their app may still renew its sign-in, and the renewed one opens nothing", async () => {
    const { w, prep } = await firm();
    const { refresh } = await connect(w, prep.headers);
    const next = await token(w, { grant_type: "refresh_token", refresh_token: refresh });
    expect(next.status).toBe(200);
    const r = await resolveConnector(w.auth, call(String(next.body.access_token)), { ...w.store, ...rule(["reviewer"]) });
    expect(r.ok).toBe(false);
  });
});

it("an AI app that already listens for a firm's months stops hearing them when its person's role is taken out", async () => {
  const store = (roles: FirmRole[] | null, kind = "human") => ({ member: async () => ({ roles: ["preparer"], kind }), connectRule: async () => (roles ? { roles } : null) }) as never;
  expect(await mayStillHear(store(null), "firm-a", "u")).not.toBeNull();
  expect(await mayStillHear(store(["preparer"]), "firm-a", "u")).not.toBeNull();
  expect(await mayStillHear(store(["reviewer"]), "firm-a", "u")).toBeNull();
  expect(await mayStillHear(store(null, "service"), "firm-a", "u")).toBeNull();
});

// Assumed by Claude:
// - The rule is checked at sign-in, as the step asks, and again on every call, as a removed member already is.
