// Step 45: the reviewer says what became of an entry that can't be found in QuickBooks. The real door over records in memory and
// OUR OWN FAKE of QuickBooks; a stand-in passkey that takes only a touch for that person and that answer. Made-up companies.
import { expect, it } from "vitest";
import { settlePurpose, unsettledApi } from "../../src/api/unsettled";
import type { Caller } from "../../src/dsor/types";
import { chooseAdapter } from "../../src/dsor/adapters";
import { createDoorAndSettler } from "../../src/dsor/door";
import { memoryStore } from "../../src/dsor/store";
import { AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, routineEntry, RULES } from "../kit";
import { quickbooksWorld } from "./kit";

const HOST = "https://ledger.test";
const CONFIRMED = "key-confirmed";
/** An entry that QuickBooks got (or never got) while our connection fell silent, and that our own look can't find. */
async function lost(o: { landed: boolean; on?: boolean; keys?: string[] }) {
  const w = await quickbooksWorld([booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 })]);
  const clock = { now: NOW };
  const seed = firmSeed(FIRM_A);
  const store = memoryStore();
  await store.seed({ ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter: "quickbooks-online" as const } : c)) });
  const { door } = createDoorAndSettler({ store, adapterFor: chooseAdapter({ "quickbooks-online": () => w.port }), rules: RULES, linkSecret: LINK_SECRET, now: () => clock.now });
  const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
  if (!p.ok) throw new Error(p.message);
  const id = p.value.id;
  const yes = await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [id]: p.value.payloadHash }, channel: { kind: "screen" } });
  expect(yes.ok).toBe(true);
  w.qb.failNextPost(o.landed ? "lands-then-silence" : "silence");
  expect(await door.execute(AI, { proposalId: id })).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN" });
  clock.now = new Date(clock.now.getTime() + 600_000);
  w.clock.ms += 600_000;
  const state = async () => (await store.proposal(FIRM_A, id))!.state;
  const api = unsettledApi({
    origin: HOST, on: o.on ?? true, door,
    caller: async (h) => {
      const c = [REVIEWER, PREPARER, AI].find((x) => x.userId === h.get("x-as"));
      return c ? { ok: true, caller: { ...c, roles: seed.members.find((m) => m.userId === c.userId)!.roles, kind: c === AI ? "ai" : "human" } as Caller } as never : { ok: false, status: 401, reason: "Sign in first." } as never;
    },
    clients: async (_f, userId) => (userId === REVIEWER.userId ? [CLIENT_1] : []),
    unfinished: async (_f, ids) => (ids.includes(CLIENT_1) ? [{ proposalId: id, clientId: CLIENT_1, month: MONTH, state: (await state()) as never, entry: routineEntry() }] : []),
    confirmedKeys: async () => o.keys ?? [CONFIRMED],
    stepUp: { begin: async (_u, purpose, only) => ({ ok: true, options: { purpose, only } as never }), finish: async (u, purpose, touch, only) => (touch === `${u}:${purpose}` && only?.includes(CONFIRMED) ? { ok: true } : { ok: false, reason: "not_verified" }) },
  });
  const send = async (path: string, body?: unknown, as = REVIEWER.userId, origin = HOST) => {
    const r = await api.handle(new Request(`${HOST}/api/v1/unsettled${path}`, body === undefined ? { headers: { "x-as": as } } : { method: "POST", headers: { "x-as": as, origin }, body: JSON.stringify({ firmId: FIRM_A, proposalId: id, ...(body as object) }) }));
    return r && { status: r.status, body: (await r.json()) as any };
  };
  const settle = (answer: object, over: object = {}, as = REVIEWER.userId) => send("/settle", { answer, touch: `${as}:${settlePurpose(FIRM_A, id, answer as never)}`, ...over }, as);
  return { w, id, send, settle, state, posts: () => w.qb.entries("900001").length };
}

it("the reviewer sees the entry as approved, says it is not there, and it can never be posted by itself again", async () => {
  const s = await lost({ landed: false });
  expect((await s.send(""))!.body.entries).toEqual([{ proposalId: s.id, clientId: CLIENT_1, month: MONTH, date: routineEntry().date, memo: routineEntry().memo, vendor: routineEntry().vendor ?? null, lines: routineEntry().lines.map((l) => ({ account: l.account, amount: l.amount })) }]);
  expect(await s.settle({ is: "not_posted" })).toEqual({ status: 200, body: { state: "FAILED" } });
  expect([await s.state(), s.posts()]).toEqual(["FAILED", 0]);
  expect((await s.send(""))!.body.entries).toEqual([]);
  // The same answer again finds nothing waiting.
  expect(await s.settle({ is: "not_posted" })).toMatchObject({ status: 404 });
});

it("our own look, asked for by the reviewer, finds an entry that did arrive", async () => {
  const s = await lost({ landed: true });
  expect(await s.send("/look", {})).toEqual({ status: 200, body: { state: "COMMITTED" } });
  expect(s.posts()).toBe(1);
});

it("an entry that is there can't be called missing, nor a number that isn't there called ours", async () => {
  const s = await lost({ landed: true });
  const [there] = s.w.qb.entries("900001");
  expect(await s.settle({ is: "not_posted" })).toMatchObject({ status: 409, body: { error: expect.stringContaining(there!.id) } });
  expect(await s.settle({ is: "posted", entryId: "99999" })).toMatchObject({ status: 409 });
  expect(await s.state()).toBe("OUTCOME_UNKNOWN");
  expect(await s.settle({ is: "posted", entryId: there!.id })).toEqual({ status: 200, body: { state: "COMMITTED" } });
});

it("only the client's own reviewer, with a passkey the owner confirmed, touched for exactly this answer", async () => {
  const s = await lost({ landed: false });
  for (const as of [PREPARER.userId, AI.userId]) {
    expect((await s.send("", undefined, as))!.status, as).toBe(403);
    expect((await s.settle({ is: "not_posted" }, {}, as))!.status, as).toBe(403);
  }
  expect((await s.send("", undefined, "nobody"))!.status).toBe(401);
  // With a good touch, so that only the other website is left to refuse.
  expect((await s.send("/settle", { answer: { is: "not_posted" }, touch: `${REVIEWER.userId}:${settlePurpose(FIRM_A, s.id, { is: "not_posted" })}` }, REVIEWER.userId, "https://evil.example"))!.status).toBe(403);
  for (const touch of [undefined, `${REVIEWER.userId}:${settlePurpose(FIRM_A, s.id, { is: "posted", entryId: "1" })}`, `${REVIEWER.userId}:${settlePurpose(FIRM_A, "another", { is: "not_posted" })}`, `${REVIEWER.userId}:${settlePurpose(FIRM_A, s.id, { is: "not_posted", notOurs: ["7"] })}`]) expect(await s.settle({ is: "not_posted" }, { touch })).toMatchObject({ status: 403 });
  expect(await s.settle({ is: "not_posted" }, { firmId: "another-firm" })).toMatchObject({ status: 409 });
  expect(await s.settle({ is: "not_posted" }, { proposalId: "another" })).toMatchObject({ status: 404 });
  for (const answer of [null, {}, { is: "posted" }, { is: "posted", entryId: "1' OR 1=1" }, { is: "not_posted", notOurs: "7" }, { is: "not_posted", notOurs: [7] }]) expect(await s.send("/settle", { answer }), JSON.stringify(answer)).toMatchObject({ status: 400 });
  expect(await s.state()).toBe("OUTCOME_UNKNOWN");
  const unconfirmed = await lost({ landed: false, keys: [] });
  for (const act of ["/touch", "/settle"]) expect(await unconfirmed.send(act, { answer: { is: "not_posted" } })).toMatchObject({ status: 403, body: { error: expect.stringContaining("not confirmed you") } });
  expect(await unconfirmed.state()).toBe("OUTCOME_UNKNOWN");
});

it("switched off, there is no such page", async () => {
  const s = await lost({ landed: false, on: false });
  for (const r of [await s.send(""), await s.send("/look", {}), await s.settle({ is: "not_posted" })]) expect(r).toBeNull();
});

// Assumed by Claude: None.
