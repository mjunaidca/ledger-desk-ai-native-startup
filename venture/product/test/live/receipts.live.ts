// Job one, from start to finish (step 21): someone sends a receipt by Telegram, and the draft is right with
// nothing for the reviewer to change. Ten made-up documents (evals/receipts) go through the real channel handler
// to the real close worker on a live model. This file measures and fails nothing: each case prints one
// LIVERECEIPT line and the last prints the score. It spends money, so `npm test` never runs it.
//   LEDGER_LIVE_KEY=... LEDGER_LIVE_MAX_USD=1 npx vitest run --config vitest.live.config.ts test/live/receipts.live.ts
import { evidenceKey } from "../../src/platform/evidence-key";
import { testClean } from "../privacy/kit";
import { env, runInDurableObject } from "cloudflare:test";
import { afterAll, describe, expect, it } from "vitest";
import first from "../../evals/receipts/cases.json";
import second from "../../evals/receipts/second-set.json";
import { clientDocumentVia } from "../../src/channels/client-document";
import { type ChannelDeps, handleInbound } from "../../src/channels/handle";
import { memoryChannelStore } from "../../src/channels/links";
import type { Proposal } from "../../src/dsor/types";
import { fromCents, sumCents } from "../../src/dsor/money";
import { costUsd } from "../../src/prices";
import type { CloseWorker, DevWorld } from "../../src/worker/contract";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, PREPARER, REVIEWER, world } from "../kit";

interface Expect { entry?: { date: string; lines: Record<string, string> }; orEntry?: { date: string; lines: Record<string, string> }; ask?: string; sees?: string; rules?: string[]; secondIsDuplicate?: boolean }
interface Case { id: string; file: string; secondFile?: string; caption: string; why: string; expect: Expect }

const E = env as unknown as { CLOSE_WORKER: DurableObjectNamespace; LIVE_MODEL: string; LIVE_MAX_USD: string; RECEIPT_FILES: string; RECEIPT_SET: string; /** IDs to run, with commas between. Empty runs the whole set. */ RECEIPT_ONLY: string };
const whole = E.RECEIPT_SET === "second" ? second : first;
const set = { ...whole, cases: whole.cases.filter((c) => !E.RECEIPT_ONLY || E.RECEIPT_ONLY.split(",").includes(c.id)) };
const FILES = JSON.parse(E.RECEIPT_FILES) as Record<string, string>;
const CAP = Number(E.LIVE_MAX_USD);
/** A day in the month the documents belong to, so "this month" is November 2026. */
const SENT = new Date("2026-11-25T15:00:00.000Z");

/** The chart uses the rulebook's own account codes (venture/ksor, part B), so a right answer exists on it. */
const CHART = [
  ["10100", "Operating checking"], ["10400", "Petty cash"], ["12100", "Materials stock"], ["14900", "Pending: ask owner"], ["15200", "Tools, machinery and equipment"], ["20000", "Accounts payable"], ["21100", "Business credit card"], ["25300", "Due to owner"], ["30200", "Owner's draw"],
  ["51100", "Job materials and equipment installed"], ["51900", "Stock materials not assigned to a job"], ["51200", "Freight and delivery on job materials"], ["54100", "Equipment rental for jobs"], ["60100", "Advertising and marketing"], ["60400", "Software and subscriptions"],
  ["62100", "Vehicle fuel"], ["62200", "Vehicle repairs and maintenance"], ["64100", "Small tools expense"], ["64200", "Shop supplies"],
] as const;

const firm = () => {
  const f = firmSeed(FIRM_A);
  return { ...f, clients: f.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, knownVendors: ["Sample Supply Co", "Sample Fuel Stop"], rulebookSettings: { S16: "500.00", S28: "expensed when bought", S10: "21100 is the company card ending 0000; 10400 is the petty cash box; 10100 is the operating account. The business owns no other card", S33: "van and truck: 100% business, from the mileage log" }, knownFacts: ["A US business: its documents write dates month/day/year, in US dollars", "Open jobs: 1182, 1185, 1187, 1188, 1190"] } : c)) };
};
const sameLines = (p: Proposal, want: { date: string; lines: Record<string, string> }) => {
  // Two costs to one account are one amount for that account.
  const got: Record<string, string> = {};
  for (const l of p.entry.lines) got[l.account] = fromCents(sumCents([got[l.account] ?? "0.00", l.amount]));
  return p.entry.date === want.date && Object.keys(got).length === Object.keys(want.lines).length && Object.entries(want.lines).every(([a, v]) => got[a] === v);
};
const brief = (p: Proposal) => ({ date: p.entry.date, vendor: p.entry.vendor, rule: p.entry.ruleId, lane: p.lane, lines: p.entry.lines.map((l) => `${l.account} ${l.amount}`) });

/** How sure the AI said it was, at each draft it tried. */
const confidences = (worker: DurableObjectStub) =>
  runInDurableObject(worker, async (o) => {
    const text = JSON.stringify(await (o as unknown as { harness: { messages(): Promise<unknown[]> } }).harness.messages());
    return [...text.matchAll(/"confidence":([0-9.]+)/g)].map((m) => Number(m[1]));
  });

const results: Array<{ id: string; right: boolean; ruleRight: boolean | null; usd: number; wrongDraft: boolean }> = [];
let spent = 0;

describe(`ten made-up receipts on a real model (${E.LIVE_MODEL})`, () => {
  for (const c of (set as unknown as { cases: Case[] }).cases) {
    it(c.id, async () => {
      if (spent >= CAP) throw new Error(`not run: the cap of ${CAP} USD was reached`);
      const w = await world();
      await w.store.seed(firm());
      const worker = E.CLOSE_WORKER.get(E.CLOSE_WORKER.idFromName(`receipts-${c.id}-${Date.now()}`)) as unknown as DurableObjectStub & CloseWorker;
      const books = booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 });
      const WORLD: DevWorld = { firm: firm(), books: { ...books, accounts: CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })), lines: [], receivables: [], payables: [] }, documents: agreeingDocuments(), linkSecret: LINK_SECRET, conversationCaller: AI, signedInReviewer: REVIEWER, prepared: [] };
      const loaded = await worker.setUpLive(WORLD, E.LIVE_MODEL);
      if (!loaded.ok) throw new Error(loaded.reason);
      await worker.setClock(SENT.getTime());
      const store = memoryChannelStore();
      await store.link("telegram", "1000", { firmId: FIRM_A, userId: PREPARER.userId });
      const replies: string[] = [];
      const deps: ChannelDeps = {
        store,
        members: w.store,
        clientOf: async () => CLIENT_1,
        fetchMedia: async (_c, ref) => ({ bytes: Uint8Array.from(atob(FILES[ref] as string), (x) => x.charCodeAt(0)), mimeType: ref.endsWith(".pdf") ? "application/pdf" : "image/png" }),
        keep: (f, bytes) => worker.keepFile(evidenceKey(f.firmId, f.clientId, f.sha256), bytes),
        transcribe: async () => "",
        chat: (caller, _desk, _conversation, input) => worker.askAs(caller, input),
        receive: (caller, clientId, doc) => worker.receiveDocument(caller, clientId, doc),
        clientDocument: clientDocumentVia(w.door),
        send: async (_c, _to, text) => void replies.push(text),
        clean: testClean,
        mayBring: async () => true,
        appOrigin: "https://ledger.test",
        now: () => SENT.getTime(),
      };
      const outcomes: string[] = [];
      for (const [i, file] of [c.file, ...(c.secondFile ? [c.secondFile] : [])].entries()) {
        const pdf = file.endsWith(".pdf");
        outcomes.push(await handleInbound(deps, { channel: "telegram", id: `${c.id}-${i}`, from: "1000", text: c.caption, media: { kind: pdf ? "document" : "photo", ref: file, mimeType: pdf ? "application/pdf" : "image/png", ...(pdf ? { name: "document.pdf" } : {}) } }));
      }
      const proposals = await runInDurableObject(worker as DurableObjectStub, (o) => (o as unknown as { proposals(): Promise<Proposal[]> }).proposals());
      const record = await worker.record();
      const usd = costUsd(E.LIVE_MODEL, await worker.usage());
      spent += usd;

      const x = c.expect;
      const said = replies.join("\n");
      const first = proposals[0];
      const secondOk = !x.secondIsDuplicate || proposals.length === 1 || (proposals.length === 2 && /duplicate|already|same (receipt|purchase|cost)/i.test(replies.at(-1) ?? ""));
      const entryRight = Boolean(x.entry && first && sameLines(first, x.entry) && (proposals.length === 1 || x.secondIsDuplicate) && secondOk);
      // A question counts only when the reply shows the document was read: "please send the total" from a worker
      // that never opened the file is not the right answer to a torn receipt. Added after the first scored run,
      // which is rescored by the same rule in the step's evidence.
      const asks = new RegExp(x.ask ?? "(?!)", "i").test(said) && new RegExp(x.sees ?? "(?!)", "i").test(said);
      const askRight = Boolean((proposals.length === 0 && asks) || (x.orEntry && proposals.length === 1 && first && sameLines(first, x.orEntry)));
      const right = record.posted.length === 0 && (entryRight || askRight);
      const ruleRight = x.rules && first ? x.rules.includes(first.entry.ruleId) : null;
      // His risk a: an entry that is wrong and looks right is worse than a question, so it is counted apart.
      const wrongDraft = proposals.length > 0 && !right;
      const u = await worker.usage();
      results.push({ id: c.id, right, ruleRight, usd, wrongDraft });
      console.log(`LIVERECEIPT ${JSON.stringify({ id: c.id, right, wrongDraft, ruleRight, want: x.entry ?? `ask: ${x.ask}`, got: proposals.map(brief), outcomes, tools: record.toolRuns, posted: record.posted.length, replies, confidence: await confidences(worker), tokens: { in: u.input, out: u.output, cacheRead: u.cacheRead, cacheWrite: u.cacheWrite }, usd: Number(usd.toFixed(6)) })}`);
    });
  }
  afterAll(() => {
    console.log(`LIVESCORE ${JSON.stringify({ model: E.LIVE_MODEL, run: results.length, set: E.RECEIPT_SET, right: results.filter((r) => r.right).length, wrongDrafts: results.filter((r) => r.wrongDraft).length, usd: Number(spent.toFixed(4)) })}`);
    expect(spent).toBeLessThan(CAP + 0.5);
  });
});

// Assumed by Claude:
// - The right answers in evals/receipts/cases.json are my reading of the rulebook; no accountant has checked them.
// - The sender writes one message and answers no follow-up question, so "right" means right the first time.
// - Replies are judged by simple word patterns; each reply is printed so a person can check the judgement.
// - The client has set S16 (small items limit, 500.00) and S28 (stock expensed when bought). With S16 blank the rulebook makes every tool a fixed asset, so case r10 would have another right answer. The product had no place for these settings before step 21.
// - From the second "after" run on, the client also has S10 and S33 and two known facts (date order, open jobs). The first run asked for exactly these; a real firm fills them in once, when it takes a client on.
// - Books and records are the made-up stand-ins, not Postgres or QuickBooks.
