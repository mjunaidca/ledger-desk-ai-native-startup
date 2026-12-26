// Step 45: the second paid run of the hard cases, 25 December 2026. When our worker looked things up before it finished a
// document, its reply opened with what it had looked up: up to 4,096 characters of quoted rules (sim-005 and sim-028, where
// the question itself was cut off a phone's message) and "Documents that arrived and were not looked at", about the very
// document it had just finished (sim-026 and others). Written before the fix. Recorded model answers; no key.
import { env, runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { forPhone } from "../src/channels/reply";
import type { SearchResult } from "../src/search/search";
import type { CloseScript, CloseWorker, DevWorld } from "../src/worker/contract";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, NOW, REVIEWER } from "./kit";

const M = { clientId: CLIENT_1, month: "2026-11" };
const SHA = "ab".repeat(32);
const LOOK = { toolCall: { name: "search_documents", args: { clientId: CLIENT_1, question: "How is retainage recorded?" } } };
const STAND = { toolCall: { name: "what_needs_me", args: M } };
const ASK = { toolCall: { name: "propose_entries", args: { ...M, sha256: SHA, entries: null, question: { seen: "A remittance of 36,000.00", ask: "Is the 4,000.00 held back until the job ends?", suggestion: null } } } };
const SCRIPT: CloseScript = {
  "a paper": [LOOK, STAND, ASK, { text: "Done." }],
  "only a question": [LOOK, { text: "It says so on line 7." }],
  "asked after": [ASK, STAND, { text: "That is all." }],
};
const long = (n: number) => ({ source: "approved_rule" as const, document: `C1.${n}`, title: `Rule ${n}`, version: "f".repeat(64), line: 7, quote: `Quoted rule ${n}. ${"words ".repeat(300)}`, similarity: 1 });
const found = (over: Partial<SearchResult> = {}): SearchResult => ({ outcome: "found", passages: [long(1), long(2), long(3)], twoSources: false, nearest: null, nearMisses: 0, rulesLoaded: true, ...over });

let n = 0;
async function ask(text: string, result = found()) {
  const ns = (env as unknown as { CLOSE_WORKER: DurableObjectNamespace }).CLOSE_WORKER;
  const w = ns.get(ns.idFromName(`finished-reply-${Date.now()}-${n++}`)) as unknown as DurableObjectStub & CloseWorker;
  await w.setClock(NOW.getTime());
  const world: DevWorld = { firm: firmSeed(FIRM_A), books: booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), documents: agreeingDocuments(), linkSecret: LINK_SECRET, conversationCaller: AI, signedInReviewer: REVIEWER, prepared: [] };
  await w.setUp(SCRIPT, world);
  await runInDurableObject(w as DurableObjectStub, (o) => { (o as unknown as { search: () => unknown }).search = () => async () => result; });
  await w.receiveDocument(REVIEWER, CLIENT_1, { name: "paper.pdf", mediaType: "application/pdf", sha256: SHA });
  return w.ask({ text, requestId: "r1" });
}

describe("a reply about a finished document", () => {
  it("opens with the question the person must answer, and a phone never cuts it off", async () => {
    const r = await ask("a paper");
    expect(r.answer.startsWith("Is the 4,000.00 held back until the job ends?")).toBe(true);
    const phone = forPhone(r, "https://ledger.test");
    expect(phone).toContain("What I read: A remittance of 36,000.00");
    expect(phone).not.toContain("cut short");
  });
  it("leaves out the rules our worker looked up for itself", async () => {
    expect((await ask("a paper")).answer).not.toContain("Quoted rule");
  });
  it("never says the document it just finished was not looked at, and says how old the month's own lines are", async () => {
    const { answer } = await ask("a paper");
    const [, after] = answer.split("Before this document, the month stood like this:");
    expect(after).toContain("2026-11");
    expect(after).toContain("were not looked at");
  });
  it("keeps the quotes when the client's document and our rule both speak: a person compares them", async () => {
    const r = await ask("a paper", found({ twoSources: true, passages: [{ ...long(1), quote: "Our rule." }, { ...long(2), source: "client_document", quote: "The client's policy." }] }));
    expect(r.answer.startsWith("Is the 4,000.00")).toBe(true);
    for (const kept of ["Our rule.", "The client's policy.", "the firm's reviewer decides which one applies"]) expect(r.answer).toContain(kept);
  });
});
describe("any other reply is as it was", () => {
  it("a question about the documents still shows the lines it was answered from", async () => {
    const { answer } = await ask("only a question");
    expect(answer).toContain("Quoted rule 1");
    expect(answer).toContain("It says so on line 7.");
  });
  it("what is asked after the document is finished is told as it is", async () => {
    const { answer } = await ask("asked after");
    expect(answer).not.toContain("Before this document");
    expect(answer).toContain("2026-11");
  });
});
