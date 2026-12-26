// Step 20, stage 5: the approval page. A reviewer approves, rejects or signs only here, signed in, with
// their own passkey touched for that very act; and carries on a stopped month the same way. Written
// before the code. Better Auth runs for real (memory adapter); the passkeys are software keys made in
// the test (test/tenant/soft-passkey.ts); the month's coordinator is a stand-in that records calls.
import { approvalUrl, bodyFrom as fromAddress } from "../../src/approval/press-flow";
import { describe, expect, it } from "vitest";
import { afterRefusal, decisionWords, SAYS } from "../../src/approval/press-flow";
import { type LinkClaims, signLink } from "../../src/approval/link";
import { type ApprovalPageDeps, approvalPage } from "../../src/approval/page";
import { betterAuthChallenges, betterAuthPasskeys, createStepUp } from "../../src/auth/step-up";
import { resolveCaller } from "../../src/auth/tenant";
import { type AuthWorld, authWorld, BASE } from "../tenant/auth-kit";
import { softPasskey } from "../tenant/soft-passkey";

const LINK_SECRET = "test-only-link-secret-not-a-real-one";
const NOW = Date.parse("2026-12-14T02:00:00.000Z");
const DAY = 24 * 3600_000;
type Person = Awaited<ReturnType<AuthWorld["person"]>>;

async function setUp(over: Partial<ApprovalPageDeps> = {}) {
  const a = await authWorld();
  const ctx = await a.auth.$context;
  const olu = await a.person("Olu");
  const ana = await a.person("Ana");
  const cy = await a.person("Cy");
  const pat = await a.person("Pat");
  const bo = await a.person("Bo");
  const firmA = await a.firm(olu.headers, "Firm A");
  await a.join(olu.headers, firmA, ana, "reviewer");
  await a.join(olu.headers, firmA, cy, "reviewer");
  await a.join(olu.headers, firmA, pat, "preparer");
  await a.assign(firmA, ana.userId, "client-1");
  await a.assign(firmA, cy.userId, "client-1");
  await a.assign(firmA, pat.userId, "client-1");
  const bri = await a.person("Bri");
  const firmB = await a.firm(bri.headers, "Firm B");
  await a.join(bri.headers, firmB, bo, "reviewer");
  await a.assign(firmB, bo.userId, "client-1");
  const keys = new Map<string, Awaited<ReturnType<typeof softPasskey>>>();
  for (const p of [ana, cy, pat, bo]) {
    const k = await softPasskey();
    keys.set(p.userId, k);
    await ctx.adapter.create({ model: "passkey", data: k.row(p.userId) });
  }
  const calls: Array<{ what: string; args: unknown[] }> = [];
  const files = new Map<string, Uint8Array>();
  const read: string[] = [];
  const looked: string[] = [];
  let now = NOW;
  const deps: ApprovalPageDeps = {
    origin: BASE,
    caller: (h) => resolveCaller(a.auth, h, a.store),
    stepUp: createStepUp({ rpID: new URL(BASE).hostname, origin: BASE, passkeys: betterAuthPasskeys(a.auth), challenges: betterAuthChallenges(a.auth), now: () => new Date(now) }),
    linkSecret: LINK_SECRET,
    now: () => now,
    memberFor: a.store.memberFor,
    confirmed: async (_firmId, userId) => [keys.get(userId)!.credentialID],
    document: async (firmId, clientId, sha256) => {
      read.push([firmId, clientId, sha256].join("/"));
      return files.get(`${firmId}/${clientId}/${sha256}`) ?? null;
    },
    looked: async (...args) => void looked.push(args.join("/")),
    follow: async (...args) => {
      calls.push({ what: "follow", args });
      return { ok: true };
    },
    rejectEntry: async (...args) => {
      calls.push({ what: "rejectEntry", args });
      return { ok: true, next: "the-next-link" };
    },
    resume: async (...args) => {
      calls.push({ what: "resume", args });
      return { ok: true };
    },
    describe: async () => ({ title: "November 2026, client 1: approve 2 entries", lines: ["Break left out: R11 payables, -165.50", "Reconciling item: deposit in transit, 1,200.00"] }),
    ...over,
  };
  const page = approvalPage(deps);
  const link = (over: Partial<LinkClaims> = {}) =>
    signLink({ reviewerId: ana.userId, firmId: firmA, clientId: "client-1", month: "2026-11", target: { kind: "batch" }, payloadHash: "hash-of-the-batch", expiresAt: NOW + 7 * DAY, ...over }, LINK_SECRET);
  const post = (path: string, who: Person | null, body: unknown, origin = BASE) => {
    const headers = new Headers({ "content-type": "application/json", origin });
    if (who) headers.set("cookie", who.headers.get("cookie") ?? "");
    return page.handle(new Request(`${BASE}${path}`, { method: "POST", headers, body: JSON.stringify(body) })) as Promise<Response>;
  };
  /** Asks for a challenge, touches the person's own key, and sends the touch: the whole act. */
  const act = async (who: Person, path: "/approve" | "/resume", body: Record<string, unknown>, key = keys.get(who.userId)!) => {
    const begun = await post(`${path}/begin`, who, body);
    if (begun.status !== 200) return begun;
    const { options } = (await begun.json()) as { options: { challenge: string } };
    return post(`${path}/finish`, who, { ...body, touch: await key.answer(options.challenge) });
  };
  const demote = async (who: Person, role: string) => {
    const m = (await a.members()).find((x) => x.userId === who.userId && x.organizationId === firmA);
    await a.auth.api.updateMemberRole({ headers: olu.headers, body: { memberId: String(m?.id), role: role as never, organizationId: firmA } });
  };
  return { a, deps, olu, ana, cy, pat, bo, firmA, firmB, keys, calls, files, read, looked, page, link, post, act, demote, later: (ms: number) => void (now += ms) };
}

describe("the page says which decision the passkey confirms (Codex review, 15 December 2026)", () => {
  it("a reject link says reject in the heading and on the button, never approve", () => {
    const w = decisionWords("reject")!;
    expect(w.heading).toMatch(/^Reject/);
    expect(w.button).toMatch(/^Reject/);
    expect(`${w.heading} ${w.button}`).not.toMatch(/approve/i);
  });
  it("approve and sign say so; an address with no decision we know offers nothing to confirm", () => {
    expect(decisionWords("approve")?.button).toMatch(/^Approve/);
    expect(decisionWords("sign")?.button).toMatch(/^Sign/);
    expect(decisionWords("nonsense")).toBeNull();
    expect(decisionWords(null)).toBeNull();
  });
});

describe("F-17 (step 24): a reviewer the firm's owner has not confirmed decides nothing", () => {
  it("approve, sign and carry on are refused before the touch, and again if the confirmation goes in between", async () => {
    let yes = false;
    const s: Awaited<ReturnType<typeof setUp>> = await setUp({ confirmed: async (_f, userId) => (yes ? [s.keys.get(userId)!.credentialID] : []) });
    const link = await s.link();
    for (const res of [await s.act(s.ana, "/approve", { link, decision: "approve" }), await s.act(s.ana, "/approve", { link: await s.link({ target: { kind: "workpapers" } } as never), decision: "sign" }), await s.act(s.ana, "/resume", { clientId: "client-1", month: "2026-11" })]) {
      expect(res.status).toBe(403);
      expect(((await res.json()) as { error: string }).error).toMatch(/owner has not confirmed you/);
    }
    yes = true;
    const begun = (await (await s.post("/approve/begin", s.ana, { link, decision: "approve" })).json()) as { options: { challenge: string } };
    yes = false;
    const late = await s.post("/approve/finish", s.ana, { link, decision: "approve", touch: await s.keys.get(s.ana.userId)!.answer(begun.options.challenge) });
    expect(late.status).toBe(403);
    expect(s.calls).toEqual([]);
  });
});

describe("F-24 (step 24, Codex): a passkey the owner has not confirmed decides nothing", () => {
  it("approve, sign and carry on refuse a key added later, and the page does not offer it", async () => {
    const s = await setUp();
    const later = await softPasskey();
    await (await s.a.auth.$context).adapter.create({ model: "passkey", data: later.row(s.ana.userId) });
    const acts = [["/approve", { link: await s.link(), decision: "approve" }], ["/approve", { link: await s.link({ target: { kind: "workpapers" } } as never), decision: "sign" }], ["/resume", { clientId: "client-1", month: "2026-11" }]] as const;
    for (const [path, body] of acts) {
      const begun = (await (await s.post(`${path}/begin`, s.ana, body)).json()) as { options: { allowCredentials: Array<{ id: string }> } };
      expect(begun.options.allowCredentials.map((c) => c.id)).toEqual([s.keys.get(s.ana.userId)!.credentialID]);
      expect((await s.act(s.ana, path, body, later)).status).toBe(403);
    }
    expect(s.calls).toEqual([]);
    expect((await s.act(s.ana, "/approve", { link: await s.link(), decision: "approve" })).status).toBe(200);
  });
});

describe("F-20 (step 24): the reviewer opens the receipt itself", () => {
  const SHA = "a".repeat(64);
  const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
  const open = (s: Awaited<ReturnType<typeof setUp>>, who: Person | null, q = `client=client-1&sha256=${SHA}`) =>
    s.page.handle(new Request(`${BASE}/approve/document?${q}`, { headers: who ? { cookie: who.headers.get("cookie") ?? "" } : {} })) as Promise<Response>;

  it("shows the kept file to an assigned reviewer, as the kind its own bytes say, and lets nothing in it run", async () => {
    const s = await setUp();
    s.files.set(`${s.firmA}/client-1/${SHA}`, PNG);
    const res = await open(s, s.ana);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("content-security-policy")).toMatch(/default-src 'none'/);
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(PNG);
  });

  it("keeps who looked before the file is shown, and shows nothing when that cannot be kept (step 33)", async () => {
    const s = await setUp();
    s.files.set(`${s.firmA}/client-1/${SHA}`, PNG);
    expect((await open(s, s.ana, `client=client-1&sha256=${"b".repeat(64)}`)).status).toBe(404);
    expect(s.looked).toEqual([]);
    expect((await open(s, s.ana)).status).toBe(200);
    expect(s.looked).toEqual([`${s.firmA}/${s.ana.userId}/client-1/${SHA}`]);
    const down = await setUp({ looked: async () => { throw new Error("the log is down"); } });
    down.files.set(`${down.firmA}/client-1/${SHA}`, PNG);
    const res = await open(down, down.ana);
    expect(res.status).toBe(503);
    expect(await res.text()).toMatch(/could not be recorded/);
  });

  it("refuses someone signed out, not assigned, in a role that may not, or in another firm, before the file is read", async () => {
    const s = await setUp();
    s.files.set(`${s.firmA}/client-1/${SHA}`, PNG);
    expect((await open(s, null)).status).toBe(401);
    expect((await open(s, s.ana, `client=client-2&sha256=${SHA}`)).status).toBe(403);
    expect((await open(s, s.olu)).status).toBe(403);
    // Assigned, and still not in a role that opens documents.
    const vi = await s.a.person("Vi");
    await s.a.join(s.olu.headers, s.firmA, vi, "viewer");
    await s.a.assign(s.firmA, vi.userId, "client-1");
    expect((await open(s, vi)).status).toBe(403);
    expect(s.read).toEqual([]);
    // Another firm's reviewer, with a client of the same name: only their own firm is looked in.
    expect((await open(s, s.bo)).status).toBe(404);
    expect(s.read).toEqual([`${s.firmB}/client-1/${SHA}`]);
  });

  it("a web page, a script or an odd address is never served", async () => {
    const s = await setUp();
    s.files.set(`${s.firmA}/client-1/${SHA}`, new TextEncoder().encode("<html><script>1</script>"));
    expect((await open(s, s.ana)).status).toBe(404);
    for (const q of ["client=client-1&sha256=../x", "client=..%2Fclient-1&sha256=" + SHA, "client=client-1"]) expect((await open(s, s.ana, q)).status).toBe(400);
  });
});

describe("approving, rejecting and signing on the page", () => {
  it("the reviewer the link names, signed in, with their own passkey touched: the decision goes to the month once", async () => {
    const s = await setUp();
    const token = await s.link();
    const res = await s.act(s.ana, "/approve", { link: token, decision: "approve" });
    expect(res.status).toBe(200);
    expect(s.calls).toEqual([{ what: "follow", args: [s.firmA, token, "approve"] }]);
  });

  // Step 24 (founder's decision, 18 December 2026): everything a self-confirmed reviewer approves or signs says so.
  it("a self-confirmed reviewer's press carries the mark to the month; a reviewer the owner confirmed carries none", async () => {
    // Codex's review of the solo change, 18 December 2026, finding 2: the passkeys and the mark come from one read, so they cannot disagree. A second read of
    // the passkeys alone fails this test.
    const twice = async (): Promise<string[]> => {
      throw new Error("the passkeys were read apart from the mark");
    };
    const self: Awaited<ReturnType<typeof setUp>> = await setUp({ confirmed: twice, confirmation: async (_f, userId) => ({ keys: [self.keys.get(userId)!.credentialID], self: true }) });
    const token = await self.link();
    expect((await self.act(self.ana, "/approve", { link: token, decision: "approve" })).status).toBe(200);
    expect(self.calls).toEqual([{ what: "follow", args: [self.firmA, token, "approve", { selfConfirmed: true }] }]);
    const other: Awaited<ReturnType<typeof setUp>> = await setUp({ confirmed: twice, confirmation: async (_f, userId) => ({ keys: [other.keys.get(userId)!.credentialID], self: false }) });
    const second = await other.link();
    expect((await other.act(other.ana, "/approve", { link: second, decision: "approve" })).status).toBe(200);
    expect(other.calls).toEqual([{ what: "follow", args: [other.firmA, second, "approve"] }]);
  });

  it("what the reviewer is approving is shown before the touch, breaks left out included", async () => {
    const s = await setUp();
    const res = await s.post("/approve/begin", s.ana, { link: await s.link(), decision: "approve" });
    const body = (await res.json()) as { what: { title: string; lines: string[] } };
    expect(body.what.lines).toContain("Break left out: R11 payables, -165.50");
  });

  it("no touch, or a touch the key did not make, decides nothing", async () => {
    const s = await setUp();
    const token = await s.link();
    await s.post("/approve/begin", s.ana, { link: token, decision: "approve" });
    expect((await s.post("/approve/finish", s.ana, { link: token, decision: "approve" })).status).toBe(403);
    const begun = (await (await s.post("/approve/begin", s.ana, { link: token, decision: "approve" })).json()) as { options: { challenge: string } };
    // Cy's key answers Ana's challenge.
    const res = await s.post("/approve/finish", s.ana, { link: token, decision: "approve", touch: await s.keys.get(s.cy.userId)!.answer(begun.options.challenge) });
    expect(res.status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("not signed in: refused before any challenge", async () => {
    const s = await setUp();
    expect((await s.post("/approve/begin", null, { link: await s.link(), decision: "approve" })).status).toBe(401);
  });

  it("a reviewer of another firm, holding firm A's link, is refused", async () => {
    const s = await setUp();
    const res = await s.act(s.bo, "/approve", { link: await s.link(), decision: "approve" });
    expect(res.status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("a link signed for firm A but naming a reviewer of firm B is refused in firm B's session", async () => {
    const s = await setUp();
    const res = await s.act(s.bo, "/approve", { link: await s.link({ reviewerId: s.bo.userId }), decision: "approve" });
    expect(res.status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("the reviewer the link names, but no longer assigned to its client, is refused", async () => {
    const s = await setUp();
    // Ana is assigned to client 1 only.
    expect((await s.act(s.ana, "/approve", { link: await s.link({ clientId: "client-2" }), decision: "approve" })).status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("another reviewer of the same firm cannot use a link made for Ana", async () => {
    const s = await setUp();
    expect((await s.act(s.cy, "/approve", { link: await s.link(), decision: "approve" })).status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("a reviewer whose role changed since the link was made is refused", async () => {
    const s = await setUp();
    const token = await s.link();
    await s.demote(s.ana, "viewer");
    expect((await s.act(s.ana, "/approve", { link: token, decision: "approve" })).status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("a role that changes between the challenge and the touch is caught at the touch", async () => {
    const s = await setUp();
    const token = await s.link();
    const begun = (await (await s.post("/approve/begin", s.ana, { link: token, decision: "approve" })).json()) as { options: { challenge: string } };
    await s.demote(s.ana, "preparer");
    const res = await s.post("/approve/finish", s.ana, { link: token, decision: "approve", touch: await s.keys.get(s.ana.userId)!.answer(begun.options.challenge) });
    expect(res.status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("an expired link, or one changed by hand, is refused", async () => {
    const s = await setUp();
    expect((await s.act(s.ana, "/approve", { link: await s.link({ expiresAt: NOW - 1 }), decision: "approve" })).status).toBe(403);
    const token = await s.link();
    const forged = `${token.slice(0, -2)}${token.endsWith("AA") ? "BB" : "AA"}`;
    expect((await s.act(s.ana, "/approve", { link: forged, decision: "approve" })).status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("a touch made to approve does not sign, and a touch for one link does not count for another", async () => {
    const s = await setUp();
    const batch = await s.link();
    const work = await s.link({ target: { kind: "workpapers" }, payloadHash: "hash-of-the-workpapers" });
    const begun = (await (await s.post("/approve/begin", s.ana, { link: batch, decision: "approve" })).json()) as { options: { challenge: string } };
    const touch = await s.keys.get(s.ana.userId)!.answer(begun.options.challenge, { counter: 0 });
    expect((await s.post("/approve/finish", s.ana, { link: work, decision: "sign", touch })).status).toBe(403);
    expect((await s.post("/approve/finish", s.ana, { link: batch, decision: "reject", touch })).status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  // Design round 2 (25 December 2026): the page now leads to "reject", so who may is tested for it by itself.
  it("only the reviewer the link names, still a reviewer and still assigned, may reject", async () => {
    const s = await setUp();
    const token = await s.link();
    const reject = (who: Person) => s.act(who, "/approve", { link: token, decision: "reject" });
    for (const who of [s.cy, s.pat, s.bo]) expect((await reject(who)).status).toBe(403);
    expect((await s.post("/approve/begin", null, { link: token, decision: "reject" })).status).toBe(401);
    expect(s.calls).toEqual([]);
    expect((await reject(s.ana)).status).toBe(200);
    expect(s.calls).toEqual([{ what: "follow", args: [s.firmA, token, "reject"] }]);
    await s.demote(s.ana, "preparer");
    expect((await reject(s.ana)).status).toBe(403);
    expect(s.calls).toHaveLength(1);
  });

  it("a second press to reject is refused before the passkey, and one touch rejects once", async () => {
    let open = true;
    const s = await setUp({ stillOpen: async () => open });
    const body = { link: await s.link(), decision: "reject" };
    const begun = (await (await s.post("/approve/begin", s.ana, body)).json()) as { options: { challenge: string } };
    const touch = await s.keys.get(s.ana.userId)!.answer(begun.options.challenge);
    expect((await s.post("/approve/finish", s.ana, { ...body, touch })).status).toBe(200);
    // The very same touch again, before the month has closed the link.
    expect((await s.post("/approve/finish", s.ana, { ...body, touch })).status).toBe(403);
    open = false;
    expect((await s.post("/approve/begin", s.ana, body)).status).toBe(409);
    expect(s.calls).toHaveLength(1);
  });

  describe("one entry of a batch, rejected by itself (25 December 2026)", () => {
    const item = (id: string) => ({ id, date: "2026-11-21", memo: "Fuel", vendor: "Sample Fuel Stop", amount: "50.00", currency: "USD", lane: "batch" as const, reasons: [], duplicateOf: null, rule: "C1", lines: [] });
    const describe_ = async () => ({ title: "Approve the month's entries: 2026-11, client client-1", lines: ["2 entries wait in this batch:", "p1, 2026-11-21: x.", "p2, 2026-11-21: y."], entries: [item("p1"), item("p2")], said: "All fine." });
    const WHY = "The owner's own fuel.";
    const ready = async (over: Partial<ApprovalPageDeps> = {}) => {
      const s = await setUp({ describe: describe_, ...over });
      const link = await s.link();
      return { ...s, body: { link, decision: "reject", entry: "p1", why: WHY } };
    };

    it("the named reviewer's own touch rejects that entry, with why, and gets the link for the rest", async () => {
      const s = await ready();
      const begun = (await (await s.post("/approve/begin", s.ana, s.body)).json()) as { what: { title: string; entries: Array<{ id: string }>; others: number } };
      expect(begun.what).toMatchObject({ title: "Reject one entry: 2026-11, client client-1", lines: ["p1, 2026-11-21: x."], entries: [{ id: "p1" }], others: 1 });
      expect(begun.what).not.toHaveProperty("said");
      const res = await s.act(s.ana, "/approve", s.body);
      expect([res.status, await res.json()]).toEqual([200, { done: true, next: "the-next-link" }]);
      expect(s.calls).toEqual([{ what: "rejectEntry", args: [s.firmA, s.body.link, "p1", WHY] }]);
    });
    it("nobody else may: another reviewer, a preparer, another firm, signed out, no longer a reviewer", async () => {
      const s = await ready();
      for (const who of [s.cy, s.pat, s.bo]) expect((await s.act(who, "/approve", s.body)).status).toBe(403);
      expect((await s.post("/approve/begin", null, s.body)).status).toBe(401);
      await s.demote(s.ana, "preparer");
      expect((await s.act(s.ana, "/approve", s.body)).status).toBe(403);
      expect(s.calls).toEqual([]);
    });
    it("a touch counts once, for this entry only: not for another, not for the whole batch, and not the other way round", async () => {
      const s = await ready();
      const touchFor = async (body: Record<string, unknown>) => s.keys.get(s.ana.userId)!.answer(((await (await s.post("/approve/begin", s.ana, body)).json()) as { options: { challenge: string } }).options.challenge);
      const whole = { link: s.body.link, decision: "reject" };
      expect((await s.post("/approve/finish", s.ana, { ...s.body, entry: "p2", touch: await touchFor(s.body) })).status).toBe(403);
      expect((await s.post("/approve/finish", s.ana, { ...whole, touch: await touchFor(s.body) })).status).toBe(403);
      expect((await s.post("/approve/finish", s.ana, { ...s.body, touch: await touchFor(whole) })).status).toBe(403);
      expect(s.calls).toEqual([]);
      const touch = await touchFor(s.body);
      expect((await s.post("/approve/finish", s.ana, { ...s.body, touch })).status).toBe(200);
      expect((await s.post("/approve/finish", s.ana, { ...s.body, touch })).status).toBe(403);
      expect(s.calls).toHaveLength(1);
    });
    it("without a reason nothing is rejected, and the touch is not used up", async () => {
      const s = await ready();
      const begun = (await (await s.post("/approve/begin", s.ana, s.body)).json()) as { options: { challenge: string } };
      const touch = await s.keys.get(s.ana.userId)!.answer(begun.options.challenge);
      for (const why of [undefined, "", " - ", "x".repeat(501), 7]) expect((await s.post("/approve/finish", s.ana, { ...s.body, why, touch })).status).toBe(400);
      expect(s.calls).toEqual([]);
      expect((await s.post("/approve/finish", s.ana, { ...s.body, touch })).status).toBe(200);
    });
    it("only a rejection names an entry, only of a batch, and only one that still waits in it", async () => {
      const s = await ready();
      expect((await s.post("/approve/begin", s.ana, { ...s.body, decision: "approve" })).status).toBe(400);
      expect((await s.post("/approve/begin", s.ana, { ...s.body, entry: "../p1" })).status).toBe(400);
      expect((await s.post("/approve/begin", s.ana, { ...s.body, link: await s.link({ target: { kind: "exception", proposalId: "p1" } }) })).status).toBe(400);
      expect((await s.post("/approve/begin", s.ana, { ...s.body, entry: "p9" })).status).toBe(409);
    });
    it("a self-confirmed reviewer's press carries the mark, and a closed batch is told in plain words", async () => {
      const s: Awaited<ReturnType<typeof ready>> = await ready({ confirmation: async (_f, userId) => ({ keys: [s.keys.get(userId)!.credentialID], self: true }) });
      expect((await s.act(s.ana, "/approve", s.body)).status).toBe(200);
      expect(s.calls[0]!.args.at(-1)).toEqual({ selfConfirmed: true });
      const t = await ready({ rejectEntry: async () => ({ ok: false, reason: "already_closed" }) });
      const res = await t.act(t.ana, "/approve", t.body);
      expect(res.status).toBe(409);
      expect(((await res.json()) as { error: string }).error).toMatch(/entries that still wait are on your home page/);
    });
    it("the page's address names the entry, and the link stays after the #", () => {
      const u = new URL(approvalUrl(BASE, "a+b", "reject", "p1"));
      expect(u.search).toBe("?decision=reject&entry=p1");
      expect(fromAddress("approve", u)).toEqual({ link: "a+b", decision: "reject", entry: "p1" });
    });
  });

  // Codex's review of the new design, 25 December 2026, finding 2.
  describe("the touch is for what the page showed", () => {
    const item = (over: object = {}) => ({ id: "p1", date: "2026-11-21", memo: "Fuel", vendor: "Sample Fuel Stop", amount: "50.00", currency: "USD", lane: "batch" as const, reasons: [], duplicateOf: null, rule: "C1", lines: [{ account: "62100", name: "Vehicle fuel", amount: "50.00" }], ...over });
    const ready = async () => {
      const showing = { entries: [item()] as object[], lines: ["1 entry waits in this batch:"] };
      const s = await setUp({ describe: async () => ({ title: "Approve", ...showing }) as never });
      const body = { link: await s.link(), decision: "approve" };
      const begin = async () => (await (await s.post("/approve/begin", s.ana, body)).json()) as { options: { challenge: string }; shown: string };
      return { s, showing, body, begin, key: s.keys.get(s.ana.userId)! };
    };
    it("an account renamed, or an entry that came or went, after the page loaded: nothing is decided until it is read again", async () => {
      const r = await ready();
      for (const now of [[item({ lines: [{ account: "62100", name: "Owner draw", amount: "50.00" }] })], [item(), item({ id: "p2" })], []]) {
        r.showing.entries = [item()];
        const b = await r.begin();
        const touch = await r.key.answer(b.options.challenge);
        r.showing.entries = now;
        const res = await r.s.post("/approve/finish", r.s.ana, { ...r.body, shown: b.shown, touch });
        expect(res.status).toBe(409);
        expect(((await res.json()) as { error: string }).error).toMatch(/changed after you opened it, so nothing was decided/);
        // Left out, or claimed to be what is there now: the touch itself was asked for with what was shown then.
        const honest = await r.begin();
        for (const shown of [undefined, honest.shown]) expect((await r.s.post("/approve/finish", r.s.ana, { ...r.body, shown, touch })).status).toBe(403);
      }
      expect(r.s.calls).toEqual([]);
    });
    it("a note that another entry arrived does not stop a decision on the same entries", async () => {
      const r = await ready();
      const b = await r.begin();
      r.showing.lines = ["1 entry waits in this batch:", "1 more entry arrived after this link was made."];
      expect((await r.s.post("/approve/finish", r.s.ana, { ...r.body, shown: b.shown, touch: await r.key.answer(b.options.challenge) })).status).toBe(200);
      expect(r.s.calls).toHaveLength(1);
    });
    it("carrying a month on names the approved entries it will send, and a touch made for that list sends no other", async () => {
      let entries = [item()];
      const s = await setUp({ unsent: async () => entries as never });
      const body = { clientId: "client-1", month: "2026-11" };
      const begun = (await (await s.post("/resume/begin", s.ana, body)).json()) as { what: { lines: string[]; entries: Array<{ id: string }> }; options: { challenge: string }; shown: string };
      expect(begun.what.entries.map((e) => e.id)).toEqual(["p1"]);
      expect(begun.what.lines[1]).toMatch(/^It also sends to the books the entry below, which was approved earlier/);
      entries = [item(), item({ id: "p2" })];
      expect((await s.post("/resume/finish", s.ana, { ...body, shown: begun.shown, touch: await s.keys.get(s.ana.userId)!.answer(begun.options.challenge) })).status).toBe(409);
      expect(s.calls).toEqual([]);
    });
    it("a touch to carry a month on is bound to the firm: the same client ID and month in another firm needs its own", async () => {
      const s = await setUp();
      let firmId = s.firmA;
      const page = approvalPage({ ...s.deps, caller: async () => ({ ok: true, caller: { userId: s.ana.userId, firmId, roles: ["reviewer"], kind: "human" } }) as never, memberFor: async () => ({ roles: ["reviewer"], kind: "human" }) });
      const send = (step: string, body: object) => page.handle(new Request(`${BASE}/resume/${step}`, { method: "POST", headers: { "content-type": "application/json", origin: BASE }, body: JSON.stringify({ clientId: "client-1", month: "2026-11", ...body }) })) as Promise<Response>;
      const { options } = (await (await send("begin", {})).json()) as { options: { challenge: string } };
      const touch = await s.keys.get(s.ana.userId)!.answer(options.challenge);
      firmId = "another-firm";
      expect((await send("finish", { touch })).status).toBe(403);
      expect(s.calls).toEqual([]);
    });
  });

  it("the decision must fit the link: a batch is approved or rejected, workpapers are signed", async () => {
    const s = await setUp();
    expect((await s.post("/approve/begin", s.ana, { link: await s.link(), decision: "sign" })).status).toBe(400);
    expect((await s.post("/approve/begin", s.ana, { link: await s.link({ target: { kind: "workpapers" } }), decision: "approve" })).status).toBe(400);
  });

  it("a press sent from another website is refused, even with the reviewer's cookie", async () => {
    const s = await setUp();
    expect((await s.post("/approve/begin", s.ana, { link: await s.link(), decision: "approve" }, "https://evil.example")).status).toBe(403);
  });
});

describe("carrying on a stopped month on the page", () => {
  it("a reviewer assigned to the client, with a touch: the month is carried on, as that reviewer, in their own firm", async () => {
    const s = await setUp();
    // A firm named in the body is not read.
    const res = await s.act(s.ana, "/resume", { clientId: "client-1", month: "2026-11", firmId: s.firmB });
    expect(res.status).toBe(200);
    expect(s.calls).toEqual([{ what: "resume", args: [s.firmA, { clientId: "client-1", month: "2026-11" }, s.ana.userId] }]);
  });

  it("a preparer cannot; nor a reviewer not assigned to the client", async () => {
    const s = await setUp();
    expect((await s.act(s.pat, "/resume", { clientId: "client-1", month: "2026-11" })).status).toBe(403);
    expect((await s.act(s.ana, "/resume", { clientId: "client-2", month: "2026-11" })).status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it("a touch made to approve does not carry a month on", async () => {
    const s = await setUp();
    const begun = (await (await s.post("/approve/begin", s.ana, { link: await s.link(), decision: "approve" })).json()) as { options: { challenge: string } };
    const touch = await s.keys.get(s.ana.userId)!.answer(begun.options.challenge, { counter: 0 });
    expect((await s.post("/resume/finish", s.ana, { clientId: "client-1", month: "2026-11", touch })).status).toBe(403);
    expect(s.calls).toEqual([]);
  });
});

describe("the page itself", () => {
  it("is served, shows progress and cannot be pressed twice while working", async () => {
    const s = await setUp();
    const res = (await s.page.handle(new Request(`${BASE}/approve?link=x&decision=approve`)))!;
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toMatch(/text\/html/);
    const html = await res.text();
    // Step 22: the page is the React screen web/screens/approve, built into the Worker like the chat screens.
    expect(html).toContain("Ledger Desk: approve or sign");
    expect(html).toContain("navigator.credentials.get");
    expect(html).toContain("This can take up to half a minute.");
    // Every script and style on the page carries this response's nonce, so nothing else can run.
    const nonce = res.headers.get("content-security-policy")!.match(/'nonce-([^']+)'/)![1]!;
    for (const tag of html.match(/<(script|style)\b[^>]*>/g) ?? []) expect(tag).toContain(`nonce="${nonce}"`);
    expect(html.match(/<script\b/g)?.length).toBeGreaterThan(0);
    // Shown as text, never as HTML: test/native/screens.node.ts reads the page's source for that.
    expect(res.headers.get("content-security-policy")).toMatch(/default-src 'none'/);
    expect(res.headers.get("content-security-policy")).toMatch(/frame-ancestors 'none'/);
  });

  it("a path that is not the page's is left to the rest of the Worker", async () => {
    const s = await setUp();
    expect(await s.page.handle(new Request(`${BASE}/somewhere-else`))).toBeNull();
  });
});

// Assumed by Claude:
// - The page and the Worker share one origin (BASE); the passkey's website (rpID) is that origin's host name.
// - A press is refused with 403 whatever the reason, and 401 only when nobody is signed in; the body says why in plain words.

// Step 20, stage 8k (14 December 2026): found signing the first live month on staging. The first touch was
// taken but the answer was slow, so the page looked stuck; after a reload the same link was offered again,
// the month answered "already_signed", and the page said "Asking again…" and offered the passkey once more.
describe("a link that was already used", () => {
  it("is refused before any challenge, in plain words, when the month says it is no longer open", async () => {
    const seen: unknown[] = [];
    const s = await setUp({ stillOpen: async (...args) => (seen.push(args), false) });
    const token = await s.link();
    const res = await s.post("/approve/begin", s.ana, { link: token, decision: "approve" });
    expect(res.status).toBe(409);
    expect(((await res.json()) as { error: string }).error).toBe("This link was already used, or the month has moved on. There is nothing more to do here; the home page shows the month's state.");
    expect(seen).toEqual([[s.firmA, { clientId: "client-1", month: "2026-11" }, token]]);
    expect(s.calls).toEqual([]);
  });

  it("an open link is offered as before", async () => {
    const s = await setUp({ stillOpen: async () => true });
    expect((await s.act(s.ana, "/approve", { link: await s.link(), decision: "approve" })).status).toBe(200);
  });

  it("a month that answers already_signed is told in plain words, not as a code", async () => {
    const s = await setUp({ follow: async () => ({ ok: false, reason: "already_signed" }) });
    const res = await s.act(s.ana, "/approve", { link: await s.link({ target: { kind: "workpapers" } }), decision: "sign" });
    expect(res.status).toBe(409);
    expect(((await res.json()) as { error: string }).error).toBe("This month is already signed. Nothing more is needed here.");
  });

  it("the page stops on a refusal from the month instead of asking for the passkey again", async () => {
    // The page's steps are src/approval/press-flow.ts, which the React page runs; tested here without a browser.
    expect(afterRefusal(409)).toBe("stop");
    for (const status of [400, 401, 403, 500, undefined]) expect(afterRefusal(status), String(status)).toBe("ask_again");
    expect(SAYS.sending).toBe("Sending your decision… This can take up to half a minute.");
  });
});

describe("step 26: what happens to each open item goes with the signature", () => {
  const sign = { target: { kind: "workpapers" as const } };
  it("the words reach the month with the press, trimmed; a self-confirmed reviewer's mark stays beside them", async () => {
    const s = await setUp();
    const link = await s.link(sign);
    expect((await s.act(s.ana, "/approve", { link, decision: "sign", outcomes: { R03: " Ask the bank. " }, seen: { R03: "m1" } })).status).toBe(200);
    expect(s.calls).toEqual([{ what: "follow", args: [s.firmA, link, "sign", { outcomes: { R03: "Ask the bank." }, seen: { R03: "m1" } }] }]);
    const own = await setUp({ confirmation: async (_f, userId) => ({ keys: [own.keys.get(userId)!.credentialID], self: true }) });
    const mine = await own.link(sign);
    expect((await own.act(own.ana, "/approve", { link: mine, decision: "sign", outcomes: { R03: "Ask the bank." }, seen: { R03: "m1" } })).status).toBe(200);
    expect(own.calls[0]!.args[3]).toEqual({ selfConfirmed: true, outcomes: { R03: "Ask the bank." }, seen: { R03: "m1" } });
  });
  it("anything that is not words by item is refused before the passkey is asked for", async () => {
    const s = await setUp();
    for (const outcomes of ["text", ["a"], { R03: 4 }, null]) expect((await s.post("/approve/begin", s.ana, { link: await s.link(sign), decision: "sign", outcomes })).status, JSON.stringify(outcomes)).toBe(400);
    expect(s.calls).toEqual([]);
  });
  it("Codex finding 3: words sent without what the page showed go to the month as answers to nothing it showed", async () => {
    const s = await setUp();
    expect((await s.act(s.ana, "/approve", { link: await s.link(sign), decision: "sign", outcomes: { R03: "Ask the bank." } })).status).toBe(200);
    expect(s.calls[0]!.args[3]).toEqual({ outcomes: { R03: "Ask the bank." }, seen: {} });
  });
  it("approving entries carries no outcomes, whatever was sent", async () => {
    const s = await setUp();
    const link = await s.link();
    expect((await s.act(s.ana, "/approve", { link, decision: "approve", outcomes: { R03: "Ask the bank." } })).status).toBe(200);
    expect(s.calls[0]!.args).toEqual([s.firmA, link, "approve"]);
  });
  it("the month's refusal is told in plain words", async () => {
    const s = await setUp({ follow: async () => ({ ok: false, reason: "open_item_unanswered" }) });
    const res = await s.act(s.ana, "/approve", { link: await s.link(sign), decision: "sign" });
    expect(res.status).toBe(409);
    expect(((await res.json()) as { error: string }).error).toBe("An open item has no written outcome, so nothing was signed. Open the signing page again from your home page and write what happens to each one.");
  });
});

describe("the link's place in the address (step 35, from Codex's review)", () => {
  it("never sends the token to a server or its logs: it is after the #, and the page reads it there", () => {
    const token = "a.b/c+d=&#?";
    const url = new URL(approvalUrl("https://ledger.example", token, "sign"));
    // Everything a browser sends in the request, and so everything a log can keep.
    expect(url.pathname + url.search).toBe("/approve?decision=sign");
    expect(fromAddress("approve", url)).toEqual({ link: token, decision: "sign" });
  });
  it("still opens a link sent before the change", () => {
    expect(fromAddress("approve", new URL("https://ledger.example/approve?link=old%2F1&decision=approve"))).toEqual({ link: "old/1", decision: "approve" });
    expect(fromAddress("resume", new URL("https://ledger.example/resume?client=c1&month=2026-11"))).toEqual({ clientId: "c1", month: "2026-11" });
  });
});
