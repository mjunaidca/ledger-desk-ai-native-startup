// Step 46: our own company is a firm on the platform, and its workers exist in its own coordinator object only.
import { createExecutionContext, createScheduledController, env, runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Case, Answer, Answered, Taken } from "../../src/operations/case";
import type { Decision, Lifecycle, Place } from "../../src/platform/types";
import worker from "../../src/index";
import { CHECK_CRON } from "../../src/month/check";
import { NOW } from "../kit";
import { coordinator, monthWorld } from "../month-kit";
import { STARTED_IN } from "../../src/operations/ours";
import { store } from "./feeds";
import { BUY, OUTCOMES, plants, SICK, WATER } from "./kit";

vi.mock("../../src/operations/register", () => ({ registered: () => [plants()] }));

interface Ops {
  operationOurs(f: string, late?: boolean): Promise<{ ok: boolean; why?: string }>;
  operationTake(f: string, w: string, i: string, a: string): Promise<Taken>;
  operationCases(f: string): Promise<Case[]>;
  operationFaults(f: string): Promise<string[]>;
  operationAnswer(f: string, u: string, n: number, a: Answer): Promise<Answered>;
  setWorker(by: string, s: Lifecycle, p: Place | null, w?: string): Promise<Decision>;
  setClock(ms: number): Promise<void>;
  stop(by: string): Promise<void>;
  resume(by: string): Promise<void>;
  assignWork(f: string, ask: unknown): Promise<unknown>;
  checkMonths(): Promise<unknown>;
  forget(f: string): Promise<{ left: number }>;
}
const CHATS = { TELEGRAM_BOT_TOKEN: "test-only-not-a-token", BRIEF_TELEGRAM_CHAT: "1", COMPANY_HELPER_CHAT: "2", COMPANY_EXPERT_CHAT: "3", APP_ORIGIN: "https://us.example" };
let sent: Array<{ chat: string; text: string }>;

/** `like`: what the firm in the setting looks like in our records. Our own is marked by the founder and has no clients. */
async function firm(settings: Record<string, unknown>, ours = true, like: { marked?: boolean; clients?: boolean } = {}) {
  const w = monthWorld();
  if (like.marked ?? ours) w.firm.rehearsal = true;
  if (!(like.clients ?? !ours)) w.firm.clients = [];
  const firmId = w.firm.firmId;
  w.firm.members = [{ userId: "u-founder", roles: ["owner", "reviewer"], kind: "human" }, { userId: "u-helper", roles: ["viewer"], kind: "human" }, { userId: "u-ai", roles: ["preparer"], kind: "ai" }];
  const co = coordinator(firmId) as unknown as Ops & DurableObjectStub;
  // Settings are given to this one object, the way a deploy gives them to all.
  await runInDurableObject(co, (o) => void ((o as unknown as { env: object }).env = { ...(o as unknown as { env: object }).env, EVIDENCE: store(new Map([[STARTED_IN, ours ? `${firmId}\n` : "firm-us"]])), COMPANY_FIRM: ours ? firmId : "firm-us", ...settings }));
  await coordinator(firmId).setUp(w);
  return { co, firmId };
}
const why = (p: Promise<unknown>) => p.then(() => "no error", (e) => String((e as Error).message));
beforeEach(() => {
  sent = [];
  OUTCOMES.done = [];
  OUTCOMES.next = "ok";
  vi.stubGlobal("fetch", async (_url: unknown, init: RequestInit) => {
    const b = JSON.parse(String(init.body)) as { chat_id: string; text: string };
    sent.push({ chat: String(b.chat_id), text: b.text });
    return Response.json({ ok: true, result: { message_id: 1 } });
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("our own firm's coordinator", () => {
  it("lets our worker do what its contract allows, tells the right person, and wakes itself for the deadline", async () => {
    const { co, firmId } = await firm(CHATS);
    expect(await co.operationTake(firmId, "sample_plants", "i-1", WATER)).toMatchObject({ ok: true, act: "done" });
    expect(await co.operationTake(firmId, "sample_plants", "i-2", SICK)).toMatchObject({ ok: true, caseNumber: 1 });
    expect(sent).toMatchObject([{ chat: "2", text: expect.stringMatching(/^TEST COPY/) }]);
    await co.setClock(NOW.getTime() + 30 * 60_000);
    expect(await runDurableObjectAlarm(co)).toBe(true);
    expect(sent.map((s) => s.chat)).toEqual(["2", "1"]);
  });
  it("catches up in the daily check when the alarm was lost", async () => {
    const { co, firmId } = await firm(CHATS);
    await co.operationTake(firmId, "sample_plants", "i-1", SICK);
    await runInDurableObject(co, (_o, s) => s.storage.deleteAlarm());
    await co.setClock(NOW.getTime() + 24 * 3600_000);
    await co.checkMonths();
    expect(sent.map((s) => s.chat)).toEqual(["2", "1"]);
  });
  it("starts looking when a person opens the page, and does not put off a wake-up that is already set", async () => {
    const { co, firmId } = await firm(CHATS);
    const alarm = () => runInDurableObject(co, (_o, s) => s.storage.getAlarm());
    expect(await alarm()).toBeNull();
    await co.operationCases(firmId);
    const first = await alarm();
    expect(first).not.toBeNull();
    await co.operationCases(firmId);
    expect(await alarm()).toBe(first);
  });
  it("does not wake a firm that is not ours when its page is asked for", async () => {
    const { co, firmId } = await firm(CHATS, false);
    expect(await why(co.operationCases(firmId))).toContain("no company workers");
    expect(await runInDurableObject(co, (_o, s) => s.storage.getAlarm())).toBeNull();
  });
  it("reads the person's role from the firm's records: the founder may, a stranger and an AI may not", async () => {
    const { co, firmId } = await firm(CHATS);
    await co.operationTake(firmId, "sample_plants", "i-1", BUY);
    for (const who of ["u-ai", "u-helper", "u-stranger"]) expect(await co.operationAnswer(firmId, who, 1, "approved")).toMatchObject({ ok: false, status: 403 });
    expect(await co.operationAnswer(firmId, "u-founder", 1, "approved")).toMatchObject({ ok: true, act: "done" });
    expect(OUTCOMES.done).toHaveLength(1);
  });
  it("the stop switch and a pause hold an approved action until a person lets it go on", async () => {
    const { co, firmId } = await firm(CHATS);
    await co.operationTake(firmId, "sample_plants", "i-1", BUY);
    await co.operationTake(firmId, "sample_plants", "i-2", BUY);
    await co.stop("u-founder");
    expect(await co.operationAnswer(firmId, "u-founder", 1, "approved")).toMatchObject({ act: "ready" });
    await co.resume("u-founder");
    expect(await co.setWorker("u-founder", "suspended", "operation", "sample_plants")).toEqual({ allow: true });
    expect(await co.operationAnswer(firmId, "u-founder", 2, "approved")).toMatchObject({ act: "ready" });
    expect(await co.operationTake(firmId, "sample_plants", "i-3", WATER)).toMatchObject({ ok: false });
    expect(OUTCOMES.done).toEqual([]);
    await co.setWorker("u-founder", "active", "operation", "sample_plants");
    await runDurableObjectAlarm(co);
    expect(OUTCOMES.done).toHaveLength(2);
  });
  it.each([["no helper's chat", { COMPANY_HELPER_CHAT: "" }], ["one chat for two roles", { COMPANY_HELPER_CHAT: "1" }], ["no bot", { TELEGRAM_BOT_TOKEN: "" }]])("takes no work with %s", async (_what, over) => {
    const { co, firmId } = await firm({ ...CHATS, ...over });
    expect(await co.operationTake(firmId, "sample_plants", "i-1", WATER)).toMatchObject({ ok: false, reason: expect.stringContaining("no address for that role") });
    expect(OUTCOMES.done).toEqual([]);
  });
  it("keeps nothing after the firm is deleted", async () => {
    const { co, firmId } = await firm(CHATS);
    await co.operationTake(firmId, "sample_plants", "i-1", SICK);
    expect(await co.forget(firmId)).toEqual({ left: 0 });
  });
});

describe("a wrong COMPANY_FIRM", () => {
  const closed = async (co: Ops & DurableObjectStub, firmId: string, reason: string) => {
    for (const p of [co.operationTake(firmId, "sample_plants", "i-1", WATER), co.operationCases(firmId), co.operationFaults(firmId), co.operationAnswer(firmId, "u-founder", 1, "approved")]) expect(await why(p)).toContain("no company workers");
    expect(await co.operationOurs(firmId)).toEqual({ ok: false, why: reason });
    expect(await co.assignWork(firmId, { id: "x", worker: "sample_plants", place: "operation", clientId: null, month: null })).toEqual({ ok: false, reason: "there is no such worker" });
    expect(await co.setWorker("u-founder", "suspended", null, "sample_plants")).toMatchObject({ allow: false });
    await co.checkMonths();
    // An alarm left from before ends quietly: an error would make it come again and again.
    await runInDurableObject(co, (o) => (o as unknown as { alarm(): Promise<void> }).alarm());
    expect(await runDurableObjectAlarm(co)).toBe(false);
    expect([OUTCOMES.done, sent]).toEqual([[], []]);
  };
  it.each([
    ["a customer's firm", { marked: false, clients: true }, "not_marked"],
    ["a customer who has no client yet", { marked: false, clients: false }, "not_marked"],
    ["a rehearsal firm with clients", { marked: true, clients: true }, "has_clients"],
  ])("that names %s opens no desk, no page and no alarm there", async (_what, like, reason) => {
    const { co, firmId } = await firm(CHATS, true, like);
    await closed(co, firmId, reason);
  });
  it("that names a firm that isn't there, or with nowhere to read the name of our own, opens nothing", async () => {
    const co = coordinator("firm-nobody") as unknown as Ops & DurableObjectStub;
    await runInDurableObject(co, (o) => void ((o as unknown as { env: object }).env = { ...(o as unknown as { env: object }).env, ...CHATS, EVIDENCE: store(), COMPANY_FIRM: "firm-nobody" }));
    expect(await co.operationOurs("firm-nobody")).toEqual({ ok: false, why: "no_such_firm" });
    const { co: b, firmId } = await firm({ ...CHATS, EVIDENCE: undefined });
    await closed(b, firmId, "nowhere_to_keep");
  });
  it("that names a rehearsal firm nobody named as ours opens nothing, and is never written down as ours", async () => {
    const EVIDENCE = store();
    const { co, firmId } = await firm({ ...CHATS, EVIDENCE });
    await closed(co, firmId, "not_named");
    expect(EVIDENCE.kept.has(STARTED_IN)).toBe(false);
  });
  it("that changes after our workers started stops them: the new firm gets no desk, and the old one's cases stay", async () => {
    const EVIDENCE = store();
    const a = await firm({ ...CHATS, EVIDENCE });
    EVIDENCE.kept.set(STARTED_IN, a.firmId);
    await a.co.operationTake(a.firmId, "sample_plants", "i-1", SICK);
    const told = sent.length;
    const b = await firm({ ...CHATS, EVIDENCE });
    expect(await b.co.operationOurs(b.firmId)).toEqual({ ok: false, why: "another_firm" });
    expect(await why(b.co.operationTake(b.firmId, "sample_plants", "i-1", SICK))).toContain("no company workers");
    expect(sent).toHaveLength(told);
    expect(await a.co.operationCases(a.firmId)).toHaveLength(1);
  });
  it("is told to the founder by the daily check, through the real object", async () => {
    const EVIDENCE = store();
    const { firmId } = await firm({ ...CHATS, EVIDENCE }, true, { marked: false, clients: true });
    const settings = { ...env, ...CHATS, EVIDENCE, COMPANY_FIRM: firmId } as unknown as Env;
    const app = worker as unknown as { scheduled(c: ScheduledController, e: Env, x: ExecutionContext): Promise<void> };
    // The weekly brief of the same run has no database here and fails, which stops nothing after it.
    const daily = () => app.scheduled(createScheduledController({ scheduledTime: NOW, cron: CHECK_CRON }), settings, createExecutionContext()).catch(() => undefined);
    await daily();
    await daily();
    expect(sent).toMatchObject([{ chat: "1", text: expect.stringContaining("OUR OWN WORKERS ARE OFF. COMPANY_FIRM names a firm that you have not marked") }]);
    expect(sent[0]!.text).not.toContain(firmId);
  });
  it("a mark taken away, or a first client, closes the desk; while the database is down nobody sees it, and only the reminders go on for a day", async () => {
    const { co, firmId } = await firm(CHATS);
    await co.operationTake(firmId, "sample_plants", "i-1", SICK);
    const facts = (f: () => Promise<unknown>) => runInDurableObject(co, (o) => void ((o as unknown as { ourFacts: unknown }).ourFacts = f));
    await facts(async () => { throw new Error("the database is down"); });
    await co.setClock(NOW.getTime() + 23 * 3600_000);
    for (const p of [co.operationCases(firmId), co.operationFaults(firmId), co.operationAnswer(firmId, "u-founder", 1, "handled"), co.operationTake(firmId, "sample_plants", "i-2", SICK)]) expect(await why(p)).toContain("no company workers");
    expect(await co.operationOurs(firmId, true)).toEqual({ ok: true });
    expect(await co.operationOurs(firmId)).toEqual({ ok: false, why: "not_checked" });
    const before = sent.length;
    await runDurableObjectAlarm(co);
    expect(sent.length).toBeGreaterThan(before);
    await co.setClock(NOW.getTime() + 25 * 3600_000);
    expect(await co.operationOurs(firmId, true)).toEqual({ ok: false, why: "not_checked" });
    await facts(async () => ({ marked: true, clients: 0 }));
    expect(await co.operationOurs(firmId)).toEqual({ ok: true });
    await facts(async () => ({ marked: true, clients: 1 }));
    expect(await why(co.operationCases(firmId))).toContain("no company workers");
    // A sure no is remembered as a no: when the database then goes down, the desk stays shut.
    await facts(async () => { throw new Error("the database is down"); });
    expect(await why(co.operationCases(firmId))).toContain("no company workers");
    expect(await co.operationOurs(firmId, true)).toEqual({ ok: false, why: "not_checked" });
  });
});

describe("a customer's firm", () => {
  it("has no company desk, no such worker, and no alarm, whatever it asks", async () => {
    const { co, firmId } = await firm(CHATS, false);
    for (const p of [co.operationTake(firmId, "sample_plants", "i-1", WATER), co.operationCases(firmId), co.operationFaults(firmId), co.operationAnswer(firmId, "u-founder", 1, "approved")]) expect(await why(p)).toContain("no company workers");
    expect(await co.assignWork(firmId, { id: "x", worker: "sample_plants", place: "operation", clientId: null, month: null })).toEqual({ ok: false, reason: "there is no such worker" });
    expect(await co.setWorker("u-founder", "suspended", null, "sample_plants")).toMatchObject({ allow: false });
    await co.checkMonths();
    expect(await runDurableObjectAlarm(co)).toBe(false);
    expect(OUTCOMES.done).toEqual([]);
  });
  it("can't be reached from our own firm's object: the customer's name is refused there", async () => {
    const [us, them] = [await firm(CHATS), await firm(CHATS, false)];
    expect(await why(us.co.operationTake(them.firmId, "sample_plants", "i-1", WATER))).toContain("another firm");
    expect(await why(us.co.operationCases(them.firmId))).toContain("another firm");
    expect(await why(us.co.operationFaults(them.firmId))).toContain("another firm");
  });
});
// Assumed by Claude: Telegram's answer is a stand-in; no message leaves the computer.
