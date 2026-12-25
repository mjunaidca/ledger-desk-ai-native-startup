// Step 21: what a phone shows. Written before src/channels/reply.ts.
// Found on staging in step 20: Telegram showed the AI's ** marks. Found by reading, 15 December 2026: a
// reviewer who asked "what needs me?" on a phone was told a link waits for them and was given no link.
import { testClean } from "../privacy/kit";
import { describe, expect, it } from "vitest";
import { forPhone } from "../../src/channels/reply";
import { handleInbound, type ChannelDeps } from "../../src/channels/handle";
import { memoryChannelStore } from "../../src/channels/links";
import { CLIENT_1, FIRM_A, REVIEWER, world } from "../kit";

const ORIGIN = "https://ledger.test";
const say = (answer: string, over = {}) => forPhone({ status: "done", answer, ...over }, ORIGIN);

describe("an answer on a phone", () => {
  it("has no Markdown marks, and keeps every word and figure", () => {
    expect(say("## November\n**Waiting:** 2 entries\n* `51000` fuel, *not sure*\n- 3 * 4 and a_b_c stay\n[the rules](https://a.example/x)")).toBe("November\nWaiting: 2 entries\n- 51000 fuel, not sure\n- 3 * 4 and a_b_c stay\nthe rules: https://a.example/x");
  });
  it("gives each page the reviewer can act on", () => {
    const t = say("Two things wait.", { approvalLink: "b/1", signLink: "s1", exceptionLinks: [{ proposalId: "p-1", link: "e1" }] });
    expect(t).toContain("Two things wait.");
    expect(t).toContain(`${ORIGIN}/approve?decision=approve#link=b%2F1`);
    expect(t).toContain(`p-1: ${ORIGIN}/approve?decision=approve#link=e1`);
    expect(t).toContain(`${ORIGIN}/approve?decision=sign#link=s1`);
  });
  it("a long answer is cut and says so; the links are never cut", () => {
    const t = say("x".repeat(9000), { approvalLink: "b1" });
    expect(t.length).toBeLessThanOrEqual(4096);
    expect(t).toContain("cut short");
    expect(t).toContain("decision=approve#link=b1");
  });
  it("reaches the reviewer through the channel itself", async () => {
    const w = await world();
    const store = memoryChannelStore();
    await store.link("telegram", "7", { firmId: FIRM_A, userId: REVIEWER.userId });
    const sent: string[] = [];
    const deps = { clean: testClean, mayBring: async () => true, store, members: w.store, clientOf: async () => CLIENT_1, chat: async () => ({ status: "waiting_approval", answer: "**One** batch waits.", approvalLink: "b1" }), send: async (_c: string, _t: string, text: string) => void sent.push(text), appOrigin: ORIGIN, now: () => Date.parse("2026-11-25T12:00:00Z") } as unknown as ChannelDeps;
    expect(await handleInbound(deps, { channel: "telegram", id: "m1", from: "7", text: "what needs me?" } as never)).toBe("handled");
    expect(sent).toEqual([`One batch waits.\n\nApprove or reject the batch: ${ORIGIN}/approve?decision=approve#link=b1`]);
  });
});

// Assumed by Claude:
// - None.
