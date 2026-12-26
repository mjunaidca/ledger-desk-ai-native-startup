// Step 46: the daily check that our own workers are on where they should be, and nowhere else.
import { expect, it } from "vitest";
import script from "../../scripts/name-our-firm.mjs?raw";
import { NotDelivered } from "../../src/brief/brief";
import { type Ours, STARTED_IN, tellIfOff } from "../../src/operations/ours";
import { store } from "./feeds";

const now = new Date("2026-12-24T03:00:00Z");
const check = async (setting: string | undefined, bucket: ReturnType<typeof store> | undefined, says: Ours = { ok: true }) => {
  const sent: string[] = [];
  const env = { COMPANY_FIRM: setting, EVIDENCE: bucket as unknown as R2Bucket | undefined };
  const run = () => tellIfOff(env, { now, ask: async () => says, send: async (t) => void sent.push(t) });
  return { first: await run(), second: await run(), sent };
};

it("is silent where our workers were never started, and where they are on", async () => {
  expect(await check(undefined, store())).toMatchObject({ first: "never_started", sent: [] });
  expect(await check(undefined, undefined)).toMatchObject({ first: "never_started", sent: [] });
  expect(await check("us", store())).toMatchObject({ first: "on", sent: [] });
});
it.each(["no_such_firm", "not_marked", "has_clients", "not_named", "another_firm", "nowhere_to_keep", "not_checked"] as const)("says once a day that they are off: %s", async (why) => {
  const r = await check("someone", store(), { ok: false, why });
  expect(r.first).toBe(why);
  expect(r.sent).toHaveLength(1);
  expect(r.sent[0]).toContain("OUR OWN WORKERS ARE OFF.");
  expect(r.sent[0]).not.toContain("someone");
});
it("says so when the setting is gone after they had started", async () => {
  const r = await check(undefined, store(new Map([[STARTED_IN, "us"]])));
  expect(r).toMatchObject({ first: "no_setting" });
  expect(r.sent).toHaveLength(1);
});
it("with no store to keep the day in, it is said each time and never lost", async () => {
  expect((await check("us", undefined, { ok: false, why: "nowhere_to_keep" })).sent).toHaveLength(2);
});

it("a message that Telegram refused is sent again at the next run of the same day, and only once more", async () => {
  const sent: string[] = [];
  let down = true;
  const run = (() => { const env = { COMPANY_FIRM: "someone", EVIDENCE: store() as unknown as R2Bucket }; return () => tellIfOff(env, { now, ask: async () => ({ ok: false, why: "not_marked" }), send: async (t) => { if (down) throw new NotDelivered("429"); sent.push(t); } }); })();
  await expect(run()).rejects.toThrow("429");
  down = false;
  await run(); await run();
  expect(sent).toHaveLength(1);
});

it("a message that may have arrived is not sent again that day; the next day says it anew", async () => {
  const sent: string[] = [];
  const env = { COMPANY_FIRM: "someone", EVIDENCE: store() as unknown as R2Bucket };
  const run = (at: string) => tellIfOff(env, { now: new Date(at), ask: async () => ({ ok: false, why: "not_marked" }), send: async (t) => { sent.push(t); throw new Error("502"); } }).catch(() => undefined);
  await run("2026-12-24T03:00:00Z"); await run("2026-12-24T12:00:00Z"); await run("2026-12-24T18:00:00Z");
  expect(sent).toHaveLength(1);
  await run("2026-12-25T03:00:00Z");
  expect(sent).toHaveLength(2);
});

it("the script that names our firm writes to the place that this code reads", () => expect(script).toContain(`/${STARTED_IN}\``));

// Assumed by Claude: the store is a stand-in with the one rule of the real one that matters here, a key written only once.
