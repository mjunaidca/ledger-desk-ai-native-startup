// The door's own records: members, assignments, proposals, approvals, decisions, intents, workpapers.
// In tests they are in memory (below). In the product they are Neon tables under forced row-level
// security, where the same guards are database rules. The door reads authority from here,
// never from what the caller claims.
import type { ConnectRule } from "../auth/connect-rule";
import { hasRole, rolesOf } from "../auth/roles";
import { DEFAULT_MATCH_WINDOW_DAYS, LIVE } from "./duplicates";
import type { AdapterName, DecisionRecord, DocumentInput, IntentRecord, OpenTransaction, Proposal, ProposalState, Role } from "./types";
import type { Workpaper } from "../prove/types";
import type { ImportLoad, ImportLoaded, ImportedFrom } from "../import/load";

export interface FirmSeed {
  firmId: string;
  /** The largest entry, in the firm's currency, that may ride in the batch approval. */
  exceptionLimit: string;
  /** Step 26's mark, for a made-up firm in a test. In the database only the founder sets it (src/usage/founder-marks.ts). */
  rehearsal?: true;
  /** Step 24 (founder's decision, 18 December 2026): roles are a list. The AI is a preparer and nothing else. */
  members: Array<{ userId: string; roles: Role[]; kind: "human" | "ai" }>;
  /** `mappingCheckAccounts`: the cash, receivables and payables accounts a reviewer checks for an export. */
  clients: Array<{
    clientId: string;
    adapter: AdapterName;
    knownVendors: string[];
    mappingCheckAccounts?: [string, string, string];
    /** Which of this client's accounts each reconciliation proves, by reconciliation ID. Set by the firm, never by a document. */
    reconAccounts?: Record<string, string>;
    /** Step 26: set by the database when the client was brought in by a package (src/import/schema.sql). */
    import?: ImportedFrom;
    /** The accounts that must be empty at the close (rulebook B3), as this client's books name them. */
    holdingAccounts?: string[];
    /** Accounts corrected through a form, never by a journal (rulebook D3.16), besides receivables and payables. */
    formOnlyAccounts?: string[];
    /** The day of the month on which this client's month before is started. Set by the firm. Without one, the schedule leaves the client alone. */
    closeDay?: number;
    /** Rulebook setting S22: how many days apart the same amount and party may be and still be one event. 5 unless set. */
    matchWindowDays?: number;
    /** The client's other rulebook settings (section 0.5), by ID, such as { S16: "500.00" }. The AI reads them beside the rules. */
    rulebookSettings?: Record<string, string>;
    /** What the firm knows of this client that no setting holds, such as its open jobs or how it writes dates. Written by the firm, never from a document. */
    knownFacts?: string[];
  }>;
  assignments: Array<{ userId: string; clientId: string }>;
}

/** Names that start like this are the system's own, on records of what code did. Nobody can be a member under one. */
export const SYSTEM_NAMES = "system:";
export function checkMemberNames(firm: FirmSeed): void {
  if (firm.members.some((m) => m.userId.startsWith(SYSTEM_NAMES))) throw new Error("A name that starts with system: is not a person's, and no firm can list it.");
}

/**
 * Step 24 (founder's decision, 18 December 2026): roles are a list. The same rules as door_members' checks in
 * Postgres: at least one known role, the client's own owner holding no other, and the AI a preparer only.
 */
export function checkMemberRoles(firm: FirmSeed): void {
  for (const m of firm.members) {
    const roles = rolesOf(m.roles);
    if (roles.length === 0) throw new Error(`${m.userId}'s roles are not a list of known roles, with a client on its own.`);
    if (m.kind === "ai" && !(roles.length === 1 && roles[0] === "preparer")) throw new Error(`${m.userId} is the AI, which is a preparer and nothing else.`);
  }
}

/** Days 29 to 31 are missing from some months, so a client with one would be skipped. The database has the same rule. */
export function checkCloseDays(firm: FirmSeed): void {
  for (const { clientId, closeDay } of firm.clients) {
    if (closeDay !== undefined && !(Number.isInteger(closeDay) && closeDay >= 1 && closeDay <= 28)) throw new Error(`The closing day of ${clientId} must be a whole number from 1 to 28.`);
  }
}

export class StoreUnavailable extends Error {
  constructor() {
    super("The evidence store did not accept the write.");
    this.name = "StoreUnavailable";
  }
}

export interface Approval {
  proposalId: string;
  approverId: string;
  payloadHash: string;
  at: string;
  /** Epoch milliseconds after which the approval no longer counts. */
  expiresAt: number;
  /** For a batch: was the entry on the list the reviewer was given? It does not prove that anyone read it. */
  shown?: "category_changed" | "sample" | "not_in_sample";
}

export interface KeyScope {
  firmId: string;
  clientId: string;
  callerId: string;
  operation: string;
  key: string;
  /** What the entry is about, when only one entry about it may wait at a time (one ledger line's reclassification). */
  subject?: string;
}

export type ClaimResult = { status: "created"; proposal: Proposal } | { status: "replay"; proposal: Proposal } | { status: "conflict" } | { status: "taken"; proposal: Proposal };

export interface StoredDocument {
  documentId: string;
  firmId: string;
  clientId: string;
  sha256: string;
  name: string;
  /** The proposal this document was first used as evidence for, once there is one. */
  usedBy?: string;
  /** The member who sent it, as the door checked them when it arrived (step 24). Absent for older documents. */
  sentBy?: string;
}

/** The worker's question about a received document, and the one answer a person gave it (step 21). */
export interface SavedQuestion {
  id: string;
  clientId: string;
  month: string;
  sha256: string;
  ask: string;
  /** What the worker read on the document. */
  seen: string;
  suggestion: string | null;
  askedBy: string;
  at: string;
  answer?: { text: string; by: string; at: string; /** The person said this document is nothing to book. */ nothingToBook: boolean; /** The words came through another company's AI app, which wrote them down. */ viaApp?: true };
}

export type StoredProposal = Proposal & { firmId: string; entryId?: string; file?: { name: string; content: string }; /** The one attempt that is posting it, while EXECUTING. */ attemptId?: string };

/** What the last look before a post reads (whyNotPost in src/dsor/door.ts). */
export type LastLook = Pick<DoorStore, "preparedInMonth" | "memberFor" | "client" | "proposalsFor">;

export interface DoorStore {
  seed(firm: FirmSeed): Promise<void>;
  // Read-only views for tests and for the audit screen. None of these can change a record.
  decisions(): Promise<DecisionRecord[]>;
  intents(): Promise<IntentRecord[]>;
  proposals(): Promise<Proposal[]>;
  workpapers(): Promise<Workpaper[]>;
  /** Test-only: tries to change a stored decision, as the app's own identity. Must be refused. */
  tamperWithDecision(firmId: string, decisionId: string): Promise<"refused" | "changed">;
  /** Test-only: from now on every write is refused, as if the evidence database were down. Reads still work. */
  failWrites(on: boolean): void;

  // ----- what the door uses -----
  // Every call names the firm, because in Postgres the firm is set for the transaction before anything is read.
  firm(firmId: string): Promise<{ exceptionLimit: string } | null>;
  /** The person's roles in our own records, read through rolesOf (src/auth/roles.ts). */
  member(firmId: string, userId: string): Promise<{ roles: Role[]; kind: "human" | "ai" } | null>;
  /** Step 30: whether this firm's deletion has been asked for. Its rows are hidden from then on, so a missing member is explained. */
  leaving(firmId: string): Promise<boolean>;
  /** Step 39: the roles the firm's owner lets connect an AI app, or null when the owner has not chosen. */
  connectRule(firmId: string): Promise<ConnectRule>;
  client(firmId: string, clientId: string): Promise<{ adapter: AdapterName; knownVendors: string[]; mappingCheckAccounts: [string, string, string]; reconAccounts: Record<string, string>; holdingAccounts: string[]; formOnlyAccounts: string[]; matchWindowDays: number; rulebookSettings: Record<string, string>; knownFacts: string[] ; import?: ImportedFrom } | null>;
  /** The firm's clients that have a closing day, for the schedule. */
  closeDays(firmId: string): Promise<Array<{ clientId: string; closeDay: number }>>;
  assigned(firmId: string, userId: string, clientId: string): Promise<boolean>;
  /** The person's roles, if this client is theirs, read in one look. Two looks can add up to a right the person never had. */
  memberFor(firmId: string, userId: string, clientId: string): Promise<{ roles: Role[]; kind: "human" | "ai" } | null>;
  /** The reads of the last look before a post, made on a transaction of this firm that is already open. Only where the records are in a database. */
  inside?(q: OpenTransaction): LastLook;
  recordDecision(d: Omit<DecisionRecord, "id">): Promise<DecisionRecord>;
  /** Atomic: the first caller with this key creates the proposal; the same hash replays it; another hash conflicts. */
  claimProposal(scope: KeyScope, payloadHash: string, make: (id: string) => Proposal): Promise<ClaimResult>;
  proposal(firmId: string, proposalId: string): Promise<StoredProposal | null>;
  /** Atomic compare-and-set on a proposal's state. False when the state was not one of `from`. */
  moveProposal(firmId: string, proposalId: string, from: ProposalState[], to: ProposalState, actor: string, cause: string, result?: { entryId?: string; file?: { name: string; content: string }; attemptId?: string }): Promise<boolean>;
  recordApproval(firmId: string, a: Approval): Promise<void>;
  /**
   * Moves every one of these entries out of waiting, with its approval when there is one, or none of them (25 December
   * 2026). False, and nothing written, when any of them no longer waits, or is not this firm's.
   */
  decideTogether(firmId: string, proposalIds: string[], to: "APPROVED" | "REJECTED" | "EXPIRED", actor: string, cause: string, approvals?: Approval[]): Promise<boolean>;
  approval(firmId: string, proposalId: string): Promise<Approval | null>;
  /** True when this person prepared any entry for the client's month. */
  preparedInMonth(firmId: string, clientId: string, month: string, userId: string): Promise<boolean>;
  writeIntent(firmId: string, i: Omit<IntentRecord, "id">): Promise<IntentRecord>;
  finishIntent(firmId: string, intentId: string, outcome: "COMMITTED" | "FAILED"): Promise<void>;
  intentFor(firmId: string, proposalId: string): Promise<IntentRecord | null>;
  confirmSource(firmId: string, clientId: string, month: string, fingerprint: string, by: string): Promise<void>;
  sourceConfirmed(firmId: string, clientId: string, month: string, fingerprint: string): Promise<boolean>;
  confirmMapping(firmId: string, clientId: string, mappingFingerprint: string, by: string): Promise<void>;
  mappingConfirmed(firmId: string, clientId: string, mappingFingerprint: string): Promise<boolean>;
  /** Step 26: loads a checked package as a new client, all or nothing, with who and when from the records themselves. */
  loadImport(firmId: string, userId: string, load: ImportLoad, texts?: ReadonlyMap<string, string>): Promise<ImportLoaded>;
  saveDocument(firmId: string, clientId: string, doc: DocumentInput, sentBy?: string): Promise<StoredDocument>;
  /** The earlier document with the same contents that was already used for an entry, if any. */
  documentBySha(firmId: string, clientId: string, sha256: string): Promise<StoredDocument | null>;
  /** The first document with this fingerprint received for this client (used or not); null when none was ever kept. Step 20. */
  receivedDocument(firmId: string, clientId: string, sha256: string): Promise<StoredDocument | null>;
  markDocumentUsed(firmId: string, documentId: string, proposalId: string): Promise<void>;
  /** Every document received for the client, oldest first. */
  documentsFor(firmId: string, clientId: string): Promise<StoredDocument[]>;
  /** The same question about the same document gives back the one already kept. */
  saveQuestion(firmId: string, q: Omit<SavedQuestion, "id" | "answer">): Promise<SavedQuestion>;
  questionsFor(firmId: string, clientId: string, month: string): Promise<SavedQuestion[]>;
  /** The first answer stays. False when there was one already. */
  answerQuestion(firmId: string, questionId: string, answer: NonNullable<SavedQuestion["answer"]>): Promise<boolean>;
  saveWorkpaper(firmId: string, w: Omit<Workpaper, "id">): Promise<Workpaper>;
  workpaper(firmId: string, workpaperId: string): Promise<Workpaper | null>;
  /** The only two changes a workpaper allows: marking that the books moved, and the signature. */
  markBooksMoved(firmId: string, workpaperId: string): Promise<void>;
  /** All of them in one step, or none. */
  signWorkpapers(firmId: string, workpaperIds: string[], by: string, at: string): Promise<void>;
  proposalsFor(firmId: string, clientId: string, month: string): Promise<Proposal[]>;
  workpapersFor(firmId: string, clientId: string, month: string): Promise<Workpaper[]>;
  /** The human reviewers assigned to the client, in the order the firm listed them. */
  reviewersFor(firmId: string, clientId: string): Promise<string[]>;
  /** The AI identities assigned to the client. The product expects exactly one. */
  assistantsFor(firmId: string, clientId: string): Promise<string[]>;
  /** The clients this member is assigned to. */
  clientsOf(firmId: string, userId: string): Promise<string[]>;
}

const copy = <T>(v: T): T => structuredClone(v);
const plain = ({ firmId: _f, entryId: _e, file: _x, attemptId: _a, ...p }: StoredProposal): Proposal => copy(p);

/** An in-memory store for tests. Records are copied in and out, so a caller cannot change what is stored. */
export function memoryStore(saved?: unknown): DoorStore & { dump(): unknown; markLeaving(firmId: string): void } {
  // `saved` is an earlier dump(): the development worker keeps the store across a restart this way.
  const from = (saved ? copy(saved) : {}) as Partial<{ firms: Map<string, FirmSeed>; decisions: DecisionRecord[]; intents: IntentRecord[]; proposals: Map<string, StoredProposal>; keys: Map<string, { hash: string; proposalId: string }>; approvals: Map<string, Approval>; transitions: Array<{ proposalId: string; from: ProposalState; to: ProposalState; actor: string; cause: string }>; confirmed: Set<string>; documents: StoredDocument[]; questions: Array<SavedQuestion & { firmId: string }>; workpapers: Map<string, Workpaper & { firmId: string }>; seq: number }>;
  const firms = from.firms ?? new Map<string, FirmSeed>();
  const imported = new Map<string, { packages: Set<string>; files: Set<string> }>();
  const isEmptyList = (text: string | undefined) => text !== undefined && text.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#")).length <= 1;
  const decisions: DecisionRecord[] = from.decisions ?? [];
  const intents: IntentRecord[] = from.intents ?? [];
  const proposals = from.proposals ?? new Map<string, StoredProposal>();
  const keys = from.keys ?? new Map<string, { hash: string; proposalId: string }>();
  const approvals = from.approvals ?? new Map<string, Approval>();
  const transitions: Array<{ proposalId: string; from: ProposalState; to: ProposalState; actor: string; cause: string }> = from.transitions ?? [];
  const confirmed = from.confirmed ?? new Set<string>();
  const documents: StoredDocument[] = from.documents ?? [];
  const questions = from.questions ?? [];
  const workpapers = from.workpapers ?? new Map<string, Workpaper & { firmId: string }>();
  let down = false;
  // Test-only: firms whose deletion was asked for. As in Postgres (firm_not_leaving), their members can't be read.
  const leaving = new Set<string>();
  let seq = from.seq ?? 0;
  const id = (prefix: string) => `${prefix}_${++seq}`;
  const write = () => {
    if (down) throw new StoreUnavailable();
  };

  return {
    workpapersFor: async (firmId, clientId, month) => [...workpapers.values()].filter((w) => w.firmId === firmId && w.clientId === clientId && w.month === month).map(({ firmId: _f, ...w }) => copy(w)),
    async assistantsFor(firmId, clientId) {
      const f = firms.get(firmId);
      return f ? f.members.filter((m) => m.kind === "ai" && f.assignments.some((a) => a.userId === m.userId && a.clientId === clientId)).map((m) => m.userId) : [];
    },
    async clientsOf(firmId, userId) {
      return (firms.get(firmId)?.assignments ?? []).filter((a) => a.userId === userId).map((a) => a.clientId).sort();
    },
    async reviewersFor(firmId, clientId) {
      const f = firms.get(firmId);
      if (!f) return [];
      return f.members.filter((m) => hasRole(rolesOf(m.roles), "reviewer") && m.kind === "human" && f.assignments.some((a) => a.userId === m.userId && a.clientId === clientId)).map((m) => m.userId);
    },
    dump: () => copy({ firms, decisions, intents, proposals, keys, approvals, transitions, confirmed, documents, questions, workpapers, seq }),
    async seed(firm) {
      checkCloseDays(firm);
      checkMemberNames(firm);
      checkMemberRoles(firm);
      firms.set(firm.firmId, copy(firm));
    },
    decisions: async () => copy(decisions),
    intents: async () => copy(intents),
    proposals: async () => [...proposals.values()].map(plain),
    workpapers: async () => [...workpapers.values()].map(({ firmId: _f, ...w }) => copy(w)),
    // There is no way to change a decision through this interface. In Neon the same promise is a
    // database rule: the app's role has no UPDATE or DELETE on the table.
    tamperWithDecision: async () => "refused",
    failWrites: (on) => void (down = on),

    async firm(firmId) {
      const f = firms.get(firmId);
      return f ? { exceptionLimit: f.exceptionLimit } : null;
    },
    markLeaving: (firmId) => void leaving.add(firmId),
    leaving: async (firmId) => leaving.has(firmId),
    connectRule: async () => null,
    async member(firmId, userId) {
      if (leaving.has(firmId)) return null;
      const m = firms.get(firmId)?.members.find((x) => x.userId === userId);
      return m ? { roles: rolesOf(m.roles), kind: m.kind } : null;
    },
    async client(firmId, clientId) {
      const c = firms.get(firmId)?.clients.find((x) => x.clientId === clientId);
      return c ? { ...(c.import ? { import: structuredClone(c.import) } : {}), adapter: c.adapter, knownVendors: [...c.knownVendors], mappingCheckAccounts: c.mappingCheckAccounts ?? ["10100", "11000", "20000"], reconAccounts: { ...(c.reconAccounts ?? {}) }, holdingAccounts: [...(c.holdingAccounts ?? [])], formOnlyAccounts: [...(c.formOnlyAccounts ?? [])], matchWindowDays: c.matchWindowDays ?? DEFAULT_MATCH_WINDOW_DAYS, rulebookSettings: { ...(c.rulebookSettings ?? {}) }, knownFacts: [...(c.knownFacts ?? [])] } : null;
    },
    async closeDays(firmId) {
      return (firms.get(firmId)?.clients ?? []).flatMap(({ clientId, closeDay }) => (closeDay === undefined ? [] : [{ clientId, closeDay }]));
    },
    async memberFor(firmId, userId, clientId) {
      const f = firms.get(firmId);
      if (leaving.has(firmId) || !f?.assignments.some((a) => a.userId === userId && a.clientId === clientId)) return null;
      const m = f.members.find((x) => x.userId === userId);
      return m ? { roles: rolesOf(m.roles), kind: m.kind } : null;
    },
    async assigned(firmId, userId, clientId) {
      return Boolean(firms.get(firmId)?.assignments.some((a) => a.userId === userId && a.clientId === clientId));
    },
    async recordDecision(d) {
      write();
      const rec = { ...copy(d), id: id("dec") };
      decisions.push(rec);
      return copy(rec);
    },
    async claimProposal(scope, payloadHash, make) {
      const k = [scope.firmId, scope.clientId, scope.callerId, scope.operation, scope.key].join("|");
      const earlier = keys.get(k);
      if (earlier) {
        const p = proposals.get(earlier.proposalId);
        if (earlier.hash !== payloadHash || !p) return { status: "conflict" };
        return { status: "replay", proposal: plain(p) };
      }
      // One waiting entry per subject, whoever asks. This check and the save below run with no pause
      // between them, so two callers at the same moment cannot both pass it. In Postgres it is a unique index.
      if (scope.subject) {
        const held = [...proposals.values()].find((p) => p.firmId === scope.firmId && p.clientId === scope.clientId && p.entry.subject === scope.subject && LIVE.has(p.state));
        if (held) return held.payloadHash === payloadHash ? { status: "replay", proposal: plain(held) } : { status: "taken", proposal: plain(held) };
      }
      write();
      const proposal = make(id("prop"));
      proposals.set(proposal.id, { ...copy(proposal), firmId: scope.firmId });
      keys.set(k, { hash: payloadHash, proposalId: proposal.id });
      return { status: "created", proposal: copy(proposal) };
    },
    async proposal(firmId, proposalId) {
      const p = proposals.get(proposalId);
      return p && p.firmId === firmId ? copy(p) : null;
    },
    async moveProposal(firmId, proposalId, from, to, actor, cause, result) {
      const p = proposals.get(proposalId);
      if (!p || p.firmId !== firmId || !from.includes(p.state)) return false;
      write();
      transitions.push({ proposalId, from: p.state, to, actor, cause });
      p.state = to;
      if (result?.entryId) p.entryId = result.entryId;
      if (result?.file) p.file = copy(result.file);
      if (result?.attemptId) p.attemptId = result.attemptId;
      return true;
    },
    async recordApproval(_firmId, a) {
      write();
      approvals.set(a.proposalId, copy(a));
    },
    async decideTogether(firmId, proposalIds, to, actor, cause, given = []) {
      const all = proposalIds.map((x) => proposals.get(x));
      if (!all.every((p) => p?.firmId === firmId && p.state === "PENDING_APPROVAL")) return false;
      write();
      for (const a of given) approvals.set(a.proposalId, copy(a));
      for (const p of all as StoredProposal[]) {
        transitions.push({ proposalId: p.id, from: p.state, to, actor, cause });
        p.state = to;
      }
      return true;
    },
    approval: async (_firmId, proposalId) => copy(approvals.get(proposalId) ?? null),
    async preparedInMonth(firmId, clientId, month, userId) {
      return [...proposals.values()].some((p) => p.firmId === firmId && p.clientId === clientId && p.month === month && p.preparedBy === userId);
    },
    async writeIntent(_firmId, i) {
      write();
      const rec = { ...copy(i), id: id("int") };
      intents.push(rec);
      return copy(rec);
    },
    async finishIntent(_firmId, intentId, outcome) {
      write();
      const i = intents.find((x) => x.id === intentId);
      if (i && !i.outcome) i.outcome = outcome;
    },
    intentFor: async (_firmId, proposalId) => copy(intents.findLast((x) => x.proposalId === proposalId) ?? null),
    async confirmSource(firmId, clientId, month, fingerprint) {
      write();
      confirmed.add([firmId, clientId, month, fingerprint].join("|"));
    },
    sourceConfirmed: async (firmId, clientId, month, fingerprint) => confirmed.has([firmId, clientId, month, fingerprint].join("|")),
    async confirmMapping(firmId, clientId, mappingFingerprint) {
      write();
      confirmed.add(["mapping", firmId, clientId, mappingFingerprint].join("|"));
    },
    mappingConfirmed: async (firmId, clientId, mappingFingerprint) => confirmed.has(["mapping", firmId, clientId, mappingFingerprint].join("|")),
    // Step 26: the same rules as import_client_month (src/import/schema.sql), for the tests that run without Postgres.
    async loadImport(firmId, userId, load, texts = new Map()) {
      write();
      const firm = firms.get(firmId);
      const me = firm?.members.find((m) => m.userId === userId && m.kind === "human");
      const roles = me ? rolesOf(me.roles) : [];
      if (!firm || !(hasRole(roles, "owner") || hasRole(roles, "admin") || hasRole(roles, "preparer"))) return { ok: false, code: "NOT_ALLOWED", message: "Only the firm's owner, an admin or a preparer can bring a client's month in. Nothing was brought in." };
      if (!/^[a-z][a-z0-9_]{2,39}$/.test(load.clientId) || load.clientId.startsWith("mock_")) return { ok: false, code: "BAD_CLIENT", message: "A client ID is 3 to 40 lower-case letters, digits or underscores, and not a sample's. Nothing was brought in." };
      const reviewer = firm.members.find((m) => m.userId === load.reviewerUserId && m.kind === "human");
      if (!reviewer || !hasRole(rolesOf(reviewer.roles), "reviewer")) return { ok: false, code: "NO_REVIEWER", message: "The reviewer named is not a reviewer of this firm. Nothing was brought in." };
      const done = imported.get(firmId) ?? { packages: new Set<string>(), files: new Set<string>() };
      if (done.packages.has(load.checked.packageSha256)) return { ok: false, code: "PACKAGE_SEEN", message: "This package was already brought in (earlier). Nothing was changed." };
      const again = load.checked.files.find((f) => f.kind !== "chart" && !isEmptyList(texts.get(f.name)) && done.files.has(f.sha256));
      if (again) return { ok: false, code: "FILE_SEEN", message: `${again.name} was already brought in, in an earlier package. Nothing was changed.` };
      if (firm.clients.some((c) => c.clientId === load.clientId)) return { ok: false, code: "CLIENT_EXISTS", message: "This firm already has a client with that ID. Nothing was brought in, and no client's books were changed." };
      const ai = `ai-${load.clientId}`;
      firm.clients.push({ clientId: load.clientId, adapter: "native-postgres", knownVendors: [], reconAccounts: { ...load.checked.reconAccounts }, holdingAccounts: [...load.checked.holdingAccounts], import: { files: load.checked.files.map(({ name, sha256, bytes }) => ({ name, sha256, bytes })), flags: [...load.checked.flags], totals: { ...load.checked.totals }, fingerprint: `sha256:${load.checked.packageSha256}`, month: load.checked.month, by: userId, at: new Date().toISOString() } });
      if (!firm.members.some((m) => m.userId === ai)) firm.members.push({ userId: ai, roles: ["preparer"], kind: "ai" });
      for (const u of new Set([ai, userId, load.reviewerUserId])) firm.assignments.push({ userId: u, clientId: load.clientId });
      done.packages.add(load.checked.packageSha256);
      for (const f of load.checked.files) if (f.kind !== "chart" && !isEmptyList(texts.get(f.name))) done.files.add(f.sha256);
      imported.set(firmId, done);
      return { ok: true };
    },
    async saveDocument(firmId, clientId, doc, sentBy) {
      write();
      const rec: StoredDocument = { documentId: id("doc"), firmId, clientId, sha256: doc.sha256, name: doc.name, ...(sentBy ? { sentBy } : {}) };
      documents.push(rec);
      return copy(rec);
    },
    documentBySha: async (firmId, clientId, sha256) => copy(documents.find((d) => d.firmId === firmId && d.clientId === clientId && d.sha256 === sha256 && d.usedBy) ?? null),
    receivedDocument: async (firmId, clientId, sha256) => copy(documents.find((d) => d.firmId === firmId && d.clientId === clientId && d.sha256 === sha256) ?? null),
    async markDocumentUsed(_firmId, documentId, proposalId) {
      write();
      const d = documents.find((x) => x.documentId === documentId);
      if (d && !d.usedBy) d.usedBy = proposalId;
    },
    documentsFor: async (firmId, clientId) => copy(documents.filter((d) => d.firmId === firmId && d.clientId === clientId)),
    async saveQuestion(firmId, q) {
      write();
      let kept = questions.find((x) => x.firmId === firmId && x.clientId === q.clientId && x.month === q.month && x.sha256 === q.sha256 && x.ask === q.ask);
      if (!kept) questions.push((kept = { ...copy(q), id: id("q"), firmId }));
      const { firmId: _f, ...out } = kept;
      return copy(out);
    },
    questionsFor: async (firmId, clientId, month) => questions.filter((q) => q.firmId === firmId && q.clientId === clientId && q.month === month).map(({ firmId: _f, ...q }) => copy(q)),
    async answerQuestion(firmId, questionId, answer) {
      write();
      const q = questions.find((x) => x.firmId === firmId && x.id === questionId);
      if (!q || q.answer) return false;
      q.answer = copy(answer);
      return true;
    },
    async saveWorkpaper(firmId, w) {
      write();
      const rec = { ...copy(w), id: id("wp"), firmId };
      workpapers.set(rec.id, rec);
      const { firmId: _f, ...out } = rec;
      return copy(out);
    },
    async workpaper(firmId, workpaperId) {
      const w = workpapers.get(workpaperId);
      if (!w || w.firmId !== firmId) return null;
      const { firmId: _f, ...out } = w;
      return copy(out);
    },
    async markBooksMoved(_firmId, workpaperId) {
      write();
      const w = workpapers.get(workpaperId);
      if (w) w.booksMoved = true;
    },
    async signWorkpapers(_firmId, workpaperIds, by, at) {
      write();
      for (const id of workpaperIds) {
        const w = workpapers.get(id);
        if (w && !w.signedBy) (w.signedBy = by), (w.signedAt = at);
      }
    },
    async proposalsFor(firmId, clientId, month) {
      return [...proposals.values()].filter((p) => p.firmId === firmId && p.clientId === clientId && p.month === month).map(plain);
    },
  };
}

// Assumed by Claude (25 December 2026, Codex's review of the new design):
// - Every store decides a batch in one step. In Postgres that is one transaction, so a long batch holds one connection a little longer.
