// The door's own records: members, assignments, proposals, approvals, decisions, intents, workpapers.
// In tests they are in memory (below). In the product they are Neon tables under forced row-level
// security, where the same guards are database rules. The door reads authority from here,
// never from what the caller claims.
import type { AdapterName, DecisionRecord, DocumentInput, IntentRecord, Proposal, ProposalState, Role } from "./types";
import type { Workpaper } from "../prove/types";

export interface FirmSeed {
  firmId: string;
  /** The largest entry, in the firm's currency, that may ride in the batch approval. */
  exceptionLimit: string;
  members: Array<{ userId: string; role: Role; kind: "human" | "ai" }>;
  /** `mappingCheckAccounts`: the cash, receivables and payables accounts a reviewer checks for an export. */
  clients: Array<{ clientId: string; adapter: AdapterName; knownVendors: string[]; mappingCheckAccounts?: [string, string, string] }>;
  assignments: Array<{ userId: string; clientId: string }>;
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
}

export interface KeyScope {
  firmId: string;
  clientId: string;
  callerId: string;
  operation: string;
  key: string;
}

export type ClaimResult = { status: "created"; proposal: Proposal } | { status: "replay"; proposal: Proposal } | { status: "conflict" };

export interface StoredDocument {
  documentId: string;
  firmId: string;
  clientId: string;
  sha256: string;
  name: string;
  /** The proposal this document was first used as evidence for, once there is one. */
  usedBy?: string;
}

export type StoredProposal = Proposal & { firmId: string; entryId?: string; file?: { name: string; content: string }; /** The one attempt that is posting it, while EXECUTING. */ attemptId?: string };

export interface DoorStore {
  seed(firm: FirmSeed): Promise<void>;
  // Read-only views for tests and for the audit screen. None of these can change a record.
  decisions(): Promise<DecisionRecord[]>;
  intents(): Promise<IntentRecord[]>;
  proposals(): Promise<Proposal[]>;
  workpapers(): Promise<Workpaper[]>;
  /** Test-only: tries to change a stored decision, as the app's own identity. Must be refused. */
  tamperWithDecision(decisionId: string): Promise<"refused" | "changed">;
  /** Test-only: from now on every write is refused, as if the evidence database were down. Reads still work. */
  failWrites(on: boolean): void;

  // ----- what the door uses -----
  firm(firmId: string): Promise<{ exceptionLimit: string } | null>;
  member(firmId: string, userId: string): Promise<{ role: Role; kind: "human" | "ai" } | null>;
  client(firmId: string, clientId: string): Promise<{ adapter: AdapterName; knownVendors: string[]; mappingCheckAccounts: [string, string, string] } | null>;
  assigned(firmId: string, userId: string, clientId: string): Promise<boolean>;
  recordDecision(d: Omit<DecisionRecord, "id">): Promise<DecisionRecord>;
  /** Atomic: the first caller with this key creates the proposal; the same hash replays it; another hash conflicts. */
  claimProposal(scope: KeyScope, payloadHash: string, make: (id: string) => Proposal): Promise<ClaimResult>;
  proposal(firmId: string, proposalId: string): Promise<StoredProposal | null>;
  /** Atomic compare-and-set on a proposal's state. False when the state was not one of `from`. */
  moveProposal(proposalId: string, from: ProposalState[], to: ProposalState, actor: string, cause: string, result?: { entryId?: string; file?: { name: string; content: string }; attemptId?: string }): Promise<boolean>;
  recordApproval(a: Approval): Promise<void>;
  approval(proposalId: string): Promise<Approval | null>;
  /** True when this person prepared any entry for the client's month. */
  preparedInMonth(firmId: string, clientId: string, month: string, userId: string): Promise<boolean>;
  writeIntent(i: Omit<IntentRecord, "id">): Promise<IntentRecord>;
  finishIntent(intentId: string, outcome: "COMMITTED" | "FAILED"): Promise<void>;
  intentFor(proposalId: string): Promise<IntentRecord | null>;
  confirmSource(firmId: string, clientId: string, month: string, fingerprint: string, by: string): Promise<void>;
  sourceConfirmed(firmId: string, clientId: string, month: string, fingerprint: string): Promise<boolean>;
  confirmMapping(firmId: string, clientId: string, mappingFingerprint: string, by: string): Promise<void>;
  mappingConfirmed(firmId: string, clientId: string, mappingFingerprint: string): Promise<boolean>;
  saveDocument(firmId: string, clientId: string, doc: DocumentInput): Promise<StoredDocument>;
  /** The earlier document with the same contents that was already used for an entry, if any. */
  documentBySha(firmId: string, clientId: string, sha256: string): Promise<StoredDocument | null>;
  markDocumentUsed(documentId: string, proposalId: string): Promise<void>;
  saveWorkpaper(firmId: string, w: Omit<Workpaper, "id">): Promise<Workpaper>;
  workpaper(firmId: string, workpaperId: string): Promise<Workpaper | null>;
  /** The only two changes a workpaper allows: marking that the books moved, and the signature. */
  markBooksMoved(workpaperId: string): Promise<void>;
  signWorkpaper(workpaperId: string, by: string, at: string): Promise<void>;
  proposalsFor(firmId: string, clientId: string, month: string): Promise<Proposal[]>;
  workpapersFor(firmId: string, clientId: string, month: string): Promise<Workpaper[]>;
  /** The human reviewers assigned to the client, in the order the firm listed them. */
  reviewersFor(firmId: string, clientId: string): Promise<string[]>;
}

const copy = <T>(v: T): T => structuredClone(v);
const plain = ({ firmId: _f, entryId: _e, file: _x, attemptId: _a, ...p }: StoredProposal): Proposal => copy(p);

/** An in-memory store for tests. Records are copied in and out, so a caller cannot change what is stored. */
export function memoryStore(saved?: unknown): DoorStore & { dump(): unknown } {
  // `saved` is an earlier dump(): the development worker keeps the store across a restart this way.
  const from = (saved ? copy(saved) : {}) as Partial<{ firms: Map<string, FirmSeed>; decisions: DecisionRecord[]; intents: IntentRecord[]; proposals: Map<string, StoredProposal>; keys: Map<string, { hash: string; proposalId: string }>; approvals: Map<string, Approval>; transitions: Array<{ proposalId: string; from: ProposalState; to: ProposalState; actor: string; cause: string }>; confirmed: Set<string>; documents: StoredDocument[]; workpapers: Map<string, Workpaper & { firmId: string }>; seq: number }>;
  const firms = from.firms ?? new Map<string, FirmSeed>();
  const decisions: DecisionRecord[] = from.decisions ?? [];
  const intents: IntentRecord[] = from.intents ?? [];
  const proposals = from.proposals ?? new Map<string, StoredProposal>();
  const keys = from.keys ?? new Map<string, { hash: string; proposalId: string }>();
  const approvals = from.approvals ?? new Map<string, Approval>();
  const transitions: Array<{ proposalId: string; from: ProposalState; to: ProposalState; actor: string; cause: string }> = from.transitions ?? [];
  const confirmed = from.confirmed ?? new Set<string>();
  const documents: StoredDocument[] = from.documents ?? [];
  const workpapers = from.workpapers ?? new Map<string, Workpaper & { firmId: string }>();
  let down = false;
  let seq = from.seq ?? 0;
  const id = (prefix: string) => `${prefix}_${++seq}`;
  const write = () => {
    if (down) throw new StoreUnavailable();
  };

  return {
    workpapersFor: async (firmId, clientId, month) => [...workpapers.values()].filter((w) => w.firmId === firmId && w.clientId === clientId && w.month === month).map(({ firmId: _f, ...w }) => copy(w)),
    async reviewersFor(firmId, clientId) {
      const f = firms.get(firmId);
      if (!f) return [];
      return f.members.filter((m) => m.role === "reviewer" && m.kind === "human" && f.assignments.some((a) => a.userId === m.userId && a.clientId === clientId)).map((m) => m.userId);
    },
    dump: () => copy({ firms, decisions, intents, proposals, keys, approvals, transitions, confirmed, documents, workpapers, seq }),
    async seed(firm) {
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
    async member(firmId, userId) {
      const m = firms.get(firmId)?.members.find((x) => x.userId === userId);
      return m ? { role: m.role, kind: m.kind } : null;
    },
    async client(firmId, clientId) {
      const c = firms.get(firmId)?.clients.find((x) => x.clientId === clientId);
      return c ? { adapter: c.adapter, knownVendors: [...c.knownVendors], mappingCheckAccounts: c.mappingCheckAccounts ?? ["10100", "11000", "20000"] } : null;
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
    async moveProposal(proposalId, from, to, actor, cause, result) {
      const p = proposals.get(proposalId);
      if (!p || !from.includes(p.state)) return false;
      write();
      transitions.push({ proposalId, from: p.state, to, actor, cause });
      p.state = to;
      if (result?.entryId) p.entryId = result.entryId;
      if (result?.file) p.file = copy(result.file);
      if (result?.attemptId) p.attemptId = result.attemptId;
      return true;
    },
    async recordApproval(a) {
      write();
      approvals.set(a.proposalId, copy(a));
    },
    approval: async (proposalId) => copy(approvals.get(proposalId) ?? null),
    async preparedInMonth(firmId, clientId, month, userId) {
      return [...proposals.values()].some((p) => p.firmId === firmId && p.clientId === clientId && p.month === month && p.preparedBy === userId);
    },
    async writeIntent(i) {
      write();
      const rec = { ...copy(i), id: id("int") };
      intents.push(rec);
      return copy(rec);
    },
    async finishIntent(intentId, outcome) {
      write();
      const i = intents.find((x) => x.id === intentId);
      if (i && !i.outcome) i.outcome = outcome;
    },
    intentFor: async (proposalId) => copy(intents.findLast((x) => x.proposalId === proposalId) ?? null),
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
    async saveDocument(firmId, clientId, doc) {
      write();
      const rec: StoredDocument = { documentId: id("doc"), firmId, clientId, sha256: doc.sha256, name: doc.name };
      documents.push(rec);
      return copy(rec);
    },
    documentBySha: async (firmId, clientId, sha256) => copy(documents.find((d) => d.firmId === firmId && d.clientId === clientId && d.sha256 === sha256 && d.usedBy) ?? null),
    async markDocumentUsed(documentId, proposalId) {
      write();
      const d = documents.find((x) => x.documentId === documentId);
      if (d && !d.usedBy) d.usedBy = proposalId;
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
    async markBooksMoved(workpaperId) {
      write();
      const w = workpapers.get(workpaperId);
      if (w) w.booksMoved = true;
    },
    async signWorkpaper(workpaperId, by, at) {
      write();
      const w = workpapers.get(workpaperId);
      if (w && !w.signedBy) (w.signedBy = by), (w.signedAt = at);
    },
    async proposalsFor(firmId, clientId, month) {
      return [...proposals.values()].filter((p) => p.firmId === firmId && p.clientId === clientId && p.month === month).map(plain);
    },
  };
}
