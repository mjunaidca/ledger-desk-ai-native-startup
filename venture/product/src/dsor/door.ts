// The governed door (DSoR): the only way to a client's books.
// Every operation runs the same order (DSoR specification v1.4.0, section 21): who is calling,
// which firm, which client they are assigned to, their role from our own records, the
// idempotency claim, the rules, the matching approval; then the decision is recorded, then the
// intent, and only then is an adapter asked to do anything. This does not claim full conformance.
import { isWritten } from "../approval/outcomes";
import { readLink, verifyLink } from "../approval/link";
import { hasRole } from "../auth/roles";
import { reviewList } from "../approval/sample";
import { otherMonth } from "../prove/types";
import { checkImport } from "../import/package";
import { changeSince, earlierOf, monthsBack } from "./category";
import { CORRECTIONS_OFF, couldRepeat, isCorrection, isCost, repeats, sayRepeat, whyNotByJournal, whyNotCorrect } from "./correction";
import { matchesInBooks, matchesWaiting, MATCH_TEST, monthsToRead } from "./duplicates";
import { fingerprintOf, isDecimal, sumCents, toCents } from "./money";
import { missingOfSet } from "./parts";
import { type Approval, type DoorStore, type LastLook, StoreUnavailable, type StoredProposal, SYSTEM_NAMES } from "./store";
import {
  type AdapterName,
  AdapterError,
  type AdmittedRules,
  type ApprovalChannel,
  type BooksRef,
  type Caller,
  type CategoryChange,
  type DecisionRecord,
  type Door,
  type DoorErr,
  type DoorErrorCode,
  type DoorOk,
  type DoorOutcome,
  type DoorResult,
  type EntryInput,
  type ExceptionReason,
  type LedgerLine,
  type LedgerPort,
  type PossibleDuplicate,
  type PostedEntry,
  type MappingCheck,
  type MayStillPost,
  type Proposal,
  type ProposalState,
  type RetryClass,
  type Role,
} from "./types";

export interface DoorDeps {
  store: DoorStore;
  /** Opens the client's books. `adapter` is the name in the client's settings, read by the door itself; never from tool input. */
  adapterFor(books: BooksRef, adapter: AdapterName): LedgerPort;
  rules: AdmittedRules;
  /** The secret that signs approval links. A Worker secret in the product; a public test value in tests. */
  linkSecret: string;
  now(): Date;
  /** Step 45: whether a correction without a document may be saved or posted. Not given: no (CHAT_CORRECTION is off everywhere). */
  corrections?: boolean;
}

/** sha256 over the canonical JSON of a value, as "sha256:<hex>". */
export async function payloadHash(value: unknown): Promise<string> {
  return fingerprintOf(value);
}

/** What a signing link binds each workpaper to: the figures the reviewer is shown. */
export async function workpaperHash(w: Pick<import("../prove/types").Workpaper, "recon" | "account" | "bookBalance" | "document" | "difference">): Promise<string> {
  return fingerprintOf({ recon: w.recon, account: w.account, bookBalance: w.bookBalance, document: w.document?.fingerprint ?? "", difference: w.difference });
}

/** How long an approval counts before the entry must be proposed again. */
const APPROVAL_TTL_MS = 14 * 24 * 60 * 60 * 1000;

const RETRY: Partial<Record<DoorErrorCode, RetryClass>> = {
  APPROVAL_INVALIDATED: "after_state_refresh",
  STALE_STATE: "after_state_refresh",
  OUTCOME_UNKNOWN: "after_reconciliation",
  CONNECTOR_UNAVAILABLE: "safe_same_key",
  EVIDENCE_STORE_UNAVAILABLE: "safe_same_key",
};

/** Step 45: whether the books hold what the reviewer approved: the same day, and the same total in every account. */
function asApproved(held: Pick<PostedEntry, "date" | "lines">, approved: EntryInput): boolean {
  const left = new Map<string, bigint>();
  for (const l of held.lines) left.set(l.account, (left.get(l.account) ?? 0n) + toCents(l.amount));
  for (const l of approved.lines) left.set(l.account, (left.get(l.account) ?? 0n) - toCents(l.amount));
  return held.date === approved.date && [...left.values()].every((cents) => cents === 0n);
}
const NOT_AS_APPROVED = "The books hold this entry, but its date, accounts or amounts are not the ones that were approved. It is not recorded as posted, and nothing is posted again. A person must look at it in the books.";

const NOT_FOUND_PROVES_NOTHING = "This entry is not in the books under its number. Someone may have renumbered it there, so that does not show that it was never posted. It stays unknown, and nothing is posted again. A reviewer must look in the books and say what became of it.";

/** A port reads what is owed as of a day, and the door is asked for a month. */
function lastDayOf(month: string): string {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

const OTHER_COMPANY = "the client is connected to another company than the one this was drafted for";
const OTHER_COMPANY_NOW = "The client is connected to another company than the one this entry was drafted for. Nothing was posted. Propose the entry again.";

/** One message for "it does not exist" and "you may not see it", so neither reveals the other (DSOR-ERR-01b). */
const NOT_FOUND = "Not found.";
/** An entry in one of these states was sent to the books or handed over, or may have been. */
const SENT: ReadonlySet<ProposalState> = new Set(["EXECUTING", "OUTCOME_UNKNOWN", "COMMITTED", "HANDED_OVER"]);
const SAME_COST_CAUSE = "the books now show what looks like the same cost";
const SAME_COST_SINCE = "The books now show what looks like the same cost, entered after this was drafted. Nothing was posted. The reviewer must decide on it again.";

/** Why an approved entry is not posted, and what it becomes. */
interface WhyNot { to: "INVALIDATED" | "EXPIRED"; cause: string; code: DoorErrorCode; message: string }

interface Ctx {
  op: string;
  caller: Caller;
  requestId: string;
  /** Step 24 (founder's decision, 18 December 2026): roles are a list, read from our own records. */
  roles: readonly Role[];
  kind: "human" | "ai";
  clientId: string | null;
}

class Refusal extends Error {
  constructor(
    public readonly code: DoorErrorCode,
    message: string,
    public readonly extra: Partial<DecisionRecord> = {},
  ) {
    super(message);
  }
}

/**
 * The name on record when code settles an unknown post by reading the books (the founder's decision, 13 December
 * 2026). It is nobody's account: no firm can list a member whose name starts with "system:", so the door refuses it.
 */
export const SETTLING = `${SYSTEM_NAMES}reconciliation`;

/**
 * The one thing code may do under the system's name. It is kept apart from the door, which the AI's tools are given.
 * The firm and the client come from the caller's own code, never from input.
 */
export interface Settler {
  settleUnknown(on: { firmId: string; clientId: string; proposalId: string }): Promise<DoorResult<Proposal>>;
}

export function createDoor(deps: DoorDeps): Door {
  return createDoorAndSettler(deps).door;
}

export function createDoorAndSettler(deps: DoorDeps): { door: Door; settler: Settler } {
  const { store, rules } = deps;
  let requests = 0;
  const at = () => deps.now().toISOString();

  /** Runs one operation: authority first, the decision recorded before any answer, refusals included. */
  // A rule is admitted by its own number, or as a numbered sub-rule of an admitted document (D2.1.2 under D2.1).
  const isAdmitted = (ruleId: string) => rules.admitted.has(ruleId) || (ruleId.split(".").length === 3 && rules.admitted.has(ruleId.split(".").slice(0, 2).join(".")));

  async function run<T>(op: string, caller: Caller, clientId: string | null, body: (ctx: Ctx) => Promise<{ outcome: DoorOutcome; value: T; decision?: Partial<DecisionRecord>; after?: (decisionId: string) => Promise<DoorOk<T> | DoorErr | void> }>, bySystem = false): Promise<DoorOk<T> | DoorErr> {
    const requestId = `req_${++requests}_${crypto.randomUUID()}`;
    const base = { at: at(), operation: op, callerId: caller.userId, firmId: caller.firmId, clientId: null as string | null, ruleIds: [] as string[] };
    const refuse = async (code: DoorErrorCode, message: string, extra: Partial<DecisionRecord> = {}): Promise<DoorErr> => {
      try {
        const d = await store.recordDecision({ ...base, ...extra, outcome: "DENY", code, reason: extra.reason ?? message });
        return { ok: false, code, retry: RETRY[code] ?? "never", message, decisionId: d.id, requestId };
      } catch (e) {
        if (!(e instanceof StoreUnavailable)) throw e;
        return { ok: false, code: "EVIDENCE_STORE_UNAVAILABLE", retry: "safe_same_key", message: "The decision could not be recorded, so nothing was done.", decisionId: "", requestId };
      }
    };
    try {
      // 1 to 3: identity, firm, and the role from our own records, not from the caller's claim.
      // Only the settler below runs as the system, which is no member and has no assignments.
      let member = bySystem ? { roles: caller.roles, kind: caller.kind } : await store.member(caller.firmId, caller.userId);
      if (!member) return await refuse("AUTHORIZATION_DENIED", "You are not a member of this firm.");
      // The second wall: the client must exist in this firm and this person must be assigned to it.
      if (clientId !== null) {
        // The role that counts from here is the one read together with the assignment, not the one read before it.
        const theirs = bySystem ? member : await store.memberFor(caller.firmId, caller.userId, clientId);
        if (theirs) member = theirs;
        const known = (await store.client(caller.firmId, clientId)) && theirs;
        if (!known) return await refuse("RESOURCE_NOT_FOUND", NOT_FOUND, { reason: "client not found in the firm, or the caller is not assigned to it" });
        base.clientId = clientId;
      }
      const ctx: Ctx = { op, caller, requestId, roles: member.roles, kind: member.kind, clientId };
      const done = await body(ctx);
      if (done.decision?.clientId) base.clientId = done.decision.clientId;
      // 11: the decision is recorded before anything else happens.
      const d = await store.recordDecision({ ...base, outcome: "ALLOW", ...done.decision });
      if (done.after) {
        const later = await done.after(d.id);
        if (later) return later;
      }
      return { ok: true, outcome: done.outcome, value: done.value, decisionId: d.id, requestId };
    } catch (e) {
      if (e instanceof Refusal) return await refuse(e.code, e.message, e.extra);
      if (e instanceof StoreUnavailable) return { ok: false, code: "EVIDENCE_STORE_UNAVAILABLE", retry: "safe_same_key", message: "The record could not be written, so nothing was done.", decisionId: "", requestId };
      if (e instanceof AdapterError) {
        const [code, message] = adapterRefusal(e);
        return await refuse(code, message);
      }
      throw e;
    }
  }

  function adapterRefusal(e: AdapterError): [DoorErrorCode, string] {
    switch (e.code) {
      case "ACCESS_REVOKED":
        return ["CONNECTOR_UNAVAILABLE", "Access to the client's books was revoked. Nothing was read or posted."];
      case "MAPPING_MISMATCH":
        return ["MAPPING_MISMATCH", e.message];
      case "WRONG_EXPORT":
        return ["VALIDATION_FAILED", e.message];
      case "NOT_FOUND":
        return ["RESOURCE_NOT_FOUND", NOT_FOUND];
      case "NOT_CONNECTED":
        return ["UNSUPPORTED_CAPABILITY", e.message];
      case "READ_ONLY":
        return ["UNSUPPORTED_CAPABILITY", "These books are read-only to us."];
      case "TIMEOUT":
        return ["CONNECTOR_UNAVAILABLE", "The client's books did not answer in time."];
      case "BUSY":
        return ["CONNECTOR_UNAVAILABLE", e.message];
      case "OTHER_BOOKS":
        return ["STALE_STATE", e.message];
      case "UNSURE":
        return ["OUTCOME_UNKNOWN", e.message];
      default:
        return ["CONFLICT", e.message];
    }
  }

  /** Reads the three balances a reviewer checks for an export: cash, receivables, payables. */
  async function readMappingCheck(ctx: Ctx, clientId: string, month: string): Promise<MappingCheck> {
    const b: BooksRef = { firmId: ctx.caller.firmId, clientId };
    const tb = await (await openBooks(b)).trialBalance(b, month);
    if (!tb.meta.mappingFingerprint) throw new Refusal("UNSUPPORTED_CAPABILITY", "These books are read directly, so there is no column mapping to check.");
    const wanted = (await store.client(ctx.caller.firmId, clientId))?.mappingCheckAccounts ?? [];
    const balances = wanted.map((account) => {
      const found = tb.data.find((a) => a.account === account);
      if (!found) throw new Refusal("MAPPING_MISMATCH", `Account ${account} is not in the export, so the mapping cannot be checked.`);
      return { account, name: found.name, balance: found.balance };
    });
    return { mappingFingerprint: tb.meta.mappingFingerprint, balances };
  }

  async function openBooks(b: BooksRef): Promise<LedgerPort> {
    const client = await store.client(b.firmId, b.clientId);
    if (!client) throw new Refusal("RESOURCE_NOT_FOUND", NOT_FOUND);
    return deps.adapterFor(b, client.adapter);
  }
  const books = (ctx: Ctx, clientId: string): BooksRef => ({ firmId: ctx.caller.firmId, clientId });

  /** One month's lines. An export holds one month: the others are not on file, so only the entry's own must be there. */
  async function linesOf(b: BooksRef, port: LedgerPort, entry: EntryInput, month: string): Promise<LedgerLine[]> {
    try {
      return (await port.ledgerLines(b, month)).data;
    } catch (e) {
      if (month !== entry.month && e instanceof AdapterError && e.code === "WRONG_EXPORT") return [];
      throw e;
    }
  }

  /** Was the vendor under another category last time? Reads back a month at a time, and stops at the first that has the vendor. */
  async function categoryChange(b: BooksRef, port: LedgerPort, entry: EntryInput): Promise<CategoryChange | undefined> {
    if (!entry.vendor) return undefined;
    for (const month of monthsBack(entry.month)) {
      const earlier = earlierOf(entry, await linesOf(b, port, entry, month), await store.proposalsFor(b.firmId, b.clientId, month));
      if (earlier.length) return changeSince(entry, earlier);
    }
    return undefined;
  }

  /**
   * The rulebook's match test, against the books as they are now. `known` holds our own entries already accounted
   * for: their lines in the books are not told a second time. Books that cannot be read are an error, never "none".
   */
  async function seenInBooks(b: BooksRef, port: LedgerPort, entry: EntryInput, known: string[]): Promise<PossibleDuplicate[]> {
    if (!entry.vendor) return [];
    const windowDays = (await store.client(b.firmId, b.clientId))?.matchWindowDays ?? 0;
    const lines: LedgerLine[] = [];
    for (const month of monthsToRead(entry, windowDays)) lines.push(...(await linesOf(b, port, entry, month)));
    const ours = new Set<string>();
    for (const id of known) ours.add((await store.proposal(b.firmId, id))?.entryId ?? "");
    return matchesInBooks(entry, lines, windowDays).filter((d) => !ours.has(d.ref));
  }
  async function possibleDuplicates(b: BooksRef, port: LedgerPort, entry: EntryInput): Promise<PossibleDuplicate[]> {
    if (!entry.vendor) return [];
    const windowDays = (await store.client(b.firmId, b.clientId))?.matchWindowDays ?? 0;
    const proposals = (await Promise.all(monthsToRead(entry, windowDays).map((m) => store.proposalsFor(b.firmId, b.clientId, m)))).flat();
    const waiting = matchesWaiting(entry, proposals, windowDays);
    return [...waiting, ...(await seenInBooks(b, port, entry, waiting.map((d) => d.ref)))];
  }

  /** Whether this client is the caller's. Their role is read in the same look, and is the one the rest of the call goes by. */
  async function isTheirs(ctx: Ctx, clientId: string): Promise<boolean> {
    const member = await store.memberFor(ctx.caller.firmId, ctx.caller.userId, clientId);
    if (member) [ctx.roles, ctx.kind] = [member.roles, member.kind];
    return member !== null;
  }
  /** Loads a proposal the caller may see. Another firm's or an unassigned client's reads as not found. */
  async function visibleProposal(ctx: Ctx, proposalId: string): Promise<StoredProposal> {
    const p = await store.proposal(ctx.caller.firmId, proposalId);
    if (!p || !(await isTheirs(ctx, p.clientId))) throw new Refusal("RESOURCE_NOT_FOUND", NOT_FOUND, { reason: "proposal not found, or for a client the caller is not assigned to" });
    return p;
  }
  const plain = ({ firmId: _f, entryId: _e, file: _x, ...p }: StoredProposal): Proposal => p;

  /** The books an entry was sent to, which the client's settings or connection may no longer name, and what they show under its key. */
  async function lookInBooksSentTo(ctx: Ctx, p: StoredProposal) {
    const evidence = { clientId: p.clientId, payloadHash: p.payloadHash };
    if (p.state !== "OUTCOME_UNKNOWN") throw new Refusal("CONFLICT", "This proposal's outcome is not unknown.", evidence);
    const intent = await store.intentFor(ctx.caller.firmId, p.id);
    const company = intent?.company ?? p.booksCompany;
    const b: BooksRef = { ...books(ctx, p.clientId), ...(company ? { company } : {}) };
    const port = intent ? deps.adapterFor(b, intent.adapter) : await openBooks(b);
    // Asked before the read: a time that runs out during the read proves nothing about it.
    const mayStillLand = !!intent && deps.now().getTime() < Date.parse(intent.at) + port.landsWithinMs;
    const found = await port.findByKey(b, `post:${p.id}`).catch((e: unknown) => {
      if (e instanceof AdapterError && e.code === "OTHER_BOOKS") throw new Refusal("OUTCOME_UNKNOWN", "The client is connected to another company now than the one this entry was sent to, so it cannot be looked for. Connect the first company again to settle it.", evidence);
      throw e;
    });
    if (!found && mayStillLand) throw new Refusal("OUTCOME_UNKNOWN", "This entry is not in the books yet, and it may still arrive. Read them again later; nothing is posted until then.", evidence);
    // An outside system's entry can be changed by hand before this read. Its key says it is ours, not that it is still what was approved.
    if (found && !asApproved(found, p.entry)) throw new Refusal("OUTCOME_UNKNOWN", NOT_AS_APPROVED, evidence);
    return { evidence, b, port, intent, found };
  }

  /** Settles an unknown outcome by reading the books, and never by posting. Who may ask is checked before this. */
  async function settle(ctx: Ctx, p: StoredProposal) {
    const { evidence, port, intent, found } = await lookInBooksSentTo(ctx, p);
    if (!found && port.missProvesNothing) throw new Refusal("OUTCOME_UNKNOWN", NOT_FOUND_PROVES_NOTHING, evidence);
    const to: "COMMITTED" | "FAILED" = found ? "COMMITTED" : "FAILED";
    return {
      outcome: "RECONCILED" as const,
      value: { ...plain(p), state: to },
      decision: evidence,
      after: async () => {
        if (intent) await store.finishIntent(ctx.caller.firmId, intent.id, to);
        await store.moveProposal(ctx.caller.firmId, p.id, ["OUTCOME_UNKNOWN"], to, ctx.caller.userId, "reconciliation read of the books", found ? { entryId: found.entryId } : undefined);
      },
    };
  }

  /**
   * Why an approved entry may not be posted now, or undefined. It is asked before the books are read and again just before
   * the post. The clock is read last, so an approval that runs out while the records are read has run out.
   */
  async function whyNotPost(ctx: Ctx, p: StoredProposal, approval: Approval, records: LastLook = store): Promise<WhyNot | undefined> {
    const firmId = ctx.caller.firmId;
    const stillAdmitted = isAdmitted(p.entry.ruleId) && p.entry.rulebookVersion === rules.version;
    if (!stillAdmitted || (await records.preparedInMonth(firmId, p.clientId, p.month, approval.approverId))) {
      return { to: "INVALIDATED", cause: stillAdmitted ? "the approver has since prepared an entry in the month" : "the rule is no longer admitted", code: "APPROVAL_INVALIDATED", message: "The approval no longer holds. Propose the entry again." };
    }
    // Step 23, authority at run time: the approval counts only while its approver is still a reviewer of this
    // client, read from the firm's records now. A reviewer removed or demoted after approving posts nothing.
    const approver = await records.memberFor(firmId, approval.approverId, p.clientId);
    if (!(hasRole(approver?.roles, "reviewer") && approver?.kind === "human")) {
      return { to: "INVALIDATED", cause: "the approver is no longer a reviewer of this client", code: "APPROVAL_INVALIDATED", message: "The person who approved this entry is no longer a reviewer of this client, so nothing was posted. A current reviewer must decide on it again." };
    }
    if ((await records.client(firmId, p.clientId))?.adapter !== p.books) {
      return { to: "INVALIDATED", cause: "the client's books are not the ones this was drafted for", code: "STALE_STATE", message: "The client's books are not the ones this entry was drafted for. Nothing was posted. The reviewer must decide on it again." };
    }
    // Step 45: one drafted while corrections by chat were on is not posted once they are off.
    if (!deps.corrections && isCorrection(p.entry)) {
      return { to: "INVALIDATED", cause: "corrections by chat are off", code: "STALE_STATE", message: `${CORRECTIONS_OFF} Nothing was posted.` };
    }
    // Step 45: two approved entries can be the same correction, one with a document and one without. Only the first is posted.
    if (couldRepeat(p.entry) && repeats(p.entry, await records.proposalsFor(firmId, p.clientId, p.month), SENT, p.id)) {
      return { to: "INVALIDATED", cause: "another entry already makes this correction", code: "STALE_STATE", message: "Another entry already makes this correction, so this one was not posted. The reviewer must look at both." };
    }
    if (deps.now().getTime() >= approval.expiresAt) return { to: "EXPIRED", cause: "approval expired", code: "APPROVAL_EXPIRED", message: "The approval has expired. Propose the entry again." };
    return undefined;
  }

  /** The batch-lane proposals a batch decision names, each checked against its stored hash. */
  /** States in which an approval, though on record, did not lead anywhere. */
  const NOT_APPROVED: ReadonlySet<string> = new Set(["PENDING_APPROVAL", "REJECTED", "EXPIRED"]);
  const tooLate = (ctx: Ctx, decisionId: string): DoorErr => ({ ok: false, code: "CONFLICT", retry: "never", message: "Someone else decided on this batch first. Nothing was changed by this press.", decisionId, requestId: ctx.requestId });
  async function batchOf(ctx: Ctx, req: { clientId: string; month: string; payloadHashes: Record<string, string> }): Promise<StoredProposal[]> {
    const found: StoredProposal[] = [];
    for (const [proposalId, hash] of Object.entries(req.payloadHashes)) {
      const p = await store.proposal(ctx.caller.firmId, proposalId);
      if (!p || p.clientId !== req.clientId || p.month !== req.month) throw new Refusal("RESOURCE_NOT_FOUND", NOT_FOUND);
      if (p.payloadHash !== hash) throw new Refusal("APPROVAL_MISMATCH", "The decision does not match the stored entry. Nothing was changed.", { payloadHash: hash });
      if (p.lane === "batch") found.push(p);
    }
    return found;
  }

  /** An approval comes from a human reviewer, directly: on the approval screen or by their own signed link. */
  async function requireApprover(ctx: Ctx, channel: ApprovalChannel, expect: { clientId: string; month: string; target: { kind: "batch" } | { kind: "exception"; proposalId: string }; payloadHash: string }) {
    if (ctx.kind !== "human" || !hasRole(ctx.roles, "reviewer")) throw new Refusal("AUTHORIZATION_DENIED", "Only the firm's reviewer can approve or reject.");
    if (channel.kind === "relayed") throw new Refusal("AUTHORIZATION_DENIED", "An approval typed into a chat does not count. Use the approval screen or the signed link.");
    if (channel.kind === "signed_link") {
      const check = await verifyLink(channel.token, deps.linkSecret, deps.now().getTime());
      if (!check.ok) throw check.reason === "expired" ? new Refusal("APPROVAL_EXPIRED", "This approval link has expired.") : new Refusal("AUTHORIZATION_DENIED", "This approval link is not valid.");
      const c = check.claims;
      const sameTarget = c.target.kind === expect.target.kind && (c.target.kind === "batch" || (c.target.kind === "exception" && expect.target.kind === "exception" && c.target.proposalId === expect.target.proposalId));
      if (c.reviewerId !== ctx.caller.userId || c.firmId !== ctx.caller.firmId || c.clientId !== expect.clientId || c.month !== expect.month || !sameTarget || c.payloadHash !== expect.payloadHash) {
        throw new Refusal("AUTHORIZATION_DENIED", "This approval link is not for this reviewer and this item.");
      }
    }
    // Rulebook 0.3.1: the reviewer of a month prepared no entry in that month.
    if (await store.preparedInMonth(ctx.caller.firmId, expect.clientId, expect.month, ctx.caller.userId)) {
      throw new Refusal("SOD_VIOLATION", "You prepared an entry in this month, so another reviewer must decide.");
    }
  }

  function validate(entry: EntryInput, key: string) {
    const bad = (why: string) => new Refusal("VALIDATION_FAILED", why);
    if (!key) throw bad("An idempotency key is required.");
    if (!/^\d{4}-\d{2}$/.test(entry.month) || !entry.date.startsWith(entry.month)) throw bad("The entry's date is not in its month.");
    if (!Array.isArray(entry.lines) || entry.lines.length < 2) throw bad("An entry needs at least two lines.");
    if (entry.lines.some((l) => !l.account || !isDecimal(l.amount))) throw bad("Every line needs an account and an exact decimal amount.");
    if (sumCents(entry.lines.map((l) => l.amount)) !== 0n) throw bad("The entry's lines do not sum to zero.");
    if (!entry.currency) throw bad("The entry needs a currency.");
  }

  /** Everything a signature needs, for one workpaper, read now. Refuses, or gives the evidence for the decision. */
  async function checkSignature(ctx: Ctx, workpaperId: string, req: { channel: ApprovalChannel; payloadHashes: Record<string, string> }) {
    const w = await store.workpaper(ctx.caller.firmId, workpaperId);
    if (!w || !(await isTheirs(ctx, w.clientId))) throw new Refusal("RESOURCE_NOT_FOUND", NOT_FOUND);
    const evidence = { clientId: w.clientId, ruleIds: w.ruleIds, rulebookVersion: w.rulebookVersion };
    const refuse = (code: DoorErrorCode, message: string) => new Refusal(code, message, evidence);
    if (ctx.kind !== "human" || !hasRole(ctx.roles, "reviewer")) throw refuse("AUTHORIZATION_DENIED", "Only the firm's reviewer can sign.");
    // Step 20 (his ask, 13 December 2026): a signature is the reviewer's own act, by their own
    // signed link for this workpaper as it is now. A chat, even the reviewer's own, cannot sign.
    const channel = req.channel;
    if (channel?.kind !== "signed_link") throw refuse("AUTHORIZATION_DENIED", "A workpaper is signed only by the reviewer's own signing link, never in a chat.");
    const check = await verifyLink(channel.token, deps.linkSecret, deps.now().getTime());
    if (!check.ok) throw check.reason === "expired" ? refuse("APPROVAL_EXPIRED", "This signing link has expired.") : refuse("AUTHORIZATION_DENIED", "This signing link is not valid.");
    const c = check.claims;
    const hashes = req.payloadHashes ?? {};
    const forThis = c.reviewerId === ctx.caller.userId && c.firmId === ctx.caller.firmId && c.clientId === w.clientId && c.month === w.month && c.target.kind === "workpapers";
    if (!forThis || c.payloadHash !== (await fingerprintOf(hashes)) || hashes[w.id] !== (await workpaperHash(w))) {
      throw refuse("AUTHORIZATION_DENIED", "This signing link is not for this reviewer and this workpaper as it is now.");
    }
    if (w.preparedBy === ctx.caller.userId || (await store.preparedInMonth(ctx.caller.firmId, w.clientId, w.month, ctx.caller.userId))) {
      throw refuse("SOD_VIOLATION", "You prepared work in this month, so another reviewer must sign.");
    }
    if (w.booksMoved) throw refuse("STALE_STATE", "The books have changed since this workpaper was prepared. It must be re-read first.");
    if (w.draft) throw refuse("POLICY_DENIED", "This workpaper rests on a reported figure. Confirm the source first.");
    const dated = otherMonth(w);
    if (dated) throw refuse("POLICY_DENIED", `The document for this balance is dated ${dated}, which is not in ${w.month}. Please send the one for ${w.month}.`);
    if (w.status !== "proved") throw refuse("POLICY_DENIED", w.status === "missing_document" ? "The document for this balance is missing." : "This balance does not tie out.");
    // Step 24 (F-22): the books are read at the moment of signing. A change after the link was made marks nothing by itself.
    const b = books(ctx, w.clientId);
    const read = await (await openBooks(b)).trialBalance(b, w.month);
    // The same figure in other books proves nothing: what was posted for this month may be only in the old ones.
    if (read.meta.adapter !== w.bookRead.adapter) throw refuse("STALE_STATE", "This client's books are kept in another place now than when this balance was checked. Nothing was signed. It is checked again first.");
    const shown = read.data.find((a) => a.account === w.account)?.balance ?? "0.00";
    if (shown !== w.bookBalance) throw refuse("STALE_STATE", `The books changed after this balance was checked (then ${w.bookBalance}, now ${shown}). Nothing was signed. It is checked again first.`);
    return evidence;
  }
  const signAll = (caller: Caller, req: { workpaperIds: string[]; channel: ApprovalChannel; payloadHashes: Record<string, string> }) =>
    run("sign_workpaper", caller, null, async (ctx) => {
      if (req.workpaperIds.length === 0) throw new Refusal("VALIDATION_FAILED", "There is nothing to sign.");
      // Every one is checked before any is signed, and the signatures are written in one step.
      const checked = [];
      for (const id of req.workpaperIds) checked.push(await checkSignature(ctx, id, req));
      const decision = { ...checked[0]!, ruleIds: [...new Set(checked.flatMap((c) => c.ruleIds))], reason: `signed together: ${req.workpaperIds.join(", ")}` };
      return { outcome: "SIGNED", value: { workpaperIds: req.workpaperIds, signedBy: ctx.caller.userId }, decision, after: async () => store.signWorkpapers(ctx.caller.firmId, req.workpaperIds, ctx.caller.userId, at()) };
    });

  const door: Door = {
    read: (caller, req) =>
      run("read", caller, req.clientId, async (ctx) => {
        const b = books(ctx, req.clientId);
        const port = await openBooks(b);
        const result =
          req.what === "trial_balance"
            ? await port.trialBalance(b, req.month)
            : req.what === "ledger_lines"
              ? await port.ledgerLines(b, req.month, req.account)
              : await port.agingList(b, req.what === "aging_receivable" ? "receivable" : "payable", lastDayOf(req.month));
        // The origin is ours to assign. A read-only export is reported until the reviewer has
        // confirmed that this exact export is the client's books.
        let origin: "observed" | "reported" | "confirmed" = "observed";
        // Step 26: a client brought in by a package is reported, on our own ledger too, until the reviewer has
        // confirmed that exact package as the client's books for the month it was brought in for.
        const imported = (await store.client(ctx.caller.firmId, req.clientId))?.import;
        if (imported) {
          origin = imported.month === req.month && (await store.sourceConfirmed(ctx.caller.firmId, req.clientId, req.month, imported.fingerprint)) ? "confirmed" : "reported";
        } else if (!port.canPost) {
          // The confirmation is tied to the whole export, so a change in any of its files undoes it.
          origin = (await store.sourceConfirmed(ctx.caller.firmId, req.clientId, req.month, result.meta.sourceFingerprint ?? result.meta.fingerprint)) ? "confirmed" : "reported";
        }
        return { outcome: "READ", value: { data: result.data as unknown, meta: { ...result.meta, origin } } };
      }),

    propose: (caller, req) =>
      run("propose", caller, req.entry?.clientId ?? null, async (ctx) => {
        const entry = req.entry;
        validate(entry, req.idempotencyKey);
        const hash = await payloadHash(entry);
        const evidence = { payloadHash: hash, ruleIds: [entry.ruleId], rulebookVersion: entry.rulebookVersion };
        // Rules come only from the admitted build of the rulebook.
        if (!isAdmitted(entry.ruleId) || entry.rulebookVersion !== rules.version) {
          throw new Refusal("POLICY_DENIED", "The entry cites a rule that is not in the admitted rulebook.", evidence);
        }
        // Step 24 (founder's decision, 18 December 2026): who reported the fact behind the entry. It must be a person
        // of the caller's own firm, read from our records now: never the AI, a member of another firm or an unknown ID.
        // One message for all three, so the refusal does not say whether an ID exists elsewhere.
        if (req.reportedBy !== undefined) {
          const reporter = await store.member(ctx.caller.firmId, req.reportedBy);
          if (reporter?.kind !== "human") throw new Refusal("VALIDATION_FAILED", "The person named as reporting this is not a person in this firm, so nothing was proposed.", evidence);
        }
        const [firm, client] = [await store.firm(ctx.caller.firmId), await store.client(ctx.caller.firmId, entry.clientId)];
        if (!client) throw new Refusal("RESOURCE_NOT_FOUND", NOT_FOUND, evidence);
        const limit = toCents(firm?.exceptionLimit ?? "0.00");
        const largest = entry.lines.map((l) => toCents(l.amount)).reduce((m, c) => ((c < 0n ? -c : c) > m ? (c < 0n ? -c : c) : m), 0n);
        const reasons: ExceptionReason[] = [];
        if (entry.breakId) reasons.push("break");
        if (entry.vendor && !client.knownVendors.includes(entry.vendor)) reasons.push("new_vendor");
        if (largest > limit) reasons.push("over_limit");
        if (!rules.batchEligible.has(entry.ruleId)) reasons.push("rule_not_batchable");
        const port = deps.adapterFor(books(ctx, entry.clientId), client.adapter);
        // Which company answers is kept with the entry, and everything read for it below comes from that one.
        const company = await port.whichBooks?.(books(ctx, entry.clientId));
        const b: BooksRef = { ...books(ctx, entry.clientId), ...(company ? { company } : {}) };
        // Step 45: a correction without a document is checked here, where it is saved, and not only in the chat's tool.
        const deny = (why: string) => new Refusal("POLICY_DENIED", why, evidence);
        if (isCorrection(entry)) {
          if (!deps.corrections) throw deny(CORRECTIONS_OFF);
          if (entry.corrects === undefined) throw deny("A correction must name the booked entry it corrects.");
          if (req.reportedBy === undefined || !req.forReviewer?.ownDecision) throw deny("A correction without a document needs the person who asked for it and the reviewer's own decision.");
          const wrong = whyNotCorrect(entry, (await port.ledgerLines(b, entry.month)).data, client);
          if (wrong) throw deny(wrong);
        }
        if (entry.lines.some((l) => !isCost(l.account))) {
          const byForm = whyNotByJournal(entry, (await port.ledgerLines(b, entry.month)).data, client);
          if (byForm) throw deny(`${byForm} Nothing was drafted.`);
        }
        if (couldRepeat(entry)) {
          const others = await store.proposalsFor(b.firmId, entry.clientId, entry.month);
          const twice = repeats(entry, others);
          if (twice) throw new Refusal("IDEMPOTENCY_CONFLICT", sayRepeat(twice), evidence);
        }
        const duplicates = await possibleDuplicates(b, port, entry);
        const changed = await categoryChange(b, port, entry);
        if (duplicates.length) reasons.push("possible_duplicate");
        if (req.forReviewer?.ownDecision) reasons.push("accounting_judgement");
        // The decision is recorded first; the entry is saved only after it. A refusal found while
        // saving (the key or the item is already taken) is recorded as its own decision.
        return {
          outcome: "PENDING_APPROVAL",
          value: undefined as unknown as Proposal,
          decision: { outcome: "REQUIRE_APPROVAL", ...evidence },
          after: async (decisionId) => {
            const claim = await store.claimProposal({ firmId: ctx.caller.firmId, clientId: entry.clientId, callerId: ctx.caller.userId, operation: "propose", key: req.idempotencyKey, ...(entry.subject ? { subject: entry.subject } : {}) }, hash, (id) => ({
              id,
              clientId: entry.clientId,
              month: entry.month,
              entry: structuredClone(entry),
              payloadHash: hash,
              state: "PENDING_APPROVAL",
              lane: reasons.length ? "exception" : "batch",
              exceptionReasons: reasons,
              ...(duplicates.length ? { possibleDuplicates: duplicates } : {}),
              ...(changed ? { categoryChange: changed } : {}),
              preparedBy: ctx.caller.userId,
              // Kept beside the entry, not in it, so the fingerprint an approval binds to is the entry alone.
              ...(req.reportedBy !== undefined ? { reportedBy: req.reportedBy } : {}),
              ...(req.forReviewer ? { forReviewer: structuredClone(req.forReviewer) } : {}),
              books: client.adapter,
              ...(company ? { booksCompany: company } : {}),
            }));
            if (claim.status === "conflict") throw new Refusal("IDEMPOTENCY_CONFLICT", "This key was already used for a different entry.", evidence);
            if (claim.status === "taken") throw new Refusal("IDEMPOTENCY_CONFLICT", `A different entry for the same item is already waiting (${claim.proposal.id}). The reviewer must reject it before another is proposed.`, evidence);
            return { ok: true, outcome: "PENDING_APPROVAL", value: claim.proposal, decisionId, requestId: ctx.requestId };
          },
        };
      }),

    approveBatch: (caller, req) =>
      run("approve_batch", caller, req.clientId, async (ctx) => {
        await requireApprover(ctx, req.channel, { clientId: req.clientId, month: req.month, target: { kind: "batch" }, payloadHash: await payloadHash(req.payloadHashes) });
        const found: StoredProposal[] = [];
        for (const [proposalId, hash] of Object.entries(req.payloadHashes)) {
          const p = await store.proposal(ctx.caller.firmId, proposalId);
          if (!p || p.clientId !== req.clientId || p.month !== req.month) throw new Refusal("RESOURCE_NOT_FOUND", NOT_FOUND);
          if (p.payloadHash !== hash) throw new Refusal("APPROVAL_MISMATCH", "The approval does not match the stored entry. Nothing was approved.", { payloadHash: hash });
          found.push(p);
        }
        const approved: string[] = [];
        const now = deps.now().getTime();
        // Only batch-lane entries ride in the batch. Exceptions keep waiting for their own approval.
        const batch = found.filter((x) => x.lane === "batch");
        const list = reviewList(batch);
        return {
          outcome: "APPROVED",
          value: { approved },
          after: async (decisionId) => {
            // All the entries that still wait are approved together, or none is (Codex, 25 December 2026, finding 1).
            let fresh = batch;
            for (let tries = 0; ; tries++) {
              const waiting = fresh.filter((p) => p.state === "PENDING_APPROVAL");
              const given = waiting.map((p) => ({ proposalId: p.id, approverId: ctx.caller.userId, payloadHash: p.payloadHash, at: at(), expiresAt: now + APPROVAL_TTL_MS, shown: p.categoryChange ? ("category_changed" as const) : list.sample.some((x) => x.id === p.id) ? ("sample" as const) : ("not_in_sample" as const) }));
              if (waiting.length === 0 || (await store.decideTogether(ctx.caller.firmId, waiting.map((p) => p.id), "APPROVED", ctx.caller.userId, "batch approval", given))) {
                approved.push(...waiting.map((p) => p.id));
                break;
              }
              if (tries === 4) return tooLate(ctx, decisionId);
              fresh = await batchOf(ctx, req);
            }
            for (const p of fresh) {
              // The same approval arriving twice gets the first's result.
              if (!NOT_APPROVED.has(p.state) && (await store.approval(ctx.caller.firmId, p.id))?.approverId === ctx.caller.userId) approved.push(p.id);
            }
            if (approved.length === 0 && batch.some((p) => p.state === "PENDING_APPROVAL")) return tooLate(ctx, decisionId);
          },
        };
      }),

    month: (caller, req) =>
      run("month", caller, req.clientId, async (ctx) => {
        // The reviewers who may decide this month: assigned to the client, and prepared nothing in it.
        const reviewers: string[] = [];
        for (const r of await store.reviewersFor(ctx.caller.firmId, req.clientId)) {
          if (!(await store.preparedInMonth(ctx.caller.firmId, req.clientId, req.month, r))) reviewers.push(r);
        }
        return {
        outcome: "READ",
        value: {
          proposals: await store.proposalsFor(ctx.caller.firmId, req.clientId, req.month),
          workpapers: await store.workpapersFor(ctx.caller.firmId, req.clientId, req.month),
          reviewers,
        },
        };
      }),

    rejectBatch: (caller, req) =>
      run("reject_batch", caller, req.clientId, async (ctx) => {
        await requireApprover(ctx, req.channel, { clientId: req.clientId, month: req.month, target: { kind: "batch" }, payloadHash: await payloadHash(req.payloadHashes) });
        const found = await batchOf(ctx, req);
        // Rejected whole or not at all: an entry approved already stays approved, so the rest is not called "the batch".
        const other = found.filter((p) => p.state !== "PENDING_APPROVAL" && p.state !== "REJECTED").length;
        if (other) throw new Refusal("CONFLICT", `${other === 1 ? "1 entry of this batch was" : `${other} entries of this batch were`} decided already, so the batch cannot be rejected as a whole. Nothing was rejected.`);
        const waiting = found.filter((p) => p.state === "PENDING_APPROVAL").map((p) => p.id);
        return {
          outcome: "REJECTED",
          value: { rejected: found.map((p) => p.id) },
          after: async (decisionId) => {
            if (waiting.length === 0 || (await store.decideTogether(ctx.caller.firmId, waiting, "REJECTED", ctx.caller.userId, "batch rejected"))) return;
            // Someone else decided between our look and our write: only the same rejection is the answer asked for.
            if (!(await batchOf(ctx, req)).every((p) => p.state === "REJECTED")) return tooLate(ctx, decisionId);
          },
        };
      }),

    rejectOne: (caller, req) =>
      run("reject_one", caller, req.clientId, async (ctx) => {
        await requireApprover(ctx, req.channel, { clientId: req.clientId, month: req.month, target: { kind: "batch" }, payloadHash: await payloadHash(req.payloadHashes) });
        const p = (await batchOf(ctx, req)).find((x) => x.id === req.proposalId);
        if (!p) throw new Refusal("RESOURCE_NOT_FOUND", NOT_FOUND);
        const evidence = { payloadHash: p.payloadHash, ruleIds: [p.entry.ruleId], rulebookVersion: p.entry.rulebookVersion };
        if (!isWritten(req.why)) throw new Refusal("VALIDATION_FAILED", "Say why this entry is rejected.", evidence);
        const done = { outcome: "REJECTED" as const, value: { rejected: p.id }, decision: { ...evidence, reason: req.why.trim() } };
        if (p.state === "REJECTED") return done; // the same rejection arriving twice changes nothing
        const taken = `This entry is already ${p.state.toLowerCase().replace(/_/g, " ")}.`;
        if (p.state !== "PENDING_APPROVAL") throw new Refusal("CONFLICT", taken, evidence);
        return {
          ...done,
          after: async (decisionId) => {
            if (await store.moveProposal(ctx.caller.firmId, p.id, ["PENDING_APPROVAL"], "REJECTED", ctx.caller.userId, `rejected by itself: ${req.why.trim()}`)) return;
            // Someone else moved it between our look and our write: only a rejection is the answer asked for.
            if ((await store.proposal(ctx.caller.firmId, p.id))?.state === "REJECTED") return;
            return { ok: false, code: "CONFLICT", retry: "never", message: "Someone else decided on this entry first.", decisionId, requestId: ctx.requestId };
          },
        };
      }),

    // Anyone assigned to the client may ask, the AI included, because nothing here is a judgement:
    // the deadline is the one inside the link we signed, and the door's own clock must have passed it.
    expireBatch: (caller, req) =>
      run("expire_batch", caller, req.clientId, async (ctx) => {
        const link = await readLink(req.token, deps.linkSecret);
        if (!link.ok) throw new Refusal("AUTHORIZATION_DENIED", "This approval link is not valid.");
        const c = link.claims;
        if (c.firmId !== ctx.caller.firmId || c.clientId !== req.clientId || c.month !== req.month || c.target.kind !== "batch" || c.payloadHash !== (await payloadHash(req.payloadHashes))) {
          throw new Refusal("AUTHORIZATION_DENIED", "This approval link is not for these entries.");
        }
        if (deps.now().getTime() < c.expiresAt) throw new Refusal("CONFLICT", "This approval link has not run out yet.");
        const found = await batchOf(ctx, req);
        const expired: string[] = [];
        return {
          outcome: "EXPIRED",
          value: { expired },
          after: async () => {
            const waiting = found.filter((p) => p.state === "PENDING_APPROVAL").map((p) => p.id);
            const done = waiting.length > 0 && (await store.decideTogether(ctx.caller.firmId, waiting, "EXPIRED", "door", "nobody decided before the approval link ran out"));
            expired.push(...found.filter((p) => p.state === "EXPIRED" || (done && waiting.includes(p.id))).map((p) => p.id));
          },
        };
      }),

    expireException: (caller, req) =>
      run("expire_exception", caller, null, async (ctx) => {
        const p = await visibleProposal(ctx, req.proposalId);
        const evidence = { clientId: p.clientId, payloadHash: p.payloadHash };
        const link = await readLink(req.token, deps.linkSecret);
        if (!link.ok) throw new Refusal("AUTHORIZATION_DENIED", "This approval link is not valid.", evidence);
        const c = link.claims;
        if (c.firmId !== ctx.caller.firmId || c.clientId !== p.clientId || c.month !== p.month || c.target.kind !== "exception" || c.target.proposalId !== p.id || c.payloadHash !== p.payloadHash) {
          throw new Refusal("AUTHORIZATION_DENIED", "This approval link is not for this entry.", evidence);
        }
        if (deps.now().getTime() < c.expiresAt) throw new Refusal("CONFLICT", "This approval link has not run out yet.", evidence);
        if (p.state !== "PENDING_APPROVAL" && p.state !== "EXPIRED") throw new Refusal("CONFLICT", "This entry was already decided.", evidence);
        return {
          outcome: "EXPIRED",
          value: { ...plain(p), state: "EXPIRED" },
          decision: evidence,
          after: async () => void (await store.moveProposal(ctx.caller.firmId, p.id, ["PENDING_APPROVAL"], "EXPIRED", "door", "nobody decided before the approval link ran out")),
        };
      }),

    decideException: (caller, req) =>
      run("decide_exception", caller, null, async (ctx) => {
        const p = await visibleProposal(ctx, req.proposalId);
        const evidence = { clientId: p.clientId, payloadHash: p.payloadHash, ruleIds: [p.entry.ruleId], rulebookVersion: p.entry.rulebookVersion };
        try {
          await requireApprover(ctx, req.channel, { clientId: p.clientId, month: p.month, target: { kind: "exception", proposalId: p.id }, payloadHash: p.payloadHash });
        } catch (e) {
          if (e instanceof Refusal) throw new Refusal(e.code, e.message, { ...evidence, ...e.extra });
          throw e;
        }
        if (req.payloadHash !== p.payloadHash) throw new Refusal("APPROVAL_MISMATCH", "The decision does not match the stored entry.", evidence);
        const to = req.decision === "approve" ? "APPROVED" : "REJECTED";
        if (p.state !== "PENDING_APPROVAL") {
          const same = p.state === to && (to === "REJECTED" || (await store.approval(ctx.caller.firmId, p.id))?.approverId === ctx.caller.userId);
          if (!same) throw new Refusal("CONFLICT", `This proposal is already ${p.state.toLowerCase().replace(/_/g, " ")}.`, evidence);
          return { outcome: to, value: plain(p), decision: evidence };
        }
        const missing = to === "APPROVED" ? missingOfSet(p, await store.proposalsFor(ctx.caller.firmId, p.clientId, p.month)) : 0;
        if (missing > 0) throw new Refusal("POLICY_DENIED", `This document needs ${p.forReviewer!.part!.of} entries that belong together, and ${missing} ${missing === 1 ? "is" : "are"} missing, so this one was not approved. Have the rest drafted first, or reject this one.`, evidence);
        return {
          outcome: to,
          value: { ...plain(p), state: to },
          decision: evidence,
          after: async () => {
            if (to === "APPROVED") await store.recordApproval(ctx.caller.firmId, { proposalId: p.id, approverId: ctx.caller.userId, payloadHash: p.payloadHash, at: at(), expiresAt: deps.now().getTime() + APPROVAL_TTL_MS });
            await store.moveProposal(ctx.caller.firmId, p.id, ["PENDING_APPROVAL"], to, ctx.caller.userId, `single ${req.decision}`);
          },
        };
      }),

    // Takes a proposal ID and nothing else: the entry posted is the stored one (DSOR-APR-10, APR-13).
    execute: (caller, req) =>
      run("execute", caller, null, async (ctx) => {
        const p = await visibleProposal(ctx, req.proposalId);
        const evidence = { clientId: p.clientId, payloadHash: p.payloadHash, ruleIds: [p.entry.ruleId], rulebookVersion: p.entry.rulebookVersion };
        const refuse = (code: DoorErrorCode, message: string) => new Refusal(code, message, evidence);
        if (p.state === "COMMITTED") return { outcome: "COMMITTED", value: { proposalId: p.id, entryId: p.entryId }, decision: evidence };
        if (p.state === "HANDED_OVER") return { outcome: "HANDED_OVER", value: { proposalId: p.id, file: p.file }, decision: evidence };
        if (p.state === "EXECUTING" && req.attemptId !== undefined && p.attemptId === req.attemptId) {
          // The same attempt is back while the entry still reads "being posted": the caller died
          // mid-post. Whether the entry landed is not known, so it is recorded as unknown, not retried.
          await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], "OUTCOME_UNKNOWN", "door", "the attempt that was posting this entry restarted");
        }
        if (p.state === "OUTCOME_UNKNOWN" || p.state === "EXECUTING") throw refuse("OUTCOME_UNKNOWN", "It is not known whether this entry reached the books. A read of the books will settle it; nothing is posted again until then.");
        if (p.state === "PENDING_APPROVAL") throw refuse("APPROVAL_REQUIRED", "This entry has not been approved.");
        if (p.state !== "APPROVED") throw refuse("CONFLICT", `This proposal is ${p.state.toLowerCase().replace(/_/g, " ")} and cannot be posted.`);

        // Re-evaluation at execution (DSOR-APR-03): the approval must still stand.
        const approval = await store.approval(ctx.caller.firmId, p.id);
        if (!approval || approval.payloadHash !== p.payloadHash) throw refuse("APPROVAL_MISMATCH", "There is no approval matching this exact entry.");
        const now = await whyNotPost(ctx, p, approval);
        if (now) {
          await store.moveProposal(ctx.caller.firmId, p.id, ["APPROVED"], now.to, "door", now.cause);
          throw refuse(now.code, now.message);
        }

        const client = await store.client(ctx.caller.firmId, p.clientId);
        if (!client || !p.books) throw refuse("RESOURCE_NOT_FOUND", NOT_FOUND);
        const b: BooksRef = { ...books(ctx, p.clientId), ...(p.booksCompany ? { company: p.booksCompany } : {}) };
        // The books it was approved for, never the ones the settings name by now: they may have changed since the check above.
        const port = deps.adapterFor(b, p.books);
        // Step 45: the approval was for one company's books. Another one connected since then gets nothing.
        if (port.whichBooks && (await port.whichBooks(books(ctx, p.clientId))) !== p.booksCompany) {
          await store.moveProposal(ctx.caller.firmId, p.id, ["APPROVED"], "INVALIDATED", "door", OTHER_COMPANY);
          throw refuse("STALE_STATE", OTHER_COMPANY_NOW);
        }
        // Others write in these books too. What the reviewer was shown is decided; anything that came since is not.
        const shown = p.possibleDuplicates ?? [];
        const ours = await Promise.all(shown.filter((d) => d.where === "waiting").map(async (d) => (await store.proposal(b.firmId, d.ref))?.entryId ?? ""));
        const known = [...shown.filter((d) => d.where === "books").map((d) => d.ref), ...ours.filter((id) => id !== "")];
        const since = (await seenInBooks(b, port, p.entry, [])).filter((d) => !known.includes(d.ref));
        if (since.length) {
          await store.moveProposal(ctx.caller.firmId, p.id, ["APPROVED"], "INVALIDATED", "door", SAME_COST_CAUSE);
          throw new Refusal("STALE_STATE", SAME_COST_SINCE, { ...evidence, ruleIds: [p.entry.ruleId, MATCH_TEST] });
        }
        // Step 45: the entry a correction moves may have been changed or corrected in the books since it was drafted.
        const moved = p.entry.corrects === undefined ? null : whyNotCorrect(p.entry, (await port.ledgerLines(b, p.month)).data, client);
        if (moved) {
          await store.moveProposal(ctx.caller.firmId, p.id, ["APPROVED"], "INVALIDATED", "door", "the entry it corrects is not as it was");
          throw refuse("STALE_STATE", `The entry this one corrects has changed since it was drafted, so nothing was posted. ${moved}`);
        }
        // Step 45: one saved before this rule was there, or before the month booked what it takes back, was never asked this.
        const byForm = p.entry.lines.every((l) => isCost(l.account)) ? null : whyNotByJournal(p.entry, (await port.ledgerLines(b, p.month)).data, client);
        if (byForm) {
          await store.moveProposal(ctx.caller.firmId, p.id, ["APPROVED"], "INVALIDATED", "door", "it corrects an account that has its own form");
          throw refuse("STALE_STATE", `${byForm} Nothing was posted.`);
        }
        return {
          outcome: "COMMITTED",
          value: { proposalId: p.id } as { proposalId: string; entryId?: string; file?: { name: string; content: string } },
          decision: evidence,
          after: async (decisionId) => {
            const fail = (code: DoorErrorCode, message: string): DoorErr => ({ ok: false, code, retry: RETRY[code] ?? "never", message, decisionId, requestId: ctx.requestId });
            if (!port.canPost) {
              // Read-only books: nothing is written. The approved entry goes back as a file.
              const file = { name: `approved-entry-${p.id}.csv`, content: entryFile(p) };
              await store.moveProposal(ctx.caller.firmId, p.id, ["APPROVED"], "HANDED_OVER", ctx.caller.userId, "books are read-only; handed over as a file", { file });
              return { ok: true, outcome: "HANDED_OVER", value: { proposalId: p.id, file }, decisionId, requestId: ctx.requestId };
            }
            // Only one caller gets to execute; a second one arriving now is told the outcome is not known yet.
            if (!(await store.moveProposal(ctx.caller.firmId, p.id, ["APPROVED"], "EXECUTING", ctx.caller.userId, "execute", req.attemptId ? { attemptId: req.attemptId } : undefined))) {
              return fail("OUTCOME_UNKNOWN", "This entry is being posted by another request.");
            }
            const key = `post:${p.id}`;
            // 13: the intent is durable before the adapter is asked.
            const intent = await store.writeIntent(ctx.caller.firmId, { at: at(), proposalId: p.id, operation: "post_entry", payloadHash: p.payloadHash, idempotencyKey: key, adapter: port.name, ...(p.booksCompany ? { company: p.booksCompany } : {}), callerId: ctx.caller.userId });
            // Reading the books took time, and more may pass inside the adapter. The approval is looked at again at the end of it.
            let stopped: WhyNot | undefined;
            const mayStillPost: MayStillPost = async (inside) => {
              try {
                stopped = await whyNotPost(ctx, p, approval, inside && store.inside?.(inside));
              } catch {
                throw new AdapterError("BUSY", "The approval could not be checked again just before the post, so the entry was not sent. Nothing was posted.");
              }
              if (stopped) throw new AdapterError("STOPPED", stopped.message);
            };
            try {
              await mayStillPost();
              // The look above can be out of date by now, so the books look once more in the step that writes.
              const posted = await port.postEntry(b, p.entry, key, { windowDays: client.matchWindowDays, known }, mayStillPost);
              // The books can answer with an entry already there under this key, and someone may have changed it since.
              if (!asApproved(posted, p.entry)) {
                await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], "OUTCOME_UNKNOWN", "door", "the books hold this entry, but not as it was approved");
                return fail("OUTCOME_UNKNOWN", NOT_AS_APPROVED);
              }
              await store.finishIntent(ctx.caller.firmId, intent.id, "COMMITTED");
              await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], "COMMITTED", "door", "posted", { entryId: posted.entryId });
              return { ok: true, outcome: "COMMITTED", value: { proposalId: p.id, entryId: posted.entryId }, decisionId, requestId: ctx.requestId };
            } catch (e) {
              if (e instanceof AdapterError && e.code === "ACCESS_REVOKED") {
                // Refused at the books' own door before anything ran: provably not posted.
                await store.finishIntent(ctx.caller.firmId, intent.id, "FAILED");
                await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], "APPROVED", "door", "access revoked before the post");
                return fail("CONNECTOR_UNAVAILABLE", "Access to the client's books was revoked. Nothing was posted.");
              }
              if (e instanceof AdapterError && e.code === "BUSY") {
                // Step 45: an outside system could not take it, and the adapter knows that nothing was sent or kept.
                await store.finishIntent(ctx.caller.firmId, intent.id, "FAILED");
                await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], "APPROVED", "door", "the books could not take it now; nothing was posted");
                return fail("CONNECTOR_UNAVAILABLE", e.message);
              }
              if (e instanceof AdapterError && e.code === "STOPPED" && stopped) {
                await store.finishIntent(ctx.caller.firmId, intent.id, "FAILED");
                await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], stopped.to, "door", stopped.cause);
                return fail(stopped.code, stopped.message);
              }
              if (e instanceof AdapterError && e.code === "OTHER_BOOKS") {
                await store.finishIntent(ctx.caller.firmId, intent.id, "FAILED");
                await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], "INVALIDATED", "door", OTHER_COMPANY);
                return fail("STALE_STATE", OTHER_COMPANY_NOW);
              }
              if (e instanceof AdapterError && e.code === "UNSURE") {
                await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], "OUTCOME_UNKNOWN", "door", "the books hold something under this entry's number that we cannot read as ours");
                return fail("OUTCOME_UNKNOWN", e.message);
              }
              if (e instanceof AdapterError && e.code === "SAME_COST") {
                // Someone entered it since the look above. The books refused ours before writing anything.
                await store.finishIntent(ctx.caller.firmId, intent.id, "FAILED");
                await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], "INVALIDATED", "door", SAME_COST_CAUSE);
                return fail("STALE_STATE", SAME_COST_SINCE);
              }
              if (e instanceof AdapterError && e.code !== "TIMEOUT") {
                await store.finishIntent(ctx.caller.firmId, intent.id, "FAILED");
                await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], "FAILED", "door", `the books refused the entry: ${e.code}`);
                return fail("CONFLICT", `The books refused the entry: ${e.message}`);
              }
              // Anything else: we do not know. The intent keeps no outcome and reconciliation settles it.
              await store.moveProposal(ctx.caller.firmId, p.id, ["EXECUTING"], "OUTCOME_UNKNOWN", "door", "no answer from the books");
              return fail("OUTCOME_UNKNOWN", "It is not known whether this entry reached the books. A read of the books will settle it.");
            }
          },
        };
      }),

    reconcileUnknown: (caller, req) =>
      run("reconcile_unknown", caller, null, async (ctx) => {
        const p = await visibleProposal(ctx, req.proposalId);
        // DSOR-UNK-04d: an agent must not resolve an unknown outcome.
        if (ctx.kind !== "human") throw new Refusal("AUTHORIZATION_DENIED", "The AI cannot settle an unknown outcome.", { clientId: p.clientId, payloadHash: p.payloadHash });
        return settle(ctx, p);
      }),

    // Step 45. What an outside company's books can't show, a person who looked there says, on the record and under their name.
    settleByHand: (caller, req) =>
      run("settle_by_hand", caller, null, async (ctx) => {
        const p = await visibleProposal(ctx, req.proposalId);
        const about = { clientId: p.clientId, payloadHash: p.payloadHash };
        if (ctx.kind !== "human" || !hasRole(ctx.roles, "reviewer")) throw new Refusal("AUTHORIZATION_DENIED", "Only the firm's reviewer can say what became of this entry.", about);
        const { evidence, b, port, intent, found } = await lookInBooksSentTo(ctx, p);
        if (!found && !port.missProvesNothing) throw new Refusal("CONFLICT", "These books can show what became of this entry, so nobody has to say it. Read them again.", evidence);
        // Entries on the approved day, by the books' own number, whatever number or note someone gave them since.
        const entries = new Map<string, LedgerLine[]>();
        if (!found) for (const l of (await port.ledgerLines(b, p.entry.date.slice(0, 7))).data) entries.set(l.entryId ?? l.id, [...(entries.get(l.entryId ?? l.id) ?? []), l]);
        const alike = [...entries].filter(([, lines]) => asApproved({ date: lines[0]!.date, lines }, p.entry)).map(([id]) => id);
        let entryId: string | undefined;
        if (req.answer.is === "posted") {
          entryId = req.answer.entryId;
          if (found ? found.entryId !== entryId : !alike.includes(entryId)) throw new Refusal("CONFLICT", "The books have no entry with that number on this day with the accounts and amounts that were approved. Nothing was changed.", evidence);
          const month = await store.proposalsFor(ctx.caller.firmId, p.clientId, p.month);
          for (const other of month) if (other.id !== p.id && (await store.proposal(ctx.caller.firmId, other.id))?.entryId === entryId) throw new Refusal("CONFLICT", "That entry is already recorded for another of our proposals. Nothing was changed.", evidence);
        } else {
          const notOurs = req.answer.notOurs ?? [];
          const left = found ? [found.entryId] : alike.filter((id) => !notOurs.includes(id));
          if (left.length) throw new Refusal("CONFLICT", `The books hold what looks like this entry (${left.join(", ")}). Look at it there: say it is this one, or that it is another.`, evidence);
        }
        const to: "COMMITTED" | "FAILED" = entryId === undefined ? "FAILED" : "COMMITTED";
        return {
          outcome: "RECONCILED",
          value: { ...plain(p), state: to },
          decision: evidence,
          after: async () => {
            if (intent) await store.finishIntent(ctx.caller.firmId, intent.id, to);
            await store.moveProposal(ctx.caller.firmId, p.id, ["OUTCOME_UNKNOWN"], to, ctx.caller.userId, entryId === undefined ? "a reviewer looked in the books and says it is not there" : "a reviewer looked in the books and named the entry", entryId === undefined ? undefined : { entryId });
          },
        };
      }),

    // Step 26 (the founder's yes of 20 December 2026). Section 21 in order: who and which firm from our own records
    // (run), the role denied by default, a new client only, the reviewer named checked, the whole package checked; the
    // decision is recorded (run) before the files are kept by fingerprint and the one database function loads them.
    importMonth: (caller, req) =>
      run("import_month", caller, null, async (ctx) => {
        if (ctx.kind !== "human" || !(hasRole(ctx.roles, "owner") || hasRole(ctx.roles, "admin") || hasRole(ctx.roles, "preparer"))) {
          throw new Refusal("AUTHORIZATION_DENIED", "Only the firm's owner, an admin or a preparer can bring a client's month in. Nothing was brought in.");
        }
        const clientId = typeof req?.clientId === "string" ? req.clientId : "";
        if (!/^[a-z][a-z0-9_]{2,39}$/.test(clientId) || clientId.startsWith("mock_")) throw new Refusal("VALIDATION_FAILED", "A client ID is 3 to 40 lower-case letters, digits or underscores, and not a sample's. Nothing was brought in.");
        const clientName = typeof req.clientName === "string" ? req.clientName.trim().slice(0, 120) : "";
        if (!clientName) throw new Refusal("VALIDATION_FAILED", "Give the client a name. Nothing was brought in.");
        if (await store.client(ctx.caller.firmId, clientId)) throw new Refusal("CONFLICT", "This firm already has a client with that ID. Nothing was brought in, and no client's books were changed.", { clientId: null });
        const reviewer = typeof req.reviewerUserId === "string" ? await store.member(ctx.caller.firmId, req.reviewerUserId) : null;
        if (!reviewer || reviewer.kind !== "human" || !hasRole(reviewer.roles, "reviewer")) throw new Refusal("VALIDATION_FAILED", "The reviewer named is not a reviewer of this firm. Nothing was brought in.");
        const checked = await checkImport(req.files, req.month);
        if (!checked.ok) {
          throw new Refusal("VALIDATION_FAILED", `The package was refused whole, so nothing was kept or loaded. ${checked.problems.length === 1 ? "One problem" : `${checked.problems.length} problems`}: ${checked.problems.slice(0, 10).join(" ")}`, { reason: `package refused: ${checked.problems.length} problem(s)` });
        }
        const c = checked.checked;
        const texts = new Map(req.files.map((f) => [f.name, f.text]));
        const value = { clientId, month: c.month, fingerprint: `sha256:${c.packageSha256}`, files: c.files.map((f) => ({ ...f })), flags: [...c.flags], totals: { ...c.totals }, reviewerUserId: req.reviewerUserId };
        return {
          outcome: "IMPORTED",
          value,
          decision: { clientId, reason: `package sha256:${c.packageSha256} for ${c.month}: ${c.files.length} files, reviewer ${req.reviewerUserId}` },
          after: async (decisionId) => {
            const fail = async (code: DoorErrorCode, message: string): Promise<DoorErr> => {
              // The load was refused after the decision: that refusal is recorded too, against the same package.
              const d = await store.recordDecision({ at: at(), operation: "import_month", callerId: ctx.caller.userId, firmId: ctx.caller.firmId, clientId, ruleIds: [], outcome: "DENY", code, reason: message });
              return { ok: false, code, retry: RETRY[code] ?? "never", message, decisionId: d.id, requestId: ctx.requestId };
            };
            // The evidence first: each file's bytes as they arrived, by fingerprint, so what was loaded can be shown.
            if (req.keep) {
              try {
                await req.keep(c.files.map((f) => ({ name: f.name, sha256: f.sha256, text: texts.get(f.name)! })));
              } catch {
                return fail("EVIDENCE_STORE_UNAVAILABLE", "The files could not be kept as evidence, so nothing was loaded. Send the package again.");
              }
            }
            const loaded = await store.loadImport(ctx.caller.firmId, ctx.caller.userId, { clientId, clientName, reviewerUserId: req.reviewerUserId, checked: c }, texts);
            if (!loaded.ok) return fail(loaded.code === "FAILED" ? "VALIDATION_FAILED" : loaded.code === "NOT_ALLOWED" ? "AUTHORIZATION_DENIED" : "CONFLICT", loaded.message);
            return { ok: true, outcome: "IMPORTED", value, decisionId, requestId: ctx.requestId };
          },
        };
      }),

    confirmSource: (caller, req) =>
      run("confirm_source", caller, req.clientId, async (ctx) => {
        if (ctx.kind !== "human" || !hasRole(ctx.roles, "reviewer")) throw new Refusal("AUTHORIZATION_DENIED", "Only the firm's reviewer can confirm a source.");
        // Step 26: a package brought in is confirmed as a whole, by its own fingerprint, for its own month.
        const imported = (await store.client(ctx.caller.firmId, req.clientId))?.import;
        if (imported) {
          if (imported.month !== req.month || imported.fingerprint !== req.fingerprint) throw new Refusal("STALE_STATE", "That is not the package on file for this month. Open it again and confirm what you see.");
          if (await store.sourceConfirmed(ctx.caller.firmId, req.clientId, req.month, imported.fingerprint)) return { outcome: "CONFIRMED", value: { fingerprint: imported.fingerprint } };
          return { outcome: "CONFIRMED", value: { fingerprint: imported.fingerprint }, after: async () => store.confirmSource(ctx.caller.firmId, req.clientId, req.month, imported.fingerprint, ctx.caller.userId) };
        }
        const b = books(ctx, req.clientId);
        const now = await (await openBooks(b)).trialBalance(b, req.month);
        if (now.meta.fingerprint !== req.fingerprint) throw new Refusal("STALE_STATE", "That is not the export on file. Read it again and confirm what you see.");
        if (now.meta.mappingFingerprint && !(await store.mappingConfirmed(ctx.caller.firmId, req.clientId, now.meta.mappingFingerprint))) {
          throw new Refusal("POLICY_DENIED", "Check the column mapping first: tick the three known balances.");
        }
        return { outcome: "CONFIRMED", value: { fingerprint: req.fingerprint }, after: async () => store.confirmSource(ctx.caller.firmId, req.clientId, req.month, now.meta.sourceFingerprint ?? req.fingerprint, ctx.caller.userId) };
      }),

    mappingCheck: (caller, req) =>
      run("mapping_check", caller, req.clientId, async (ctx) => {
        const shown = await readMappingCheck(ctx, req.clientId, req.month);
        return { outcome: "MAPPING_SHOWN", value: shown };
      }),

    // My decision of 12 December 2026: swapped debit and credit columns pass the export's own
    // totals, so the reviewer ticks three balances they know before an export can be confirmed.
    confirmMapping: (caller, req) =>
      run("confirm_mapping", caller, req.clientId, async (ctx) => {
        if (ctx.kind !== "human" || !hasRole(ctx.roles, "reviewer")) throw new Refusal("AUTHORIZATION_DENIED", "Only the firm's reviewer can confirm a mapping.");
        const now = await readMappingCheck(ctx, req.clientId, req.month);
        if (now.balances.some((b) => !(b.account in (req.ticked ?? {})))) throw new Refusal("VALIDATION_FAILED", "Cash, receivables and payables must all three be ticked.");
        if (now.mappingFingerprint !== req.mappingFingerprint || now.balances.some((b) => req.ticked[b.account] !== b.balance)) {
          throw new Refusal("STALE_STATE", "The balances ticked are not what the mapping reads now. Look at them again.");
        }
        return { outcome: "MAPPING_CONFIRMED", value: { mappingFingerprint: now.mappingFingerprint }, after: async () => store.confirmMapping(ctx.caller.firmId, req.clientId, now.mappingFingerprint, ctx.caller.userId) };
      }),

    attachDocument: (caller, req) =>
      run("attach_document", caller, req.clientId, async (ctx) => {
        if (!/^[0-9a-f]{64}$/.test(req.doc.sha256)) throw new Refusal("VALIDATION_FAILED", "The document needs a sha256 fingerprint.");
        // Evidence is kept in our own store; the client's books are not touched.
        // Saved only after the decision is recorded.
        return {
          outcome: "ATTACHED",
          value: { documentId: "" },
          after: async (decisionId) => {
            const saved = await store.saveDocument(ctx.caller.firmId, req.clientId, req.doc, ctx.caller.userId);
            return { ok: true, outcome: "ATTACHED", value: { documentId: saved.documentId }, decisionId, requestId: ctx.requestId };
          },
        };
      }),

    signWorkpapers: signAll,
    signWorkpaper: async (caller, { workpaperId, ...req }) => {
      const r = await signAll(caller, { ...req, workpaperIds: [workpaperId] });
      return r.ok ? { ...r, value: { workpaperId, signedBy: r.value.signedBy } } : r;
    },
  };
  const settler: Settler = {
    settleUnknown: ({ firmId, clientId, proposalId }) =>
      run("reconcile_unknown", { userId: SETTLING, firmId, roles: ["preparer"], kind: "ai" }, clientId, async (ctx) => {
        const p = await store.proposal(firmId, proposalId);
        if (!p || p.clientId !== clientId) throw new Refusal("RESOURCE_NOT_FOUND", NOT_FOUND, { reason: "proposal not found, or for another client" });
        return settle(ctx, p);
      }, true),
  };
  return { door, settler };
}

/** The approved entry as a small CSV file, for a firm to enter into books we only read. */
function entryFile(p: Proposal): string {
  const q = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const rows = [["Date", "Account", "Amount", "Currency", "Memo", "Vendor", "Rule", "Rulebook version"], ...p.entry.lines.map((l) => [p.entry.date, l.account, l.amount, p.entry.currency, p.entry.memo, p.entry.vendor ?? "", p.entry.ruleId, p.entry.rulebookVersion])];
  return rows.map((r) => r.map(q).join(",")).join("\n") + "\n";
}

// Assumed by Claude (step 45): an outside system that says it is busy changed nothing, so the entry goes back to approved.
// The adapter answers for that: anything it isn't sure of must be a TIMEOUT.

// Assumed by Claude (25 December 2026, one entry rejected by itself):
// - Whoever may approve a batch may reject one entry of it; no role or permission changed.
// - A second rejection of the same entry answers as the first did and moves nothing.

// Assumed by Claude (25 December 2026, Codex's review of the new design):
// - A batch with any entry decided another way is not rejected as a whole; approving it again approves what still waits.
