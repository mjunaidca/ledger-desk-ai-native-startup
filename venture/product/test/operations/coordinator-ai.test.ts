// Step 46: the AI as the second person, in our own firm's real coordinator: its pause holds the worker on the platform,
// and only a person's answer ends it.
import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Answer, Answered, Case, Filed, Taken } from "../../src/operations/case";
import { NOW } from "../kit";
import { coordinator, monthWorld } from "../month-kit";
import { STARTED_IN } from "../../src/operations/ours";
import { store } from "./feeds";
import { OUTCOMES, plants, WATER } from "./kit";

const solo = { to: "founder", minutes: 60, then: "assistant" } as const;
vi.mock("../../src/operations/register", () => ({ registered: () => [plants({ asks: { buy_plant: solo }, cases: { sick_plant: solo }, otherwise: solo })] }));

interface Ops {
  operationTake(f: string, w: string, i: string, a: string): Promise<Taken>;
  operationCases(f: string): Promise<Case[]>;
  operationFiled(f: string): Promise<Filed[]>;
  operationAnswer(f: string, u: string, n: number, a: Answer): Promise<Answered>;
  setClock(ms: number): Promise<void>;
}
const ODD = JSON.stringify({ next: "act", action: "sell_plant", details: {} });
let sent: string[];
beforeEach(() => {
  sent = [];
  OUTCOMES.done = [];
  OUTCOMES.next = "ok";
  vi.stubGlobal("fetch", async (_url: unknown, init: RequestInit) => {
    sent.push((JSON.parse(String(init.body)) as { text: string }).text);
    return Response.json({ ok: true, result: { message_id: 1 } });
  });
});
afterEach(() => vi.unstubAllGlobals());

it("pauses the worker on the platform when nobody looked, and goes on after the founder's answer, never after an AI's", async () => {
  const w = monthWorld();
  const { firmId } = w.firm;
  w.firm.rehearsal = true;
  w.firm.clients = [];
  w.firm.members = [{ userId: "u-founder", roles: ["owner", "reviewer"], kind: "human" }, { userId: "u-ai", roles: ["preparer"], kind: "ai" }];
  const co = coordinator(firmId) as unknown as Ops & DurableObjectStub;
  await runInDurableObject(co, (o) => void ((o as unknown as { env: object }).env = { ...(o as unknown as { env: object }).env, TELEGRAM_BOT_TOKEN: "test-only-not-a-token", BRIEF_TELEGRAM_CHAT: "1", APP_ORIGIN: "https://us.example", COMPANY_FIRM: firmId, EVIDENCE: store(new Map([[STARTED_IN, firmId]])) }));
  await coordinator(firmId).setUp(w);

  // The founder is the only person with an address, and the worker may work.
  expect(await co.operationTake(firmId, "sample_plants", "i-1", WATER)).toMatchObject({ ok: true, act: "done" });
  await co.operationTake(firmId, "sample_plants", "i-2", ODD);
  await co.setClock(NOW.getTime() + 60 * 60_000);
  expect(await runDurableObjectAlarm(co)).toBe(true);
  expect(sent).toHaveLength(2);
  expect(sent[1]).toContain("Reminder. ");
  expect(await co.operationTake(firmId, "sample_plants", "i-3", WATER)).toMatchObject({ ok: false, reason: expect.stringContaining("suspended") });
  expect(await co.operationAnswer(firmId, "u-ai", 1, "handled")).toMatchObject({ ok: false, status: 403 });
  expect(await co.operationTake(firmId, "sample_plants", "i-3", WATER)).toMatchObject({ ok: false });
  expect(await co.operationAnswer(firmId, "u-founder", 1, "handled")).toMatchObject({ ok: true });
  expect(await co.operationTake(firmId, "sample_plants", "i-3", WATER)).toMatchObject({ ok: true, act: "done" });
  // The platform's own record names who let it go on: the founder, not the assistant that paused it.
  const states = await runInDurableObject(co, (_o, s) => s.storage.sql.exec("SELECT state, by FROM platform_states WHERE worker = 'sample_plants' ORDER BY n").toArray());
  expect(states).toEqual([{ state: "suspended", by: "assistant" }, { state: "active", by: "u-founder" }]);
  expect((await co.operationFiled(firmId)).map((f) => f.item).sort()).toEqual(["i-1", "i-3"]);
});
// Assumed by Claude: Telegram's answer is a stand-in; no message leaves the computer.
