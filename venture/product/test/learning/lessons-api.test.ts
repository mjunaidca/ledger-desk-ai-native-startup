// Step 44: the reviewer's page for lessons and releases. Made-up firm; the records and the passkey check are stand-ins that note what they were asked.
import { describe, expect, it } from "vitest";
import { lessonPurpose, lessonsApi } from "../../src/api/lessons";
import type { FirmRole } from "../../src/auth/roles";
import type { FirmReleases } from "../../src/learning/page";
import type { Side } from "../../src/learning/releases";

const ORIGIN = "https://ledger.test";
const ID = "00000000-0000-4000-8000-000000000001";
const OTHER = "00000000-0000-4000-8000-000000000002";
function page(o: { roles?: FirmRole[]; keys?: string[]; kind?: string; fails?: string; now?: Partial<FirmReleases>; /** What another person does while the database is refusing. */ meanwhile?: Partial<FirmReleases>; mask?: (t: string) => string | null } = {}) {
  const did: unknown[] = [];
  const signed: unknown[] = [];
  const asked = new Map<string, readonly string[] | undefined>();
  let now = o.now;
  const note = (what: string) => async (...a: unknown[]) => {
    if (o.meanwhile) now = { ...now, ...o.meanwhile };
    if (o.fails) throw new Error(o.fails);
    did.push([what, ...a]);
    return "done";
  };
  const api = lessonsApi({
    origin: ORIGIN,
    caller: async () => ({ ok: true, caller: { userId: "u-1", firmId: "firm-a", roles: o.roles ?? ["reviewer"], kind: o.kind ?? "human" } }) as never,
    clientsOf: async () => ["client-1"],
    confirmedKeys: async () => o.keys ?? ["key-1"],
    // Each purpose asked for is good for one touch, with the same passkeys, as in src/auth/step-up.ts.
    stepUp: { begin: async (_u, p, only) => (asked.set(p, only), { ok: true, options: {} }) as never, finish: async (_u, p, touch, only) => ({ ok: (touch as { id?: string } | undefined)?.id === "key-1" && !!only?.length && asked.get(p)?.join() === only.join() && asked.delete(p) }) as never },
    // Sign-in reads the person from the session, so all it is given is what was asked, and which passkey was checked.
    signOff: async (_h, { act, ...x }) => (signed.push([act, x]), `yes-${signed.length}`),
    mask: async (t) => (o.mask ?? ((x) => x))(t), addCase: note("case"),
    lessons: async (b) => { did.push(["read", b.clientId]); return []; },
    releases: async () => ({ active: 0, canary: null, trial: null, compared: null, all: [], canTry: false, off: false, needs: null, ...now }),
    approve: note("approve"), revoke: note("revoke"), start: note("try"), promote: note("promote"), back: note("back"), critical: note("critical"),
    release: async (f, yes) => { did.push(["release", f, yes]); return { no: 1, passed: true, hidden: [] }; },
  });
  const post = async (act: string, body: object, origin = ORIGIN) => {
    const r = (await api.handle(new Request(`${ORIGIN}/api/v1/lessons/${act}`, { method: "POST", headers: { origin }, body: JSON.stringify({ firmId: "firm-a", ...body }) })))!;
    return { status: r.status, body: (await r.json()) as Record<string, string> };
  };
  return { did, signed, post, get: async () => (await api.handle(new Request(`${ORIGIN}/api/v1/lessons`)))! };
}
const TOUCH = { id: "key-1" };
const APPROVE = { clientId: "client-1", candidateId: ID };

describe("a reviewer's yes needs their own passkey", () => {
  it.each([["approve", APPROVE], ["try", { no: 2, over: 1 }], ["promote", { no: 2 }]] as const)("%s: nothing without a touch, once with one, and the same touch does not count twice", async (act, body) => {
    const p = page();
    expect((await p.post(act, body)).status).toBe(403);
    expect((await p.post(act, { ...body, touch: TOUCH })).status).toBe(403);
    expect(p.did).toEqual([]);
    expect((await p.post("touch", { act, ...body })).status).toBe(200);
    expect((await p.post(act, { ...body, touch: TOUCH })).status).toBe(200);
    expect(p.did).toHaveLength(1);
    expect(JSON.stringify(p.did[0])).toContain('"yes":"yes-1"');
    expect(p.signed).toEqual([[{ act, ...body }, { firmId: "firm-a", credential: "key-1" }]]);
    expect((await p.post(act, { ...body, touch: TOUCH })).status).toBe(403);
    expect(p.did).toHaveLength(1);
  });
  it("a touch for one lesson or release approves no other", async () => {
    const p = page();
    await p.post("touch", { act: "approve", ...APPROVE });
    expect((await p.post("approve", { ...APPROVE, candidateId: OTHER, touch: TOUCH })).status).toBe(403);
    await p.post("touch", { act: "try", no: 2, over: 1 });
    expect((await p.post("try", { no: 3, over: 1, touch: TOUCH })).status).toBe(403);
    expect((await p.post("try", { no: 2, over: 0, touch: TOUCH })).status).toBe(403);
    expect((await p.post("promote", { no: 2, touch: TOUCH })).status).toBe(403);
    expect(p.did).toEqual([]);
    expect(lessonPurpose("firm-a", { act: "promote", no: 2 })).not.toBe(lessonPurpose("firm-b", { act: "promote", no: 2 }));
  });
  it("a reviewer whose passkey the owner has not confirmed is told so, and approves nothing", async () => {
    const p = page({ keys: [] });
    expect((await p.post("touch", { act: "approve", ...APPROVE })).body.error).toMatch(/owner has not confirmed you/);
    expect((await p.post("approve", { ...APPROVE, touch: TOUCH })).status).toBe(403);
    expect(p.did).toEqual([]);
  });
});

describe("who and what it reaches", () => {
  it("only a person who reviews sees it or does anything", async () => {
    for (const o of [{ roles: ["owner"] as FirmRole[] }, { roles: ["preparer"] as FirmRole[] }, { roles: ["client"] as FirmRole[] }, { kind: "ai" }]) {
      const p = page(o);
      expect((await p.get()).status).toBe(403);
      for (const act of ["touch", "approve", "revoke", "release", "try", "promote", "back", "critical", "case"]) expect((await p.post(act, { act: "promote", ...APPROVE, no: 1, over: 0, memoryId: ID, month: "2026-11", touch: TOUCH })).status, act).toBe(403);
      expect(p.did).toEqual([]);
    }
  });
  it("a client the reviewer does not work on is answered like one that does not exist", async () => {
    const p = page();
    for (const clientId of ["client-2", "nobody"]) {
      expect((await p.post("touch", { act: "approve", ...APPROVE, clientId })).status).toBe(404);
      expect((await p.post("revoke", { clientId, memoryId: ID })).body.error).toMatch(/not a client you work on/);
      expect((await p.post("critical", { clientId, month: "2026-11" })).status).toBe(404);
    }
    expect((await p.get()).status).toBe(200);
    expect(p.did).toEqual([["read", "client-1"]]);
  });
  it("another page, and a session that moved to another firm, change nothing", async () => {
    const p = page();
    expect((await p.post("back", { no: 1 }, "https://evil.test")).status).toBe(403);
    expect((await p.post("back", { no: 1, firmId: "firm-b" })).status).toBe(409);
    expect(p.did).toEqual([]);
  });
  it("taking back and reporting an error work without a touch", async () => {
    const p = page({ keys: [] });
    expect([(await p.post("revoke", { clientId: "client-1", memoryId: ID })).status, (await p.post("back", { no: 1 })).status, (await p.post("critical", { clientId: "client-1", month: "2026-11" })).status]).toEqual([200, 200, 200]);
    expect(p.did.map((x) => (x as string[])[0])).toEqual(["revoke", "back", "critical"]);
    // Each is still signed for, by the session, for exactly that act.
    expect(p.signed).toEqual([{ act: "revoke", clientId: "client-1", memoryId: ID }, { act: "back", no: 1 }, { act: "critical", clientId: "client-1", month: "2026-11" }].map((a) => [a, { firmId: "firm-a" }]));
  });
  it("a refused request is never signed for", async () => {
    const p = page();
    await p.post("approve", APPROVE);
    await p.post("revoke", { clientId: "client-2", memoryId: ID });
    await p.post("back", { no: 0 });
    await p.post("case", { clientId: "client-2", about: "tolvane", words: "TOLVANE", expected: null });
    expect([p.signed, p.did]).toEqual([[], []]);
  });
  it("a test case is signed for and kept as the filter leaves it, and not at all when the filter can't check it", async () => {
    const line = { clientId: "client-1", about: "tolvane", words: " TOLVANE for Made Up ", expected: "52000" };
    const p = page({ mask: (t) => t.replace("Made Up", "[PRIVATE_PERSON]") });
    const kept = { about: "tolvane", words: "TOLVANE for [PRIVATE_PERSON]", expected: "52000" };
    expect(await p.post("case", line)).toEqual({ status: 200, body: { said: "done", kept: kept.words } });
    expect(p.signed).toEqual([[{ act: "case", clientId: "client-1", case: kept }, { firmId: "firm-a" }]]);
    expect(p.did).toEqual([["case", { firmId: "firm-a", clientId: "client-1" }, { case: kept, yes: "yes-1" }]]);
    const down = page({ mask: () => null });
    expect((await down.post("case", line)).status).toBe(503);
    for (const bad of [{ about: "" }, { words: "x".repeat(301) }, { expected: undefined }, { expected: "52000; x" }]) expect((await down.post("case", { ...line, ...bad })).status).toBe(400);
    expect([down.signed, down.did]).toEqual([[], []]);
  });
  it("the database's refusal is said in plain words, and a fault is not called a refusal", async () => {
    expect((await page({ fails: "RELEASE_CHANGED: the release in use changed" }).post("back", { no: 1 })).body.error).toMatch(/Reload it and look again/);
    await expect(page({ fails: "connection lost" }).post("back", { no: 1 })).rejects.toThrow("connection lost");
  });
});

describe("why a release can't be used for every month yet", () => {
  const side = (over: Partial<Side> = {}): Side => ({ jobs: 6, corrected: 0, critical: 0, withMinutes: 6, minutes: 10, cost: 0.04, ...over });
  // The founder's own press on staging, 25 December 2026: 0 finished months, and the page gave three possible reasons.
  it.each([
    ["no month finished yet", "waiting", side({ jobs: 0, withMinutes: 0 }), side({ jobs: 0, withMinutes: 0 }), 1, "Too early: release 1 has 0 ended months, and 1 is needed. Nothing was changed."],
    ["nothing to compare with", "waiting", side(), side({ jobs: 1, withMinutes: 1 }), 6, "Too early: the others have 1 ended month to compare with, and 6 are needed. Nothing was changed."],
    ["minutes not known here", "waiting", side({ withMinutes: 4 }), side(), 6, "Too early: release 1 has 4 ended months whose review minutes are known, and 6 are needed. Nothing was changed."],
    ["minutes not known there", "waiting", side(), side({ withMinutes: 5 }), 6, "Too early: the others have 5 ended months whose review minutes are known, and 6 are needed. Nothing was changed."],
    ["worse, also where minutes are missing", "worse", side({ corrected: 6, withMinutes: 0 }), side(), 6, "Release 1 did worse than the others: more corrected months, longer reviews or a higher cost. The numbers are below. Nothing was changed."],
    ["a critical error, also in a trial with too few months", "worse", side({ jobs: 1, critical: 1 }), side(), 6, "A critical error was reported in a month of release 1. Nothing was changed."],
  ])("%s", async (_what, verdict, canary, current, needs, say) => {
    const p = page({ fails: `RELEASE_NOT_PROVEN: the canary's verdict is "${verdict}"`, now: { canary: 1, trial: 3, compared: { canary, current }, needs } });
    await p.post("touch", { act: "promote", no: 1 });
    const r = await p.post("promote", { no: 1, touch: TOUCH });
    expect(r).toEqual({ status: 409, body: { error: say } });
  });
  it("another trial that began meanwhile is not described as the one that was refused", async () => {
    const p = page({ fails: 'RELEASE_NOT_PROVEN: the canary\'s verdict is "worse"', now: { canary: 2, compared: { canary: side({ critical: 1 }), current: side() }, needs: 6 } });
    await p.post("touch", { act: "promote", no: 1 });
    expect(await p.post("promote", { no: 1, touch: TOUCH })).toEqual({ status: 409, body: { error: "Release 1 is not the one being tried any more. Load the page again. Nothing was changed." } });
  });
  // Codex's final look, 26 December 2026, follow-ups 6.
  it("a second trial of the same release that began meanwhile is not described as the one that was refused", async () => {
    const compared = { canary: side({ critical: 1 }), current: side() };
    const p = page({ fails: 'RELEASE_NOT_PROVEN: the canary\'s verdict is "worse"', now: { canary: 1, trial: 3, compared, needs: 6 }, meanwhile: { trial: 5, compared: { canary: side({ jobs: 0 }), current: side() } } });
    await p.post("touch", { act: "promote", no: 1 });
    expect(await p.post("promote", { no: 1, touch: TOUCH })).toEqual({ status: 409, body: { error: "The trial of release 1 changed while you asked. Load the page again. Nothing was changed." } });
  });
});

// Assumed by Claude:
// - None.
