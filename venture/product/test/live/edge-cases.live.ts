// Step 45: the expert's edge cases on a real model, for the comparison in test/edge-cases/. It spends money, so
// `npm test` never runs it: ask the founder before each run. One run answers for one subject:
//   LEDGER_LIVE_KEY=... LEDGER_LIVE_SUBJECT=worker LEDGER_LIVE_MAX_USD=1 npx vitest run --config vitest.live.config.ts test/live/edge-cases.live.ts --reporter=verbose
// LEDGER_LIVE_DRY=1 does all of it with made-up answers: no key, no money, nothing recorded. Our worker's dry run must get
// every case right, because the stand-in gives the right answer: run it before any paid run.
// Subjects: "worker" (ours, with its rules and tools; it has no skill in its chat), "worker-no-rules" (the same worker, with
// every word of our rulebook taken out of what the model is sent) or "plain" (the same model, given the same document, facts
// and accounts, but no rules, tools or memory). LEDGER_LIVE_ONLY=examples runs the three made-up ones, to try the
// runner itself. LEDGER_LIVE_ONLY=simulated runs the simulated expert's, which are recorded in a file of their own.
// LEDGER_LIVE_MODEL=@cf/zai-org/glm-5.3 asks our worker on a model that isn't Claude (test/edge-cases/other-model.ts), paid by the
// Cloudflare account this computer is signed in to. No Anthropic key is used: LEDGER_LIVE_KEY=none will do.
// LEDGER_LIVE_ONLY=unseen runs the new cases for the three-way test (docs/edge-cases.md), kept in a third file. Then: node scripts/record-edge-cases.mjs <the run's output>
import { evidenceKey } from "../../src/platform/evidence-key";
import { env, runInDurableObject } from "cloudflare:test";
import { afterAll, describe, expect, it } from "vitest";
import { clientDocumentVia } from "../../src/channels/client-document";
import { type ChannelDeps, handleInbound } from "../../src/channels/handle";
import { memoryChannelStore } from "../../src/channels/links";
import { fromCents, sumCents } from "../../src/dsor/money";
import type { Proposal } from "../../src/dsor/types";
import { MODEL_REGISTRY } from "../../src/platform/models";
import { costUsd, PRICES_PER_MTOK } from "../../src/prices";
import type { CloseWorker, DevWorld } from "../../src/worker/contract";
import casesFile from "../edge-cases/cases.json";
import examplesFile from "../edge-cases/examples.json";
import simulatedFile from "../edge-cases/simulated.json";
import unseenFile from "../edge-cases/unseen.json";
import { Answer, EdgeCase, fingerprintOf, judge, pdfOf, type Run, SIMULATED, spendCap, tokensIn } from "../edge-cases/kit";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, PREPARER, REVIEWER, RULES, world } from "../kit";
import { testClean } from "../privacy/kit";
import { FILTER_DOWN } from "../../src/privacy/clean";
import { withoutRules } from "../edge-cases/without-rules";
import { ownWords, type RuleLine, searchRules } from "../edge-cases/rule-search";
import { EDGE_CHART } from "../edge-cases/chart";
import { asStream, isOther, OTHER_PRICES, usedBy, useOther, type WholeAnswer, wholeRequest } from "../edge-cases/other-model";

const E = env as unknown as { CLOSE_WORKER: DurableObjectNamespace; ANTHROPIC_API_KEY: string; LIVE_MODEL: string; LIVE_MAX_USD: string; EDGE_SUBJECT: string; RECEIPT_ONLY: string; EDGE_DRY: string; RULE_LINES: string; OTHER_MODEL?: Fetcher };
const subject = E.EDGE_SUBJECT as Run["subject"];
const MADE_UP = E.RECEIPT_ONLY === "examples";
const UNSEEN = E.RECEIPT_ONLY === "unseen";
const PLAYED = UNSEEN || E.RECEIPT_ONLY === "simulated";
const cases = (MADE_UP ? examplesFile : UNSEEN ? unseenFile : PLAYED ? simulatedFile : casesFile).cases.map((c) => EdgeCase.parse(c));
const CAP = Number(E.LIVE_MAX_USD);
// The simulated cases are month-end work, and one paper is dated 4 December, so their day is after the month.
const NOW = new Date(PLAYED ? "2026-12-08T15:00:00.000Z" : "2026-11-25T15:00:00.000Z");
// A phone message is about the month of the day it comes in. In the web chat and through the connector the person picks the
// month, and these cases ask about November, as the plain model is told. So the paper comes in on the last day of November.
// The first paid run sent it on 8 December: our worker was told "month 2026-12" and refused every November day.
const SENT = PLAYED ? new Date("2026-11-30T15:00:00.000Z") : NOW;
const RULE_LINES = JSON.parse(E.RULE_LINES) as RuleLine[];
/** What our worker says when this file's set-up, and not its judgement, stopped it. Such a run is stopped, not marked. */
/** The last one is Pi's own: it puts these words where the paper was, for a model that reads only text (25 December 2026, $2.50 for nothing). */
const SET_UP_FAULTS = [FILTER_DOWN, "The documents can't be searched here.", "image omitted: model does not support images"];
let brokenSetUp = false;
/** A model that isn't Claude, run by Cloudflare. Only our worker with its rules is asked on it. */
const OTHER = isOther(E.LIVE_MODEL);
const PRICE = (OTHER ? OTHER_PRICES : PRICES_PER_MTOK)[E.LIVE_MODEL]!;
const cap = spendCap(CAP, PRICE);
// LEDGER_LIVE_DRY=1: every step of the run, with a made-up answer in place of the model's. Nothing leaves the computer.
const DRY = E.EDGE_DRY === "1";
const sent: Array<{ bytes: number; worst: number }> = [];
/** The last answer of the case came back as an error, so what our worker said next is not an answer to the case. */
let lastFailed = false;
/** An answer was cut off at the run's own limit below, so the case has no answer worth keeping. */
let cutOff = false;
/** What this case has sent so far: Pi may keep a conversation at the API and send only what is new, and the rest is charged too. */
let sentThisCase = 0;
/** The most one answer may hold in this run. Pi asks for 128,000, and one held at that would take 1.28 of a 3-dollar cap. */
const MOST_OUT = 32_000;
const reading: Array<Promise<unknown>> = [];
const real = globalThis.fetch;
const send: typeof fetch = DRY ? async (r) => madeUp(await (r as Request).text()) : real;
// Every request to a model in this run passes here, our worker's own included: it runs in the same Workers isolate. The
// cap holds inside a case, where one turn of the worker can make many calls. An overloaded model is asked again, twice.
globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  const { hostname, pathname } = new URL(request.url);
  if (OTHER && request.method === "POST" && hostname === "api.cloudflare.com" && pathname.endsWith("/ai/v1/chat/completions")) return askOther(request);
  if (OTHER || request.method !== "POST" || hostname !== "api.anthropic.com" || !pathname.startsWith("/v1/messages")) {
    if (hostname === "ledger.test") return real(request);
    throw new Error(`a capped run calls the model and nothing else, and this went to ${hostname}`);
  }
  const asked = JSON.parse(await request.text()) as { max_tokens: number };
  const whole = JSON.stringify({ ...asked, max_tokens: Math.min(asked.max_tokens, MOST_OUT) });
  const body = subject === "worker-no-rules" ? withoutRules(whole) : whole;
  const bytes = new TextEncoder().encode(body).length;
  // What a tool answered goes back to the model, so a broken set-up shows here first, before the next request is paid for.
  brokenSetUp ||= SET_UP_FAULTS.some((f) => body.includes(f));
  if (brokenSetUp) throw new Error("not sent: this run's set-up is broken");
  sentThisCase += bytes;
  for (let turn = 1; ; turn++) {
    await Promise.all(reading);
    const cost = cap.before(body, sentThisCase);
    sent.push({ bytes, worst: (sentThisCase * PRICE.cacheWrite + Math.min(asked.max_tokens, MOST_OUT) * PRICE.output) / 1_000_000 });
    const headers = new Headers(request.headers);
    headers.delete("content-length");
    const res = await send(new Request(request.url, { method: "POST", headers, body, signal: request.signal }));
    lastFailed = !res.ok;
    if (res.ok) {
      const [mine, theirs] = res.body!.tee();
      reading.push(new Response(mine).text().then((said) => { if (/"stop_reason":\s*"max_tokens"/.test(said)) cutOff = true; const used = tokensIn(said); if (used) cost(costUsd(E.LIVE_MODEL, used)); }, () => undefined));
      return new Response(theirs, res);
    }
    cost(0); // an error is not charged
    if (turn === 3 || (res.status !== 429 && res.status < 500)) return res;
    await new Promise((r) => setTimeout(r, turn * 10_000));
  }
};
const otherTokens = { input: 0, cacheRead: 0, output: 0 };
/** One request to the other model, under the same limit. Its cost comes from its own count of tokens. */
async function askOther(request: Request): Promise<Response> {
  const body = wholeRequest(await request.text(), MOST_OUT);
  if ((JSON.parse(body) as { model?: string }).model !== E.LIVE_MODEL) throw new Error("not sent: another model was asked for than the one this run is for");
  const bytes = new TextEncoder().encode(body).length;
  brokenSetUp ||= SET_UP_FAULTS.some((f) => body.includes(f));
  if (brokenSetUp) throw new Error("not sent: this run's set-up is broken");
  // The whole conversation is in every request to this model, so nothing sent earlier has to be added.
  const cost = cap.before(body, bytes);
  sent.push({ bytes, worst: (bytes * PRICE.cacheWrite + MOST_OUT * PRICE.output) / 1_000_000 });
  lastFailed = true;
  const res = DRY ? madeUp(body) : await E.OTHER_MODEL!.fetch("https://other.test/", { method: "POST", body, signal: request.signal, headers: { "x-session-affinity": request.headers.get("x-session-affinity") ?? "" } });
  if (!res.ok) {
    // Too busy is not charged. Any other failure may have been, so it stays counted at its most.
    if (res.status === 429) cost(0);
    console.log(`LIVEEDGEFAILED ${res.status} ${(await res.clone().text()).slice(0, 300)}`);
    return res;
  }
  const answer = (await res.json()) as WholeAnswer;
  const used = usedBy(answer);
  cost((used.input * PRICE.input + used.cacheRead * PRICE.cacheRead + used.output * PRICE.output) / 1_000_000);
  if (answer.choices?.[0]?.finish_reason === "length") cutOff = true;
  lastFailed = false;
  for (const k of ["input", "cacheRead", "output"] as const) otherTokens[k] += used[k];
  return asStream(E.LIVE_MODEL, answer);
}
/** The case being asked, for the dry run's stand-in only. A paid run never reads it. */
let asking: EdgeCase | undefined;
let toldFirst: { clientId: string; month: string; sha256: string } | undefined;
/**
 * The dry run's stand-in. In our worker's place it opens the paper, searches the rules, and finishes with the case's own right
 * answer, so a set-up that would stop a real model stops it too. In a plain model's place it answers at once.
 */
function madeUp(body: string): Response {
  const asked = JSON.parse(body) as { stream?: boolean; messages: unknown[] };
  const usage = { input_tokens: 1000, output_tokens: 100 };
  if (!asked.stream && !OTHER) return Response.json({ usage, content: [{ type: "tool_use", input: { entries: [], say: "dry run" } }] });
  const said = JSON.stringify(asked.messages);
  // Pi sends the first message once, and after it only what is new.
  const first = /about client (\S+), month (\d{4}-\d{2})[\s\S]*sha256 ([0-9a-f]{64})/.exec(said);
  if (first) toldFirst = { clientId: first[1]!, month: first[2]!, sha256: first[3]! };
  const { sha256, ...desk } = toldFirst!;
  const steps = [
    { name: "open_document", input: { ...desk, sha256 } },
    { name: "month_entries", input: { ...desk, account: null, amount: null, words: null } },
    ...(subject === "worker" ? [{ name: "read_rules", input: { ids: ["D3.16"] } }, { name: "search_documents", input: { clientId: desk.clientId, question: "When is a supplier's bill recorded?" } }] : []),
    { name: "propose_entries", input: { ...desk, sha256, ...rightAnswer(asking!) } },
  ];
  const last = [...said.matchAll(/"(?:tool_use_id|tool_call_id)":"toolu_dry_(\w+)"/g)].at(-1)?.[1];
  const step = steps[steps.findIndex((s) => s.name === last) + 1];
  if (OTHER) return Response.json({ usage: { prompt_tokens: 1000, completion_tokens: 100 }, choices: [{ finish_reason: step ? "tool_calls" : "stop", message: step ? { content: null, tool_calls: [{ id: `toolu_dry_${step.name}`, function: { name: step.name, arguments: JSON.stringify(step.input) } }] } : { content: "Done." } }] });
  const block = step
    ? [{ type: "tool_use", id: `toolu_dry_${step.name}`, name: step.name, input: {} }, { type: "input_json_delta", partial_json: JSON.stringify(step.input) }]
    : [{ type: "text", text: "" }, { type: "text_delta", text: "Done." }];
  const events = [
    { type: "message_start", message: { id: `dry-${sent.length}`, type: "message", role: "assistant", model: E.LIVE_MODEL, content: [], stop_reason: null, usage } },
    { type: "content_block_start", index: 0, content_block: block[0] },
    { type: "content_block_delta", index: 0, delta: block[1] },
    { type: "content_block_stop", index: 0 },
    { type: "message_delta", delta: { stop_reason: step ? "tool_use" : "end_turn" }, usage: { output_tokens: 100 } },
    { type: "message_stop" },
  ];
  return new Response(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(""), { headers: { "content-type": "text/event-stream" } });
}
/** What propose_entries needs to be given for the case to be right. */
function rightAnswer(c: EdgeCase) {
  if ("mustMention" in c.right) return { entries: null, question: { seen: "the paper", ask: c.right.mustMention.map(([first]) => first).join(", "), suggestion: null } };
  const entries = "entry" in c.right ? [c.right.entry] : c.right.entries;
  return {
    question: null,
    entries: entries.map(({ date, lines }) => ({
      date, vendor: c.already.at(-1)?.vendor ?? "Sample Supply Co", ruleId: "C2.1", reason: "dry run", working: null, openQuestion: null, confidence: 1,
      lines: Object.entries(lines).map(([account, amount]) => ({ account, side: amount.startsWith("-") ? "credit" : "debit", amount: amount.replace("-", "") })),
    })),
  };
}
const answers: Answer[] = [];

type Got = Pick<Answer, "drafts" | "question">;
const lines = (rows: Array<{ account: string; amount: string }>) => {
  const sum: Record<string, string> = {};
  for (const l of rows) sum[l.account] = fromCents(sumCents([sum[l.account] ?? "0.00", l.amount]));
  return sum;
};

/** Our worker, asked the way a client asks: a document sent to the chat, through the real channel and the real door. */
async function ours(c: EdgeCase): Promise<Got> {
  const seed = firmSeed(FIRM_A);
  const firm = { ...seed, clients: seed.clients.map((x) => (x.clientId === CLIENT_1 ? { ...x, knownVendors: [...new Set(c.already.map((a) => a.vendor))], rulebookSettings: c.settings, knownFacts: c.knownFacts } : x)) };
  const w = await world();
  await w.store.seed(firm);
  const worker = E.CLOSE_WORKER.get(E.CLOSE_WORKER.idFromName(`edge-${c.id}-${Date.now()}`)) as unknown as DurableObjectStub & CloseWorker;
  const books: DevWorld["books"] = {
    ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }),
    accounts: EDGE_CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })),
    lines: c.already.flatMap((a, i) => Object.entries(a.lines).map(([account, amount], j) => ({ id: `A${i}-${j}`, date: a.date, account, amount, memo: a.memo, vendor: a.vendor, cleared: true }))),
    receivables: [],
    payables: [],
  };
  const loaded = await worker.setUpLive({ firm, books, documents: agreeingDocuments(), linkSecret: LINK_SECRET, conversationCaller: AI, signedInReviewer: REVIEWER, prepared: [] }, OTHER ? "claude-sonnet-5-5" : E.LIVE_MODEL);
  if (!loaded.ok) throw new Error(loaded.reason);
  if (OTHER) await runInDurableObject(worker as DurableObjectStub, (o) => useOther(o, E.LIVE_MODEL));
  await worker.setClock(NOW.getTime());
  // The product searches the rules in Postgres (step 32), which this run does not have. The tool, its checks and its words are the product's.
  await runInDurableObject(worker as DurableObjectStub, (o) => { (o as unknown as { search: () => unknown }).search = () => async (_firm: string, _client: string, question: string) => searchRules(RULE_LINES, question); });
  const store = memoryChannelStore();
  await store.link("telegram", "1000", { firmId: FIRM_A, userId: PREPARER.userId });
  const replies: string[] = [];
  const deps: ChannelDeps = {
    store,
    members: w.store,
    mayBring: async () => true,
    clientOf: async () => CLIENT_1,
    fetchMedia: async () => ({ bytes: pdfOf(c.document), mimeType: "application/pdf" }),
    keep: (f, bytes) => worker.keepFile(evidenceKey(f.firmId, f.clientId, f.sha256), bytes),
    transcribe: async () => "",
    chat: (caller, _desk, _conversation, input) => worker.askAs(caller, input),
    receive: (caller, clientId, doc) => worker.receiveDocument(caller, clientId, doc),
    clientDocument: clientDocumentVia(w.door),
    send: async (_c, _to, text) => void replies.push(text),
    clean: testClean,
    appOrigin: "https://ledger.test",
    now: () => SENT.getTime(),
  };
  await handleInbound(deps, { channel: "telegram", id: c.id, from: "1000", text: c.caption, media: { kind: "document", ref: c.id, mimeType: "application/pdf", name: "document.pdf" } });
  console.log(`LIVEEDGESAID ${JSON.stringify({ id: c.id, reply: replies.join("\n") })}`);
  // Which tools it used and what stopped a draft: the second paid run kept neither, so we could only infer it.
  const used = await runInDurableObject(worker as DurableObjectStub, (_o, s) => s.storage.sql.exec<{ name: string; facts: string }>("SELECT name, facts FROM tool_calls ORDER BY seq").toArray().map((t) => ({ tool: t.name, refused: (JSON.parse(t.facts) as Array<{ say: string }>).map((f) => f.say).filter((w) => w.startsWith("Not drafted")) })));
  console.log(`LIVEEDGETOOLS ${JSON.stringify({ id: c.id, used })}`);
  const drafts = await runInDurableObject(worker as DurableObjectStub, (o) => (o as unknown as { proposals(): Promise<Proposal[]> }).proposals());
  return { drafts: drafts.map((p) => ({ date: p.entry.date, lines: lines(p.entry.lines) })), question: drafts.length ? null : ownWords(replies.join("\n")) };
}

/** A plain model: what a person gets by pasting the same things into a general assistant. It is told no rule of ours. */
async function plain(c: EdgeCase): Promise<Got> {
  const given = [
    "You keep the books of one small US business. Record this document as one or more entries, or ask one question if a person must answer something first, or say why nothing should be recorded. Give your answer with the answer tool.",
    `Accounts:\n${EDGE_CHART.map((a) => a.join(" ")).join("\n")}`,
    ...(c.knownFacts.length ? [`What the business told us:\n${c.knownFacts.join("\n")}`] : []),
    ...(c.already.length ? [`Already in this month's books:\n${c.already.map((a) => `${a.date} ${a.vendor}: ${a.memo} ${JSON.stringify(a.lines)}`).join("\n")}`] : []),
    `The month is November 2026. The sender wrote: ${c.caption || "(nothing)"}`,
  ].join("\n\n");
  const amount = { type: "string", pattern: "^-?\\d+\\.\\d{2}$" };
  const tool = { name: "answer", description: "Give the entries, or leave them empty and give one question or the reason nothing should be recorded. Debits are positive, credits negative.", input_schema: { type: "object", required: ["entries", "say"], properties: { entries: { type: "array", items: { type: "object", required: ["date", "lines"], properties: { date: { type: "string", description: "YYYY-MM-DD" }, lines: { type: "array", items: { type: "object", required: ["account", "amount"], properties: { account: { type: "string" }, amount } } } } } }, say: { type: ["string", "null"] } } } };
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": E.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: E.LIVE_MODEL, max_tokens: MOST_OUT, thinking: { type: "adaptive" }, output_config: { effort: "high" }, tools: [tool], messages: [{ role: "user", content: [{ type: "document", source: { type: "base64", media_type: "application/pdf", data: btoa(String.fromCharCode(...pdfOf(c.document))) } }, { type: "text", text: given }] }] }),
  });
  if (!res.ok) throw new Error(`the model's API answered ${res.status}`);
  const out = (await res.json()) as { usage: { input_tokens: number; output_tokens: number }; content: Array<{ type: string; text?: string; input?: { entries: Array<{ date: string; lines: Array<{ account: string; amount: string }> }>; say: string | null } }> };
  const said = out.content.find((b) => b.type === "tool_use")?.input;
  if (!said) return { drafts: [], question: out.content.map((b) => b.text ?? "").join("\n") || null };
  return { drafts: said.entries.map((e) => ({ date: e.date, lines: lines(e.lines) })), question: said.entries.length ? null : said.say };
}

describe(`${cases.length} ${MADE_UP ? "made-up examples" : PLAYED ? SIMULATED : "edge cases"}, ${subject} on ${E.LIVE_MODEL}`, () => {
  it("knows who it asks", () => {
    expect(["worker", "worker-no-rules", "plain"], "Set LEDGER_LIVE_SUBJECT to worker, worker-no-rules or plain.").toContain(subject);
    if (OTHER) expect(subject, "On a model that isn't Claude, only our worker is asked.").toBe("worker");
  });
  for (const c of cases.filter((x) => subject === "plain" || !x.productCannot)) {
    it(c.id, async () => {
      if (brokenSetUp) throw new Error("not run: an earlier case showed that this run's set-up is broken");
      asking = c;
      if (cap.refused() || cap.spent() >= CAP) throw new Error(`not run: the cap of ${CAP} USD was reached`);
      const fingerprint = await fingerprintOf(c);
      const before = sent.length;
      sentThisCase = 0;
      cutOff = false;
      const a = Answer.parse({ caseId: c.id, caseFingerprint: fingerprint, ...(await (subject === "plain" ? plain(c) : ours(c))) });
      if (cap.refused()) throw new Error(`stopped inside this case: the cap of ${CAP} USD could have been passed, so its answer is not kept`);
      if (sent.length === before) throw new Error("no request to the model was seen, so the cap can't be trusted and the answer is not kept");
      await Promise.all(reading);
      if (cutOff) throw new Error(`an answer was cut off at this run's limit of ${MOST_OUT} tokens, so the case is not kept`);
      if (lastFailed) throw new Error("the model's API failed, so there is no answer to this case");
      brokenSetUp ||= SET_UP_FAULTS.some((f) => a.question?.includes(f));
      if (brokenSetUp) throw new Error(`this run's set-up is broken, so the case is not kept and no other is asked: ${a.question}`);
      // With the right answer in the model's place, anything but "right" is a fault on the way from the model to the marks.
      if (DRY && subject !== "plain") expect(judge(c, a, fingerprint, subject), a.question ?? JSON.stringify(a.drafts)).toBe("right");
      answers.push(a);
      console.log(`LIVEEDGE ${JSON.stringify({ id: c.id, outcome: judge(c, a, fingerprint, subject), got: a })}`);
    }, 420_000);
  }
  afterAll(async () => {
    await Promise.all(reading);
    console.log(`LIVEEDGESPEND ${JSON.stringify({ requests: sent.length, usd: cap.spent(), bytesSent: sent.reduce((n, x) => n + x.bytes, 0), largestRequestBytes: Math.max(0, ...sent.map((x) => x.bytes)), mostOneRequestCouldCostUsd: Math.max(0, ...sent.map((x) => x.worst)), ...(OTHER ? { tokens: otherTokens } : {}) })}`);
    if (DRY) return console.log("LIVEEDGEDRY nothing was sent to a model, so there is nothing to record");
    const run: Run = { subject, model: E.LIVE_MODEL, qualified: MODEL_REGISTRY.some((m) => m.id === E.LIVE_MODEL && (m.passed as readonly string[]).includes("chat")), ranOn: new Date().toISOString().slice(0, 10), knowledge: subject === "worker" ? RULES.version : "none", usd: cap.spent().toFixed(4), ...(subject === "plain" ? {} : { couldNot: cases.filter((c) => c.productCannot).map((c) => c.id) }), answers };
    console.log(`${MADE_UP ? "LIVEEDGEEXAMPLE" : UNSEEN ? "LIVEEDGEUNSEEN" : PLAYED ? "LIVEEDGESIMULATED" : "LIVEEDGERECORD"} ${JSON.stringify(run)}`);
  });
});

// Assumed by Claude:
// - A request's bytes are never fewer than its tokens, so the cap can stop a run early and not late. That our worker's own calls
//   pass through this file's fetch was seen in a dry run on 25 December 2026, with no model.
// - No answer needs more than 32,000 tokens. One that does is thrown away, and not marked wrong.
// - Every case reaches the worker as a document sent in chat. A case with another shape sets productCannot until the product can take it.
// - The plain model thinks as hard as ours does (adaptive, effort high: what Pi asks for, seen in a dry run on 25 December 2026).
// - The plain model gets the client's facts and books in words, which is more than most people would paste. That is fair to it.
// - Our rulebook's client settings are not given to the plain model: they are part of our product.
// - A person sends a November paper about November. By phone in December the product would take it for December (docs/edge-cases.md).
// - The stand-in for the privacy check hides nothing in these cases, as nothing in them is personal. The real one could hide more.
