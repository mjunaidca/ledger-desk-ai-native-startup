// Step 28, debt audit A4: when sign-in cannot be checked (the database is unreachable), the answer says so.
// Before this, a person with a good session was told "Not signed in." and signed in again for nothing.
import { describe, expect, it } from "vitest";
import type { LedgerAuth } from "../../src/auth/auth";
import { resolveCaller } from "../../src/auth/tenant";
import type { DoorStore } from "../../src/dsor/store";

const outage = () => Promise.reject(Object.assign(new Error("connect ETIMEDOUT (made up for this test)"), { code: "ETIMEDOUT" }));
const store = {} as DoorStore;

describe("sign-in that cannot be checked (step 28, A4)", () => {
  it("a session read that fails is 503 'could not be checked', not 401 'Not signed in'", async () => {
    const auth = { api: { getSession: outage, getActiveMember: outage } } as unknown as LedgerAuth;
    const r = await resolveCaller(auth, new Headers({ cookie: "better-auth.session_token=x" }), store);
    expect(r).toMatchObject({ ok: false, status: 503 });
    expect(r.ok ? "" : r.reason).not.toMatch(/Not signed in/);
  });
  it("a membership read that fails is 503, not 'You are not a member of this firm'", async () => {
    const session = { user: { id: "user-1" }, session: { activeOrganizationId: "firm-a" } };
    const auth = { api: { getSession: async () => session, getActiveMember: outage } } as unknown as LedgerAuth;
    const r = await resolveCaller(auth, new Headers({ cookie: "better-auth.session_token=x" }), store);
    expect(r).toMatchObject({ ok: false, status: 503 });
  });
  it("no session at all is still 401", async () => {
    const auth = { api: { getSession: async () => null, getActiveMember: outage } } as unknown as LedgerAuth;
    const r = await resolveCaller(auth, new Headers(), store);
    expect(r).toMatchObject({ ok: false, status: 401 });
  });
});
