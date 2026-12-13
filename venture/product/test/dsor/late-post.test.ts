// Step 19, from the independent review: an unknown outcome may be settled as "not in the books" only
// when the post can no longer land, and only by reading the books the post was sent to.
import { describe, expect, it } from "vitest";
import { createDoor } from "../../src/dsor/door";
import type { AdapterName, LedgerPort } from "../../src/dsor/types";
import { AI, approved, LINK_SECRET, REVIEWER, RULES, world } from "../kit";

const MINUTE = 60_000;
const stateOf = async (w: Awaited<ReturnType<typeof world>>, id: string) => (await w.store.proposals()).find((p) => p.id === id)?.state;

describe("a post that may still land", () => {
  async function cutOff() {
    const w = await world();
    // These made-up books may still take a post ten minutes after they were asked.
    Object.assign(w.fake, { landsWithinMs: 10 * MINUTE });
    const p = await approved(w);
    w.fake.failBeforeNextPost();
    await w.door.execute(AI, { proposalId: p.id });
    return { w, p };
  }

  it("one early read that finds nothing settles nothing: the outcome stays unknown", async () => {
    const { w, p } = await cutOff();
    const r = await w.door.reconcileUnknown(REVIEWER, { proposalId: p.id });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("OUTCOME_UNKNOWN");
    expect(await stateOf(w, p.id)).toBe("OUTCOME_UNKNOWN");
  });

  it("when it lands late, the next read finds it and it is settled as posted", async () => {
    const { w, p } = await cutOff();
    await w.door.reconcileUnknown(REVIEWER, { proposalId: p.id });
    await w.fake.postEntry({ firmId: REVIEWER.firmId, clientId: p.clientId }, p.entry, `post:${p.id}`);
    const r = await w.door.reconcileUnknown(REVIEWER, { proposalId: p.id });
    expect(r.ok && r.value.state).toBe("COMMITTED");
  });

  it("once it can no longer land, a read that finds nothing settles it as not posted", async () => {
    const { w, p } = await cutOff();
    w.setNow(new Date(w.now().getTime() + 10 * MINUTE));
    const r = await w.door.reconcileUnknown(REVIEWER, { proposalId: p.id });
    expect(r.ok && r.value.state).toBe("FAILED");
  });
});

describe("the client's settings change while an outcome is unknown", () => {
  it("the read goes to the books the post was sent to, not to the ones chosen since", async () => {
    const w = await world();
    let chosen: AdapterName | undefined;
    const store = new Proxy(w.store, {
      get: (t, prop) => {
        const value = Reflect.get(t, prop) as unknown;
        if (prop === "client") return async (f: string, c: string) => ((found) => found && { ...found, adapter: chosen ?? found.adapter })(await t.client(f, c));
        return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(t) : value;
      },
    });
    const empty = { name: "native-postgres", findByKey: async () => null, canPost: true, landsWithinMs: 0 } as unknown as LedgerPort;
    const door = createDoor({ store, adapterFor: (_b, name) => (name === "native-postgres" ? empty : w.fake), rules: RULES, linkSecret: LINK_SECRET, now: w.now });
    const p = await approved(w);
    w.fake.failAfterNextPost();
    await door.execute(AI, { proposalId: p.id });
    chosen = "native-postgres";
    const r = await door.reconcileUnknown(REVIEWER, { proposalId: p.id });
    expect(r.ok && r.value.state).toBe("COMMITTED");
  });
});
