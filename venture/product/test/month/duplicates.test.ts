// Step 19, my decision of 13 December 2026, in a month that really runs: the client's bookkeeper enters the same
// cost after the reviewer approved ours and before it posts. The month asks the reviewer again; it does not die.
import { env, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import { expect, it } from "vitest";
import type { DoorStore } from "../../src/dsor/store";
import type { LedgerPort } from "../../src/dsor/types";
import type { MonthView } from "../../src/month/contract";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { CLIENT_1, FIRM_A, MONTH } from "../kit";
import { loaded, monthlyClose } from "../month-kit";

it("a correction that no longer holds, or whose place was taken, is not asked again and doesn't stop the month (step 45)", async () => {
  const l = await loaded();
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
  try {
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    const first = await l.co.inspect(CLIENT_1, MONTH);
    const ids = await runInDurableObject(l.co, async (o) => {
      const { store } = (o as unknown as { standInWorld: { store: DoorStore } }).standInWorld;
      const model = (await store.proposals())[0]!;
      const put = async (key: string, over: object, state: "INVALIDATED" | "COMMITTED") => {
        const entry = { ...model.entry, vendor: undefined, ...over };
        const r = await store.claimProposal({ firmId: l.key.firmId, clientId: CLIENT_1, callerId: model.preparedBy, operation: "propose", key }, `h-${key}`, (id) => ({ id, clientId: CLIENT_1, month: MONTH, entry, payloadHash: `h-${key}`, state, lane: "exception", exceptionReasons: [], preparedBy: model.preparedBy, books: model.books }) as never);
        if (r.status === "conflict" || r.status === "taken") throw new Error(r.status);
        return r.proposal.id;
      };
      const gone = await put("gone", { subject: `corrects:${MONTH}:E-gone`, corrects: "E-gone", ruleId: "D3.16" }, "INVALIDATED");
      const beaten = await put("beaten", { subject: "document:x" }, "INVALIDATED");
      await put("winner", { subject: "document:x", memo: "the one that stands" }, "COMMITTED");
      return [gone, beaten];
    });
    await l.co.followLink(first.links.batch as string, "approve");
    let v = await l.co.inspect(CLIENT_1, MONTH);
    for (let i = 0; i < 100 && !["waiting_signature", "stopped"].includes(v.matter?.state ?? ""); i++) {
      await new Promise((done) => setTimeout(done, 50));
      v = await l.co.inspect(CLIENT_1, MONTH);
    }
    expect(v.matter?.state).toBe("waiting_signature");
    expect(v.proposals.filter((p) => ids.includes(p.id)).map((p) => p.state)).toEqual(["INVALIDATED", "INVALIDATED"]);
  } finally {
    await instance.dispose();
  }
});

it("the entry is held back, the others post, and the reviewer is asked about that one by its own link", async () => {
  const l = await loaded();
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  const until = async (ready: (v: MonthView) => boolean) => {
    for (let i = 0; i < 100; i++) {
      const v = await view();
      if (ready(v)) return v;
      await new Promise((done) => setTimeout(done, 50));
    }
    throw new Error(`never happened; the month is ${(await view()).matter?.state}`);
  };
  try {
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    const first = await view();
    const entries = () => runInDurableObject(l.co, (o) => (o as unknown as { standInWorld: { store: DoorStore } }).standInWorld.store.proposals());
    const twin = (await entries())[0];
    if (!twin) throw new Error("nothing was prepared");
    const books = { firmId: l.key.firmId ?? FIRM_A, clientId: CLIENT_1 };
    await runInDurableObject(l.co, async (o) => {
      const port = (o as unknown as { standInWorld: { adapterFor(b: typeof books, name: "fake"): LedgerPort } }).standInWorld.adapterFor(books, "fake");
      await port.postEntry(books, { ...twin.entry, memo: "Typed in by the client's bookkeeper" }, "typed-by-hand");
    });
    await l.co.followLink(first.links.batch as string, "approve");

    const held = await until((v) => v.links.exceptions.length === 1 && v.matter?.state === "waiting_approval");
    expect(held.proposals.find((p) => p.id === twin.id)?.state).toBe("INVALIDATED");
    const again = (await entries()).find((p) => p.state === "PENDING_APPROVAL");
    expect(again?.entry).toEqual(twin.entry);
    expect(again?.possibleDuplicates).toMatchObject([{ where: "books", memo: "Typed in by the client's bookkeeper" }]);
    expect(held.posted.filter((p) => p.idempotencyKey.startsWith("post:"))).toHaveLength(first.proposals.length - 1);

    // It is the same cost: the reviewer refuses ours, and the month goes on to the signature without it.
    await l.co.followLink(held.links.exceptions[0]?.link as string, "reject");
    const after = await until((v) => v.matter?.state === "waiting_signature");
    expect(after.posted.filter((p) => p.idempotencyKey.startsWith("post:"))).toHaveLength(first.proposals.length - 1);
  } finally {
    await instance.dispose();
  }
});
