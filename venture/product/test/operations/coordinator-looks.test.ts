// Step 46: our two real workers in our own firm's real coordinator: several people and a wake-up at the same moment,
// a pile of messages, and a stop in the middle. No model is reachable here, so nothing is spent.
import { runInDurableObject } from "cloudflare:test";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Case } from "../../src/operations/case";
import { STARTED_IN } from "../../src/operations/ours";
import { contactKey } from "../../src/support/contact";
import { NOW } from "../kit";
import { coordinator, monthWorld } from "../month-kit";
import { mailbox } from "./feeds";

interface Ops { operationCases(f: string): Promise<Case[]> }
let sent: string[];
beforeEach(() => {
  sent = [];
  vi.stubGlobal("fetch", async (_url: unknown, init: RequestInit) => {
    sent.push((JSON.parse(String(init.body)) as { text: string }).text);
    return Response.json({ ok: true, result: { message_id: 1 } });
  });
});
afterEach(() => vi.unstubAllGlobals());

const TODAY = NOW.toISOString().slice(0, 10);
async function us(messages: string[]) {
  const w = monthWorld();
  const { firmId } = w.firm;
  w.firm.rehearsal = true;
  w.firm.clients = [];
  w.firm.members = [{ userId: "u-founder", roles: ["owner", "reviewer"], kind: "human" }];
  const box = mailbox();
  for (const m of messages) box.put(TODAY, m, NOW.getTime());
  const reads: string[] = [];
  const EVIDENCE = { get: async (key: string) => (key === STARTED_IN ? new Response(firmId) : (reads.push(key), box.bucket.get(key))) };
  const co = coordinator(firmId) as unknown as Ops & DurableObjectStub;
  await runInDurableObject(co, (o) => void ((o as unknown as { env: object }).env = { ...(o as unknown as { env: object }).env, TELEGRAM_BOT_TOKEN: "test-only-not-a-token", BRIEF_TELEGRAM_CHAT: "1", APP_ORIGIN: "https://us.example", COMPANY_FIRM: firmId, EVIDENCE }));
  await coordinator(firmId).setUp(w);
  const wake = () => runInDurableObject(co, (o) => (o as unknown as { alarm(): Promise<void> }).alarm());
  return { co, firmId, reads, wake, alarm: () => runInDurableObject(co, (_o, s) => s.storage.getAlarm()) };
}

it("opened by several people at once, also while it is waking: one look, one message, and a wake-up that stays set", async () => {
  const { co, firmId, reads, wake, alarm } = await us(["I can see a client that isn't ours"]);
  await Promise.all([1, 2, 3].map(() => co.operationCases(firmId)));
  expect(await alarm()).not.toBeNull();
  await Promise.all([wake(), co.operationCases(firmId), wake(), co.operationCases(firmId)]);
  expect(reads.filter((k) => k === contactKey(TODAY, 1))).toHaveLength(1);
  expect(sent.filter((t) => t.includes("URGENT."))).toHaveLength(1);
  expect(sent.filter((t) => t.includes("the last 24 hours"))).toHaveLength(1);
  expect(await co.operationCases(firmId)).toHaveLength(1);
  expect(await alarm()).not.toBeNull();
});
it("a whole day's pile is worked through in one wake-up, and each message becomes one case", async () => {
  const { co, firmId, wake } = await us([...Array.from({ length: 49 }, () => "Can it be dark blue?"), "I can see a client that isn't ours"]);
  await wake();
  const cases = await co.operationCases(firmId);
  expect(cases).toHaveLength(50);
  expect(cases.filter((c) => c.reason === "severity_1").map((c) => c.item)).toEqual([`${TODAY}/50`]);
  await wake();
  expect(await co.operationCases(firmId)).toHaveLength(50);
});
// Assumed by Claude: Telegram's answer and the store are stand-ins. There is no database here, so the late month look fails, as it would when the database is down, and the support look goes on.
