// ask_books (step 21): money questions answered from the client's books. The model picks one of the questions below;
// this code reads the books through the door and does every sum in whole cents. An answer names its period, when the
// books were read and the entries behind it. When the books cannot answer, it says so and gives no figure.
import { party } from "../dsor/duplicates";
import { fromCents, sumCents, toCents } from "../dsor/money";
import type { DoorStore } from "../dsor/store";
import type { AccountBalance, AgingRow, Caller, Decimal, Door, LedgerLine, ReadMeta } from "../dsor/types";
import type { FirmRole } from "../auth/roles";
import { isPay, totalsOnly as onlyTotals } from "./pay";

export const QUESTIONS = ["spend", "profit", "cash", "customers_owe", "suppliers_owed"] as const;
/** Step 38: the same answer as fields, for a screen part. `notes` is what a reader must know; `behind` names the entries. */
export interface BooksFigure {
  total: Decimal; currency: string; compared: Decimal | null; behind: string[]; notes: string[];
  /** The one of `notes` that says when the books were read. */
  source: string;
  /** Spending only: each cost account's part, and each supplier's, largest first. `suppliers` is null for a role that may see no name. */
  groups?: { costs: Group[]; suppliers: Group[] | null; unnamed: Decimal };
}
export interface Group { label: string; amount: Decimal }
export interface BooksQuestion {
  clientId: string;
  ask: (typeof QUESTIONS)[number];
  /** First and last month, as YYYY-MM. Cash and who owes are as of the last month's end. */
  from: string;
  to: string;
  /** A cost account's code, or words from its name. */
  account: string | null;
  supplier: string | null;
  compareWith: { from: string; to: string } | null;
}
export type BooksAnswer = { ok: true; total: Decimal; entries: string[]; say: string; figure: BooksFigure } | { ok: false; say: string };

const MAX_MONTHS = 12;
const MAX_SHOWN = 20;
/** The most accounts named when the one asked for is not there. */
const MAX_ACCOUNTS = 40;
// The approved chart's own numbering (rulebook B2): 4 revenue, 5 job cost, 6 overhead, 7 other income and expense.
const isResult = (a: string) => /^[4-7]\d{4}$/.test(a);
const isCost = (a: string) => /^([56]\d{4}|7[1-9]\d{3})$/.test(a);
const isCash = (a: string) => /^10[1-4]\d{2}$/.test(a);
/** What pays: bank, petty cash and company cards. */
const pays = (a: string) => isCash(a) || /^211\d{2}$/.test(a);
/** Where a cost can sit unseen: equity, and 14900, the account for what the owner must explain. */
const hides = (a: string) => /^(3\d{4}|14900)$/.test(a);

/** A payment, or the part of one, that the books put outside the cost accounts. */
interface Aside { date: string; amount: bigint; memo: string; vendor?: string; where: string[] }

/**
 * Step 34: payments whose entry has its other side in equity or in the ask-owner account, so no cost account shows them.
 * Only what an entry itself proves is counted: an entry taken back in full is left out, one that is part cost counts its
 * outside part only, and lines that do not name their entry are never added up (`unlinked` says there are some).
 */
function unplaced(lines: LedgerLine[]): { asides: Aside[]; unlinked: boolean } {
  const loose = lines.filter((l) => !l.entryId);
  const entries = [...Map.groupBy(lines.filter((l) => l.entryId), (l) => l.entryId!).values()];
  const shape = (entry: LedgerLine[], sign: bigint) => entry.map((l) => `${l.account}:${sign * toCents(l.amount)}`).sort().join();
  const takenBack = new Map<string, number>();
  for (const e of entries) takenBack.set(shape(e, -1n), (takenBack.get(shape(e, -1n)) ?? 0) + 1);
  const asides: Aside[] = [];
  for (const entry of entries) {
    const into = entry.filter((l) => hides(l.account));
    const from = entry.filter((l) => pays(l.account));
    const outside = add(into);
    const paid = -add(from);
    if (outside <= 0n || paid <= 0n) continue;
    const back = takenBack.get(shape(entry, 1n)) ?? 0;
    if (back) { takenBack.set(shape(entry, 1n), back - 1); continue; }
    const where = [...new Set(into.map((l) => l.account))];
    const one = (l: LedgerLine, amount: bigint): Aside => ({ date: l.date, amount, memo: l.memo, ...(l.vendor ? { vendor: l.vendor } : {}), where });
    // The whole payment is outside: show each payment. Otherwise show the outside part as one amount.
    if (outside === paid && from.every((l) => toCents(l.amount) < 0n)) asides.push(...from.map((l) => one(l, -toCents(l.amount))));
    else asides.push(one(into[0]!, outside < paid ? outside : paid));
  }
  return { asides, unlinked: loose.some((l) => hides(l.account) && toCents(l.amount) > 0n) && loose.some((l) => pays(l.account) && toCents(l.amount) < 0n) };
}

function monthsOf(p: { from: string; to: string }): string[] {
  const out: string[] = [];
  const [y, m] = p.from.split("-").map(Number) as [number, number];
  for (let i = 0; i <= MAX_MONTHS; i++) {
    const month = new Date(Date.UTC(y, m - 1 + i, 1)).toISOString().slice(0, 7);
    if (month > p.to) break;
    out.push(month);
  }
  return out;
}
const named = (p: { from: string; to: string }) => (p.from === p.to ? p.from : `${p.from} to ${p.to}`);
const add = (lines: Array<{ amount: string }>) => sumCents(lines.map((l) => l.amount));
const no = (say: string): BooksAnswer => ({ ok: false, say });

export async function askBooks(deps: { door: Door; store: DoorStore }, caller: Caller, q: BooksQuestion, roles: readonly FirmRole[]): Promise<BooksAnswer> {
  const totalsOnly = onlyTotals(roles);
  for (const p of [q, ...(q.compareWith ? [q.compareWith] : [])]) {
    const n = monthsOf(p).length;
    if (n < 1 || n > MAX_MONTHS) return no(`A period runs from its first month to its last, for at most ${MAX_MONTHS} months.`);
  }
  if (q.ask !== "spend" && (q.account || q.supplier)) return no("Only spending can be asked for one account or one supplier.");
  if (q.compareWith && q.ask !== "spend" && q.ask !== "profit") return no("Cash and what is owed are balances at a month's end, given for one month at a time. Ask again for each month, without a comparison.");
  const chart = await deps.door.read(caller, { clientId: q.clientId, month: q.to, what: "trial_balance" });
  if (!chart.ok) return no(chart.message);
  const accounts = chart.value.data as AccountBalance[];
  let currency = accounts[0]?.currency ?? "";
  /** Step 38 (Codex, 24 December 2026): the currency of the accounts a figure is made of. False when they differ. */
  const inOne = (of: AccountBalance[]) => { currency = of[0]?.currency ?? currency; return new Set(of.map((a) => a.currency)).size < 2; };
  const MIXED = "The accounts behind this figure are in more than one currency, so I won't add them up.";
  const label = (code: string) => `${code} ${accounts.find((a) => a.account === code)?.name ?? ""}`.trim();
  const source = (m: ReadMeta) => `Read from the books at ${m.observedAt}${m.origin === "reported" || m.origin === "inferred" ? ", from an export the firm was given, not yet confirmed" : ""}.`;

  if (q.ask === "cash") {
    const cash = accounts.filter((a) => isCash(a.account));
    if (!cash.length) return no("No account in these books is numbered as a bank or cash account in the rulebook's chart, so I can't say.");
    if (!inOne(cash)) return no(MIXED);
    const total = fromCents(sumCents(cash.map((a) => a.balance)));
    const notes = ["This is the balance in the books, not the bank's own figure.", source(chart.value.meta), ...(await caveats(deps, caller, q.clientId, [q.to]))];
    return { ok: true, total, entries: [], figure: { total, currency, compared: null, behind: [], notes, source: source(chart.value.meta) }, say: [`Cash at the end of ${q.to}: ${total} ${currency}.`, ...cash.map((a) => `- ${label(a.account)}: ${a.balance}`), ...notes].join("\n") };
  }
  if (q.ask === "customers_owe" || q.ask === "suppliers_owed") {
    const ours = q.ask === "customers_owe";
    // The list of open bills names no currency of its own, so the books must have only one.
    if (!inOne(accounts)) return no(MIXED);
    const r = await deps.door.read(caller, { clientId: q.clientId, month: q.to, what: ours ? "aging_receivable" : "aging_payable" });
    if (!r.ok) return no(r.message);
    const rows = r.value.data as AgingRow[];
    const total = fromCents(sumCents(rows.map((x) => x.amount)));
    const notes = [`From the list of open ${ours ? "invoices" : "bills"}.`, source(r.value.meta), ...(await caveats(deps, caller, q.clientId, [q.to]))];
    return { ok: true, total, entries: [], figure: { total, currency, compared: null, behind: [], notes, source: source(r.value.meta) }, say: [`${ours ? "Customers owe" : "Owed to suppliers"} at the end of ${q.to}: ${total} ${currency}.`, ...rows.slice(0, MAX_SHOWN).map((x) => `- ${x.party}: ${x.amount}, ${x.ageDays} days old`), ...(rows.length > MAX_SHOWN ? [`- and ${rows.length - MAX_SHOWN} more`] : []), ...notes].join("\n") };
  }

  if (!accounts.some((a) => isResult(a.account))) return no("These books do not use the rulebook's account numbers, so I can't tell income from cost.");
  if (q.account && !accounts.some((a) => a.account === q.account)) {
    // 24 December 2026: each client has its own chart, so a kind of cost may come as a word, or as another chart's code. One name
    // that fits is that account, and the answer names it. Otherwise the client's own cost accounts are listed, to ask again with.
    const word = party(q.account);
    const costs = accounts.filter((a) => isCost(a.account) && !(totalsOnly && isPay(a.account)));
    const isCode = /^\d+$/.test(word);
    const fits = isCode || !word ? [] : costs.filter((a) => ` ${party(label(a.account))}`.includes(` ${word}`)); // From the start of a word: "ice" is not Office supplies.
    // A role that sees pay only in total gets a shorter list, and is told so: never that the chart has no such account.
    const whose = totalsOnly ? "shown to your role" : "on this client's chart";
    if (fits.length === 1) q = { ...q, account: fits[0]!.account };
    else {
      const list = fits.length ? fits : costs;
      const why = fits.length ? `"${q.account}" fits ${fits.length} cost accounts, so I won't guess which was meant.` : isCode ? `Account ${q.account} is not on this client's chart.` : `No cost account ${whose} is called "${q.account}".`;
      return no([why, ...(list.length ? [fits.length ? "They are:" : `The cost accounts ${whose} are:`, ...list.slice(0, MAX_ACCOUNTS).map((a) => `- ${label(a.account)}`), ...(list.length > MAX_ACCOUNTS ? [`- and ${list.length - MAX_ACCOUNTS} more`] : []), "Ask again with the code of the one that was meant."] : [])].join("\n"));
    }
  }
  if (q.account && !isCost(q.account)) return no(`Account ${label(q.account)} is not a cost account, so it has no spending.`);
  if (totalsOnly && q.account && isPay(q.account)) return no("Pay is shown to your role only as one total.");

  if (!inOne(accounts.filter((a) => (q.ask === "profit" ? isResult(a.account) : isCost(a.account)) && (!q.account || a.account === q.account)))) return no(MIXED);

  const read = async (p: { from: string; to: string }): Promise<{ lines: LedgerLine[]; all: LedgerLine[]; meta: ReadMeta } | { refusal: string }> => {
    const lines: LedgerLine[] = [];
    let meta = chart.value.meta;
    for (const month of monthsOf(p)) {
      const r = await deps.door.read(caller, { clientId: q.clientId, month, what: "ledger_lines" });
      if (!r.ok) return { refusal: `The lines of ${month} could not be read: ${r.message}` };
      const mine = (r.value.data as LedgerLine[]).filter((l) => l.date.startsWith(month));
      if (add(mine) !== 0n) return { refusal: `The lines of ${month} do not balance, so what I can read is incomplete. I won't give a figure from it.` };
      lines.push(...mine);
      meta = r.value.meta;
    }
    return { lines: lines.filter((l) => (q.ask === "profit" ? isResult(l.account) : isCost(l.account)) && (!q.account || l.account === q.account)), all: lines, meta };
  };
  const bySupplier = (lines: LedgerLine[]) => (q.supplier ? lines.filter((l) => party(l.vendor).includes(party(q.supplier ?? ""))) : lines);

  const got = await read(q);
  if ("refusal" in got) return no(got.refusal);
  // A payment the books put in equity is not in any cost, so a bare "0.00" or "no cost" would mislead.
  const told = (all: LedgerLine[], period: { from: string; to: string }): string[] => {
    const { asides, unlinked } = unplaced(all);
    const vague = `Some payments in ${named(period)} may be missing from this figure: the books keep them outside the cost accounts. A person has to check, so don't say nothing was spent.`;
    // A viewer gets no amount and no name, and the same words whoever they ask about: one could be a person's pay.
    if (totalsOnly) return asides.length || unlinked ? [vague] : [];
    const mayBe = q.supplier ? asides.filter((x) => !x.vendor || party(x.vendor).includes(party(q.supplier ?? ""))) : asides;
    if (!mayBe.length) return unlinked ? [vague] : [];
    const total = mayBe.reduce((sum, x) => sum + x.amount, 0n);
    const where = [...new Set(mayBe.flatMap((x) => x.where))].sort();
    return [
      `Not in ${q.compareWith ? `the figure for ${named(period)}` : "this figure"}: payments of ${fromCents(total)} ${currency} that the books put in ${where.map(label).join(" and ")}, not in a cost account. They may be the owner's own, or costs in the wrong place, so don't say nothing was spent: a person has to check.`,
      ...mayBe.slice(0, MAX_SHOWN).map((x) => `- ${x.date}: ${fromCents(x.amount)}, ${x.memo}${x.vendor ? `, ${x.vendor}` : ", no supplier named"}`),
      ...(mayBe.length > MAX_SHOWN ? [`- and ${mayBe.length - MAX_SHOWN} more`] : []),
      ...(unlinked ? [vague] : []),
    ];
  };
  const aside = told(got.all, q);
  // A word such as "Fuel" can name an account as well as a supplier. Which one the person meant is theirs to say.
  if (q.supplier && !q.account) {
    const word = party(q.supplier);
    const alsoAccounts = accounts.filter((a) => isCost(a.account) && party(a.name).includes(word));
    const alsoSuppliers = [...new Set(bySupplier(got.lines).map((l) => l.vendor ?? ""))].filter(Boolean).sort();
    if (alsoAccounts.length) return no([`"${q.supplier}" fits ${alsoAccounts.length === 1 ? "an account" : "accounts"} as well as ${alsoSuppliers.length ? "suppliers" : "a supplier name"}, so I won't guess which was meant.`, ...alsoAccounts.map((a) => `- Account ${label(a.account)}`), ...alsoSuppliers.map((v) => `- Supplier ${v}`), "Ask again with the account's code, or with the supplier's fuller name."].join("\n"));
  }
  const lines = bySupplier(got.lines);
  const suppliers = q.supplier ? [...new Map(lines.map((l) => [party(l.vendor), l.vendor ?? ""])).values()].sort() : [];
  if (q.supplier && !lines.length) return no([`No cost from a supplier called "${q.supplier}" is in the books for ${named(q)}.`, ...aside].join("\n"));
  if (totalsOnly && q.supplier && lines.some((l) => isPay(l.account))) return no("Pay is shown to your role only as one total.");

  // Costs are debits in the books and income is a credit: profit turns the sign round, so more is better.
  const sign = q.ask === "profit" ? -1n : 1n;
  const total = sign * add(lines);
  const groups = new Map<string, LedgerLine[]>();
  for (const l of lines) {
    const key = suppliers.length > 1 ? (l.vendor ?? "") : totalsOnly && isPay(l.account) ? "Pay and payroll costs" : label(l.account);
    groups.set(key, [...(groups.get(key) ?? []), l]);
  }
  const idsOf = (some: LedgerLine[]) => (totalsOnly ? [] : [...new Set(some.map((l) => l.entryId ?? l.id))]);
  const entries = idsOf(lines);
  const what = q.ask === "profit" ? "Profit (income less costs)" : `Spending${q.account ? ` on ${label(q.account)}` : ""}${q.supplier ? ` with "${q.supplier}"` : ""}`;
  const costs = q.ask === "spend" && suppliers.length < 2 ? ranked([...groups].map(([name, v]) => ({ label: name, lines: v }))) : null;
  const say = [`${what}, ${named(q)}: ${fromCents(total)} ${currency}.`];
  if (suppliers.length > 1) say.push(`That name fits ${suppliers.length} suppliers, shown apart:`);
  say.push(...[...groups].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `- ${k}: ${fromCents(sign * add(v))}`));
  const shown = (p: { from: string; to: string }, ids: string[]) => (ids.length ? [`Entries of ${named(p)}: ${ids.slice(0, MAX_SHOWN).join(", ")}${ids.length > MAX_SHOWN ? ` and ${ids.length - MAX_SHOWN} more` : ""}.`] : []);
  const behind = [...shown(q, entries)];
  let compared: Decimal | null = null;
  if (q.compareWith) {
    const before = await read(q.compareWith);
    if ("refusal" in before) return no(before.refusal);
    const earlier = bySupplier(before.lines);
    if (totalsOnly && q.supplier && earlier.some((l) => isPay(l.account))) return no("Pay is shown to your role only as one total.");
    const then = sign * add(earlier);
    const change = total - then;
    compared = fromCents(then);
    aside.push(...told(before.all, q.compareWith));
    behind.push(...shown(q.compareWith, idsOf(earlier)));
    say.push(`${named(q.compareWith)}: ${fromCents(then)}. ${change === 0n ? "No change." : `That is ${fromCents(change < 0n ? -change : change)} ${change > 0n ? "more" : "less"} in ${named(q)}.`}`);
  }
  const months = [...new Set([...monthsOf(q), ...(q.compareWith ? monthsOf(q.compareWith) : [])])].sort();
  const [from, open] = [source(got.meta), await caveats(deps, caller, q.clientId, months)];
  say.push(...aside, ...behind, from, ...open);
  return { ok: true, total: fromCents(total), entries, figure: { total: fromCents(total), currency, compared, behind, notes: [...aside, from, ...open], source: from, ...(costs ? { groups: { costs, ...suppliersOf(lines, totalsOnly) } } : {}) }, say: say.join("\n") };
}

const ranked = (groups: Array<{ label: string; lines: LedgerLine[] }>): Group[] =>
  groups.map((g) => ({ label: g.label, cents: add(g.lines) })).sort((a, b) => (a.cents === b.cents ? a.label.localeCompare(b.label) : a.cents < b.cents ? 1 : -1)).map((g) => ({ label: g.label, amount: fromCents(g.cents) }));

/** Step 38: spending by supplier. One supplier is one name, whatever its capitals and spaces; two spellings stay two. */
function suppliersOf(lines: LedgerLine[], totalsOnly: boolean): { suppliers: Group[] | null; unnamed: Decimal } {
  // A role that sees totals only gets no name: one could be a person who is paid.
  if (totalsOnly) return { suppliers: null, unnamed: "0.00" };
  const by = Map.groupBy(lines, (l) => party(l.vendor));
  const unnamed = fromCents(add(by.get("") ?? []));
  by.delete("");
  return { suppliers: ranked([...by.values()].map((v) => ({ label: v[0]!.vendor!.trim().replace(/\s+/g, " "), lines: v }))), unnamed };
}

/** What a reader must know before relying on the figure. */
async function caveats(deps: { door: Door }, caller: Caller, clientId: string, months: string[]): Promise<string[]> {
  const open: string[] = [];
  let left = 0;
  let unsure = 0;
  for (const month of months) {
    const r = await deps.door.month(caller, { clientId, month });
    const papers = r.ok ? [...new Map(r.value.workpapers.map((w) => [w.recon, w])).values()] : [];
    if (!papers.length || papers.some((w) => !w.signedBy)) open.push(month);
    if (r.ok) left += r.value.proposals.filter((p) => p.state === "PENDING_APPROVAL" || p.state === "APPROVED").length;
    if (r.ok) unsure += r.value.proposals.filter((p) => p.state === "EXECUTING" || p.state === "OUTCOME_UNKNOWN").length;
  }
  return [
    ...(open.length ? [`${open.join(", ")} ${open.length === 1 ? "is" : "are"} not closed yet, so this can still change.`] : []),
    ...(left ? [`${left} drafted ${left === 1 ? "entry is" : "entries are"} not in these figures.`] : []),
    ...(unsure ? [`It is not known whether ${unsure} ${unsure === 1 ? "entry" : "entries"} reached the books yet, so ${unsure === 1 ? "it" : "they"} may or may not be in these figures.`] : []),
  ];
}

// Assumed by Claude:
// - "Closed" means every one of the month's balances is signed. There is no separate lock yet.
// - A supplier is found by part of its name. Two suppliers that share the words are shown apart.
// - Which accounts count as pay is read from the approved chart (class TC08). The expert has not checked this list.
// - Only books that use the rulebook's account numbers are answered for spending and profit.
// - Step 34: an owner's draw is in equity too, so the note says "may be". Two entries that are exact opposites in the
//   period asked for are read as one taking the other back.
// - A supplier word that is part of a cost account's name is asked back, even when it also fits a supplier (step 22).
// - (24 December 2026) A kind of cost given in words is taken as the one cost account whose name holds them. The answer names
//   that account, so a wrong match can be seen. Two or more are asked back.
