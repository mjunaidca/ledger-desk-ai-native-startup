// The door's records in Postgres. The tables and their guards are in schema.sql; this file only
// reads and inserts. It does not know which Postgres driver runs it: the caller supplies `tx`,
// which must run its function inside one transaction, as the app's role, with the firm set for it.
//
// Nothing is updated. An entry's state is its last transition; an intent's outcome, a document's
// use and a workpaper's signature are each a row written once.
import { loadImport } from "../../import/load";
import { connectRuleFrom } from "../../auth/connect-rule";
import { type FirmRole, rolesOf } from "../../auth/roles";
import { DEFAULT_MATCH_WINDOW_DAYS, LIVE } from "../duplicates";
import { type Approval, checkCloseDays, type ClaimResult, type DoorStore, type FirmSeed, type SavedQuestion, type StoredDocument, type StoredProposal, StoreUnavailable } from "../store";
import type { Workpaper } from "../../prove/types";
import type { DecisionRecord, IntentRecord, Proposal, ProposalState } from "../types";

export type Query = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;

export interface RecordsSql {
  /** Runs `fn` in one transaction, as the app's role, with app.firm_id set for it. */
  tx<T>(firmId: string, fn: (q: Query) => Promise<T>): Promise<T>;
  /**
   * The owner's connection, for loading a firm's set-up and for the views a test or the audit
   * screen reads across firms. The Worker is given none, so those calls refuse there.
   */
  owner?: Query;
}

type Row = Record<string, unknown>;

/** DoorStore.memberFor, for a transaction that is already open (src/search/ingest.ts asks inside its save). */
export async function memberForIn(q: Query, firmId: string, userId: string, clientId: string): Promise<{ roles: FirmRole[]; kind: "human" | "ai" } | null> {
  const [m] = await q("SELECT m.roles, m.kind FROM door_members m JOIN door_assignments a USING (firm_id, user_id) WHERE m.firm_id = $1 AND m.user_id = $2 AND a.client_id = $3", [firmId, userId, clientId]);
  return m ? { roles: rolesOf(m.roles), kind: s(m.kind) as "human" | "ai" } : null;
}
const s = (v: unknown) => String(v);
const json = (v: unknown) => JSON.stringify(v);
const isDuplicate = (e: unknown) => (e as { code?: string })?.code === "23505";
const plain = ({ firmId: _f, entryId: _e, file: _x, attemptId: _a, ...p }: StoredProposal): Proposal => p;

export function postgresStore(sql: RecordsSql): DoorStore {
  let down = false;
  const write = () => {
    if (down) throw new StoreUnavailable();
  };
  const owner: Query = (text, params) => {
    if (!sql.owner) throw new Error("This view needs the owner's connection, which the Worker does not have.");
    return sql.owner(text, params);
  };
  const next = async (q: Query) => Number((await q("SELECT nextval('door_seq') AS n"))[0]?.n);

  /** Folds an entry's transitions onto it: the last one is its state. */
  function withState(p: Row, steps: Row[]): StoredProposal {
    const out = { ...(p.body as Proposal), firmId: s(p.firm_id) } as StoredProposal;
    for (const t of steps) {
      out.state = s(t.to_state) as ProposalState;
      const r = (t.result ?? {}) as { entryId?: string; file?: { name: string; content: string }; attemptId?: string };
      if (r.entryId) out.entryId = r.entryId;
      if (r.file) out.file = r.file;
      if (r.attemptId) out.attemptId = r.attemptId;
    }
    return out;
  }
  async function loadProposals(q: Query, where: string, params: unknown[]): Promise<StoredProposal[]> {
    const rows = await q(`SELECT proposal_id, firm_id, body FROM door_proposals WHERE ${where} ORDER BY n`, params);
    if (rows.length === 0) return [];
    const steps = await q("SELECT proposal_id, to_state, result FROM door_transitions WHERE proposal_id = ANY($1::text[]) ORDER BY proposal_id, step", [rows.map((r) => r.proposal_id)]);
    return rows.map((r) => withState(r, steps.filter((t) => t.proposal_id === r.proposal_id)));
  }
  function withMarks(w: Row, marks: Row[]): Workpaper {
    const out = { ...(w.body as Workpaper), id: s(w.workpaper_id) };
    for (const m of marks) {
      if (m.kind === "books_moved") out.booksMoved = true;
      if (m.kind === "signed") (out.signedBy = s(m.by)), (out.signedAt = s(m.at));
    }
    return out;
  }
  async function loadWorkpapers(q: Query, where: string, params: unknown[]): Promise<Workpaper[]> {
    const rows = await q(`SELECT workpaper_id, body FROM door_workpapers WHERE ${where} ORDER BY n`, params);
    if (rows.length === 0) return [];
    const marks = await q("SELECT workpaper_id, kind, by, at FROM door_workpaper_marks WHERE workpaper_id = ANY($1::text[])", [rows.map((r) => r.workpaper_id)]);
    return rows.map((r) => withMarks(r, marks.filter((m) => m.workpaper_id === r.workpaper_id)));
  }
  async function loadQuestions(q: Query, where: string, params: unknown[]): Promise<SavedQuestion[]> {
    const rows = await q(`SELECT q.question_id, q.client_id, q.month, q.sha256, q.ask, q.seen, q.suggestion, q.asked_by, q.at, a.answer, a.nothing_to_book, a.via_app, a.by, a.at AS answered_at FROM door_questions q LEFT JOIN door_question_answers a USING (question_id) WHERE ${where} ORDER BY q.n`, params);
    const time = (v: unknown) => new Date(v as string | Date).toISOString();
    return rows.map((r) => ({
      id: s(r.question_id), clientId: s(r.client_id), month: s(r.month), sha256: s(r.sha256), ask: s(r.ask), seen: s(r.seen), suggestion: r.suggestion === null ? null : s(r.suggestion), askedBy: s(r.asked_by), at: time(r.at),
      ...(r.answer === null ? {} : { answer: { text: s(r.answer), by: s(r.by), at: time(r.answered_at), nothingToBook: r.nothing_to_book === true, ...(r.via_app === true ? { viaApp: true as const } : {}) } }),
    }));
  }
  const intentOf = (r: Row): IntentRecord => {
    const out = { ...(r.body as IntentRecord), id: s(r.intent_id) };
    if (r.outcome) out.outcome = s(r.outcome) as "COMMITTED" | "FAILED";
    return out;
  };
  const INTENTS = "SELECT i.intent_id, i.body, o.outcome FROM door_intents i LEFT JOIN door_intent_outcomes o USING (intent_id)";
  /** Writes a row that may already be there. The first one stands. */
  const once = (q: Query, text: string, params: unknown[]) => q(`${text} ON CONFLICT DO NOTHING`, params);

  return {
    // ----- set-up and views: the owner's connection -----
    async seed(firm: FirmSeed) {
      checkCloseDays(firm);
      for (const t of ["door_assignments", "door_members"]) await owner(`DELETE FROM ${t} WHERE firm_id = $1`, [firm.firmId]);
      await owner("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, $2) ON CONFLICT (firm_id) DO UPDATE SET exception_limit = EXCLUDED.exception_limit", [firm.firmId, firm.exceptionLimit]);
      let position = 0;
      // Step 24 (founder's decision, 18 December 2026): roles are a list, kept as text[]; the table's checks hold them.
      for (const m of firm.members) await owner("INSERT INTO door_members (firm_id, user_id, roles, kind, position) VALUES ($1, $2, $3::text[], $4, $5)", [firm.firmId, m.userId, m.roles, m.kind, ++position]);
      for (const c of firm.clients) await owner("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, $3::jsonb) ON CONFLICT (firm_id, client_id) DO UPDATE SET settings = EXCLUDED.settings", [firm.firmId, c.clientId, json(c)]);
      for (const a of firm.assignments) await owner("INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ($1, $2, $3)", [firm.firmId, a.userId, a.clientId]);
    },
    decisions: async () => (await owner("SELECT decision_id, body FROM door_decisions ORDER BY n")).map((r) => ({ ...(r.body as DecisionRecord), id: s(r.decision_id) })),
    intents: async () => (await owner(`${INTENTS} ORDER BY i.n`)).map(intentOf),
    proposals: async () => (await loadProposals(owner, "true", [])).map(plain),
    workpapers: async () => loadWorkpapers(owner, "true", []),
    async tamperWithDecision(firmId, decisionId) {
      // As the app's own role, the way the Worker connects. The database must refuse both.
      const attempt = (text: string) => sql.tx(firmId, (q) => q(text, [decisionId])).then(() => true, () => false);
      const changed = (await attempt("UPDATE door_decisions SET body = '{}'::jsonb WHERE decision_id = $1")) || (await attempt("DELETE FROM door_decisions WHERE decision_id = $1"));
      return changed ? "changed" : "refused";
    },
    failWrites: (on) => void (down = on),

    // ----- what the door uses -----
    firm: (firmId) =>
      sql.tx(firmId, async (q) => {
        const [f] = await q("SELECT exception_limit FROM door_firms WHERE firm_id = $1", [firmId]);
        return f ? { exceptionLimit: s(f.exception_limit) } : null;
      }),
    member: (firmId, userId) =>
      sql.tx(firmId, async (q) => {
        const [m] = await q("SELECT roles, kind FROM door_members WHERE firm_id = $1 AND user_id = $2", [firmId, userId]);
        return m ? { roles: rolesOf(m.roles), kind: s(m.kind) as "human" | "ai" } : null;
      }),
    // Step 30: firm_leaving (src/deletion/schema.sql) answers yes or no for the firm named, and nothing more.
    leaving: (firmId) =>
      sql.tx(firmId, async (q) => {
        const [r] = await q("SELECT firm_leaving($1) AS leaving", [firmId]);
        return r?.leaving === true;
      }),
    connectRule: (firmId) => sql.tx(firmId, async (q) => connectRuleFrom((await q("SELECT connect_rule_of($1) AS roles", [firmId]))[0]?.roles)),
    client: (firmId, clientId) =>
      sql.tx(firmId, async (q) => {
        const [row] = await q("SELECT settings FROM door_clients WHERE firm_id = $1 AND client_id = $2", [firmId, clientId]);
        if (!row) return null;
        const c = row.settings as FirmSeed["clients"][number];
        return { ...(c.import ? { import: { ...c.import } } : {}), adapter: c.adapter, knownVendors: [...c.knownVendors], mappingCheckAccounts: c.mappingCheckAccounts ?? ["10100", "11000", "20000"], reconAccounts: { ...(c.reconAccounts ?? {}) }, holdingAccounts: [...(c.holdingAccounts ?? [])], formOnlyAccounts: [...(c.formOnlyAccounts ?? [])], matchWindowDays: c.matchWindowDays ?? DEFAULT_MATCH_WINDOW_DAYS, rulebookSettings: { ...(c.rulebookSettings ?? {}) }, knownFacts: [...(c.knownFacts ?? [])] };
      }),
    closeDays: (firmId) =>
      sql.tx(firmId, async (q) =>
        (await q("SELECT client_id, settings->'closeDay' AS close_day FROM door_clients WHERE firm_id = $1 AND settings ? 'closeDay' ORDER BY client_id", [firmId])).map((r) => ({ clientId: s(r.client_id), closeDay: Number(r.close_day) })),
      ),
    assigned: (firmId, userId, clientId) => sql.tx(firmId, async (q) => (await q("SELECT 1 FROM door_assignments WHERE firm_id = $1 AND user_id = $2 AND client_id = $3", [firmId, userId, clientId])).length > 0),
    // The same reads as below and above, each on the transaction given: it is the firm's own already.
    inside: (q) => postgresStore({ tx: (_firmId, fn) => fn(q) }),
    memberFor: (firmId, userId, clientId) => sql.tx(firmId, (q) => memberForIn(q, firmId, userId, clientId)),
    assistantsFor: (firmId, clientId) =>
      sql.tx(firmId, async (q) =>
        (await q("SELECT m.user_id FROM door_members m JOIN door_assignments a USING (firm_id, user_id) WHERE m.firm_id = $1 AND a.client_id = $2 AND m.kind = 'ai' ORDER BY m.position", [firmId, clientId])).map((r) => s(r.user_id)),
      ),
    clientsOf: (firmId, userId) =>
      sql.tx(firmId, async (q) => (await q("SELECT client_id FROM door_assignments WHERE firm_id = $1 AND user_id = $2 ORDER BY client_id", [firmId, userId])).map((r) => s(r.client_id))),
    reviewersFor: (firmId, clientId) =>
      sql.tx(firmId, async (q) =>
        (await q("SELECT m.user_id FROM door_members m JOIN door_assignments a USING (firm_id, user_id) WHERE m.firm_id = $1 AND a.client_id = $2 AND 'reviewer' = ANY (m.roles) AND m.kind = 'human' ORDER BY m.position", [firmId, clientId])).map((r) => s(r.user_id)),
      ),

    async recordDecision(d) {
      write();
      return sql.tx(d.firmId, async (q) => {
        const n = await next(q);
        const rec: DecisionRecord = { ...d, id: `dec_${n}` };
        await q("INSERT INTO door_decisions (decision_id, n, firm_id, client_id, body) VALUES ($1, $2, $3, $4, $5::jsonb)", [rec.id, n, d.firmId, d.clientId, json(rec)]);
        return rec;
      });
    },

    async claimProposal(scope, payloadHash, make): Promise<ClaimResult> {
      write();
      return sql.tx(scope.firmId, async (q) => {
        // One claim at a time for each client, so "is this key or this item taken?" and the save
        // that follows cannot be split by another caller. The keys table's primary key says the same.
        await q("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`${scope.firmId}|${scope.clientId}`]);
        const [earlier] = await q("SELECT payload_hash, proposal_id FROM door_keys WHERE firm_id = $1 AND client_id = $2 AND caller_id = $3 AND operation = $4 AND key = $5", [scope.firmId, scope.clientId, scope.callerId, scope.operation, scope.key]);
        if (earlier) {
          const [p] = await loadProposals(q, "proposal_id = $1", [earlier.proposal_id]);
          if (earlier.payload_hash !== payloadHash || !p) return { status: "conflict" };
          return { status: "replay", proposal: plain(p) };
        }
        if (scope.subject) {
          const held = (await loadProposals(q, "firm_id = $1 AND client_id = $2 AND subject = $3", [scope.firmId, scope.clientId, scope.subject])).find((p) => LIVE.has(p.state));
          if (held) return held.payloadHash === payloadHash ? { status: "replay", proposal: plain(held) } : { status: "taken", proposal: plain(held) };
        }
        const n = await next(q);
        const proposal = make(`prop_${n}`);
        await q("INSERT INTO door_proposals (proposal_id, n, firm_id, client_id, month, prepared_by, payload_hash, subject, body) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)", [proposal.id, n, scope.firmId, proposal.clientId, proposal.month, proposal.preparedBy, proposal.payloadHash, scope.subject ?? null, json(proposal)]);
        await q("INSERT INTO door_keys (firm_id, client_id, caller_id, operation, key, payload_hash, proposal_id) VALUES ($1, $2, $3, $4, $5, $6, $7)", [scope.firmId, scope.clientId, scope.callerId, scope.operation, scope.key, payloadHash, proposal.id]);
        return { status: "created", proposal: structuredClone(proposal) };
      });
    },

    proposal: (firmId, proposalId) => sql.tx(firmId, async (q) => (await loadProposals(q, "firm_id = $1 AND proposal_id = $2", [firmId, proposalId]))[0] ?? null),

    async moveProposal(firmId, proposalId, from, to, actor, cause, result) {
      try {
        return await sql.tx(firmId, async (q) => {
          const [p] = await loadProposals(q, "firm_id = $1 AND proposal_id = $2", [firmId, proposalId]);
          if (!p) return false;
          // The state and the step number come from ONE read (step 20 found the race): read apart, a move
          // committed between them let a second mover see the old state and the new step, and both won.
          // Now the next step is the one after the state we judged; if another mover took it, the
          // database's unique (proposal, step) refuses this insert.
          const [t] = await q("SELECT count(*)::int AS n, (array_agg(to_state ORDER BY step DESC))[1] AS last FROM door_transitions WHERE proposal_id = $1", [proposalId]);
          const steps = Number(t?.n ?? 0);
          const state = steps === 0 ? p.state : (s(t?.last) as ProposalState);
          if (!from.includes(state)) return false;
          write();
          await q("INSERT INTO door_transitions (proposal_id, step, firm_id, from_state, to_state, actor, cause, result) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)", [proposalId, steps + 1, firmId, state, to, actor, cause, result ? json(result) : null]);
          return true;
        });
      } catch (e) {
        // Someone else moved it first: the step number was already taken.
        if (isDuplicate(e)) return false;
        throw e;
      }
    },

    async recordApproval(firmId, a: Approval) {
      write();
      await sql.tx(firmId, async (q) => void (await q("INSERT INTO door_approvals (n, proposal_id, firm_id, approver_id, body) VALUES ($1, $2, $3, $4, $5::jsonb)", [await next(q), a.proposalId, firmId, a.approverId, json(a)])));
    },
    async decideTogether(firmId, proposalIds, to, actor, cause, given = []) {
      // One order for everyone, so two decisions about the same entries wait for each other and never lock each other out.
      const ids = [...new Set(proposalIds)].sort();
      try {
        // One transaction: a stop, or another mover who took a step first, leaves every entry as it was.
        return await sql.tx(firmId, async (q) => {
          const found = await loadProposals(q, "firm_id = $1 AND proposal_id = ANY($2::text[])", [firmId, ids]);
          const steps = new Map((await q("SELECT proposal_id, count(*)::int AS n, (array_agg(to_state ORDER BY step DESC))[1] AS last FROM door_transitions WHERE proposal_id = ANY($1::text[]) GROUP BY proposal_id", [ids])).map((t) => [s(t.proposal_id), t]));
          // As in moveProposal: the state and the step number come from one read.
          const stateOf = (p: StoredProposal) => (steps.has(p.id) ? (s(steps.get(p.id)!.last) as ProposalState) : (p.state as ProposalState));
          if (found.length !== ids.length || !found.every((p) => stateOf(p) === "PENDING_APPROVAL")) return false;
          write();
          for (const a of given) await q("INSERT INTO door_approvals (n, proposal_id, firm_id, approver_id, body) VALUES ($1, $2, $3, $4, $5::jsonb)", [await next(q), a.proposalId, firmId, a.approverId, json(a)]);
          for (const id of ids) await q("INSERT INTO door_transitions (proposal_id, step, firm_id, from_state, to_state, actor, cause, result) VALUES ($1, $2, $3, 'PENDING_APPROVAL', $4, $5, $6, NULL)", [id, Number(steps.get(id)?.n ?? 0) + 1, firmId, to, actor, cause]);
          return true;
        });
      } catch (e) {
        if (isDuplicate(e)) return false;
        throw e;
      }
    },
    approval: (firmId, proposalId) => sql.tx(firmId, async (q) => ((await q("SELECT body FROM door_approvals WHERE firm_id = $1 AND proposal_id = $2 ORDER BY n DESC LIMIT 1", [firmId, proposalId]))[0]?.body as Approval | undefined) ?? null),
    preparedInMonth: (firmId, clientId, month, userId) => sql.tx(firmId, async (q) => (await q("SELECT 1 FROM door_proposals WHERE firm_id = $1 AND client_id = $2 AND month = $3 AND prepared_by = $4 LIMIT 1", [firmId, clientId, month, userId])).length > 0),

    async writeIntent(firmId, i) {
      write();
      return sql.tx(firmId, async (q) => {
        const n = await next(q);
        const rec: IntentRecord = { ...i, id: `int_${n}` };
        await q("INSERT INTO door_intents (intent_id, n, firm_id, proposal_id, body) VALUES ($1, $2, $3, $4, $5::jsonb)", [rec.id, n, firmId, i.proposalId, json(rec)]);
        return rec;
      });
    },
    async finishIntent(firmId, intentId, outcome) {
      write();
      await sql.tx(firmId, (q) => once(q, "INSERT INTO door_intent_outcomes (intent_id, firm_id, outcome) VALUES ($1, $2, $3)", [intentId, firmId, outcome]));
    },
    intentFor: (firmId, proposalId) =>
      sql.tx(firmId, async (q) => {
        const [r] = await q(`${INTENTS} WHERE i.firm_id = $1 AND i.proposal_id = $2 ORDER BY i.n DESC LIMIT 1`, [firmId, proposalId]);
        return r ? intentOf(r) : null;
      }),

    async confirmSource(firmId, clientId, month, fingerprint, by) {
      write();
      await sql.tx(firmId, (q) => once(q, "INSERT INTO door_confirmations (firm_id, kind, client_id, month, fingerprint, confirmed_by) VALUES ($1, 'source', $2, $3, $4, $5)", [firmId, clientId, month, fingerprint, by]));
    },
    sourceConfirmed: (firmId, clientId, month, fingerprint) => sql.tx(firmId, async (q) => (await q("SELECT 1 FROM door_confirmations WHERE firm_id = $1 AND kind = 'source' AND client_id = $2 AND month = $3 AND fingerprint = $4", [firmId, clientId, month, fingerprint])).length > 0),
    async confirmMapping(firmId, clientId, mappingFingerprint, by) {
      write();
      await sql.tx(firmId, (q) => once(q, "INSERT INTO door_confirmations (firm_id, kind, client_id, fingerprint, confirmed_by) VALUES ($1, 'mapping', $2, $3, $4)", [firmId, clientId, mappingFingerprint, by]));
    },
    mappingConfirmed: (firmId, clientId, mappingFingerprint) => sql.tx(firmId, async (q) => (await q("SELECT 1 FROM door_confirmations WHERE firm_id = $1 AND kind = 'mapping' AND client_id = $2 AND fingerprint = $3", [firmId, clientId, mappingFingerprint])).length > 0),

    // Step 26: one database function loads the package, in one transaction, as the person on it (src/import/schema.sql).
    async loadImport(firmId, userId, load, texts) {
      write();
      return loadImport(sql, firmId, userId, load, texts);
    },
    async saveDocument(firmId, clientId, doc, sentBy) {
      write();
      return sql.tx(firmId, async (q) => {
        const n = await next(q);
        const rec: StoredDocument = { documentId: `doc_${n}`, firmId, clientId, sha256: doc.sha256, name: doc.name, ...(sentBy ? { sentBy } : {}) };
        await q("INSERT INTO door_documents (document_id, n, firm_id, client_id, sha256, name, sent_by) VALUES ($1, $2, $3, $4, $5, $6, $7)", [rec.documentId, n, firmId, clientId, doc.sha256, doc.name, sentBy ?? null]);
        return rec;
      });
    },
    documentBySha: (firmId, clientId, sha256) =>
      sql.tx(firmId, async (q) => {
        const [d] = await q("SELECT d.document_id, d.name, u.proposal_id FROM door_documents d JOIN door_document_uses u USING (document_id) WHERE d.firm_id = $1 AND d.client_id = $2 AND d.sha256 = $3 ORDER BY d.n LIMIT 1", [firmId, clientId, sha256]);
        return d ? { documentId: s(d.document_id), firmId, clientId, sha256, name: s(d.name), usedBy: s(d.proposal_id) } : null;
      }),
    receivedDocument: (firmId, clientId, sha256) =>
      sql.tx(firmId, async (q) => {
        // Step 24 (founder's decision, 18 December 2026): with who sent it, as the memory store gives, so the month's
        // own worker can record the sender as the person who reported the fact behind its entry.
        const [d] = await q("SELECT document_id, name, sent_by FROM door_documents WHERE firm_id = $1 AND client_id = $2 AND sha256 = $3 ORDER BY n LIMIT 1", [firmId, clientId, sha256]);
        return d ? { documentId: s(d.document_id), firmId, clientId, sha256, name: s(d.name), ...(d.sent_by ? { sentBy: s(d.sent_by) } : {}) } : null;
      }),
    async markDocumentUsed(firmId, documentId, proposalId) {
      write();
      await sql.tx(firmId, (q) => once(q, "INSERT INTO door_document_uses (document_id, firm_id, proposal_id) VALUES ($1, $2, $3)", [documentId, firmId, proposalId]));
    },

    documentsFor: (firmId, clientId) =>
      sql.tx(firmId, async (q) => {
        const rows = await q("SELECT d.document_id, d.sha256, d.name, d.sent_by, u.proposal_id FROM door_documents d LEFT JOIN door_document_uses u USING (document_id) WHERE d.firm_id = $1 AND d.client_id = $2 ORDER BY d.n", [firmId, clientId]);
        return rows.map((d) => ({ documentId: s(d.document_id), firmId, clientId, sha256: s(d.sha256), name: s(d.name), ...(d.proposal_id ? { usedBy: s(d.proposal_id) } : {}), ...(d.sent_by ? { sentBy: s(d.sent_by) } : {}) }));
      }),
    async saveQuestion(firmId, x) {
      write();
      return sql.tx(firmId, async (q) => {
        const n = await next(q);
        await q("INSERT INTO door_questions (question_id, n, firm_id, client_id, month, sha256, ask, seen, suggestion, asked_by, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) ON CONFLICT (firm_id, client_id, month, sha256, ask) DO NOTHING", [`q_${n}`, n, firmId, x.clientId, x.month, x.sha256, x.ask, x.seen, x.suggestion, x.askedBy, x.at]);
        const [kept] = await loadQuestions(q, "q.firm_id = $1 AND q.client_id = $2 AND q.month = $3 AND q.sha256 = $4 AND q.ask = $5", [firmId, x.clientId, x.month, x.sha256, x.ask]);
        if (!kept) throw new Error("The question was not kept.");
        return kept;
      });
    },
    questionsFor: (firmId, clientId, month) => sql.tx(firmId, (q) => loadQuestions(q, "q.firm_id = $1 AND q.client_id = $2 AND q.month = $3", [firmId, clientId, month])),
    async answerQuestion(firmId, questionId, a) {
      write();
      return sql.tx(firmId, async (q) => {
        const rows = await q("INSERT INTO door_question_answers (question_id, firm_id, answer, nothing_to_book, by, at, via_app) SELECT question_id, firm_id, $3, $4, $5, $6, $7 FROM door_questions WHERE firm_id = $1 AND question_id = $2 ON CONFLICT (question_id) DO NOTHING RETURNING question_id", [firmId, questionId, a.text, a.nothingToBook, a.by, a.at, a.viaApp === true]);
        return rows.length === 1;
      });
    },

    async saveWorkpaper(firmId, w) {
      write();
      return sql.tx(firmId, async (q) => {
        const n = await next(q);
        const rec = { ...w, id: `wp_${n}` } as Workpaper;
        await q("INSERT INTO door_workpapers (workpaper_id, n, firm_id, client_id, month, body) VALUES ($1, $2, $3, $4, $5, $6::jsonb)", [rec.id, n, firmId, w.clientId, w.month, json(rec)]);
        return rec;
      });
    },
    workpaper: (firmId, workpaperId) => sql.tx(firmId, async (q) => (await loadWorkpapers(q, "firm_id = $1 AND workpaper_id = $2", [firmId, workpaperId]))[0] ?? null),
    async markBooksMoved(firmId, workpaperId) {
      write();
      await sql.tx(firmId, (q) => once(q, "INSERT INTO door_workpaper_marks (workpaper_id, kind, firm_id) VALUES ($1, 'books_moved', $2)", [workpaperId, firmId]));
    },
    async signWorkpapers(firmId, workpaperIds, by, at) {
      write();
      await sql.tx(firmId, async (q) => {
        for (const workpaperId of workpaperIds) await once(q, "INSERT INTO door_workpaper_marks (workpaper_id, kind, firm_id, by, at) VALUES ($1, 'signed', $2, $3, $4)", [workpaperId, firmId, by, at]);
      });
    },
    proposalsFor: (firmId, clientId, month) => sql.tx(firmId, async (q) => (await loadProposals(q, "firm_id = $1 AND client_id = $2 AND month = $3", [firmId, clientId, month])).map(plain)),
    workpapersFor: (firmId, clientId, month) => sql.tx(firmId, (q) => loadWorkpapers(q, "firm_id = $1 AND client_id = $2 AND month = $3", [firmId, clientId, month])),
  };
}

// Assumed by Claude (25 December 2026, Codex's review of the new design):
// - The entries are always taken in the order of their IDs, so two decisions at once cannot lock each other out.
