// Step 43: a way of working that came back in a client's case files, kept as a proposal for the expert. No model is asked: our own
// code compares the order of our own step names. A proposal becomes a draft document in the rulebook's record only when the founder
// writes it there (scripts/procedure-draft.sh), and it reaches the worker only after the expert approves that document.
import type { RecordsConnection } from "../db/records-connection";
import type { BooksRef } from "../dsor/types";
import { admittedRules, documentOf } from "../rules/admitted";
import { sha256Hex } from "../search/hash";

/** The month's ordinary road, as our own code lays it down (src/month/work.ts). Coming back proves nothing: it is built that way. */
const ORDINARY = {
  "read-books": "Read the client's books.",
  "prove-balances": "Prove each balance against its document.",
  "prepare-entries": "Prepare the month's entries.",
  "approval-requested": "Ask the reviewer to approve the entries.",
  approved: "The reviewer approves.",
  post: "Post the approved entries.",
  "open-items-answered": "The reviewer writes what happens to each open item.",
  signed: "The reviewer signs the month.",
  "hand-over": "Hand the month over.",
} as const;
/** What takes a month off that road. A way of working is how the month got through one of these. */
const APART = {
  "not-prepared": "The month's entries could not be prepared.",
  "entry-arrived": "An entry drafted in a conversation joins the month.",
  "export-arrived": "A new export of the books arrives.",
  rejected: "The reviewer rejects an entry or the batch.",
  expired: "Nobody answered before the approval ended.",
  resumed: "A reviewer starts the stopped month again.",
  "held-back": "An entry is held back.",
  "outcome-unknown": "Nobody can say yet whether an entry was posted.",
  "settled-by-reconciliation": "Find out in the books whether it was posted.",
  "handed-over-as-file": "Hand the entry over as a file.",
  stopped: "The month stops for a person.",
} as const;
export type Step = keyof typeof ORDINARY | keyof typeof APART;
const SAYS: Record<Step, string> = { ...ORDINARY, ...APART };
const isStep = (x: unknown): x is Step => typeof x === "string" && Object.hasOwn(SAYS, x);

export const MATTERS_NEEDED = 3;
const [SHORTEST, LONGEST] = [3, 12];
/** So one client's odd year does not fill the expert's desk. The rest is found again the next week. */
const MOST_A_WEEK = 3;

/** One month as the case file tells it: its steps in order, and the rules each was decided under. */
export interface Matter { id: string; path: Array<{ step: Step; rules: string[] }> }
export interface Procedure { steps: Step[]; rules: string[]; matters: string[] }

/** The same step again and again, such as ten entries posted, is one step under all its rules. Records that are no step are left out. */
export function pathOf(records: ReadonlyArray<{ said: unknown; rules: readonly string[] }>): Matter["path"] {
  const path: Matter["path"] = [];
  for (const r of records) {
    if (!isStep(r.said)) continue;
    const last = path.at(-1);
    if (last?.step === r.said) last.rules.push(...r.rules);
    else path.push({ step: r.said, rules: [...r.rules] });
  }
  return path;
}

/** Runs of steps that at least three matters hold in the same order, each from where the month left the ordinary road. A run inside a longer one is left out. */
export function recurring(matters: readonly Matter[], known: ReadonlySet<string> = new Set()): Procedure[] {
  const found = new Map<string, { steps: Step[]; in: Map<string, Set<string>> }>();
  for (const m of matters) {
    const apart = (i: number) => i >= 0 && Object.hasOwn(APART, m.path[i]!.step);
    for (let from = 0; from < m.path.length; from++) for (let n = SHORTEST; n <= LONGEST && from + n <= m.path.length; n++) {
      if (!apart(from) || apart(from - 1)) continue;
      const run = m.path.slice(from, from + n);
      const key = keyOf(run.map((x) => x.step));
      const one = found.get(key) ?? { steps: run.map((x) => x.step), in: new Map<string, Set<string>>() };
      one.in.set(m.id, new Set([...(one.in.get(m.id) ?? []), ...run.flatMap((x) => x.rules)]));
      found.set(key, one);
    }
  }
  const often = [...found].filter(([, x]) => x.in.size >= MATTERS_NEEDED);
  return often
    .filter(([key]) => !known.has(key) && !often.some(([longer]) => longer !== key && ` ${longer} `.includes(` ${key} `)))
    .map(([, x]) => {
      const [first, ...others] = [...x.in.values()];
      // Only a rule that every one of the matters was decided under.
      return { steps: x.steps, rules: [...first!].filter((r) => others.every((o) => o.has(r))).sort(), matters: [...x.in.keys()].sort() };
    })
    .sort((a, b) => b.matters.length - a.matters.length || b.steps.length - a.steps.length || keyOf(a.steps).localeCompare(keyOf(b.steps)));
}
const keyOf = (steps: readonly Step[]) => steps.join(" ");

/** One client's finished matters, read inside its walls. Returns how many new proposals were kept. Twice adds nothing. */
export async function proposeProcedures(deps: { sql: Pick<RecordsConnection, "ledger"> }, books: BooksRef): Promise<number> {
  return deps.sql.ledger.tx(books, async (q) => {
    // Switched off since this week's work began: nothing of the firm is proposed (off-switch.sql).
    if ((await q("SELECT learning_off() AS off"))[0]!.off === true) return 0;
    const rows = await q(
      `SELECT r.matter_id, coalesce(r.body->>'action', r.body->>'step') AS said, r.rule_ids FROM case_records r JOIN matters m ON m.firm_id = r.firm_id AND m.matter_id = r.matter_id
       WHERE m.firm_id = $1 AND m.client_id = $2
         AND 'finished' = (SELECT t.to_state FROM matter_transitions t WHERE t.firm_id = m.firm_id AND t.matter_id = m.matter_id ORDER BY t.step DESC LIMIT 1)
       ORDER BY r.matter_id, r.seq`, [books.firmId, books.clientId]);
    const byMatter = new Map<string, Array<{ said: unknown; rules: string[] }>>();
    const { admitted } = admittedRules();
    for (const r of rows) {
      const id = String(r.matter_id);
      byMatter.set(id, [...(byMatter.get(id) ?? []), { said: r.said, rules: (r.rule_ids as string[]).filter((x) => admitted.has(documentOf(x))) }]);
    }
    const known = new Set((await q("SELECT steps FROM procedure_drafts")).map((r) => keyOf(r.steps as Step[])));
    let kept = 0;
    for (const p of recurring([...byMatter].map(([id, records]) => ({ id, path: pathOf(records) })), known).slice(0, MOST_A_WEEK)) {
      kept += (await q("INSERT INTO procedure_drafts (firm_id, client_id, fingerprint, steps, rule_ids, evidence_matters) VALUES ($1, $2, $3, $4::text[], $5::text[], $6::text[]) ON CONFLICT DO NOTHING RETURNING draft_id",
        [books.firmId, books.clientId, await sha256Hex(keyOf(p.steps)), p.steps, p.rules, p.matters])).length;
    }
    return kept;
  });
}

/** What the founder's command reads for the document. The firm, the client and the matters are not in it, so they can't reach Git. */
export interface Draft { draftId: string; steps: Step[]; rules: string[]; months: number }

/** The draft document for the rulebook's record: no approval, and the expert as its owner, because only the expert can give one. ksor keeps the type Procedure for knowledge with sources, which a proposal does not have yet. */
export function draftDocument(d: Draft, at: Date): { path: string; text: string } {
  if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(d.draftId) || !d.steps.length || !d.steps.every(isStep) || !d.rules.every((r) => /^[A-D]?\d+(\.\d+){0,2}$/.test(r))) throw new Error("This proposal is not made of our own steps and rule numbers, so nothing was written.");
  const about = SAYS[d.steps.find((s) => Object.hasOwn(APART, s)) ?? d.steps[0]!].replace(/\.$/, "");
  const text = `---
type: Document
generated: { by: "ledger-desk/procedures", at: ${at.toISOString().replace(/\.\d+Z$/, "Z")} }
title: "Proposed: ${about}"
description: "A way of working seen in ${d.months} finished months of one client, proposed by Ledger Desk's worker. Not approved."
status: draft
ksor:
  audience: [public]
  owner: human:expert
---

**This is a proposal, not a rule.** Our code saw these steps in this order in ${d.months} finished months of one client. That says it
happened, not that it is right. The worker does not follow it unless the expert approves this document.

## The steps

${d.steps.map((s, i) => `${i + 1}. ${SAYS[s]}`).join("\n")}

## Rules the entries were posted under

${d.rules.length ? `In every one of those months: ${d.rules.join(", ")}.` : "No one rule was used in all of those months."}

## What the expert decides

- Is this how it should be done, or only how it was done?
- When does it not apply?
- Which step needs a person, and who?

Evidence: proposal ${d.draftId}. The months behind it are in Ledger Desk's own records and are never written here.
`;
  return { path: `rules/pr-${d.draftId.slice(0, 8)}.md`, text };
}

// Assumed by Claude:
// - One client's own matters are compared, never two clients' together, as for lessons.
// - A step's order in the case file is the order it happened in. Entries of one month that overlap are read in the order they were written down.
// - A run is at most twelve steps; what comes after is left out. The longest run is proposed, with the ordinary steps that end it.
