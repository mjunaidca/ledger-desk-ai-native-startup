// Step 23: start_month asks before a month starts. Nothing starts on a missing, declined, replayed, changed,
// foreign or late answer. Made-up firm, clients and people.
import { afterEach, describe, expect, it, vi } from "vitest";
import { CLIENT_2, MONTH, PREPARER, REVIEWER } from "../kit";
import { BASE } from "../tenant/auth-kit";
import { FULL, longWorkFirm, OLD, PLAIN, rpc, startSaidYes } from "./kit";
import { CLIENT_1 } from "../kit";

const M = { clientId: CLIENT_1, month: MONTH };
const YES = { confirm: { action: "accept", content: { confirm: true } } };
afterEach(() => vi.useRealTimers());

async function asked(f: Awaited<ReturnType<typeof longWorkFirm>>, who = PREPARER, args: Record<string, unknown> = M) {
  return (await rpc(f.connection(who), "tools/call", { name: "start_month", arguments: args })).result;
}
const answer = (f: Awaited<ReturnType<typeof longWorkFirm>>, who: typeof PREPARER, args: Record<string, unknown>, extra: Record<string, unknown>) =>
  rpc(f.connection(who), "tools/call", { name: "start_month", arguments: args, ...extra });

describe("an app that can ask (2026 revision, elicitation)", () => {
  it("the first call asks with a form and a sealed state, and starts nothing", async () => {
    const f = await longWorkFirm();
    const r = await asked(f);
    expect(r.resultType).toBe("input_required");
    expect(r.inputRequests.confirm.method).toBe("elicitation/create");
    expect(r.inputRequests.confirm.params.message).toMatch(/Nothing is posted until a reviewer approves/);
    expect(typeof r.requestState).toBe("string");
    expect(f.months.started).toEqual([]);
  });

  it("a yes starts the month once", async () => {
    const f = await longWorkFirm();
    await startSaidYes(f.connection(PREPARER), M);
    expect(f.months.started).toHaveLength(1);
  });

  it("a no, or a yes without the state, starts nothing and asks again", async () => {
    const f = await longWorkFirm();
    const { requestState } = await asked(f);
    const no = await answer(f, PREPARER, M, { inputResponses: { confirm: { action: "decline" } }, requestState });
    expect(no.result.resultType).toBe("input_required");
    const bare = await answer(f, PREPARER, M, { inputResponses: YES });
    expect(bare.result.resultType).toBe("input_required");
    expect(f.months.started).toEqual([]);
  });

  it("a yes for changed arguments, or replayed by another person, starts nothing", async () => {
    const f = await longWorkFirm();
    const { requestState } = await asked(f);
    const changed = await answer(f, PREPARER, { clientId: CLIENT_1, month: "2026-10" }, { inputResponses: YES, requestState });
    expect(changed.result.resultType).toBe("input_required");
    const other = await answer(f, REVIEWER, M, { inputResponses: YES, requestState });
    expect(other.result?.resultType ?? "refused").not.toBe("task");
    expect(f.months.started).toEqual([]);
  });

  it("a changed state is refused before the tool runs", async () => {
    const f = await longWorkFirm();
    const { requestState } = await asked(f);
    const r = await answer(f, PREPARER, M, { inputResponses: YES, requestState: `${requestState.slice(0, -3)}xyz` });
    expect(r.error?.code).toBe(-32602);
    expect(f.months.started).toEqual([]);
  });

  it("a yes that comes after five minutes is refused", async () => {
    const f = await longWorkFirm();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(Date.parse("2026-12-05T09:00:00.000Z"));
    const { requestState } = await asked(f);
    vi.setSystemTime(Date.parse("2026-12-05T09:06:00.000Z"));
    const r = await answer(f, PREPARER, M, { inputResponses: YES, requestState });
    expect(r.error?.code).toBe(-32602);
    expect(f.months.started).toEqual([]);
  });
});

describe("an app that cannot ask (2025 revision, or no elicitation): the person presses Start on our page (step 24, F-13)", () => {
  for (const [name, era, caps] of [["2025 revision", OLD, FULL], ["no elicitation", undefined, PLAIN]] as const) {
    it(`${name}: the answer is our page's address with the client and month; nothing starts, whatever the app sends back`, async () => {
      const f = await longWorkFirm();
      const call = async (more: Record<string, unknown> = {}) => (await rpc(f.connection(PREPARER), "tools/call", { name: "start_month", arguments: { ...M, ...more } }, era, caps)).result;
      const first = await call();
      const url = new URL(/https:\/\/\S+/.exec(first.content[0].text)![0]);
      expect([url.origin, url.pathname, url.searchParams.get("client"), url.searchParams.get("month"), url.searchParams.get("firm")]).toEqual([BASE, "/start", CLIENT_1, MONTH, PREPARER.firmId]);
      // Step 34: an AI left the firm out of the link, and our page could not open. The answer asks for the whole address.
      expect(first.content[0].text).toMatch(/whole address, unchanged/);
      // Asked, not refused: no app should show the question as an error.
      expect(first.structuredContent.status).toBe("ok");
      expect(first.isError ?? false).toBe(false);
      // No code, in any spelling, that an AI could send back by itself.
      // The fence around returned text is random (8 hex characters), so it can be all digits by chance: take it out first.
      const shown = JSON.stringify([first.content, first.structuredContent]).replace(/returned-[0-9a-f]{8}/g, "returned-fence");
      expect(shown).not.toMatch(/goAheadCode|\b[0-9A-F]{8}\b/);
      for (const more of [{}, { goAheadCode: "00000000" }, { confirm: true }]) await call(more);
      expect(f.months.started).toEqual([]);
    });
  }

  it("a month that already started answers with its handle, as before", async () => {
    const f = await longWorkFirm();
    await startSaidYes(f.connection(PREPARER), M);
    const r = (await rpc(f.connection(PREPARER), "tools/call", { name: "start_month", arguments: M }, undefined, PLAIN)).result;
    expect(JSON.stringify(r)).toMatch(/Its handle is/);
    expect(JSON.stringify(r)).not.toMatch(/\/start\?/);
  });

  it("a client the person is not assigned to is refused as before, with no question and no page", async () => {
    const f = await longWorkFirm();
    const r = (await rpc(f.connection(PREPARER), "tools/call", { name: "start_month", arguments: { clientId: CLIENT_2, month: MONTH } }, undefined, PLAIN)).result;
    expect(JSON.stringify(r)).not.toMatch(/\/start\?/);
    expect(f.months.started).toEqual([]);
  });
});

// Assumed by Claude:
// - An app that declares no elicitation gets our start page; one that declares form elicitation gets the form.
