// Step 47: who may set up a firm's single sign-on, and for which firm. The sign-in itself
// needs a real database's transactions and is tested in test/native/sso.node.ts, which runs these too.
import { describe, expect, it } from "vitest";
import { oidcSetup, ssoWorld } from "./sso-kit";

const code = async (r: Response) => ((await r.json()) as { code?: string }).code;

describe("setting up a firm's sign-in", () => {
  it("the owner sets it up with a passkey touch, for the firm they are working in, and it waits for the domain's proof", async () => {
    const w = await ssoWorld();
    const f = await w.firm("Alder");
    const res = await f.ask("/sso/register", oidcSetup("alder.example"));
    expect(res.status).toBe(200);
    const made = (await res.json()) as Record<string, unknown>;
    expect(JSON.stringify(made)).not.toContain("made-up-client-secret");
    expect(made).toMatchObject({ providerId: f.providerId, organizationId: f.firmId, domain: "alder.example", domainVerified: false });
    expect(String(made.domainVerificationToken).length).toBeGreaterThan(20);
    // Unproven, it signs nobody in, and says no more than for a domain nobody has.
    const tried = await w.call(null, "/sign-in/sso", { email: "someone@alder.example" });
    const nobody = await w.call(null, "/sign-in/sso", { email: "someone@nobody.example" });
    expect([tried.status, nobody.status]).toEqual([404, 404]);
    expect(await tried.json()).toEqual(await nobody.json());
  });

  it("a session alone cannot: not to set it up, prove it or remove it", async () => {
    const w = await ssoWorld();
    const f = await w.firm("Alder");
    const alone = await w.call(f.owner.headers, "/sso/register", oidcSetup("alder.example"));
    expect([alone.status, await code(alone)]).toEqual([403, "PASSKEY_TOUCH_NEEDED"]);
    // A touch for another kind of change does not count.
    expect((await w.call(f.owner.headers, "/sso/register", oidcSetup("alder.example"), await w.touch(f.owner.headers, f.key, "people"))).status).toBe(403);
    await f.ask("/sso/register", oidcSetup("alder.example"));
    for (const path of ["/sso/verify-domain", "/sso/delete-provider"]) expect(await code(await w.call(f.owner.headers, path, {})), path).toBe("PASSKEY_TOUCH_NEEDED");
  });

  it("an admin cannot, though the plugin alone would let one", async () => {
    const w = await ssoWorld();
    const f = await w.firm("Alder");
    const admin = await w.a.person("Admin");
    await w.a.join(f.owner.headers, f.firmId, admin, "admin");
    const key = await w.addKey(admin.headers);
    const res = await w.call(admin.headers, "/sso/register", oidcSetup("alder.example"), await w.touch(admin.headers, key, { what: "register", firmId: f.firmId }));
    expect([res.status, await code(res)]).toEqual([403, "OWNER_ONLY"]);
    expect((await w.call(null, "/sso/register", oidcSetup("alder.example"))).status).toBe(401);
  });

  it("the request cannot name a firm, a provider or a role: anything we did not ask for is refused", async () => {
    const w = await ssoWorld();
    const mine = await w.firm("Alder");
    const other = await w.firm("Birch");
    for (const extra of [{ organizationId: other.firmId }, { providerId: other.providerId }, { overrideUserInfo: true }, { domainVerified: true }]) {
      const res = await mine.ask("/sso/register", oidcSetup("alder.example", extra));
      expect([res.status, await code(res)], JSON.stringify(extra)).toEqual([400, "BAD_SETUP"]);
    }
    await other.ask("/sso/register", oidcSetup("birch.example"));
    for (const path of ["/sso/delete-provider", "/sso/verify-domain", "/sso/request-domain-verification"]) expect((await mine.ask(path, { providerId: other.providerId })).status, path).toBe(400);
    // Removing "ours" when we have none leaves theirs.
    expect((await mine.ask("/sso/delete-provider", {})).status).toBe(404);
    const theirs = (await (await w.call(other.owner.headers, "/sso/providers")).json()) as { providers: unknown[] };
    expect(theirs.providers).toHaveLength(1);
  });

  it("another firm's owner sees nothing of it, and the secret is shown to nobody", async () => {
    const w = await ssoWorld();
    const mine = await w.firm("Alder");
    const other = await w.firm("Birch");
    await mine.ask("/sso/register", oidcSetup("alder.example"));
    expect(await (await w.call(other.owner.headers, "/sso/providers")).json()).toEqual({ providers: [] });
    expect((await w.call(other.owner.headers, `/sso/get-provider?providerId=${mine.providerId}`)).status).toBe(403);
    const own = await (await w.call(mine.owner.headers, `/sso/get-provider?providerId=${mine.providerId}`)).text();
    expect(own).toContain("alder.example");
    expect(own).not.toContain("made-up-client-secret");
  });

  it("refuses addresses that are not public https, everyone's mail domains, lists of domains, and a second provider", async () => {
    const w = await ssoWorld();
    const f = await w.firm("Alder");
    const cfg = oidcSetup("alder.example").oidcConfig;
    const bad = [
      oidcSetup("gmail.com"), oidcSetup("alder.example,birch.example"), oidcSetup("Alder.example"), oidcSetup("example"),
      oidcSetup("alder.example", { oidcConfig: { ...cfg, tokenEndpoint: "http://login.alder.example/token" } }),
      oidcSetup("alder.example", { oidcConfig: { ...cfg, tokenEndpoint: "https://169.254.169.254/token" } }),
      oidcSetup("alder.example", { oidcConfig: { ...cfg, jwksEndpoint: "https://localhost/keys" } }),
    ];
    for (const b of bad) expect((await f.ask("/sso/register", b)).status, JSON.stringify(b)).toBe(400);
    expect((await f.ask("/sso/register", oidcSetup("alder.example"))).status).toBe(200);
    expect(await code(await f.ask("/sso/register", oidcSetup("alder2.example")))).toBe("ALREADY_SET_UP");
  });

  it("what we do not offer is shut: changing a provider in place, single logout, sending people elsewhere", async () => {
    const w = await ssoWorld();
    const f = await w.firm("Alder");
    await f.ask("/sso/register", oidcSetup("alder.example"));
    expect((await f.ask("/sso/update-provider", { providerId: f.providerId, domain: "birch.example" })).status).toBe(404);
    expect((await w.call(null, `/sso/saml2/sp/slo/${f.providerId}`, {})).status).toBe(404);
    expect((await w.call(f.owner.headers, `/sso/saml2/logout/${f.providerId}`, {})).status).toBe(404);
    for (const callbackURL of ["https://elsewhere.example/", "//elsewhere.example", "/\\elsewhere.example", "/\t/elsewhere.example", "/\n/elsewhere.example"]) {
      const r = await w.call(null, "/sign-in/sso", { email: "a@alder.example", callbackURL });
      // Refused for the address (Better Auth's own check or ours), not because nobody has proved the domain here.
      expect(["400 BAD_REQUEST", "403 INVALID_CALLBACK_URL"], callbackURL).toContain(`${r.status} ${await code(r)}`);
    }
    expect((await w.call(null, "/sign-in/sso", { email: "a@alder.example", providerId: f.providerId })).status).toBe(400);
  });
});

describe("a passkey touch for the firm's sign-in", () => {
  it("is for the firm the page shows and for the one change it named", async () => {
    const w = await ssoWorld();
    const f = await w.firm("Alder");
    const second = await w.a.firm(f.owner.headers, "Birch");
    const work = (organizationId: string) => w.call(f.owner.headers, "/organization/set-active", { organizationId });
    // The page still shows Alder; another tab has moved to Birch. The touch does not begin.
    await work(second);
    await expect(w.touch(f.owner.headers, f.key, { what: "register", firmId: f.firmId })).rejects.toThrow("FIRM_CHANGED");
    // Begun for Alder, and the firm changed before it was sent.
    await work(f.firmId);
    const forAlder = await w.touch(f.owner.headers, f.key, { what: "register", firmId: f.firmId });
    await work(second);
    expect(await code(await w.call(f.owner.headers, "/sso/register", oidcSetup("alder.example"), forAlder))).toBe("PASSKEY_TOUCH_NEEDED");
    // Begun to prove the domain, and sent to remove the provider.
    await work(f.firmId);
    await f.ask("/sso/register", oidcSetup("alder.example"));
    expect(await code(await w.call(f.owner.headers, "/sso/delete-provider", {}, await w.touch(f.owner.headers, f.key, { what: "verify-domain", firmId: f.firmId })))).toBe("PASSKEY_TOUCH_NEEDED");
    expect((await f.ask("/sso/delete-provider", {})).status).toBe(200);
  });
});

describe("switching the firm's passwords off or on", () => {
  it("is the owner's, with a touch for that change and that firm, and the request names nothing", async () => {
    const w = await ssoWorld();
    const f = await w.firm("Alder");
    await f.ask("/sso/register", oidcSetup("alder.example"));
    const h = f.owner.headers;
    const touch = (what: string) => w.touch(h, f.key, { what, firmId: f.firmId });
    for (const what of ["passwords-off", "passwords-on"]) {
      expect(await code(await w.call(h, `/sso/${what}`, {}))).toBe("PASSKEY_TOUCH_NEEDED");
      expect(await code(await w.call(h, `/sso/${what}`, {}, await touch("verify-domain")))).toBe("PASSKEY_TOUCH_NEEDED");
      expect(await code(await f.ask(`/sso/${what}`, { providerId: "sso-another" }))).toBe("BAD_SETUP");
    }
    expect(await code(await w.call(h, "/sso/passwords-on", {}, await touch("passwords-off")))).toBe("PASSKEY_TOUCH_NEEDED");
    // Its domain is not proved yet, so nobody could come in through it.
    expect(await code(await f.ask("/sso/passwords-off", {}))).toBe("NOT_SET_UP");
    const admin = await w.a.person("AlderAdmin");
    await w.a.join(f.owner.headers, f.firmId, admin, "admin");
    const key = await w.addKey(admin.headers);
    await w.call(admin.headers, "/organization/set-active", { organizationId: f.firmId });
    expect(await code(await w.call(admin.headers, "/sso/passwords", {}))).toBe("OWNER_ONLY");
    for (const what of ["passwords-off", "passwords-on"]) expect(await code(await w.call(admin.headers, `/sso/${what}`, {}, await w.touch(admin.headers, key, { what, firmId: f.firmId })))).toBe("OWNER_ONLY");
    expect((await w.call(null, "/sso/passwords", {})).status).toBe(401);
  });
});

describe("many people of one office at once", () => {
  it("ten in a row from one address are sent on; a flood is not", async () => {
    const w = await ssoWorld();
    const codes: number[] = [];
    for (let i = 0; i < 31; i++) codes.push((await w.call(null, "/sign-in/sso", { email: `p${i}@alder.example` }, { "cf-connecting-ip": "198.51.100.7" })).status);
    expect(codes.slice(0, 10)).toEqual(Array(10).fill(404));
    expect(codes.at(-1)).toBe(429);
  });
});

// Assumed by Claude: names under .example can never be a real firm's domain (RFC 2606).
