// Step 45 (the founder's pick, 25 December 2026): what our own chat's worker uses to do the accounting itself. It reads the
// month's booked entries and any approved rule, and proposes any entry a document calls for. The connector doesn't have
// these: other AI apps keep draft_entry, whose words and schema don't change.
import { z } from "zod";
import { type EntriesAsked, monthEntries } from "../books/month-entries";
import { correctEntry } from "../draft/correct";
import { proposeEntries } from "../draft/propose";
import { CORRECTIONS_OFF } from "../dsor/correction";
import { describeDuplicates } from "../dsor/duplicates";
import { admittedRules, documentOf } from "../rules/admitted";
import { ALL_RULES } from "../rules/all-rules.generated";
import { REFUSE_ALL } from "../privacy/clean";
import { documentReporter, toldMonth } from "./drafting";
import { keepQuestion, Question } from "./question";
import type { LedgerLine } from "../dsor/types";
import type { ToolContext, ToolDef, ToolResult } from "./index";

const MonthInput = z.object({
  clientId: z.string().min(1).describe("The client's ID, as the firm assigned it"),
  month: z.string().regex(/^\d{4}-\d{2}$/).describe("Calendar month as YYYY-MM"),
});
const none = z.string().trim().min(1).nullable();

const EntriesInput = MonthInput.extend({
  account: none.describe("Only entries with a line in this account. Null for any"),
  amount: z.string().regex(/^\d+\.\d{2}$/).nullable().describe("Only entries with a line of this amount, without a sign. Null for any"),
  words: none.describe("Only entries whose name or memo has all these words. Null for any"),
});
export const monthEntriesTool: ToolDef<typeof EntriesInput> = {
  name: "month_entries",
  description:
    "The entries already in this client's books for the month: each one's ID, date, name, memo and every line. Look here before you draft anything a document might correct, complete, reverse or repeat: a statement, a notice, a refund, a payment of a bill, a schedule, a report. Give null for all three filters to see the whole month.",
  input: EntriesInput,
  readOnly: true,
  async run(ctx, args) {
    const r = await monthEntries(ctx.door, ctx.caller, args satisfies EntriesAsked);
    return r.ok ? { text: r.text, facts: [] } : { text: `Not read: ${r.say}`, facts: [{ kind: "refused", say: r.say, unlessLater: true }] };
  },
};

const RulesInput = z.object({ ids: z.array(z.string().min(1).max(12)).min(1).max(8).describe("The rules to read, by ID, such as C2.5") });
export const readRulesTool: ToolDef<typeof RulesInput> = {
  name: "read_rules",
  description: `The full words of our approved rules, by ID. open_document gives you only the rules for a purchase; read the others here before you decide anything else. The rules: ${ALL_RULES.rules.map((r) => `${r.id} ${r.title}`).join("; ")}.`,
  input: RulesInput,
  readOnly: true,
  async run(_ctx, args) {
    const found = [...new Set(args.ids.map((id) => id.trim().toUpperCase()))].map((id) => {
      const rule = ALL_RULES.rules.find((r) => r.id === id) ?? ALL_RULES.rules.find((r) => r.id === documentOf(id));
      return rule ? `Rule ${rule.id}, ${rule.title}\n${rule.text}` : `There is no approved rule ${id}.`;
    });
    return { text: [...new Set(found)].join("\n\n"), facts: [] };
  },
};

const Amount = z.string().regex(/^\d+\.\d{2}$/);
const ProposeInput = MonthInput.extend({
  sha256: z.string().regex(/^[0-9a-f]{64}$/).nullable().describe("The document's sha256, exactly as the message gives it. Never ask a person for it"),
  corrects: z.string().min(1).max(200).nullable().optional().describe("Leave null. Moving a booked entry without a document is switched off"),
  entries: z
    .array(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        vendor: z.string().trim().min(1).max(100).nullable().describe("The supplier, customer or other party the entry is with. Null when there is none, such as depreciation"),
        lines: z.array(z.object({ account: z.string().min(1), side: z.enum(["debit", "credit"]), amount: Amount.describe("Exact, more than zero, without a sign") })).min(2).max(40).describe("Every line. Debits equal credits"),
        ruleId: z.string().min(1).describe("The approved rule the entry follows, such as C5.1"),
        reason: z.string().trim().min(1).max(300).describe("Why, in one or two short sentences the reviewer can check against the document"),
        working: z.string().trim().max(800).nullable().describe("How you got the figures, when the document doesn't print them: each step with its numbers. Null when every figure is printed"),
        openQuestion: z.string().trim().max(200).nullable().describe("A question the rule says to ask while the entry goes ahead. Otherwise null"),
        confidence: z.number().min(0).max(1).describe("How sure you are that the whole entry is right (rulebook A2.6). Be honest: the reviewer sees it when it is low, and the entry is still drafted"),
      }),
    )
    .min(1)
    .max(10)
    .nullable(),
  question: Question.nullable(),
  alreadyBooked: z
    .object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), amount: Amount.describe("The amount of one of its lines, without a sign") })
    .nullable()
    .optional()
    .describe("Only when month_entries shows that this same document is already booked in full, so there is nothing to draft and nothing to ask: the booked entry's date and amount. It closes the document without asking anyone, and the reviewer is told. Otherwise null"),
});
/**
 * A paper that is already in the books is closed without a question to anyone (28 December 2026). The AI says which entry;
 * our code looks it up in the client's books, and the reviewer sees it on the signing page and in what_needs_me.
 */
async function closeBooked(ctx: ToolContext, on: { clientId: string; month: string; sha256: string }, booked: { date: string; amount: string }, notDrafted: (why: string) => ToolResult): Promise<ToolResult> {
  const read = await ctx.door.read(ctx.caller, { clientId: on.clientId, month: on.month, what: "ledger_lines" });
  if (!read.ok) return notDrafted(read.message);
  if (!(await ctx.store.receivedDocument(ctx.caller.firmId, on.clientId, on.sha256))) return notDrafted("No document with that fingerprint was received for this client.");
  const line = (read.value.data as LedgerLine[]).find((l) => l.date === booked.date && l.amount.replace(/^-/, "") === booked.amount);
  if (!line) return notDrafted(`No entry of ${booked.date} for ${booked.amount} is in the books of ${on.month}, so the document was not closed. Look again with month_entries; if it isn't booked, draft it or ask.`);
  const used = (await ctx.store.documentBySha(ctx.caller.firmId, on.clientId, on.sha256))?.usedBy;
  if (used) return notDrafted(`This document already has an entry of its own (${used}), so there is nothing to close.`);
  const ask = `A paper was closed with no new entry: our AI says it is already booked, as the entry of ${booked.date} for ${booked.amount}. Check it if you expected another entry.`;
  const at = ctx.now().toISOString();
  const kept = await ctx.store.saveQuestion(ctx.caller.firmId, { clientId: on.clientId, month: on.month, sha256: on.sha256, ask, seen: `Entry of ${booked.date} for ${booked.amount}`, suggestion: null, askedBy: ctx.caller.userId, at });
  // If this second write fails, the paper stays an open question: the reviewer answers for it, and nothing is lost.
  await ctx.store.answerQuestion(ctx.caller.firmId, kept.id, { text: "Already in the books: nothing to book.", by: ctx.caller.userId, at, nothingToBook: true });
  const say = `Nothing to record: this paper is already in the books, as the entry of ${booked.date} for ${booked.amount}. It is closed, and the reviewer sees that before signing.`;
  return { text: say, facts: [{ kind: "note", say }] };
}

const OFF = " A booked entry is moved only when a document shows the right account: a person's request alone can't be filed, so leave corrects null.";
const ON =
  " When a person at the firm asks you to move a booked cost to another cost account and sent no document, give that entry's ID in corrects and one entry that moves the amount: same day, rule D3.16. The first call files nothing: our code asks the person whether they want exactly that move. When their next message is yes, make the same call again, and it goes to the reviewer, who is told that no paper shows the change. Never use it for a move that you think of yourself.";
export const proposeEntriesTool: ToolDef<typeof ProposeInput> = {
  name: "propose_entries",
  description:
    "Finish a document: give either its entries or one question, never both; or alreadyBooked alone when the books already have it. You do the accounting. Any balanced entry is allowed: a purchase, a sale, a payment, a refund, a loan, payroll, an accrual, a correction of something booked wrongly, with as many debits and credits as it takes. Give every entry the document calls for in one call, because a document is finished once. To correct a booked entry, give the entry that moves the books from what they say to what they should say. Each one waits for the firm's reviewer, who sees your reason and working, so don't ask a person to confirm what the document, the books or the rules already show. A booked entry is moved only when a document shows the right account: a person's request alone can't be filed, so leave corrects null. Give a question only when a fact is missing that a person must supply, or when nothing should be recorded, and then say why. It refuses only what can't be an entry: lines that don't balance, an account the client doesn't have, a day outside the month, a rule that doesn't exist, or a document already finished.",
  input: ProposeInput,
  readOnly: false,
  async run(ctx, args) {
    const notDrafted = (why: string): ToolResult => ({ text: `Not drafted: ${why}`, facts: [{ kind: "question", say: `Not drafted: ${why}`, unlessLater: true }] });
    const { entries, question, alreadyBooked } = args;
    if (alreadyBooked) return entries || question || args.corrects || !args.sha256 ? notDrafted("alreadyBooked goes with the document's sha256 and nothing else.") : closeBooked(ctx, { ...args, sha256: args.sha256 }, alreadyBooked, notDrafted);
    if (entries && question) return notDrafted("give either entries or a question, and leave the other null.");
    if (args.sha256 && args.corrects) return notDrafted("give one of the two, not both: the document's sha256, or the booked entry it corrects.");
    if (question) return args.sha256 ? keepQuestion(ctx, { ...args, sha256: args.sha256 }, question, notDrafted) : { text: "Nothing was drafted. There is no document to keep a question with, so ask it in your reply, in plain words.", facts: [] };
    if (!entries) return notDrafted("give the entries or a question.");
    const rules = admittedRules();
    const deps = { door: ctx.door, store: ctx.store, rulebookVersion: ctx.rulebookVersion, isAdmitted: (id: string) => rules.admitted.has(documentOf(id)) };
    const on = { clientId: args.clientId, month: args.month, attemptId: ctx.attempt.id };
    let r: Awaited<ReturnType<typeof proposeEntries>>;
    if (args.sha256) {
      const reportedBy = await documentReporter(ctx, args.clientId, args.sha256);
      r = await proposeEntries(deps, ctx.caller, { ...on, sha256: args.sha256, entries, ...(reportedBy ? { reportedBy } : {}) });
    } else {
      if (args.corrects && !ctx.move) return notDrafted(CORRECTIONS_OFF);
      if (!args.corrects) return notDrafted("an entry needs the document it rests on, or the booked entry it corrects.");
      if (entries.length !== 1) return notDrafted("one entry corrects one booked entry. Give each correction in a call of its own.");
      // The person and their words come from the session and our own record of the chat, never from this tool's input.
      if (ctx.speaker?.kind !== "human" || ctx.viaApp) return notDrafted("only a person at the firm, in our own chat, can say that a booked entry is wrong.");
      const said: string[] = [];
      for (const words of ctx.move?.said() ?? []) {
        const checked = await (ctx.clean ?? REFUSE_ALL)("typed", words);
        if (!checked.ok) return { text: checked.say, facts: [{ kind: "refused", say: checked.say }] };
        said.push(checked.text);
      }
      const moved = await correctEntry(deps, ctx.caller, { ...on, corrects: args.corrects, entry: entries[0]!, reportedBy: ctx.speaker.userId, said, agreed: (key) => ctx.move?.agreed(key) ?? null });
      if ("ask" in moved) {
        if (!ctx.move!.ask(moved.ask.key, moved.ask.say)) return { text: "Not drafted: another move was already put to the person in this answer. They answer one at a time, so wait for that.", facts: [] };
        return { text: `Nothing is drafted yet. Our code asks the person this, in these words: "${moved.ask.say}" If their next message is a plain yes, make this same call again with the same entry. If it is anything else, start from what they say then.`, facts: [{ kind: "question", say: moved.ask.say }] };
      }
      r = moved;
    }
    if (!r.ok) return notDrafted(r.say);
    const name = (account: string) => `${account} ${r.chart.find((a) => a.account === account)?.name ?? ""}`.trim();
    const told = new Set<string>();
    const parts: string[] = [];
    for (const { proposal: p, already } of r.proposals) {
      told.add(await toldMonth(ctx, p.id));
      parts.push(
        [
          already ? `This was already drafted as ${p.id}; it was not drafted again.` : `Proposed as ${p.id}${p.lane === "exception" ? ", waiting for its own approval" : ", in the batch"}. Nothing is posted until the reviewer approves.`,
          `${p.entry.date}, ${p.entry.currency}, rule ${p.entry.ruleId}`,
          ...p.entry.lines.map((l) => (l.amount.startsWith("-") ? `Credit ${l.amount.slice(1)} ${name(l.account)}` : `Debit ${l.amount} ${name(l.account)}`)),
          `Why: ${p.entry.memo}`,
          ...(p.forReviewer?.notes.length ? [`For the reviewer: ${p.forReviewer.notes.join(" ")}`] : []),
          ...(p.possibleDuplicates ? [describeDuplicates(p.possibleDuplicates)] : []),
        ].join("\n"),
      );
    }
    const say = [...parts, ...(r.alreadyUsedFor ? [`This document was already used for ${r.alreadyUsedFor}.`] : []), ...told].filter(Boolean).join("\n");
    return { text: say, facts: [{ kind: "drafted", say }] };
  },
};

/** The same tool while corrections by chat are on (CHAT_CORRECTION, off everywhere): only its words differ. */
export const proposeEntriesWithCorrections: typeof proposeEntriesTool = {
  ...proposeEntriesTool,
  description: proposeEntriesTool.description.replace(OFF, () => ON),
  input: ProposeInput.extend({
    sha256: ProposeInput.shape.sha256.describe("The document's sha256, exactly as the message gives it. Null when no document was sent: then give corrects. Never ask a person for it"),
    corrects: ProposeInput.shape.corrects.describe("Only without a document: the ID of the booked entry that a person at the firm asks you to move, from month_entries. Otherwise null"),
  }),
};

// Assumed by Claude:
// - Ten entries of forty lines are enough for one document. A payroll register in the suite needs fewer.
// - The working goes to the reviewer and not into the client's books, because a memo there is read by others.
// - Our code checks that an entry of that date and amount is booked. That it is the same document is the AI's word, so the
//   reviewer is told of every document closed this way (28 December 2026).
