// Step 38: fills the layout the AI chose. Every value comes from what_needs_me, ask_books and the month's job, run for one
// client at a time as the signed-in person, so the role, the assignment, the pay rule and the client's own AI identity
// are the ones those tools already check. Nothing here reads a store or the books, and nothing is added across clients.
import { fromCents, toCents } from "../dsor/money";
import { StoreUnavailable } from "../dsor/store";
import type { ToolResult } from "../tools/index";
import { MAX_RANKED, COSTS, type Cost, type Figure, monthsIn, type PartAsked } from "./layout";
import { type AmountRow, type BoardRow, cut, type DashboardPart, type DashboardView, itemsOf, leftOf, monthWords, periodWords, rowOf } from "./view";

export interface Reads {
  /** what_needs_me for one client, as the person. */
  month(clientId: string, month: string): Promise<ToolResult>;
  /** ask_books for one client, as the person. */
  figure(q: { clientId: string; ask: Figure; from: string; to: string; account: string | null; supplier: null; compareWith: { from: string; to: string } | null }): Promise<ToolResult>;
  /** get_job_status for one client's month, as the person; null when it has not started. */
  job(clientId: string, month: string): Promise<{ taskId: string; status: string; statusMessage: string } | null>;
  now(): Date;
}

/** The most items one list sends. The total stays true. */
export const ITEMS_MAX = 30;
const AT_ONCE = 4;

/** Runs `f` for each, at most four at once, answers in the order given. */
async function each<T, R>(all: readonly T[], f: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(all.length);
  let at = 0;
  await Promise.all(Array.from({ length: Math.min(AT_ONCE, all.length) }, async () => {
    for (let i = at++; i < all.length; i = at++) out[i] = await f(all[i]!);
  }));
  return out;
}

/** One client whose records were not reached is said on its own row; the other clients still show. Any other failure stays a failure. */
const NOT_REACHED = "Our records could not be reached for this client just now. Ask again in a moment.";
const NO_MONTH: ToolResult = { text: NOT_REACHED, facts: [{ kind: "stopped", say: NOT_REACHED }] };
const reached = <T, E>(p: Promise<T>, otherwise: E): Promise<T | E> => p.catch((e: unknown) => { if (e instanceof StoreUnavailable) return otherwise; throw e; });

const NAMES: Record<Figure, string> = { spend: "Spending", profit: "Profit (income less costs)", cash: "Cash in the books", customers_owe: "What customers owe", suppliers_owed: "What is owed to suppliers" };
const named = (show: Figure, cost: Cost) => (show === "spend" && cost !== "all" ? `Spending on ${cost.replace(/_/g, " ")}` : NAMES[show]);
const when = (show: Figure, p: { from: string; to: string }) => (show === "spend" || show === "profit" ? periodWords(p) : `end of ${monthWords(p.to)}`);

/** Furthest behind first: what could not be read, then not started, then the most left. */
function behind(a: BoardRow, b: BoardRow): number {
  const rank = (r: BoardRow) => (r.problem ? 0 : r.stage === "not started" ? 1 : 2);
  return rank(a) - rank(b) || (b.left ?? 0) - (a.left ?? 0) || a.clientId.localeCompare(b.clientId);
}

/** `clients` are the ones this person may see, already checked; `more` is how many were left out by the limit. */
export async function buildDashboard(asked: Array<PartAsked & { on: string[]; more: number }>, reads: Reads): Promise<DashboardView> {
  const kept = new Map<string, Promise<unknown>>();
  // Two parts about the same month read it once, so they also agree with each other.
  const once = <T>(key: string, f: () => Promise<T>) => { if (!kept.has(key)) kept.set(key, f()); return kept.get(key) as Promise<T>; };
  const month = (c: string, m: string) => once(`month:${c}:${m}`, () => reached(reads.month(c, m), NO_MONTH));
  const parts: DashboardPart[] = [];
  for (const p of asked) {
    const cutNote = p.more ? [`Showing ${p.on.length} of your ${p.on.length + p.more} clients, in order of ID. Name the others to see them.`] : [];
    if (p.part === "status_board") {
      const rows = await each(p.on, async (clientId): Promise<BoardRow> => {
        const r = await month(clientId, p.month);
        if (!r.month) return { clientId, stage: null, next: null, counts: null, left: null, job: null, problem: `Could not be read: ${cut(r.text)}` };
        const j = await once(`job:${clientId}:${p.month}`, () => reached(reads.job(clientId, p.month), "not_reached" as const));
        // Without its job a month would look not started, so the row says it was not read.
        if (j === "not_reached") return { clientId, stage: null, next: null, counts: null, left: null, job: null, problem: `Could not be read: ${NOT_REACHED}` };
        return rowOf(r.month, j ? { taskId: j.taskId, status: j.status, message: j.statusMessage } : null);
      });
      parts.push({ part: p.part, heading: `Closes for ${monthWords(p.month)}`, month: p.month, rows: rows.sort(behind), notes: [...(rows.length > 1 ? ["Furthest behind first: not started, then the most left to do."] : []), ...anyMonth(rows.map((r) => r.counts)), ...cutNote] });
    } else if (p.part === "action_list") {
      const read = await each(p.on, async (clientId) => ({ clientId, r: await month(clientId, p.month) }));
      const seen = read.flatMap(({ r }) => (r.month ? [r.month] : []));
      const total = seen.reduce((n, m) => n + leftOf(m.counts), 0);
      const items = seen.flatMap((m) => (m.totalsOnly ? [] : itemsOf(m)));
      const cannot = seen.some((m) => m.totalsOnly);
      const short = items.length > ITEMS_MAX || seen.some((m) => !m.totalsOnly && (m.questions.length < m.counts.questions || m.entries.length < m.counts.waiting || m.breaks.length < m.counts.breaks || m.untouched.length < m.counts.untouched));
      parts.push({
        part: p.part, heading: `Open items for ${monthWords(p.month)}`, month: p.month, total: seen.length ? total : null, whole: seen.length === read.length && !p.more, items: items.slice(0, ITEMS_MAX),
        notes: [
          ...(cannot ? ["You may see how many items are open, not what they say."] : []),
          ...(short ? [`Showing the first ${Math.min(items.length, ITEMS_MAX)}. Open a client's month to see the rest.`] : []),
          ...read.filter(({ r }) => !r.month).map(({ clientId, r }) => `${clientId} could not be read, so its items are not counted: ${cut(r.text)}`),
          ...(total === 0 && seen.length === read.length ? ["Nothing waits for a person."] : []), ...anyMonth(seen.map((m) => m.counts)), ...cutNote,
        ],
      });
    } else if (p.part === "comparison" && p.by === "clients") {
      const rows = await each(p.on, async (clientId): Promise<AmountRow> => {
        const r = await reads.figure({ clientId, ask: p.show, ...p.period, account: COSTS[p.cost], supplier: null, compareWith: null });
        return r.books ? { clientId, label: clientId, amount: r.books.total, currency: r.books.currency, share: null, problem: null, notes: brief(r.books.notes) } : { clientId, label: clientId, amount: null, currency: null, share: null, problem: `No figure: ${cut(r.text)}`, notes: [] };
      });
      const mixed = new Set(rows.flatMap((r) => (r.currency ? [r.currency] : []))).size > 1;
      if (!mixed) drawn(rows).sort((a, b) => (a.amount === null ? 1 : b.amount === null ? -1 : Number(toCents(b.amount) - toCents(a.amount))));
      parts.push({ part: p.part, by: p.by, heading: `${named(p.show, p.cost)} by client, ${when(p.show, p.period)}`, month: p.period.to, rows, change: null, notes: [mixed ? "These clients keep books in different currencies, so they are not ranked against each other." : "Largest first. Each client's figure stands alone; they are not added together.", ...cutNote] });
    } else if (p.part === "comparison") {
      const r = await reads.figure({ clientId: p.clientId, ask: p.show, ...p.period, account: COSTS[p.cost], supplier: null, compareWith: p.earlier });
      const b = r.books;
      const row = (period: { from: string; to: string }, amount: string | null): AmountRow => ({ clientId: p.clientId, label: periodWords(period), amount, currency: b?.currency ?? null, share: null, problem: b ? null : `No figure: ${cut(r.text)}`, notes: [] });
      const rows = drawn([row(p.period, b?.total ?? null), row(p.earlier, b?.compared ?? null)]);
      const change = b?.compared == null ? null : toCents(b.total) - toCents(b.compared);
      parts.push({ part: p.part, by: p.by, heading: `${p.clientId}: ${named(p.show, p.cost)}, two periods`, month: p.period.to, rows, change: change === null ? null : change === 0n ? "No change" : `${fromCents(change < 0n ? -change : change)} ${b!.currency} ${change > 0n ? "more" : "less"}`, notes: b ? [...b.behind, ...b.notes].map((n) => cut(n)) : [] });
    } else if (p.part === "trend") {
      const read = await each(months(p.period), async (m) => ({ m, r: await reads.figure({ clientId: p.clientId, ask: p.show, from: m, to: m, account: COSTS[p.cost], supplier: null, compareWith: null }) }));
      const books = read.flatMap(({ r }) => (r.books ? [r.books] : []));
      // Said once when every month was read the same way; on each month when one came from a source not yet confirmed.
      const one = new Set(books.map((b) => b.source.replace(TIME, ""))).size > 1;
      const mixed = new Set(books.map((b) => b.currency)).size > 1;
      const rows = read.map(({ m, r }): AmountRow => ({ clientId: p.clientId, label: monthWords(m), amount: r.books?.total ?? null, currency: r.books?.currency ?? null, share: null, problem: r.books ? null : `No figure: ${cut(r.text)}`, notes: r.books ? brief(r.books.notes.filter((n) => one || n !== r.books!.source)) : [] }));
      parts.push({ part: p.part, heading: `${p.clientId}: ${named(p.show, p.cost)}, month by month`, clientId: p.clientId, month: p.period.to, rows: mixed ? rows : drawn(rows), notes: [...(mixed ? ["These months are in different currencies, so they are not drawn against each other."] : []), ...(!one && books[0] ? [books[0].source] : [])] });
    } else if (p.part === "ranking") {
      const r = await reads.figure({ clientId: p.clientId, ask: p.show, ...p.period, account: COSTS[p.cost], supplier: null, compareWith: null });
      const b = r.books;
      const all = p.by === "costs" ? b?.groups?.costs : b?.groups?.suppliers;
      const rest = all?.slice(MAX_RANKED) ?? [];
      const sum = (of: Array<{ amount: string }>) => fromCents(of.reduce((n, g) => n + toCents(g.amount), 0n));
      const unnamed = b?.groups?.unnamed ?? "0.00";
      parts.push({
        part: p.part, heading: `${p.clientId}: ${p.by === "suppliers" ? "biggest suppliers" : "biggest costs"}${p.cost === "all" ? "" : `, ${p.cost.replace(/_/g, " ")}`}, ${periodWords(p.period)}`, clientId: p.clientId, month: p.period.to,
        rows: drawn((all ?? []).slice(0, MAX_RANKED).map((g) => ({ clientId: p.clientId, label: cut(g.label), amount: g.amount, currency: b!.currency, share: null, problem: null, notes: [] }))),
        total: all ? b!.total : null, currency: all ? b!.currency : null,
        problem: !b ? `No ranking: ${cut(r.text)}` : !all ? "No ranking: suppliers' names are not shown to your role." : null,
        notes: all ? [
          ...(rest.length ? [`${rest.length} more ${p.by === "suppliers" ? "suppliers" : "costs"} come to ${sum(rest)} ${b!.currency}.`] : []),
          ...(p.by === "suppliers" && toCents(unnamed) !== 0n ? [`${unnamed} ${b!.currency} names no supplier in the books, so it is in the total and in no row.`] : []),
          ...(p.by === "suppliers" ? ["Names are as the books spell them: a supplier under two different names shows as two smaller ones."] : []),
          ...b!.notes.map((n) => cut(n)),
        ] : [],
      });
    } else {
      const r = await reads.figure({ clientId: p.clientId, ask: p.show, ...p.period, account: COSTS[p.cost], supplier: null, compareWith: null });
      parts.push({ part: p.part, heading: `${p.clientId}: ${named(p.show, p.cost)}, ${when(p.show, p.period)}`, clientId: p.clientId, month: p.period.to, amount: r.books?.total ?? null, currency: r.books?.currency ?? null, problem: r.books ? null : `No figure: ${cut(r.text)}`, notes: r.books ? [...r.books.behind, ...r.books.notes].map((n) => cut(n)) : [] });
    }
  }
  return { view: "dashboard", asOf: reads.now().toISOString(), parts };
}

/** What must be known about one row among many: the warnings stay, the list of payments behind one is only counted. */
function brief(notes: string[]): string[] {
  const kept = notes.filter((n) => !n.startsWith("- "));
  const more = notes.map((n) => /^- and (\d+) more$/.exec(n)?.[1]).find(Boolean);
  const listed = notes.length - kept.length - (more ? 1 : 0) + Number(more ?? 0);
  return [...kept.map((n) => cut(n)), ...(listed ? [`${listed} ${listed === 1 ? "payment" : "payments"} behind that warning ${listed === 1 ? "is" : "are"} not listed here. Ask about this client's spending to see ${listed === 1 ? "it" : "them"}.`] : [])];
}
const TIME = /\d{4}-\d{2}-\d{2}T[\d:.]+Z/;
/** needs.ts counts a new document in every month until someone uses it or asks about it. */
const anyMonth = (counts: Array<{ untouched: number } | null>) => (counts.some((c) => c?.untouched) ? ["New documents are the ones nobody has looked at yet, whatever month they belong to."] : []);

/** Each month of a period, first to last. */
function months(p: { from: string; to: string }): string[] {
  const [y, m] = p.from.split("-").map(Number) as [number, number];
  return Array.from({ length: monthsIn(p) }, (_, i) => new Date(Date.UTC(y, m - 1 + i, 1)).toISOString().slice(0, 7));
}

/** Sets each bar against the largest amount. A loss draws no bar: a short bar would read as a small profit. */
function drawn(rows: AmountRow[]): AmountRow[] {
  const most = rows.reduce((m, r) => (r.amount !== null && toCents(r.amount) > m ? toCents(r.amount) : m), 0n);
  for (const r of rows) if (r.amount !== null && most > 0n && toCents(r.amount) >= 0n) r.share = Number((toCents(r.amount) * 100n) / most);
  return rows;
}

// Assumed by Claude:
// - A client that cannot be read is listed first on the board: it is the one nobody knows about.
// - "Furthest behind" counts open items; it does not weigh a question against a signature. No firm has checked that order.
// - Thirty items and 300 letters an item or note. A screen that would still pass 120 KB is refused (tools/dashboard.ts).
