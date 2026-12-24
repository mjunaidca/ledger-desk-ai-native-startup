// Step 40 (the founder's pick, 24 December 2026): anyone may try Ledger Desk on the made-up client; real books wait for
// our approval. Over Better Auth's real HTTP routes, as a stranger would call them. Made-up people.
import { describe, expect, it } from "vitest";
import { CHALLENGE_PATH, FULL_TODAY, NEW_FIRMS_A_DAY, ONE_FIRM, challengeAnswer, mayBringBooks, openSignUpFrom, whyNoFirm } from "../../src/auth/open-sign-up";
import { authWorld, type AuthWorld, BASE, FIRM_OWNER, PASSWORD } from "./auth-kit";

let n = 0;
const send = (w: AuthWorld, method: string, path: string, body?: unknown, cookie = "") =>
  w.auth.handler(new Request(`${BASE}/api/auth${path}`, { method, headers: { origin: BASE, "content-type": "application/json", "cf-connecting-ip": `2001:db8:b${(++n).toString(16)}::1`, cookie }, ...(body ? { body: JSON.stringify(body) } : {}) }));
const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
const signUp = (w: AuthWorld, email: string) => send(w, "POST", "/sign-up/email", { email, password: PASSWORD, name: "Sample" });
const openFirm = (w: AuthWorld, cookie: string) => send(w, "POST", "/organization/create", { name: "Firm", slug: `open-${++n}` }, cookie);
const open = (approved = "") => openSignUpFrom({ OPEN_SIGN_UP: "on", APPROVED_FIRMS: approved }, [FIRM_OWNER]);

async function stranger(w: AuthWorld, email = `s${++n}@example.test`) {
  const r = await signUp(w, email);
  expect(r.status).toBe(200);
  return cookieOf(r);
}

describe("open sign-up", () => {
  it("a stranger opens an account and one firm, not two", async () => {
    const w = await authWorld({ openSignUp: { on: true } });
    const cookie = await stranger(w);
    expect((await openFirm(w, cookie)).status).toBe(200);
    const second = await openFirm(w, cookie);
    const said = (await second.json()) as { code: string; message: string };
    expect([second.status, said.code, said.message]).toEqual([403, "NO_NEW_FIRM", ONE_FIRM]);
  });

  it("stops at the day's number of new firms", async () => {
    const w = await authWorld({ openSignUp: { on: true } });
    const { adapter } = await w.auth.$context;
    const fill = async (now: number) => { for (let i = 0; i < NEW_FIRMS_A_DAY; i++) expect(await whyNoFirm(adapter, `other-${now}-${i}`, now)).toBeNull(); };
    // Yesterday's places don't count, and a deleted firm gives none back: places are counted, not firms.
    await fill(Date.now() - 24 * 60 * 60 * 1000);
    expect((await openFirm(w, await stranger(w))).status).toBe(200);
    for (let i = 1; i < NEW_FIRMS_A_DAY; i++) expect(await whyNoFirm(adapter, `today-${i}`)).toBeNull();
    const late = await stranger(w);
    for (const _ of [1, 2]) {
      const r = await openFirm(w, late);
      expect(r.status).toBe(403);
      expect(await r.text()).toContain(FULL_TODAY);
    }
  });

  it("someone who typed another person's email first can't see that person's invitations", async () => {
    const w = await authWorld({ openSignUp: { on: true } });
    const thief = await stranger(w, "invited@example.test");
    const olu = await w.person("Olu");
    const firmId = await w.firm(olu.headers, "Firm");
    await w.auth.api.setActiveOrganization({ headers: olu.headers, body: { organizationId: firmId } });
    const inv = (await w.auth.api.createInvitation({ headers: olu.headers, body: { email: "invited@example.test", role: "reviewer" as never, organizationId: firmId } })) as { id: string };
    const list = await send(w, "GET", "/organization/list-user-invitations", undefined, thief);
    expect(list.status).toBe(403);
    expect(await list.text()).not.toContain(inv.id);
  });

  it("only the exact word on opens it", () => {
    for (const v of [undefined, "", "On", "true", "off", "1"]) expect(openSignUpFrom({ OPEN_SIGN_UP: v }, []).on).toBe(false);
    expect(openSignUpFrom({ OPEN_SIGN_UP: "on" }, []).on).toBe(true);
  });
});

describe("the word that shows OpenAI we run this address", () => {
  const at = (path: string, word?: string) => challengeAnswer(new Request(`${BASE}${path}`), word);
  it("is served alone, only at its own address, and not at all when none is set", async () => {
    expect(await at(CHALLENGE_PATH, "made-up-word")!.text()).toBe("made-up-word");
    expect(at("/.well-known/other", "made-up-word")).toBeNull();
    expect(at(CHALLENGE_PATH)!.status).toBe(404);
  });
});

describe("real books wait for our approval", () => {
  it("a stranger's firm may not bring in books until its own ID is approved; another firm's approval doesn't help", async () => {
    const w = await authWorld({ openSignUp: { on: true } });
    const cookie = await stranger(w);
    const firm = ((await (await openFirm(w, cookie)).json()) as { id: string }).id;
    expect(await mayBringBooks(w.auth, open(), firm)).toBe(false);
    expect(await mayBringBooks(w.auth, open("some-other-firm"), firm)).toBe(false);
    expect(await mayBringBooks(w.auth, { ...open(), on: false }, firm)).toBe(false);
    expect(await mayBringBooks(w.auth, open(`some-other-firm, ${firm}`), firm)).toBe(true);
  });

  it("a firm whose owner we named goes on as before while sign-up is closed; once it is open, only the firm's ID counts", async () => {
    const w = await authWorld({ openSignUp: { on: true } });
    const cookie = await stranger(w, FIRM_OWNER);
    const firm = ((await (await openFirm(w, cookie)).json()) as { id: string }).id;
    expect(await mayBringBooks(w.auth, { ...open(), on: false }, firm)).toBe(true);
    expect(await mayBringBooks(w.auth, open(), firm)).toBe(false);
  });
});
