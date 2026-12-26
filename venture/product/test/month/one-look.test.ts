// Whether a person may (start a month, approve, or have their approval posted) is read in one look (Codex, 26 December 2026). Read as two questions,
// "which role?" and "whose client?", a change between them adds up to a right the person never had.
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { memoryStore } from "../../src/dsor/store";
import { startMonthAs } from "../../src/month/start";
import { MonthDesk } from "../../src/month/work";
import { runTool, type ToolContext, type ToolDef } from "../../src/tools/index";
import { approved, AI, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, MONTH, proposed, REVIEWER, REVIEWER_2, routineEntry, world } from "../kit";

type Desk = ConstructorParameters<typeof MonthDesk>;
const KEY = { firmId: FIRM_A, clientId: CLIENT_1, month: "2026-11" } as Desk[0];
const firm = async (role: "reviewer" | "viewer", theirs: boolean) => {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  await store.seed({ ...seed, members: seed.members.map((m) => (m.userId === REVIEWER.userId ? { ...m, roles: [role] } : m)), assignments: seed.assignments.filter((a) => theirs || a.userId !== REVIEWER.userId) });
  return store;
};
const deskOn = (store: unknown) => new MonthDesk(KEY, { store, caseFile: { records: async () => [{ body: { action: "started-by", by: REVIEWER.userId } }] } } as unknown as Desk[1]);

it("a starter who is made a viewer and given the client between two looks was never allowed: the month stops", async () => {
  let looks = 0;
  const [before, after] = [await firm("reviewer", false), await firm("viewer", true)];
  const changing = new Proxy(before, { get: (_t, name) => (...a: unknown[]) => (Reflect.get(looks++ === 0 ? before : after, name) as (...x: unknown[]) => unknown)(...a) });
  expect(await deskOn(changing).starterMayStill()).toBe(false);
});
it("a preparer's or reviewer's own client: yes; a viewer, or another's client: no", async () => {
  expect(await deskOn(await firm("reviewer", true)).starterMayStill()).toBe(true);
  expect(await deskOn(await firm("viewer", true)).starterMayStill()).toBe(false);
  expect(await deskOn(await firm("reviewer", false)).starterMayStill()).toBe(false);
});

/** A firm whose reviewer, without this client, is made a viewer and given the client just after the next look at them. */
function changingFirm() {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  const others = seed.assignments.filter((a) => a.userId !== REVIEWER.userId);
  let armed = false;
  const seen = new Proxy(store, {
    get: (t, name) => {
      const f = Reflect.get(t, name) as unknown;
      if (typeof f !== "function") return f;
      return async (...a: unknown[]) => {
        const answer = await (f as (...x: unknown[]) => unknown)(...a);
        if (armed && ["member", "assigned", "memberFor"].includes(String(name)) && a[1] === REVIEWER.userId) {
          armed = false;
          await store.seed({ ...seed, members: seed.members.map((m) => (m.userId === REVIEWER.userId ? { ...m, roles: ["viewer" as const] } : m)) });
        }
        return answer;
      };
    },
  });
  return { store: seen, change: async () => { await store.seed({ ...seed, assignments: others }); armed = true; } };
}

describe("the same change, met anywhere a person's word counts: a reviewer without the client becomes a viewer with it", () => {
  it("asking for something in the chat: the tool does not run, and the person is told what anyone may be told", async () => {
    const f = changingFirm();
    const w = await world({ store: f.store });
    await f.change();
    let ran = 0;
    const tool = { name: "sign_workpaper", input: z.object({ clientId: z.string() }), run: async () => { ran++; return { text: "ran", facts: [] }; } } as unknown as ToolDef;
    const r = await runTool(tool, { store: w.store, door: w.door, caller: AI, speaker: REVIEWER } as unknown as ToolContext, { clientId: CLIENT_1 });
    expect([ran, r.text]).toEqual([0, expect.stringContaining("Refused (AUTHORIZATION_DENIED)")]);
  });
  it("asking in the chat about a client who is not theirs: refused by name of the reason; about their own: the tool runs", async () => {
    const w = await world();
    const tool = { name: "sign_workpaper", input: z.object({ clientId: z.string() }), run: async () => ({ text: "ran", facts: [] }) } as unknown as ToolDef;
    const ask = async (clientId: string) => (await runTool(tool, { store: w.store, door: w.door, caller: AI, speaker: REVIEWER_2 } as unknown as ToolContext, { clientId })).text;
    expect(await ask(CLIENT_2)).toContain("You are not assigned to this client.");
    expect(await ask(CLIENT_1)).toBe("ran");
  });
  it("starting a month: not started", async () => {
    const f = changingFirm();
    await f.store.seed(firmSeed(FIRM_A));
    await f.change();
    let started = 0;
    const r = await startMonthAs({ store: f.store, start: async () => { started++; return { started: true } as never; } }, REVIEWER, CLIENT_1, MONTH);
    expect([r, started]).toEqual([{ started: false, reason: "not_allowed" }, 0]);
  });
  it("approving an entry: refused", async () => {
    const f = changingFirm();
    const w = await world({ store: f.store });
    const p = await proposed(w, routineEntry());
    await f.change();
    const r = await w.door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "screen" } });
    expect(r).toMatchObject({ ok: false, code: "AUTHORIZATION_DENIED" });
  });
  it("approving a client's entries together: refused", async () => {
    const f = changingFirm();
    const w = await world({ store: f.store });
    const p = await proposed(w, routineEntry());
    await f.change();
    const r = await w.door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.id]: p.payloadHash }, channel: { kind: "screen" } });
    expect(r).toMatchObject({ ok: false, code: "AUTHORIZATION_DENIED" });
  });
  it("posting what they approved earlier: nothing is posted", async () => {
    const f = changingFirm();
    const w = await world({ store: f.store });
    const p = await approved(w);
    await f.change();
    expect(await w.door.execute(AI, { proposalId: p.id })).toMatchObject({ ok: false, code: "APPROVAL_INVALIDATED" });
    expect((await w.store.proposal(FIRM_A, p.id))?.state).toBe("INVALIDATED");
  });
});
