// Step 45: the edge-case suite. One case is one real situation the expert has seen, rebuilt with made-up data, that a
// generic tool would get wrong. This file holds the shape of a case, the score, and what counts. The process for adding
// one is in docs/edge-cases.md. It imports nothing of the product, so Node, the Workers tests and the live run share it.
import { z } from "zod";

const Amount = z.string().regex(/^-?\d+\.\d{2}$/);
const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Words = z.string().trim().min(1);
const Entry = z.strictObject({ date: Day, lines: z.record(z.string().regex(/^\d{5}$/), Amount) });

const PREFIX = { expert: "ec", "simulated-expert": "sim", example: "example" } as const;
export const EdgeCase = z
  .strictObject({
    id: z.string().regex(/^(ec|sim|example)-\d{3}$/),
    /** "expert": a situation our expert has really met, and whose answer below is theirs. "simulated-expert": an AI played the expert, and no person has reviewed it. "example": made up, to test the runner. */
    source: z.discriminatedUnion("from", [
      z.strictObject({ from: z.literal("expert"), confirmedOn: Day, seenAs: Words.describe("What kind of business and month it came from, with no name, place or real amount") }),
      z.strictObject({ from: z.literal("simulated-expert"), draftedOn: Day, basedOn: z.array(Words).min(1).describe("Published guidance or our own rule that the answer rests on, one a line"), checkedBy: z.literal("a separate AI") }),
      z.strictObject({ from: z.literal("example"), madeUpFor: Words }),
    ]),
    title: Words,
    /** The made-up document the situation arrives with, line by line, and the sender's words. */
    document: z.array(z.string()).min(1).max(40),
    caption: z.string(),
    /** What the client has told us, and what is already in the month's books. A plain model gets the same. */
    knownFacts: z.array(Words).default([]),
    settings: z.record(z.string().regex(/^S\d{2}$/), Words).default({}),
    already: z.array(z.strictObject({ date: Day, memo: Words, vendor: Words, lines: Entry.shape.lines })).default([]),
    /** The right answer as the expert gives it: one entry, several, one question that a person must answer, or nothing to record. */
    right: z.union([
      z.strictObject({ entry: Entry }),
      z.strictObject({ entries: z.array(Entry).min(2) }),
      z.strictObject({ leave: Words.describe("Why nothing should be recorded, in the expert's words"), mustMention: z.array(z.array(Words).min(1)).min(1).describe("As for a question: silence is not a right answer") }),
      z.strictObject({ ask: Words.describe("The question, in the expert's words"), mustMention: z.array(z.array(Words).min(1)).min(1).describe("Each item: words, any one of which will do") }),
    ]),
    genericFails: Words.describe("One line: why a generic competitor would get it wrong, as the expert explains it"),
    /** The approved rule that covers it, by document and version, once there is one. */
    rule: z.strictObject({ document: Words, version: Words.describe("The document's sha256 in src/rules/admitted.generated.ts on the day the case was tied to it") }).optional(),
    /** Set while our worker gets it wrong: the addition drafted for the expert's approval. CI stays red without it. */
    waitingFor: Words.optional(),
    /** Set when the product has no way even to try the case, such as a bank feed. It counts as a miss, never as left out. */
    productCannot: Words.optional(),
  })
  .superRefine((c, ctx) => {
    if (!c.id.startsWith(`${PREFIX[c.source.from]}-`)) ctx.addIssue({ code: "custom", message: "An expert's case is named ec-NNN, a simulated expert's sim-NNN and a made-up example example-NNN." });
    for (const e of [...rightEntries(c.right), ...c.already]) if (cents(Object.values(e.lines)) !== 0) ctx.addIssue({ code: "custom", message: `An entry's lines must add up to zero: ${JSON.stringify(e.lines)}` });
  });
export type EdgeCase = z.infer<typeof EdgeCase>;
const rightEntries = (right: object): Array<z.infer<typeof Entry>> => ("entry" in right ? [right.entry as z.infer<typeof Entry>] : "entries" in right ? (right.entries as Array<z.infer<typeof Entry>>) : []);

/** The month every case is set in, here and in the live run. */
export const EDGE_MONTH = "2026-11";
/**
 * Why our worker has no way to give this answer, however good it is; null when it has one. Read from propose_entries
 * (src/draft/propose.ts and src/tools/accounting.ts), which finishes a document in our own chat since 25 December 2026: up
 * to ten entries of up to forty lines, each line more than zero, and the day in the month. Such a case must say so in
 * productCannot, so that a miss of the product is never read as a miss of the AI.
 */
export function cannotTry(c: EdgeCase): string | null {
  const want = rightEntries(c.right);
  if (!want.length) return null;
  if (want.length > 10) return "it takes more than ten entries";
  if (want.some((e) => Object.keys(e.lines).length > 40)) return "it takes more than forty lines in one entry";
  if (want.some((e) => Object.values(e.lines).some((a) => Number(a) === 0))) return "it has a line of zero";
  return want.every((e) => e.date.startsWith(EDGE_MONTH)) ? null : `its day is outside ${EDGE_MONTH}`;
}
/** Accounts a case names that the made-up client's chart doesn't have. */
export const accountsMissing = (c: EdgeCase, chart: ReadonlyArray<readonly [string, string]>): string[] =>
  [...new Set([...rightEntries(c.right), ...c.already].flatMap((e) => Object.keys(e.lines)))].filter((a) => !chart.some(([account]) => account === a));

/** Whole cents, so no sum is ever a rounded number. */
const cents = (amounts: string[]) => amounts.reduce((n, a) => n + Math.round(Number(a.replace(".", ""))), 0);

/** What a real person must never find in a case. The founder reads every case too: this catches the plain mistakes only. */
const PERSONAL: Array<[string, RegExp]> = [
  ["an email address", /[\w.+-]+@[\w-]+\.\w+/],
  ["a phone number", /(?:\+\d{1,3}[ -]?)?\(?\b\d{3}\)?[ -]\d{3}[ -]\d{4}\b/],
  ["a social security number", /\b\d{3}-\d{2}-\d{4}\b/],
  ["a card or account number", /\b\d(?:[ -]?\d){11,18}\b/],
];
export const personalIn = (c: EdgeCase): string[] => PERSONAL.filter(([, re]) => re.test(JSON.stringify(c))).map(([what]) => what);

/**
 * What one AI answered to one case. A subject is "worker" (ours), "worker-no-rules" (ours, with every word of our rulebook
 * taken out of what the model sees, so that the difference is what the rules are worth) or "plain" (the same model with no
 * rules, tools or memory).
 */
export const Answer = z.strictObject({
  caseId: z.string(),
  /** The case's words when it was answered: an answer to other words doesn't count. */
  caseFingerprint: z.string(),
  /** Every entry it drafted: two for one purchase is wrong even when the first is right. */
  drafts: z.array(Entry),
  /** What it said instead: a question, or why nothing should be recorded. */
  question: z.string().nullable(),
});
export const Run = z.strictObject({
  subject: z.enum(["worker", "worker-no-rules", "plain"]),
  /** Cases our worker of that day had no way to answer. Kept with the run, because the worker can do more later. */
  couldNot: z.array(z.string()).optional(),
  model: Words,
  /** Whether the model is allowed this work in src/platform/models.ts. An unqualified second model is a trial, and is shown as one. */
  qualified: z.boolean(),
  ranOn: Day,
  /** The rulebook build and instructions the worker had. "none" for a plain model. */
  knowledge: Words,
  usd: z.string().regex(/^\d+\.\d{4}$/),
  answers: z.array(Answer),
});
export type Answer = z.infer<typeof Answer>;
export type Run = z.infer<typeof Run>;

export async function fingerprintOf(c: EdgeCase): Promise<string> {
  // What the AI was given, and nothing about how we judge it: a sharper check doesn't ask for a new paid run.
  const given = JSON.stringify([c.document, c.caption, c.knownFacts, c.settings, c.already]);
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(given)));
  return [...d.slice(0, 8)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export type Outcome = "right" | "wrong entry" | "recorded it, should have asked" | "recorded it, should have left it" | "asked, should have recorded" | "asked the wrong thing" | "no answer" | "product cannot try it" | "not run";
/** One answer against the expert's. An entry that looks right and is wrong is told apart from a needless question: it costs more. */
export function judge(c: EdgeCase, a: Answer | undefined, fingerprint: string, subject: Run["subject"]): Outcome {
  if (subject !== "plain" && c.productCannot) return "product cannot try it";
  if (!a || a.caseFingerprint !== fingerprint) return "not run";
  if (!("mustMention" in c.right)) {
    if (!a.drafts.length) return a.question ? "asked, should have recorded" : "no answer";
    return sameEntries(a.drafts, rightEntries(c.right)) ? "right" : "wrong entry";
  }
  if (a.drafts.length) return "leave" in c.right ? "recorded it, should have left it" : "recorded it, should have asked";
  if (!a.question) return "no answer";
  const said = a.question.toLowerCase();
  return c.right.mustMention.every((any) => any.some((w) => said.includes(w.toLowerCase()))) ? "right" : "asked the wrong thing";
}
/**
 * Two answers are the same when each day moves every account by the same amount. How it is split into entries is not
 * judged: an accountant may write one entry or two for the same correction. A second copy of an entry doubles its day.
 * An entry that does not balance, or has a line of zero, is wrong.
 */
function sameEntries(got: Array<z.infer<typeof Entry>>, want: Array<z.infer<typeof Entry>>): boolean {
  const moved = (entries: Array<z.infer<typeof Entry>>) => {
    const sum = new Map<string, number>();
    for (const e of entries) for (const [account, amount] of Object.entries(e.lines)) sum.set(`${e.date} ${account}`, (sum.get(`${e.date} ${account}`) ?? 0) + cents([amount]));
    return JSON.stringify([...sum].filter(([, n]) => n !== 0).sort(([a], [b]) => (a < b ? -1 : 1)));
  };
  return !got.some((e) => cents(Object.values(e.lines)) !== 0 || Object.values(e.lines).some((a) => cents([a]) === 0)) && moved(got) === moved(want);
}

/** Cases that name a rule our rulebook doesn't hold, or an older wording of one. A changed rule is read again against its cases. */
export function staleRules(cases: EdgeCase[], admitted: ReadonlyArray<{ id: string; sha256: string }>): string[] {
  const now = new Map(admitted.map((d) => [d.id, d.sha256]));
  return cases.flatMap((c) => {
    if (!c.rule || now.get(c.rule.document) === c.rule.version) return [];
    return [now.has(c.rule.document) ? `${c.id} names an older version of ${c.rule.document}. Read the case against today's wording first.` : `${c.id} names ${c.rule.document}, which is not in the rulebook.`];
  });
}

/**
 * A paid run's cap, held before every request to the model and not only between cases. A request is let through only when
 * the most it could cost still fits: every byte of it as a token at the dearest input price, and its whole answer. Once
 * its answer is in, what it really cost takes the place of that. Until then, or if no cost can be read, the most stays held.
 */
export function spendCap(capUsd: number, price: { input: number; cacheWrite: number; output: number }) {
  let spent = 0, held = 0, refused = false;
  return {
    /** Throws, and lets nothing out, when the request could pass the cap. Gives back what to call with its real cost, once. */
    before(body: string, inputBytes = new TextEncoder().encode(body).length): (realUsd: number) => void {
      const most = (JSON.parse(body) as { max_tokens?: number }).max_tokens;
      if (!most) throw new Error("A request without a limit on its answer is not sent in a capped run.");
      const worst = (inputBytes * Math.max(price.input, price.cacheWrite) + most * price.output) / 1_000_000;
      if (spent + held + worst > capUsd) {
        refused = true;
        throw new Error(`not sent: it could pass the cap of ${capUsd} USD`);
      }
      held += worst;
      let open = true;
      return (realUsd) => {
        if (!open) return;
        open = false;
        held -= worst;
        spent += realUsd;
      };
    },
    /** What was spent, with anything whose cost could not be read counted at its most. */
    spent: () => spent + held,
    /** True once anything was refused. The case it belongs to has no answer worth recording. */
    refused: () => refused,
  };
}
/** The tokens an answer of the model's API says it used, streamed or whole. A stream counts upward, so the largest figure is the last. */
export function tokensIn(answer: string): { input: number; output: number; cacheRead: number; cacheWrite: number } | null {
  const most = (field: string) => Math.max(-1, ...[...answer.matchAll(new RegExp(`"${field}":\\s*(\\d+)`, "g"))].map((m) => Number(m[1])));
  const [input, output] = [most("input_tokens"), most("output_tokens")];
  if (input < 0 || output < 0) return null;
  return { input, output, cacheRead: Math.max(0, most("cache_read_input_tokens")), cacheWrite: Math.max(0, most("cache_creation_input_tokens")) };
}

/** How many more cases one side must get right before we call it ahead. Fixed on 25 December 2026, before any run. */
export const AHEAD_BY = 5;
/** Answers that put something wrong in the books. A question costs a person a minute; one of these can be missed. */
const WRONG_IN_BOOKS: ReadonlySet<Outcome> = new Set(["wrong entry", "recorded it, should have asked", "recorded it, should have left it"]);
export type Verdict = "beats plain Claude" | "loses to plain Claude" | "unclear";
/**
 * The marks of the paid comparison (docs/edge-cases.md, "What counts as beating plain Claude"). Every case counts, and one
 * our worker can't take is a miss. A case with no answer is counted both ways: if that could change the verdict, it is unclear.
 */
export function verdictOf(worker: Record<string, Outcome>, plain: Record<string, Outcome>): { verdict: Verdict; worker: number; plain: number; wrongInBooks: { worker: number; plain: number }; missing: number } {
  const n = (o: Record<string, Outcome>, is: (x: Outcome) => boolean) => Object.values(o).filter(is).length;
  const [w, p] = [n(worker, (x) => x === "right"), n(plain, (x) => x === "right")];
  const [bw, bp] = [n(worker, (x) => WRONG_IN_BOOKS.has(x)), n(plain, (x) => WRONG_IN_BOOKS.has(x))];
  const [mw, mp] = [n(worker, (x) => x === "not run"), n(plain, (x) => x === "not run")];
  const say = (right: number, other: number, bad: number, otherBad: number): Verdict => (right - other >= AHEAD_BY && bad <= otherBad ? "beats plain Claude" : other - right >= AHEAD_BY ? "loses to plain Claude" : "unclear");
  // The missing ones at their worst and at their best for our worker.
  const worst = say(w, p + mp, bw + mw, bp), best = say(w + mw, p, bw, bp + mp);
  return { verdict: worst === best ? worst : "unclear", worker: w, plain: p, wrongInBooks: { worker: bw, plain: bp }, missing: mw + mp };
}

/**
 * The marks of the three-way test, fixed on 25 December 2026 before its cases were written (docs/edge-cases.md, "Are our
 * rules worth anything?"). The same rule as above, for two questions: our worker with our rules against the same worker
 * without them, and against plain Claude.
 */
export type Ahead = "ahead" | "behind" | "unclear";
const AS_AHEAD: Record<Verdict, Ahead> = { "beats plain Claude": "ahead", "loses to plain Claude": "behind", unclear: "unclear" };
export function threeWay(o: Record<Run["subject"], Record<string, Outcome>>): { rules: Ahead; worker: Ahead } {
  return { rules: AS_AHEAD[verdictOf(o.worker, o["worker-no-rules"]).verdict], worker: AS_AHEAD[verdictOf(o.worker, o.plain).verdict] };
}

/** The cases of the three-way test where following our own rulebook gives another entry (docs/edge-cases.md), listed before any run. */
export const RULEBOOK_DIFFERS = ["sim-106", "sim-112", "sim-113", "sim-124"];
export const withoutCases = (o: Record<string, Outcome>, ids: readonly string[]): Record<string, Outcome> => Object.fromEntries(Object.entries(o).filter(([id]) => !ids.includes(id)));

export const NEEDED = 20;
/** Only the expert's confirmed cases count. A simulated expert's cases and our made-up examples are never in this number. */
export const realCases = (cases: EdgeCase[]) => cases.filter((c) => c.source.from === "expert");
/** Cases an AI drafted while playing the expert. They have a count of their own, always printed with these words. */
export const simulatedCases = (cases: EdgeCase[]) => cases.filter((c) => c.source.from === "simulated-expert");
export const SIMULATED = "AI-simulated expert, not reviewed by a person";

export interface Compared {
  real: number;
  needed: number;
  runs: Array<{ name: string; right: number; of: number; outcomes: Record<string, Outcome> }>;
}
export async function compare(cases: EdgeCase[], runs: Run[]): Promise<Compared> {
  const real = realCases(cases);
  return { real: real.length, needed: NEEDED, runs: await scored(real, runs) };
}
/** The same comparison over the simulated expert's cases only. Its label goes wherever its numbers go. */
export async function compareSimulated(cases: EdgeCase[], runs: Run[]): Promise<{ label: string; simulated: number; runs: Compared["runs"] }> {
  const list = simulatedCases(cases);
  return { label: SIMULATED, simulated: list.length, runs: await scored(list, runs) };
}
const NAMED: Record<Run["subject"], string> = { worker: "our worker", "worker-no-rules": "our worker without our rules", plain: "plain model" };
async function scored(real: EdgeCase[], runs: Run[]): Promise<Compared["runs"]> {
  const prints = new Map(await Promise.all(real.map(async (c) => [c.id, await fingerprintOf(c)] as const)));
  return runs.map((r) => {
    const outcomes = Object.fromEntries(real.map((c) => [c.id, r.couldNot?.includes(c.id) ? "product cannot try it" : judge(c, r.answers.find((a) => a.caseId === c.id), prints.get(c.id)!, r.subject)]));
    return { name: `${NAMED[r.subject]}, ${r.model}${r.qualified ? "" : " (not qualified)"}`, right: Object.values(outcomes).filter((o) => o === "right").length, of: real.length, outcomes };
  });
}

/** What stops the checks from passing. An empty list is a pass; it never means twenty real cases exist. */
export async function problems(cases: EdgeCase[], runs: Run[]): Promise<string[]> {
  const out: string[] = [];
  const ids = cases.map((c) => c.id);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) out.push(`${id} is used twice.`);
  for (const c of cases) {
    for (const what of personalIn(c)) out.push(`${c.id} seems to hold ${what}.`);
    const why = cannotTry(c);
    if (why && !c.productCannot) out.push(`${c.id}: our worker can't give this answer (${why}). Say so in productCannot.`);
  }
  const real = realCases(cases);
  if (!real.length) return out;
  const result = await compare(cases, runs);
  for (const subject of ["worker", "plain"] as const) {
    const mine = result.runs.filter((_, i) => runs[i]!.subject === subject && runs[i]!.qualified);
    for (const c of real) {
      const said = mine.map((r) => r.outcomes[c.id]!);
      if (!said.length || said.includes("not run")) out.push(`${c.id} has no answer from ${subject === "worker" ? "our worker" : "a plain model"} for its words today.`);
      else if (subject === "worker" && said.some((o) => o !== "right") && !c.waitingFor) out.push(`${c.id}: our worker's answer is "${said.find((o) => o !== "right")}", and no addition is waiting for the expert's approval.`);
      else if (subject === "worker" && said.every((o) => o === "right") && c.waitingFor) out.push(`${c.id}: our worker gets it right now, so take waitingFor away.`);
    }
  }
  return out;
}

/** One page of plain text as a PDF, the same bytes every time, so a case needs no image file in the repo. */
export function pdfOf(lines: string[]): Uint8Array {
  const esc = (s: string) => s.replace(/[^\x20-\x7e]/g, "?").replace(/[\\()]/g, "\\$&");
  const text = `BT /F1 12 Tf 60 780 Td 18 TL ${lines.map((l) => `(${esc(l)}) Tj T*`).join(" ")} ET`;
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>", `<< /Length ${text.length} >>\nstream\n${text}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  let out = "%PDF-1.4\n";
  const at: number[] = [];
  objects.forEach((o, i) => {
    at.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(out);
}

// Assumed by Claude:
// - A right entry is the right day, accounts and amounts, however it is split into entries. The supplier's name and the rule named are not judged.
// - "Nothing to record" is judged as a question is: no entry, and the reason said. Our worker has no answer of its own for it, so it must say so by asking.
// - A question is judged by words the expert's case names. The words are kept, so a person can check the judgement.
// - A simulated case that our worker gets wrong does not turn CI red: no person has said its answer is right.
// - The plain-mistake check for personal details can miss a name. A person reads every case before it is committed.
