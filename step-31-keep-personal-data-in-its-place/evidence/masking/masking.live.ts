// Step 31: twenty made-up messages to our real chat worker, as typed or as our filter leaves them. It spends money: only with
// the founder's yes. run.sh copies this folder into venture/product/test/live/ for the length of the run, so nothing of the
// product changes. Built on test/live/edge-cases.live.ts (step 45).
//   LEDGER_LIVE_SUBJECT  typed | masked        LEDGER_LIVE_DRY=1  every step with a stand-in for the model: no key, no money
import { env, runInDurableObject } from "cloudflare:test";
import { afterAll, describe, expect, it } from "vitest";
import { clientDocumentVia } from "../../../src/channels/client-document";
import { type ChannelDeps, handleInbound } from "../../../src/channels/handle";
import { memoryChannelStore } from "../../../src/channels/links";
import { fromCents, sumCents } from "../../../src/dsor/money";
import type { Proposal } from "../../../src/dsor/types";
import { costUsd, PRICES_PER_MTOK } from "../../../src/prices";
import type { CloseWorker, DevWorld } from "../../../src/worker/contract";
import { EDGE_CHART } from "../../edge-cases/chart";
import { pdfOf, spendCap, tokensIn } from "../../edge-cases/kit";
import { type RuleLine, searchRules } from "../../edge-cases/rule-search";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, PREPARER, REVIEWER, world } from "../../kit";
import file from "./cases.json";
import { judge } from "./judge.mjs";
import maskedFile from "./masked.json";

interface Case { id: string; group: string; say: string; document?: string[]; entry?: { date: string; lines: Record<string, string> }; must?: string[][] }
const E = env as unknown as { CLOSE_WORKER: DurableObjectNamespace; LIVE_MODEL: string; LIVE_MAX_USD: string; EDGE_SUBJECT: string; EDGE_DRY: string; RULE_LINES: string };
const arm = E.EDGE_SUBJECT;
const DRY = E.EDGE_DRY === "1";
const cases = file.cases as Case[];
const masked = new Map(maskedFile.messages.map((m) => [m.given, m.masked]));
const NOW = Date.parse("2026-12-08T15:00:00.000Z");
const SENT = Date.parse("2026-11-30T15:00:00.000Z"); // a phone message is about the month of the day it comes in
const MOST_OUT = 16_000;
const PRICE = PRICES_PER_MTOK[E.LIVE_MODEL]!;
const cap = spendCap(Number(E.LIVE_MAX_USD), PRICE);
const real = globalThis.fetch;
const reading: Array<Promise<unknown>> = [];
let requests = 0, sentThisCase = 0, lastFailed = false, cutOff = false;
let asking: Case;
/** What the model was really sent in this case, to show that the hidden detail never reached it. */
let bodies = "";

globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  const { hostname, pathname } = new URL(request.url);
  if (hostname === "ledger.test") return real(request);
  if (request.method !== "POST" || hostname !== "api.anthropic.com" || !pathname.startsWith("/v1/messages")) throw new Error(`a capped run calls the model and nothing else, and this went to ${hostname}`);
  const asked = JSON.parse(await request.text()) as { max_tokens: number };
  const body = JSON.stringify({ ...asked, max_tokens: Math.min(asked.max_tokens, MOST_OUT) });
  bodies += body;
  sentThisCase += new TextEncoder().encode(body).length;
  for (let turn = 1; ; turn++) {
    await Promise.all(reading);
    const cost = cap.before(body, sentThisCase);
    requests++;
    const headers = new Headers(request.headers);
    headers.delete("content-length");
    const res = DRY ? standIn(body) : await real(new Request(request.url, { method: "POST", headers, body, signal: request.signal }));
    lastFailed = !res.ok;
    if (res.ok) {
      const [mine, theirs] = res.body!.tee();
      reading.push(new Response(mine).text().then((said) => { if (/"stop_reason":\s*"max_tokens"/.test(said)) cutOff = true; const used = tokensIn(said); if (used) cost(DRY ? 0 : costUsd(E.LIVE_MODEL, used)); }, () => undefined));
      return new Response(theirs, res);
    }
    cost(0);
    if (turn === 3 || (res.status !== 429 && res.status < 500)) return res;
    await new Promise((r) => setTimeout(r, turn * 10_000));
  }
};

/** The dry run's stand-in makes the right calls and repeats what the tools say, so it shows that our tools can answer each case. */
const month = { clientId: CLIENT_1, month: "2026-11" };
const books = (ask: string, account: string | null = null, supplier: string | null = null) => ({ name: "ask_books", input: { clientId: CLIENT_1, ask, from: "2026-11", to: "2026-11", account, supplier, compareWith: null } });
const entries = (words: string) => ({ name: "month_entries", input: { ...month, account: null, amount: null, words } });
const CALLS: Record<string, { name: string; input: object }> = {
  m01: books("spend", "62100"), m02: books("spend", "51100"), m03: books("spend", "52100"), m04: books("spend", "60600"), m05: books("spend", "60400"), m06: books("profit"), m07: books("suppliers_owed"), m08: books("spend", null, "Sample Supply Co"), m09: books("customers_owe"),
  m16: entries("118 Cedar Lane"), m17: entries("4410 Larkspur"), m18: entries("77 Quarry"), m19: entries("5530-8841"), m20: entries("Thermostats"),
};
let docSha = "";
function standIn(body: string): Response {
  const { messages } = JSON.parse(body) as { messages: Array<{ content: unknown }> };
  const said = JSON.stringify(messages);
  docSha = /sha256 ([0-9a-f]{64})/.exec(said)?.[1] ?? docSha;
  const right = asking.entry;
  const steps = right
    ? [{ name: "open_document", input: { ...month, sha256: docSha } }, { name: "propose_entries", input: { ...month, sha256: docSha, question: null, entries: [{ date: right.date, vendor: "Sample", ruleId: "C2.1", reason: "dry run", working: null, openQuestion: null, confidence: 1, lines: Object.entries(right.lines).map(([account, a]) => ({ account, side: a.startsWith("-") ? "credit" : "debit", amount: a.replace("-", "") })) }] } }]
    : [CALLS[asking.id]!];
  const last = [...said.matchAll(/"tool_use_id":"toolu_dry_(\w+)"/g)].at(-1)?.[1];
  const step = steps[steps.findIndex((s) => s.name === last) + 1];
  const results = messages.flatMap((m) => (Array.isArray(m.content) ? m.content : [])).filter((b) => (b as { type: string }).type === "tool_result");
  const told = JSON.stringify((results.at(-1) as { content?: unknown })?.content ?? "").replaceAll('\\"', "'");
  const block = step ? [{ type: "tool_use", id: `toolu_dry_${step.name}`, name: step.name, input: {} }, { type: "input_json_delta", partial_json: JSON.stringify(step.input) }] : [{ type: "text", text: "" }, { type: "text_delta", text: told }];
  const usage = { input_tokens: 1000, output_tokens: 100 };
  const events = [
    { type: "message_start", message: { id: `dry-${requests}`, type: "message", role: "assistant", model: E.LIVE_MODEL, content: [], stop_reason: null, usage } },
    { type: "content_block_start", index: 0, content_block: block[0] }, { type: "content_block_delta", index: 0, delta: block[1] }, { type: "content_block_stop", index: 0 },
    { type: "message_delta", delta: { stop_reason: step ? "tool_use" : "end_turn" }, usage: { output_tokens: 100 } }, { type: "message_stop" },
  ];
  return new Response(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(""), { headers: { "content-type": "text/event-stream" } });
}

const total = (rows: Array<{ account: string; amount: string }>) => {
  const sum: Record<string, string> = {};
  for (const l of rows) sum[l.account] = fromCents(sumCents([sum[l.account] ?? "0.00", l.amount]));
  return sum;
};
const words = (text: string) => {
  if (arm === "typed" || text === "document.pdf") return text;
  const m = masked.get(text);
  if (m === undefined) throw new Error("this message was never put through the filter: run mask.mts again");
  return m;
};

async function ask(c: Case) {
  const seed = firmSeed(FIRM_A);
  const firm = { ...seed, clients: seed.clients.map((x) => (x.clientId === CLIENT_1 ? { ...x, knownVendors: [...new Set(file.books.map((b) => b.vendor))] } : x)) };
  const w = await world();
  await w.store.seed(firm);
  const lines = file.books.flatMap((b, i) => [{ account: b.debit, amount: b.amount }, { account: b.credit, amount: `-${b.amount}` }].map((l, j) => ({ ...l, id: `B${i}-${j}`, date: b.date, memo: b.memo, vendor: b.vendor, cleared: true })));
  const sums = total(lines);
  const desk = {
    ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }),
    accounts: EDGE_CHART.map(([account, name]) => ({ account, name, balance: sums[account] ?? "0.00", currency: "USD" })),
    lines, payables: file.payables, receivables: file.receivables,
  } as unknown as DevWorld["books"];
  const worker = E.CLOSE_WORKER.get(E.CLOSE_WORKER.idFromName(`mask-${c.id}-${Date.now()}-${Math.random()}`)) as unknown as DurableObjectStub & CloseWorker;
  const loaded = await worker.setUpLive({ firm, books: desk, documents: agreeingDocuments(), linkSecret: LINK_SECRET, conversationCaller: AI, signedInReviewer: REVIEWER, prepared: [] }, E.LIVE_MODEL);
  if (!loaded.ok) throw new Error(loaded.reason);
  await worker.setClock(NOW);
  const rules = JSON.parse(E.RULE_LINES) as RuleLine[];
  await runInDurableObject(worker as DurableObjectStub, (o) => { (o as unknown as { search: () => unknown }).search = () => async (_f: string, _c: string, question: string) => searchRules(rules, question); });
  const store = memoryChannelStore();
  await store.link("telegram", "1000", { firmId: FIRM_A, userId: PREPARER.userId });
  const replies: string[] = [];
  const deps: ChannelDeps = {
    store, members: w.store, mayBring: async () => true, clientOf: async () => CLIENT_1,
    fetchMedia: async () => ({ bytes: pdfOf(c.document!), mimeType: "application/pdf" }),
    keep: (key, bytes) => worker.keepFile(key, bytes),
    transcribe: async () => "",
    chat: (caller, _desk, _conversation, input) => worker.askAs(caller, input),
    receive: (caller, clientId, doc) => worker.receiveDocument(caller, clientId, doc),
    clientDocument: clientDocumentVia(w.door),
    send: async (_c, _to, text) => void replies.push(text),
    clean: async (_use, text) => ({ ok: true, text: words(text) }),
    appOrigin: "https://ledger.test",
    now: () => SENT,
  };
  const how = await handleInbound(deps, { channel: "telegram", id: c.id, from: "1000", text: c.say, ...(c.document ? { media: { kind: "document" as const, ref: c.id, mimeType: "application/pdf", name: "document.pdf" } } : {}) });
  if (how !== "handled") throw new Error(`the message was not handled: ${how}: ${replies.join(" ")}`);
  const drafts = (await runInDurableObject(worker as DurableObjectStub, (o) => (o as unknown as { proposals(): Promise<Proposal[]> }).proposals())).map((p) => ({ date: p.entry.date, lines: total(p.entry.lines) }));
  const tools = await runInDurableObject(worker as DurableObjectStub, (_o, s) => s.storage.sql.exec<{ name: string }>("SELECT name FROM tool_calls ORDER BY seq").toArray().map((t) => t.name));
  return { reply: replies.join("\n"), drafts, tools };
}

describe(`${cases.length} messages, ${arm}, on ${E.LIVE_MODEL}${DRY ? ", dry run" : ""}`, () => {
  it("knows how the messages go in", () => expect(["typed", "masked"]).toContain(arm));
  for (const c of cases) {
    it(c.id, async () => {
      if (cap.refused()) throw new Error("not run: the cap was reached in an earlier message");
      asking = c;
      sentThisCase = 0;
      cutOff = false;
      bodies = "";
      const before = cap.spent();
      const got = await ask(c);
      await Promise.all(reading);
      if (cap.refused()) throw new Error("stopped at the cap, so this answer is not kept");
      if (cutOff || lastFailed) throw new Error("the model's answer was cut off or failed, so it is not kept");
      const sent = words(c.say);
      expect(bodies.includes(JSON.stringify(sent).slice(1, -1)), "the model was sent the words this arm says").toBe(true);
      if (sent !== c.say) expect(bodies.includes(JSON.stringify(c.say).slice(1, -1)), "the model never saw the words as typed").toBe(false);
      const outcome = judge(c, got);
      console.log(`MASKING ${JSON.stringify({ id: c.id, arm, group: c.group, changed: masked.get(c.say) !== c.say, outcome, usd: Number((cap.spent() - before).toFixed(5)), ...got })}`);
      if (DRY) expect(outcome, got.reply).toBe("right");
    }, 420_000);
  }
  afterAll(async () => {
    await Promise.all(reading);
    console.log(`MASKINGSPEND ${JSON.stringify({ arm, dry: DRY, model: E.LIVE_MODEL, requests, usd: cap.spent(), at: new Date().toISOString() })}`);
  });
});

// Assumed by Claude:
// - The clean step is given its saved result (masked.json, made by mask.mts with the real filter), because the filter's container can't run inside this test.
// - The worker's rule search is the stand-in of step 45's runs; the product searches in Postgres.
// - Every message is a conversation of its own, about November 2026.
