// Step 36: the monthly contribution statement, per client file, firm and worker, from the usage rows of step 25.
//
//   Contribution I   what the firm pays us, less what its jobs cost us: model calls, runtime, the privacy filter's
//                    container, the database, our support time and the card fee.
//   Contribution II  Contribution I, less the cost of running the workers and the platform: the monthly plans and learning.
//
// - The firm's own checking time is the firm's cost, not ours. It stands beside our margin and never inside it (the
//   founder's final pick b, 23 December 2026). It uses minutes worked. usage_outcomes.review_minutes is time passed
//   between asking and deciding, a night included, so it is never multiplied by a wage.
// - A cost nobody measured is null. Then there is no contribution, only "not measured". Nothing is guessed.
// - Money is whole billionths of a dollar (bigint), never a float.
// - The text names no firm or client: "Firm 1, file 2".

export type Scope = "pilot" | "rehearsal" | "simulated";
/** Why a pilot statement leaves a row out: a rehearsal firm (AI-played), or a made-up sample client. */
export type LeftOut = "rehearsal" | "sample" | null;
export interface Call {
  firm: string; client: string | null; callId: string; correlationId: string; worker: string | null; activity: string | null;
  provider: string; model: string; tokensIn: number; tokensOut: number; cacheRead: number; cacheWrite: number;
  cost: string; currency: string; leftOut: LeftOut;
}
export interface Job { firm: string; client: string | null; correlationId: string; leftOut: LeftOut }
export interface Signed { firm: string; client: string; month: string; leftOut: LeftOut }
/**
 * Dollar amounts for the month as text, or null when nobody measured it. Runtime, the privacy filter and the database are
 * the whole month's, every firm's: they are shared over all jobs, and rehearsals and samples keep their part. Support and
 * card fees are for the firms in the statement only.
 */
export interface DirectCosts { runtime: string | null; privacyFilter: string | null; database: string | null; support: string | null; paymentFees: string | null }
export interface StatementInput {
  month: string;
  scope: Scope;
  currency: "USD";
  calls: Call[];
  jobs: Job[];
  signed: Signed[];
  /** "planned": a price on paper for each signed month, which nobody has paid. "billed": the invoices sent, one by one. */
  price: { basis: "planned"; perSignedMonth: string } | { basis: "billed"; invoices: Array<{ firm: string; client: string; amount: string }> };
  direct: DirectCosts;
  /** learningNotInRows: learning costs that no usage row holds. Learning calls are counted from their rows. */
  running: { plans: string | null; learningNotInRows: string | null };
  /** Minutes a person at the firm worked on checking, by "firm|client"; null when nobody recorded them. */
  firmReview: { workedMinutes: Record<string, number> | null; hourly: string | null };
}

const SHARED = ["runtime", "privacyFilter", "database", "support", "paymentFees"] as const;
type Shared = (typeof SHARED)[number];
const WORDS: Record<Shared | "plans" | "learning", string> = {
  runtime: "runtime", privacyFilter: "privacy filter container", database: "database", support: "our support time", paymentFees: "card fees",
  plans: "monthly plans", learning: "learning",
};
export interface Line extends Record<Shared, bigint | null> {
  label: string;
  revenue: bigint;
  models: bigint;
  contribution1: bigint | null;
  plans: bigint | null;
  learning: bigint | null;
  contribution2: bigint | null;
  /** The firm's own cost of checking, and what a closed month costs it in all. Beside our margin, never inside it. */
  firmReview: bigint | null;
  firmPaysInAll: bigint | null;
}
export interface Statement {
  month: string; scope: Scope; basis: "billed" | "planned";
  files: Line[]; firms: Line[]; workers: Line[]; total: Line;
  signedMonths: number; pilotFirms: number; calls: number; duplicates: number; workerNotRecorded: number;
  missing: string[];
}

// ----- money -----

/** "0.0000005" to billionths. Throws on anything finer, or on anything that is not a plain amount. */
export function nano(amount: string): bigint {
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(amount.trim());
  if (!m) throw new Error(`"${amount}" is not an amount.`);
  const part = m[3] ?? "";
  if (part.length > 9) throw new Error(`"${amount}" has more than nine decimals.`);
  const v = BigInt(m[2]!) * 1_000_000_000n + BigInt(part.padEnd(9, "0"));
  return m[1] ? -v : v;
}
/** For display only: rounded to cents, halves away from zero. `places` shows more. */
export function usd(v: bigint, places = 2): string {
  const unit = 10n ** BigInt(9 - places);
  const abs = v < 0n ? -v : v;
  const r = (abs + unit / 2n) / unit;
  const s = r.toString().padStart(places + 1, "0");
  return `${v < 0n && r > 0n ? "-" : ""}${s.slice(0, -places)}.${s.slice(-places)}`;
}
/** Shares an amount by weight so the shares add up to it exactly: the leftover billionths go to the first ones. */
export function share(amount: bigint, weights: number[]): bigint[] {
  const all = BigInt(weights.reduce((a, b) => a + b, 0));
  if (all === 0n) throw new Error("Nothing to share a cost by.");
  const out = weights.map((w) => (amount * BigInt(w)) / all);
  let left = amount - out.reduce((a, b) => a + b, 0n);
  for (let i = 0; left !== 0n; i = (i + 1) % out.length) {
    if (weights[i] === 0) continue;
    const one = left > 0n ? 1n : -1n;
    out[i]! += one;
    left -= one;
  }
  return out;
}

// ----- the statement -----

/** Work that improves the worker instead of doing a customer's job. Nothing records these yet (step 43 will). */
export const LEARNING = new Set(["learning", "dreaming", "evaluation", "consolidation"]);
/** The worker whose job the fee is for: it closes the month. */
export const CLOSING_WORKER = "close";
const NOT_RECORDED = "worker not recorded";
const fileKey = (r: { firm: string; client: string | null }) => `${r.firm}|${r.client ?? ""}`;

/** Each call once. The same ID with other figures is a fault in the rows, so it stops the report. */
export function onlyOnce(calls: Call[]): { calls: Call[]; duplicates: number } {
  const seen = new Map<string, Call>();
  let duplicates = 0;
  for (const c of calls) {
    const key = `${c.firm}|${c.callId}`;
    const first = seen.get(key);
    if (!first) seen.set(key, c);
    else if (nano(first.cost) !== nano(c.cost) || first.model !== c.model) throw new Error("One call ID has two different records. Nothing was reported.");
    else duplicates++;
  }
  return { calls: [...seen.values()], duplicates };
}

const add = (a: bigint | null, b: bigint | null) => (a === null || b === null ? null : a + b);

function finish(l: Omit<Line, "contribution1" | "contribution2" | "firmPaysInAll">): Line {
  const direct = SHARED.reduce<bigint | null>((t, k) => add(t, l[k]), l.models);
  const contribution1 = direct === null ? null : l.revenue - direct;
  const running = add(l.plans, l.learning);
  return {
    ...l, contribution1,
    contribution2: contribution1 === null || running === null ? null : contribution1 - running,
    firmPaysInAll: l.firmReview === null ? null : l.revenue + l.firmReview,
  };
}
function sum(label: string, lines: Line[], firmReview: bigint | null): Line {
  const t = (k: "revenue" | "models") => lines.reduce((a, l) => a + l[k], 0n);
  const n = (k: Shared | "plans" | "learning") => lines.reduce<bigint | null>((a, l) => add(a, l[k]), 0n);
  return finish({
    label, revenue: t("revenue"), models: t("models"), runtime: n("runtime"), privacyFilter: n("privacyFilter"), database: n("database"),
    support: n("support"), paymentFees: n("paymentFees"), plans: n("plans"), learning: n("learning"), firmReview,
  });
}

/** Whether a statement of this scope counts the row. */
export const inScope = (scope: Scope, r: { leftOut: LeftOut }) => (scope === "pilot" ? r.leftOut === null : scope === "rehearsal" ? r.leftOut === "rehearsal" : true);

export function statement(input: StatementInput): Statement {
  const mine = (r: { leftOut: LeftOut }) => inScope(input.scope, r);
  const other = input.calls.find((c) => c.currency !== input.currency);
  if (other) throw new Error(`A call is in another currency (${other.currency}). Nothing was reported.`);
  const once = onlyOnce(input.calls);
  const calls = once.calls.filter(mine);
  const jobs = input.jobs.filter(mine);
  const signed = input.signed.filter(mine);
  const price = input.price;
  const invoices = price.basis === "billed" ? price.invoices : [];

  const missing = SHARED.filter((k) => input.direct[k] === null).map((k) => WORDS[k]);
  if (input.running.plans === null) missing.push(WORDS.plans);
  if (input.running.learningNotInRows === null) missing.push(WORDS.learning);

  const keys = [...new Set([...calls, ...jobs, ...signed, ...invoices].map(fileKey))].sort();
  // Everything the month's usage was spent on, so what rehearsals used is not charged to a pilot.
  const everyKey = [...new Set([...keys, ...[...once.calls, ...input.jobs, ...input.signed].map(fileKey)])].sort();
  // At least one for every file: a month signed now may have had its job last month, and still used something.
  const weight = (k: string) => Math.max(1, input.jobs.filter((j) => fileKey(j) === k).length);
  const spread = (v: string | null, over: string[]): Array<bigint | null> => {
    if (v === null || keys.length === 0) return keys.map(() => null);
    const parts = share(nano(v), over.map(weight));
    return keys.map((k) => parts[over.indexOf(k)]!);
  };
  const shares = Object.fromEntries(SHARED.map((k) => [k, spread(input.direct[k], k === "support" || k === "paymentFees" ? keys : everyKey)])) as Record<Shared, Array<bigint | null>>;
  const plans = spread(input.running.plans, keys);
  const learningShared = spread(input.running.learningNotInRows, keys);

  const firmIds = [...new Set(keys.map((k) => k.split("|")[0]!))];
  const cost = (rows: Call[], learning: boolean) => rows.filter((c) => LEARNING.has(c.activity ?? "") === learning).reduce((t, c) => t + nano(c.cost), 0n);
  const checking = (rows: string[]): bigint | null => {
    const { workedMinutes, hourly } = input.firmReview;
    if (!workedMinutes || hourly === null) return null;
    // Every signed file, and any other file somebody spent time checking.
    const checked = rows.filter((k) => workedMinutes[k] !== undefined || signed.some((s) => fileKey(s) === k));
    if (!checked.length || checked.some((k) => workedMinutes[k] === undefined)) return null;
    // Minutes to the hundredth, so the sum stays whole.
    return checked.reduce((t, k) => t + (nano(hourly) * BigInt(Math.round(workedMinutes[k]! * 100))) / 6000n, 0n);
  };

  const inFirm = new Map<string, number>();
  const files = keys.map((k, i) => {
    const [firm, client] = [k.slice(0, k.indexOf("|")), k.slice(k.indexOf("|") + 1)];
    const at = `Firm ${firmIds.indexOf(firm) + 1}`;
    const n = (inFirm.get(firm) ?? 0) + (client ? 1 : 0);
    inFirm.set(firm, n);
    const rows = calls.filter((c) => fileKey(c) === k);
    return finish({
      label: client ? `${at}, file ${n}` : `${at}, no client named`,
      revenue: price.basis === "planned" ? nano(price.perSignedMonth) * BigInt(signed.filter((s) => fileKey(s) === k).length) : invoices.filter((v) => fileKey(v) === k).reduce((t, v) => t + nano(v.amount), 0n), models: cost(rows, false),
      runtime: shares.runtime[i]!, privacyFilter: shares.privacyFilter[i]!, database: shares.database[i]!, support: shares.support[i]!, paymentFees: shares.paymentFees[i]!,
      plans: plans[i]!, learning: add(learningShared[i]!, cost(rows, true)), firmReview: checking([k]),
    });
  });
  const firms = firmIds.map((f, i) => sum(`Firm ${i + 1}`, files.filter((_, j) => keys[j]!.startsWith(`${f}|`)), checking(keys.filter((k) => k.startsWith(`${f}|`)))));
  const total = keys.length ? sum("Total", files, checking(keys))
    // No client file: nothing was measured, which is not the same as zero.
    : { ...sum("Total", [], null), contribution1: null, contribution2: null };

  // The fee, the shared costs and the plans belong to the worker that closes the month. Any other worker has its calls only.
  const names = [...new Set([CLOSING_WORKER, ...calls.map((c) => c.worker ?? NOT_RECORDED)])];
  const workers = keys.length === 0 ? [] : names.map((name) => {
    const closes = name === CLOSING_WORKER;
    const rows = calls.filter((c) => (c.worker ?? NOT_RECORDED) === name);
    const whole = (v: bigint | null) => (closes ? v : 0n);
    return finish({
      label: name, revenue: closes ? total.revenue : 0n, models: cost(rows, false),
      runtime: whole(total.runtime), privacyFilter: whole(total.privacyFilter), database: whole(total.database), support: whole(total.support), paymentFees: whole(total.paymentFees),
      plans: whole(total.plans), learning: add(whole(input.running.learningNotInRows === null ? null : nano(input.running.learningNotInRows)), cost(rows, true)), firmReview: whole(total.firmReview),
    });
  });

  return {
    month: input.month, scope: input.scope, basis: input.price.basis, files, firms, workers, total, signedMonths: signed.length,
    pilotFirms: input.scope === "pilot" ? firmIds.length : 0, calls: calls.length, duplicates: once.duplicates,
    workerNotRecorded: calls.filter((c) => c.worker === null).length, missing,
  };
}

// ----- against the bills -----

export interface Compared { provider: string; rows: bigint; bill: bigint | null; difference: bigint | null; percent: string | null; status: "agrees" | "explained" | "NEEDS A REASON" | "NO BILL"; why: string | null }
/** The provider each cost entered by hand is billed by, so the bill is compared with everything the statement holds. */
export function entered(input: Pick<StatementInput, "direct" | "running">): Array<{ provider: string; amount: string }> {
  const { runtime, privacyFilter, database } = input.direct;
  const all: Array<[string, string | null]> = [["cloudflare", runtime], ["cloudflare", privacyFilter], ["cloudflare", input.running.plans], ["neon", database]];
  return all.flatMap(([provider, amount]) => (amount === null ? [] : [{ provider, amount }]));
}
/**
 * Every call, and every cost entered by hand, against the provider's bill. Rehearsals and samples are included, because
 * the bill has them too. The difference is a share of the bill. Over five percent it needs a written reason.
 */
export function reconcile(calls: Call[], bills: Array<{ provider: string; amount: string }>, reasons: Record<string, string>, byHand: Array<{ provider: string; amount: string }> = []): Compared[] {
  const rows = new Map<string, bigint>();
  for (const c of onlyOnce(calls).calls) rows.set(c.provider, (rows.get(c.provider) ?? 0n) + nano(c.cost));
  for (const c of byHand) rows.set(c.provider, (rows.get(c.provider) ?? 0n) + nano(c.amount));
  const billed = new Map<string, bigint>();
  for (const b of bills) billed.set(b.provider, (billed.get(b.provider) ?? 0n) + nano(b.amount));
  return [...new Set([...rows.keys(), ...billed.keys()])].sort().map((provider) => {
    const ours = rows.get(provider) ?? 0n;
    const bill = billed.get(provider) ?? null;
    if (bill === null) return { provider, rows: ours, bill, difference: null, percent: null, status: "NO BILL", why: null };
    const difference = bill - ours;
    const abs = difference < 0n ? -difference : difference;
    const within = abs * 100n <= bill * 5n;
    const why = reasons[provider]?.trim() || null;
    return {
      provider, rows: ours, bill, difference, percent: bill === 0n ? null : (Number((abs * 100_000n) / bill) / 1000).toFixed(1),
      status: within ? "agrees" : why ? "explained" : "NEEDS A REASON", why: within ? null : why,
    };
  });
}

// ----- in words -----

/** Takes every firm and client ID out of a text, also one typed into a reason. Longest first, so no part of one stays. */
export function withoutIds(text: string, rows: Array<{ firm: string; client: string | null }>): string {
  const ids = [...new Set(rows.flatMap((r) => [r.firm, r.client ?? ""]))].filter((id) => id.length > 2).sort((a, b) => b.length - a.length);
  return ids.reduce((t, id) => t.replaceAll(id, "[ID removed]"), text);
}

export const NOT_A_PILOT: Record<Scope, string> = {
  pilot: "", rehearsal: "REHEARSAL FIRMS, PLAYED BY AI. NOT A PILOT.", simulated: "SIMULATED: MADE-UP FIRMS AND FIGURES. NOT A PILOT.",
};
const shown = (v: bigint | null, places = 2) => (v === null ? "not measured" : `$${usd(v, places)}`.replace("$-", "-$"));

export function statementText(s: Statement): string {
  const tag = s.scope === "pilot" ? "" : ` (${s.scope}, not a pilot)`;
  const out: string[] = [];
  if (NOT_A_PILOT[s.scope]) out.push(NOT_A_PILOT[s.scope], "");
  out.push(`# Contribution statement, ${s.month}${tag}`, "");
  if (s.scope === "pilot") out.push(`${s.pilotFirms} pilot firms, ${s.signedMonths} signed client months.${s.pilotFirms < 10 ? " A small number: one firm can change every figure." : ""}`, "");
  else out.push(`${s.signedMonths} client months signed.`, "");
  out.push(`Revenue is ${s.basis === "billed" ? "what was billed" : "the planned price, nobody has paid it"}.`, "");
  const columns: Array<[string, (l: Line) => string]> = [
    ["", (l) => l.label], ["Revenue", (l) => shown(l.revenue)], ["Models", (l) => shown(l.models, 4)], ["Runtime", (l) => shown(l.runtime, 4)], ["Privacy filter", (l) => shown(l.privacyFilter, 4)],
    ["Database", (l) => shown(l.database, 4)], ["Our support", (l) => shown(l.support)], ["Card fees", (l) => shown(l.paymentFees)], ["Contribution I", (l) => shown(l.contribution1)],
    ["Plans", (l) => shown(l.plans)], ["Learning", (l) => shown(l.learning)], ["Contribution II", (l) => shown(l.contribution2)],
  ];
  const table = (title: string, lines: Line[]) => {
    out.push(`## ${title}${tag}`, "", `| ${columns.map(([h]) => h).join(" | ")} |`, `|${" --- |".repeat(columns.length)}`);
    for (const l of lines) out.push(`| ${columns.map(([, f]) => f(l)).join(" | ")} |`);
    out.push("");
  };
  if (!s.files.length) {
    out.push("No client file in this month, so there is no contribution to show.");
    return out.join("\n");
  }
  table("Per client file", [...s.files, s.total]);
  table("Per firm", s.firms);
  table("Per worker", s.workers);
  out.push(`The fee and the shared costs are all shown on "${CLOSING_WORKER}": no usage row says which worker used the runtime or the database.`, "");
  out.push(`## The firm's side, outside our margin${tag}`, "");
  out.push("| | Checking time, at cost | With our fee |", "| --- | --- | --- |");
  for (const l of s.files) out.push(`| ${l.label} | ${shown(l.firmReview)} | ${shown(l.firmPaysInAll)} |`);
  out.push("");
  out.push(`The firm's own checking time: ${shown(s.total.firmReview)}. With our fee, its months cost it ${shown(s.total.firmPaysInAll)}.`, "");
  out.push(`${s.calls} model calls${s.duplicates ? `; ${s.duplicates} recorded twice and counted once` : ""}${s.workerNotRecorded ? `; ${s.workerNotRecorded} with no worker recorded` : ""}.`);
  if (s.missing.length) out.push(`Not measured: ${s.missing.join(", ")}. A contribution is shown only when every cost in it is known.`);
  return out.join("\n");
}

// Assumed by Claude:
// - Contribution II follows the step 36 README (running the workers and the platform). The book's 37.1 takes off learning
//   only and keeps fixed costs out of a worker's statement, so our Contribution II is lower than the book's would be.
// - Revenue is one fee for each client month signed in the calendar month (UTC). The $0.25 for a transaction above 400 is
//   not here: the usage rows do not hold a transaction count.
// - Shared costs are split by number of jobs, because no usage row records runtime. A long job and a short one weigh the same.
// - A call belongs to the month it was made in, even when its client month is signed later.
