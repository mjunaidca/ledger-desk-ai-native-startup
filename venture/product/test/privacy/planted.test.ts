// Made-up personal details are planted in every path the founder marked "mask" (docs/personal-data-flows.md), and
// everything that leaves is searched for them: what the AI is sent, what is kept for it to read later, and our log.
// Then the filter is stopped, and each path must refuse and say why. No model is called and no detail is real.
import { env, runInDurableObject } from "cloudflare:test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type ChannelDeps, handleInbound } from "../../src/channels/handle";
import { memoryChannelStore } from "../../src/channels/links";
import { channelRoutes } from "../../src/channels/routes";
import { memoryFeedback } from "../../src/feedback/feedback";
import { checkedChat } from "../../src/privacy/chat";
import { type Clean, cleaner, errorKind, FILTER_DOWN, REFUSE_ALL, TOO_LONG } from "../../src/privacy/clean";
import { filterFrom } from "../../src/privacy/filter";
import appSource from "../../src/app.ts?raw";
import { openDocument } from "../../src/draft/open";
import { evidenceKey } from "../../src/platform/evidence-key";
import { answerQuestionTool, draftEntryTool, runTool, type ToolContext } from "../../src/tools/index";
import { sendFeedbackTool } from "../../src/tools/feedback";
import type { CloseScript, CloseWorker, DevWorld } from "../../src/worker/contract";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, RULES, world } from "../kit";
import { PLANTED, stoppedClean, testClean } from "./kit";

const HIDDEN = [PLANTED.address, PLANTED.secret, PLANTED.phone, PLANTED.email, PLANTED.account];
const NOTE = `Paid ${PLANTED.person} 450.00 in October to account ${PLANTED.account}, call ${PLANTED.phone} or ${PLANTED.email}, at ${PLANTED.address}. Password ${PLANTED.secret}.`;
const PHONE = "15550001111";
const none = (where: unknown, also: readonly string[] = []) => {
  const text = typeof where === "string" ? where : JSON.stringify(where);
  for (const p of [...HIDDEN, ...also]) expect(text).not.toContain(p);
};
const shaOf = async (b: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map((x) => x.toString(16).padStart(2, "0")).join("");
afterEach(() => vi.restoreAllMocks());

async function byPhone(clean: Clean, over: { text?: string; kind?: "voice" | "document"; name?: string } = {}) {
  const w = await world();
  const store = memoryChannelStore();
  await store.link("whatsapp", PHONE, { firmId: FIRM_A, userId: PREPARER.userId });
  const seen = { toAi: [] as string[], onRecord: [] as unknown[], kept: [] as string[], sent: [] as string[] };
  const deps: ChannelDeps = {
    store, members: w.store, clientOf: async () => CLIENT_1,
    fetchMedia: async () => ({ bytes: new TextEncoder().encode("made-up"), mimeType: over.kind === "voice" ? "audio/ogg" : "application/pdf" }),
    keep: async (f) => void seen.kept.push(f.sha256),
    transcribe: async () => NOTE,
    chat: async (_c, _d, _n, input) => (seen.toAi.push(input.text), { status: "done", answer: "Noted." }),
    receive: async (_c, _i, doc) => (seen.onRecord.push(doc), { ok: true }),
    clientDocument: async () => ({ answer: "" }),
    send: async (_c, _t, text) => void seen.sent.push(text),
    clean, mayBring: async () => true, appOrigin: "https://ledger.test", now: () => NOW.getTime(),
  };
  const ended = await handleInbound(deps, { channel: "whatsapp", id: "wamid.1", from: PHONE, text: over.text ?? "", ...(over.kind ? { media: { kind: over.kind, ref: "m", mimeType: "x/y", ...(over.name ? { name: over.name } : {}) } } : {}) });
  return { ended, ...seen };
}
/** A question the worker asked, and a context for the two tools that keep a person's words. */
async function tools(clean: Clean | undefined) {
  const w = await world();
  const feedback = memoryFeedback();
  const ctx: ToolContext = {
    door: w.door, store: w.store, caller: PREPARER, speaker: PREPARER, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW,
    documents: async () => [], approvals: { open: async () => { throw new Error("never"); }, latest: async () => null, forProposal: async () => null },
    attempt: { id: "a1", resumed: false }, feedback, ...(clean ? { clean } : {}),
  };
  const answered: string[] = [];
  const q = { id: "q_1", sha256: "a".repeat(64), ask: "What was it for?" };
  const store = { ...w.store, member: w.store.member.bind(w.store), assigned: w.store.assigned.bind(w.store), questionsFor: async () => [q], answerQuestion: async (_f: string, _i: string, a: { text: string }) => (answered.push(a.text), true) };
  return { w, feedback, answered, ctx: { ...ctx, store: store as never } };
}
const ANSWER = { clientId: CLIENT_1, month: MONTH, questionId: "q_1", answer: NOTE, moveTo: null, nothingToBook: false };

describe("planted details never go on", () => {
  it("flow 1: a message by phone; the name, the amount and the month stay", async () => {
    const r = await byPhone(testClean, { text: NOTE });
    expect(r.ended).toBe("handled");
    expect(r.toAi).toHaveLength(1);
    none(r.toAi);
    for (const kept of [PLANTED.person, "450.00", "October"]) expect(r.toAi[0]).toContain(kept);
  });
  it("flow 1: the web chat", async () => {
    const toAi: string[] = [];
    await checkedChat(testClean, async (_p: null, _d: null, _c, i) => (toAi.push(i.text), "ok"))(null, null, "c", { text: NOTE, requestId: "r" });
    expect(toAi).toHaveLength(1);
    none(toAi);
    // Step 45: what is kept as the person's own typing is the checked words too, and only when it was marked as typed.
    const got: Array<string | undefined> = [];
    const keep = checkedChat(testClean, async (_p: null, _d: null, _c, i) => (got.push(i.typed), "ok"));
    await keep(null, null, "c", { text: NOTE, requestId: "r", typed: NOTE });
    await keep(null, null, "c", { text: NOTE, requestId: "r2" });
    expect(got).toEqual([toAi[0], undefined]);
  });
  it("flow 3: a voice note's words", async () => {
    const r = await byPhone(testClean, { kind: "voice" });
    expect(r.toAi).toHaveLength(1);
    none(r.toAi);
    none(r.onRecord);
  });
  it("flow 4's name: a file named after someone's phone number", async () => {
    const r = await byPhone(testClean, { kind: "document", name: `bill ${PLANTED.phone}.pdf` });
    expect(r.onRecord).toHaveLength(1);
    none(r.toAi);
    none(r.onRecord);
  });
  it("flow 5: a text receipt, opened by the worker itself; the whole transcript sent to the model is searched", async () => {
    const bytes = new TextEncoder().encode(`Sample Supply Co\n${NOTE}`);
    const sha256 = await shaOf(bytes);
    const ns = (env as unknown as { CLOSE_WORKER: DurableObjectNamespace }).CLOSE_WORKER;
    const worker = ns.get(ns.idFromName(`planted-${crypto.randomUUID()}`)) as unknown as DurableObjectStub & CloseWorker;
    const script: CloseScript = { "Open the receipt": [{ toolCall: { name: "open_document", args: { clientId: CLIENT_1, month: MONTH, sha256 } } }, { text: "Read." }] };
    const seed: DevWorld = { firm: firmSeed(FIRM_A), books: booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), documents: agreeingDocuments(), linkSecret: LINK_SECRET, conversationCaller: AI, signedInReviewer: REVIEWER, prepared: [] };
    await worker.setUp(script, seed);
    await worker.setClock(NOW.getTime());
    await (worker as unknown as { keepFile(sha: string, b: Uint8Array): Promise<void> }).keepFile(evidenceKey(FIRM_A, CLIENT_1, sha256), bytes);
    expect((await worker.receiveDocument(PREPARER, CLIENT_1, { name: "r.txt", mediaType: "text/plain", sha256 })).ok).toBe(true);
    await worker.askAs(PREPARER, { text: "Open the receipt", requestId: "r1" });
    const messages = await runInDurableObject(worker, async (o) => JSON.stringify(await (o as unknown as { harness: { messages(): Promise<unknown[]> } }).harness.messages()));
    expect(messages).toContain("Sample Supply Co");
    expect(messages).toContain("[PRIVATE_ADDRESS]");
    none(messages);
  });
  it("flow 7: an answer kept for the month's worker, from the chat or from an AI app", async () => {
    for (const viaApp of [false, true]) {
      const t = await tools(testClean);
      const r = await runTool(answerQuestionTool, { ...t.ctx, viaApp }, ANSWER);
      expect(t.answered).toHaveLength(1);
      none(t.answered);
      none(r);
    }
  });
  it("flow 7: a question that quotes a photo is kept without them", async () => {
    const t = await tools(testClean);
    const kept: unknown[] = [];
    const store = Object.assign(t.ctx.store, { receivedDocument: async () => ({ name: "r.jpg", sha256: "a".repeat(64) }), saveQuestion: async (_f: string, q: object) => (kept.push(q), { ...q, id: "q_2" }) });
    const question = { ask: `Is ${PLANTED.phone} the shop?`, seen: NOTE, suggestion: `Ask at ${PLANTED.address}` };
    const use = (clean: Clean) => runTool(draftEntryTool, { ...t.ctx, store: store as never, clean }, { clientId: CLIENT_1, month: MONTH, sha256: "a".repeat(64), entry: null, question });
    expect((await use(stoppedClean)).text).toBe(FILTER_DOWN);
    expect(kept).toEqual([]);
    const r = await use(testClean);
    expect(kept).toHaveLength(1);
    none(kept);
    none(r);
  });
  // An answer that moves a ledger line is in test/seven-tools.test.ts, beside the books it needs.
  it("flow 17: feedback, the name too", async () => {
    const t = await tools(testClean);
    const r = await runTool(sendFeedbackTool, t.ctx, { kind: "bug", description: `${PLANTED.person} at ${PLANTED.address} could not sign in with ${PLANTED.secret}.` });
    expect(t.feedback.all()).toHaveLength(1);
    none(t.feedback.all(), [PLANTED.person]);
    none(r, [PLANTED.person]);
  });
  it("flow 12: our log, when a message fails with the words in the error", async () => {
    const lines: unknown[] = [];
    for (const how of ["log", "warn", "error"] as const) vi.spyOn(console, how).mockImplementation((...a) => void lines.push(a));
    const secret = "made-up-telegram-secret";
    const routes = channelRoutes({ handle: async () => { throw new TypeError(NOTE); }, whatsappAppSecret: "", whatsappVerifyToken: "", telegramSecret: secret });
    const body = JSON.stringify({ update_id: 1, message: { message_id: 1, date: 1, chat: { id: 5, type: "private" }, from: { id: 5, is_bot: false }, text: NOTE } });
    const res = await routes.handle(new Request("https://ledger.test/channels/telegram", { method: "POST", headers: { "x-telegram-bot-api-secret-token": secret }, body }));
    expect(res?.status).toBe(200);
    expect(JSON.stringify(lines)).toContain("TypeError");
    none(lines, [PLANTED.person]);
    expect(errorKind(Object.assign(new Error(NOTE), { code: "23505" }))).toBe("Error 23505");
  });
  it("flow 12: a word in an error's name or code reaches our log only when it is on our list of kinds", () => {
    const kind = (name: string, code?: string) => errorKind(Object.assign(new Error(NOTE), { name, code }));
    expect(kind("NeonDbError", "40001")).toBe("NeonDbError 40001");
    expect(kind("Quillbeck", "Fennimarsh")).toBe("unlisted error, unlisted code");
    expect(kind("Error", "OspreyVault5518")).toBe("Error, unlisted code");
    expect(kind("Quillbeck")).toBe("unlisted error");
    expect([errorKind("Quillbeck"), errorKind(undefined)]).toEqual(["Error", "Error"]);
  });
});

describe("the filter is stopped: each path refuses and says why", () => {
  it.each([["a message", { text: NOTE }], ["a voice note", { kind: "voice" as const }], ["a file", { kind: "document" as const, name: "bill.pdf" }]])("%s by phone", async (_n, over) => {
    const r = await byPhone(stoppedClean, over);
    expect(r.ended).toBe("refused");
    expect(r.toAi).toEqual([]);
    expect(r.onRecord).toEqual([]);
    expect(r.sent).toEqual([FILTER_DOWN]);
    // "Nothing was done with them" must be true: no recording, words or file was kept.
    expect(r.kept).toEqual([]);
  });
  it("the web chat", async () => {
    const chat = vi.fn();
    expect(await checkedChat(stoppedClean, chat)(null, null, "c", { text: NOTE, requestId: "r" })).toEqual({ status: "stopped", answer: FILTER_DOWN });
    expect(chat).not.toHaveBeenCalled();
  });
  it("a text receipt: the worker is told why", async () => {
    const w = await world();
    const sha256 = "b".repeat(64);
    await w.store.saveDocument(FIRM_A, CLIENT_1, { name: "r.txt", mediaType: "text/plain", sha256 });
    expect(await openDocument({ by: "u-test", door: w.door, store: w.store, file: async () => new TextEncoder().encode(NOTE), clean: stoppedClean }, AI, { clientId: CLIENT_1, month: MONTH, sha256 })).toEqual({ ok: false, say: FILTER_DOWN });
  });
  it.each([["stopped", stoppedClean], ["never given", undefined]])("an answer and feedback (filter %s)", async (_n, clean) => {
    const t = await tools(clean);
    expect((await runTool(answerQuestionTool, t.ctx, ANSWER)).text).toBe(FILTER_DOWN);
    expect((await runTool(sendFeedbackTool, t.ctx, { kind: "bug", description: "The month did not open." })).text).toBe(FILTER_DOWN);
    expect(t.answered).toEqual([]);
    expect(t.feedback.all()).toEqual([]);
  });
});

describe("a filter that answers wrongly counts as stopped", () => {
  const over = (answer: () => Response | Promise<Response>) => cleaner(filterFrom({ PRIVACY_FILTER: { fetch: async () => answer() } }));
  it.each([
    ["an error", () => new Response("no", { status: 500 })],
    ["not JSON", () => new Response("<html>")],
    ["no spans", () => Response.json({})],
    ["a mark outside the text", () => Response.json({ spans: [{ label: "private_date", start: 0, end: 9_999, score: 1 }] })],
    ["a label we do not know", () => Response.json({ spans: [{ label: "colour", start: 0, end: 1, score: 1 }] })],
    ["a redirect to another address", () => new Response(null, { status: 307, headers: { location: "https://filter.example.com/detect" } })],
    ["no answer", () => Promise.reject(new Error("gone"))],
  ])("%s", async (_n, answer) => expect(await over(answer)("typed", "Fuel 40.00")).toEqual({ ok: false, say: FILTER_DOWN }));
  it("a filter that never answers: we stop waiting, and never follow a redirect", async () => {
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort());
    let init: RequestInit = {};
    const hangs = cleaner(filterFrom({ PRIVACY_FILTER: { fetch: (_u, i) => new Promise((_y, no) => { init = i; if (i.signal?.aborted) no(new Error("timed out")); }) } }));
    expect(await hangs("typed", "Fuel")).toEqual({ ok: false, say: FILTER_DOWN });
    expect(init.redirect).toBe("manual");
  });
  it("the app gives the web chat only through the check", () => {
    // The app itself needs a database, so its one line is read here: the API may never be handed the bare chat.
    expect(appSource).toContain("          chat: checkedChat(clean, chat),");
    expect(appSource.match(/^ +chat,$/gm)).toHaveLength(1); // the phone channels, which check the words themselves (handle.ts)
  });
  it("no filter set up, a filter on another computer, and a text too long", async () => {
    expect((await cleaner(filterFrom({}))("typed", "Fuel")).ok).toBe(false);
    const sent = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({ spans: [] }));
    expect((await cleaner(filterFrom({ PRIVACY_FILTER_URL: "http://filter.example.com" }))("typed", "Fuel")).ok).toBe(false);
    expect(sent).not.toHaveBeenCalled();
    expect((await cleaner(filterFrom({ PRIVACY_FILTER_URL: "http://127.0.0.1:8080" }))("typed", "Fuel")).ok).toBe(true);
    expect((await REFUSE_ALL("typed", "Fuel")).ok).toBe(false);
    expect(await testClean("typed", "a".repeat(20_001))).toEqual({ ok: false, say: TOO_LONG });
  });
});
