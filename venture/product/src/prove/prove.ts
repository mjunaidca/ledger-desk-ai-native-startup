// Proving a month: read the books through the door, compare each balance with its document,
// and record a workpaper for each. Money is compared in whole cents, in code. No balancing
// amount is ever proposed here (rulebook D2.1.2): a difference becomes a break for a person.
import { fromCents, toCents } from "../dsor/money";
import type { DoorStore } from "../dsor/store";
import type { AccountBalance, Caller, Door, ReadMeta } from "../dsor/types";
import { type Break, type ProveResult, RECON_ACCOUNT, type ReconId, SLICE_RECONS, type SourceDocument, type Workpaper } from "./types";

export interface ProveDeps {
  door: Door;
  store: DoorStore;
  rulebookVersion: string;
  now(): Date;
}

function lastDay(month: string): string {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

const cited = (d: SourceDocument) => ({ id: d.id, asOf: d.asOf, pulledAt: d.pulledAt, balance: d.balance, fingerprint: d.fingerprint, origin: d.origin });

export async function proveMonth(
  deps: ProveDeps,
  caller: Caller,
  req: { clientId: string; month: string; documents: SourceDocument[]; recons?: readonly ReconId[] },
): Promise<ProveResult> {
  const read = await deps.door.read(caller, { clientId: req.clientId, month: req.month, what: "trial_balance" });
  if (!read.ok) {
    // The month stops. Nothing is guessed and nothing is carried on from an earlier read.
    const questions = read.code === "MAPPING_MISMATCH" ? ["The export's columns do not tie to its own totals. Please check and fix the column mapping."] : [];
    return { workpapers: [], breaks: [], questions, stopped: { code: read.code, reason: read.message } };
  }
  const accounts = read.value.data as AccountBalance[];
  const bookRead: ReadMeta = read.value.meta;
  const reported = (o: string) => o === "reported" || o === "inferred";
  const ageDays = Math.max(0, Math.floor((deps.now().getTime() - Date.parse(`${lastDay(req.month)}T00:00:00Z`)) / 86_400_000));

  const workpapers: Workpaper[] = [];
  const breaks: Break[] = [];
  const questions: string[] = [];
  // The firm's own list of which account each reconciliation proves for this client. Where it names
  // an account, a document cannot move the reconciliation to another one.
  const listed = (await deps.store.client(caller.firmId, req.clientId))?.reconAccounts ?? {};
  for (const recon of req.recons ?? SLICE_RECONS) {
    // A document speaks for the month it is dated in. One from another month proves nothing about this one, even when its amount fits.
    const ofMonth = (d: SourceDocument) => d.asOf.slice(0, 7) === req.month;
    const held = req.documents.filter((d) => d.recon === recon);
    const supplied = held.find(ofMonth) ?? held[0];
    const wrongMonth = supplied !== undefined && !ofMonth(supplied);
    const wrongAccount = supplied !== undefined && listed[recon] !== undefined && supplied.account !== listed[recon];
    if (wrongAccount) questions.push(`The document for ${recon} is for account ${supplied.account}, and this client's list names ${listed[recon]}. It was not used.`);
    else if (wrongMonth) questions.push(`The document for ${recon} is dated ${supplied.asOf}, which is not in ${req.month}. It was not used. Please send the one for ${req.month}.`);
    const doc = wrongAccount || wrongMonth ? undefined : supplied;
    const account = listed[recon] ?? (wrongMonth ? supplied.account : doc?.account) ?? RECON_ACCOUNT[recon];
    const onBooks = accounts.find((a) => a.account === account);
    const bookBalance = onBooks?.balance ?? "0.00";
    const base = { clientId: req.clientId, month: req.month, recon, account, bookBalance, bookRead, booksMoved: false, rulebookVersion: deps.rulebookVersion, preparedBy: caller.userId };
    if (!onBooks && recon !== "R27") questions.push(`Account ${account} (${recon}) is not on the trial balance. Please check the chart of accounts.`);
    if (!doc || (!onBooks && recon !== "R27")) {
      if (!doc && !wrongAccount && !wrongMonth) questions.push(`The document for account ${account} (${recon}) is missing for ${req.month}. Please supply it.`);
      workpapers.push(await deps.store.saveWorkpaper(caller.firmId, { ...base, ...(wrongMonth && !wrongAccount ? { document: cited(supplied) } : {}), reconcilingItems: [], difference: bookBalance, status: "missing_document", draft: reported(bookRead.origin), ruleIds: ["D2.1.1"] }));
      continue;
    }
    const items = doc.items ?? [];
    const difference = toCents(bookBalance) - toCents(doc.balance) - items.reduce((sum, i) => sum + toCents(i.amount), 0n);
    const proved = difference === 0n;
    const saved = await deps.store.saveWorkpaper(caller.firmId, {
      ...base,
      document: cited(doc),
      reconcilingItems: items.map((i) => ({ ...i })),
      difference: fromCents(difference),
      status: proved ? "proved" : "break",
      draft: reported(bookRead.origin) || reported(doc.origin),
      ruleIds: proved ? ["D2.1.1"] : ["D2.1.1", "D2.1.2"],
    });
    workpapers.push(saved);
    if (!proved) breaks.push({ id: `brk-${saved.id}`, workpaperId: saved.id, recon, account, amount: fromCents(difference), ageDays });
  }
  return { workpapers, breaks, questions };
}

/** Reads the books again and marks a workpaper whose balance has moved since it was prepared, or whose client moved to other books. */
export async function recheckWorkpaper(deps: ProveDeps, caller: Caller, req: { workpaperId: string }): Promise<Workpaper> {
  const w = await deps.store.workpaper(caller.firmId, req.workpaperId);
  if (!w) throw new Error("Not found.");
  const read = await deps.door.read(caller, { clientId: w.clientId, month: w.month, what: "trial_balance" });
  if (!read.ok) throw new Error(read.message);
  const now = (read.value.data as AccountBalance[]).find((a) => a.account === w.account)?.balance ?? "0.00";
  if (now !== w.bookBalance || read.value.meta.adapter !== w.bookRead.adapter) await deps.store.markBooksMoved(caller.firmId, w.id);
  return (await deps.store.workpaper(caller.firmId, w.id)) ?? w;
}

// Assumed by Claude:
// - A document must be dated inside the month. The rulebook lets a lender's statement be "at or nearest the month end" (D2.2, R04) and gives no number of days, so one dated a few days into the next month is asked about, not used. The expert can set a tolerance.
