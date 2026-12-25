// Step 45: connecting a client's QuickBooks company, and disconnecting it. Who may finish what they began, and never
// one company for two clients or two firms.
import { describe, expect, it } from "vitest";
import { companyKey, connectionNow, disconnect, keepConnection, readState, tokensForCode, whereToConnect } from "../../src/dsor/adapters/quickbooks/connection";
import { PRODUCTION, readCompany, SANDBOX } from "../../src/dsor/adapters/quickbooks/api";
import { contractSeeds } from "../contract/contract.shared";
import { CLIENT_1, FIRM_A, FIRM_B } from "../kit";
import { APP, quickbooksWorld } from "./kit";

const NOW = Date.parse("2026-12-05T09:00:00Z");
const SECRET = "test-only-state-secret";
const who = { firmId: FIRM_A, clientId: "client-new", userId: "u-owner" };
const stateOf = async (w = who) => new URL(await whereToConnect(APP, w, SECRET, NOW)).searchParams.get("state")!;

describe("the way to Intuit and back", () => {
  it("asks for the accounting scope only, and our app's own secret is not in the address", async () => {
    const u = new URL(await whereToConnect(APP, who, SECRET, NOW));
    expect(u.host).toBe("appcenter.intuit.com");
    expect(u.searchParams.get("scope")).toBe("com.intuit.quickbooks.accounting");
    expect(u.toString()).not.toContain(APP.clientSecret);
  });
  it("the state counts only for the same person in the same firm, unchanged, and for ten minutes", async () => {
    const state = await stateOf();
    expect(await readState(state, SECRET, NOW, who)).toEqual(who);
    expect(await readState(state, SECRET, NOW, { firmId: FIRM_B, userId: "u-owner" })).toBeNull();
    expect(await readState(state, SECRET, NOW, { firmId: FIRM_A, userId: "u-other" })).toBeNull();
    expect(await readState(state, SECRET, NOW + 10 * 60_000, who)).toBeNull();
    const other = (await stateOf({ ...who, clientId: CLIENT_1 })).split(".")[0];
    expect(await readState(`${other}.${state.split(".")[1]}`, SECRET, NOW, who)).toBeNull();
    expect(await readState("nonsense", SECRET, NOW, who)).toBeNull();
  });
});

describe("keeping a company", () => {
  async function signedIn(realmId: string) {
    const w = await quickbooksWorld(contractSeeds());
    if (!w.qb.companies.has(realmId)) w.qb.addCompany(contractSeeds()[1]!, realmId, "Made-up New Company");
    const tokens = await tokensForCode(w.deps, `code-for-${realmId}`);
    const seen = await readCompany(w.deps, realmId, tokens.accessToken);
    return { w, kept: { v: 1 as const, company: seen.company!, tokens } };
  }
  it("the owner is shown the company's own name, and what is kept is sealed", async () => {
    const { w, kept } = await signedIn("777");
    expect(kept.company.name).toBe("Made-up New Company");
    expect(await keepConnection(w.deps, who, kept)).toEqual({ ok: true });
    const row = w.turns.rows.get(`${FIRM_A}/client-new/quickbooks-online`)!;
    expect(new TextDecoder().decode(row.sealed)).not.toContain(kept.tokens.refreshToken);
    expect((await connectionNow(w.deps, { firmId: FIRM_A, clientId: "client-new" })).company.realmId).toBe("777");
  });
  it("a company that another client of the firm already uses is refused, and nothing is changed", async () => {
    const { w, kept } = await signedIn("900001");
    const before = w.turns.rows.size;
    expect(await keepConnection(w.deps, who, kept)).toMatchObject({ ok: false, why: expect.stringContaining("another client") });
    expect(w.turns.rows.size).toBe(before);
  });
  it("two clients given the same company at the same moment: one gets it", async () => {
    const { w, kept } = await signedIn("777");
    const all = ["client-new", "client-newer"];
    const r = await Promise.all(all.map((clientId) => keepConnection(w.deps, { ...who, clientId }, kept)));
    expect(r.map((x) => x.ok).sort()).toEqual([false, true]);
  });
  it("a company that another firm already uses is refused: nothing is changed, and that firm is not named", async () => {
    const { w, kept } = await signedIn("900001");
    const before = [...w.turns.rows];
    const r = await keepConnection(w.deps, { firmId: FIRM_B, clientId: "client-moved", userId: "u-b" }, kept);
    expect(r).toMatchObject({ ok: false, why: expect.stringContaining("another accounting firm. Nothing was changed.") });
    expect(JSON.stringify(r)).not.toContain(FIRM_A);
    expect([...w.turns.rows]).toEqual(before);
  });
  it("the same client may connect its own company again, as after a lost sign-in", async () => {
    const { w, kept } = await signedIn("777");
    expect(await keepConnection(w.deps, who, kept)).toEqual({ ok: true });
    expect(await keepConnection(w.deps, who, kept)).toEqual({ ok: true });
  });
  it("a client given another company frees the one it had", async () => {
    const { w, kept } = await signedIn("777");
    const moved = { firmId: FIRM_B, clientId: "client-moved", userId: "u-b" };
    await keepConnection(w.deps, who, kept);
    w.qb.addCompany(contractSeeds()[1]!, "778", "Made-up Next Company");
    const tokens = await tokensForCode(w.deps, "code-for-778");
    expect(await keepConnection(w.deps, moved, kept)).toMatchObject({ ok: false });
    expect(await keepConnection(w.deps, who, { v: 1, company: (await readCompany(w.deps, "778", tokens.accessToken)).company!, tokens })).toEqual({ ok: true });
    expect(await keepConnection(w.deps, moved, kept)).toEqual({ ok: true });
  });
  it("the same number in Intuit's sandbox and in the real one is two companies", async () => {
    const { w, kept } = await signedIn("777");
    await keepConnection(w.deps, who, kept);
    expect(await keepConnection({ ...w.deps, baseUrl: PRODUCTION }, { firmId: FIRM_B, clientId: "client-real", userId: "u-b" }, kept)).toEqual({ ok: true });
  });
});

describe("a client that changes firms", () => {
  const old = { firmId: FIRM_A, clientId: CLIENT_1 }, next = { firmId: FIRM_B, clientId: "client-moved", userId: "u-b" };
  async function moving() {
    const w = await quickbooksWorld(contractSeeds());
    const realmId = w.realmOf(old);
    const signIn = async () => {
      const tokens = await tokensForCode(w.deps, `code-for-${realmId}`);
      return { v: 1 as const, company: (await readCompany(w.deps, realmId, tokens.accessToken)).company!, tokens };
    };
    return { w, signIn };
  }
  it("the old firm disconnects: its access ends at Intuit and here, and then the new firm can connect", async () => {
    const { w, signIn } = await moving();
    expect(await keepConnection(w.deps, next, await signIn())).toMatchObject({ ok: false });
    expect(await disconnect(w.deps, old)).toEqual({ endedAtIntuit: true });
    await expect(connectionNow(w.deps, old)).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(await keepConnection(w.deps, next, await signIn())).toEqual({ ok: true });
  });
  it("Intuit does not answer: the company is freed here all the same, and we do not say Intuit ended it", async () => {
    const { w, signIn } = await moving();
    const kept = await signIn();
    expect(await disconnect({ ...w.deps, fetch: async () => { throw new Error("made-up network failure"); } }, old)).toEqual({ endedAtIntuit: false });
    await expect(connectionNow(w.deps, old)).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(await keepConnection(w.deps, next, kept)).toEqual({ ok: true });
  });
  it("access removed inside QuickBooks: the old firm's next refresh finds out and frees the company, and it can't work there again", async () => {
    const { w, signIn } = await moving();
    const row = w.turns.rows.get(`${FIRM_A}/${CLIENT_1}/quickbooks-online`)!;
    await disconnect(w.deps, old);
    // As if the owner had removed us at Intuit only: our row and our hold are still there.
    w.turns.rows.set(`${FIRM_A}/${CLIENT_1}/quickbooks-online`, row);
    await w.turns.claims.take(FIRM_A, CLIENT_1, await companyKey(SANDBOX, w.realmOf(old)), "test");
    w.clock.ms += 3_600_000;
    await expect(connectionNow(w.deps, old)).rejects.toMatchObject({ code: "ACCESS_REVOKED" });
    expect(await keepConnection(w.deps, next, await signIn())).toEqual({ ok: true });
    await expect(connectionNow(w.deps, old)).rejects.toMatchObject({ code: "ACCESS_REVOKED" });
  });
  it("access ended while the last token had time left: that token is not used again either", async () => {
    const { w } = await moving();
    const row = w.turns.rows.get(`${FIRM_A}/${CLIENT_1}/quickbooks-online`)!;
    const refused = (await connectionNow(w.deps, old)).tokens.accessToken;
    await disconnect(w.deps, old);
    w.turns.rows.set(`${FIRM_A}/${CLIENT_1}/quickbooks-online`, row);
    await expect(connectionNow(w.deps, old, refused)).rejects.toMatchObject({ code: "ACCESS_REVOKED" });
    await expect(connectionNow(w.deps, old)).rejects.toMatchObject({ code: "ACCESS_REVOKED" });
  });
  it("a firm whose hold is gone gets no new token, even where Intuit would give one", async () => {
    const { w, signIn } = await moving();
    await w.turns.claims.giveBack(FIRM_A, CLIENT_1, "quickbooks-online");
    expect(await keepConnection(w.deps, next, await signIn())).toEqual({ ok: true });
    w.clock.ms += 3_600_000;
    const before = w.qb.refreshes;
    await expect(connectionNow(w.deps, old)).rejects.toMatchObject({ code: "ACCESS_REVOKED" });
    expect(w.qb.refreshes).toBe(before);
  });
  it("Intuit is only slow: the hold stays, so no other firm slips in", async () => {
    const { w, signIn } = await moving();
    const kept = await signIn();
    w.clock.ms += 3_600_000;
    await expect(connectionNow({ ...w.deps, fetch: async () => { throw new Error("made-up network failure"); } }, old)).rejects.toMatchObject({ code: "BUSY" });
    expect(await keepConnection(w.deps, next, kept)).toMatchObject({ ok: false });
  });
});

// Assumed by Claude:
// - The page that calls these functions is not built: it needs his Intuit app (NOTES of step 45). The checks that the person owns the firm belong to that page.
