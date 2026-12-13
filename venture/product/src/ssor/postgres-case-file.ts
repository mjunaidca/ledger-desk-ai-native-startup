// The case file in Postgres. The tables and their guards are in schema.sql; this file only reads
// and inserts. It takes the same connection as the door's records: one transaction at a time, as
// the app's role, with the firm set for it.
import type { Query, RecordsSql } from "../dsor/records/postgres-store";
import type { CaseFile, CaseRecord, Matter, MatterState, Mismatch, OutboxRow } from "../month/contract";
import { matterIdFor } from "../month/ids";
import { admitRecord, announced, mayMove, newMatter } from "./case-file";

type Row = Record<string, unknown>;
const s = (v: unknown) => String(v);
const time = (v: unknown) => new Date(v as string | Date).toISOString();

const recordOf = (r: Row): CaseRecord => ({
  id: s(r.record_id),
  seq: Number(r.seq),
  matterId: s(r.matter_id),
  kind: r.kind as CaseRecord["kind"],
  source: r.source as CaseRecord["source"],
  origin: r.origin as CaseRecord["origin"],
  occurredAt: time(r.occurred_at),
  recordedAt: time(r.recorded_at),
  body: r.body as Record<string, unknown>,
  ...(r.supersedes ? { supersedes: s(r.supersedes) } : {}),
  ...((r.rule_ids as string[]).length ? { ruleIds: r.rule_ids as string[] } : {}),
  ...(r.rulebook_version ? { rulebookVersion: s(r.rulebook_version) } : {}),
  ...((r.evidence as string[]).length ? { evidence: r.evidence as string[] } : {}),
});

const matterOf = (row: Row): Matter => ({
  id: s(row.matter_id),
  workflowId: s(row.workflow_id),
  firmId: s(row.firm_id),
  clientId: s(row.client_id),
  month: s(row.month),
  state: s(row.to_state ?? row.state) as MatterState,
  startedAt: time(row.started_at),
});

async function load(q: Query, matterId: string): Promise<{ matter: Matter; step: number } | null> {
  const row = (
    await q(
      `SELECT m.*, t.step, t.to_state FROM matters m
       LEFT JOIN LATERAL (SELECT step, to_state FROM matter_transitions WHERE matter_id = m.matter_id ORDER BY step DESC LIMIT 1) t ON true
       WHERE m.matter_id = $1`,
      [matterId],
    )
  )[0];
  if (!row) return null;
  return { step: Number(row.step ?? 0), matter: matterOf(row) };
}

const announce = (q: Query, firmId: string, topic: OutboxRow["topic"], matterId: string) =>
  q("INSERT INTO outbox (outbox_id, firm_id, topic, matter_id) VALUES ($1, $2, $3, $4)", [`out_${crypto.randomUUID()}`, firmId, topic, matterId]);

export function postgresCaseFile(sql: Pick<RecordsSql, "tx">): CaseFile {
  return {
    openMatter(key, at) {
      const m = newMatter(key, at);
      return sql.tx(key.firmId, async (q) => {
        // No column is named after ON CONFLICT on purpose: two starts at the same moment can meet on any
        // of the row's unique keys first, and naming one would turn the others into a database error.
        const made = await q(
          "INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ($1, $2, $3, $4, $5, 'starting', $6) ON CONFLICT DO NOTHING RETURNING matter_id",
          [m.id, m.firmId, m.clientId, m.month, m.workflowId, m.startedAt],
        );
        if (made.length) {
          await announce(q, m.firmId, "month.started", m.id);
          return { opened: true, matter: m };
        }
        const there = await load(q, m.id);
        if (!there) throw new Error("Another month already holds this one's Workflow ID.");
        return { opened: false, matter: there.matter };
      });
    },
    matter: (key) => sql.tx(key.firmId, async (q) => (await load(q, matterIdFor(key)))?.matter ?? null),
    setState(key, state, at, onlyFrom) {
      const id = matterIdFor(key);
      return sql.tx(key.firmId, async (q) => {
        // One mover at a time for this month; without it the second of two would fail on the step number.
        await q("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [id]);
        const now = await load(q, id);
        if (!now) throw new Error("There is no case file for this month.");
        if (onlyFrom !== undefined && now.matter.state !== onlyFrom) return;
        if (!mayMove(now.matter.state, state)) return;
        await q("INSERT INTO matter_transitions (matter_id, step, firm_id, from_state, to_state, at) VALUES ($1, $2, $3, $4, $5, $6)", [id, now.step + 1, key.firmId, now.matter.state, state, at]);
        const topic = announced(state);
        if (topic) await announce(q, key.firmId, topic, id);
      });
    },
    append(firmId, record) {
      const r = admitRecord(record);
      return sql.tx(firmId, async (q) => {
        const made = await q(
          `INSERT INTO case_records (record_id, seq, firm_id, matter_id, kind, source, origin, occurred_at, body, supersedes, rule_ids, rulebook_version, evidence, idempotency_key)
           VALUES ($1, nextval('case_seq'), $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10::text[], $11, $12::text[], $13)
           ON CONFLICT DO NOTHING RETURNING *`,
          [`rec_${crypto.randomUUID()}`, firmId, r.matterId, r.kind, r.source, r.origin, r.occurredAt, JSON.stringify(r.body), r.supersedes ?? null, r.ruleIds ?? [], r.rulebookVersion ?? null, r.evidence ?? [], r.idempotencyKey],
        );
        // The same key again is the same step running again: the first record stands.
        const row = made[0] ?? (await q("SELECT * FROM case_records WHERE matter_id = $1 AND idempotency_key = $2", [r.matterId, r.idempotencyKey]))[0];
        if (!row) throw new Error("That record already has a correction; correct the newer one.");
        return recordOf(row);
      });
    },
    records: (firmId, matterId) => sql.tx(firmId, async (q) => (await q("SELECT * FROM case_records WHERE matter_id = $1 ORDER BY seq", [matterId])).map(recordOf)),
    standing: (firmId, matterId) =>
      sql.tx(firmId, async (q) =>
        (await q("SELECT * FROM case_records r WHERE matter_id = $1 AND NOT EXISTS (SELECT 1 FROM case_records c WHERE c.supersedes = r.record_id) ORDER BY seq", [matterId])).map(recordOf),
      ),
    claimEvent: ({ firmId, clientId, month, eventId }, bodyHash) =>
      sql.tx(firmId, async (q) => {
        const made = await q("INSERT INTO web_events (event_id, firm_id, client_id, month, body_hash) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING RETURNING event_id", [eventId, firmId, clientId, month, bodyHash]);
        if (made.length) return "new";
        const there = (await q("SELECT body_hash FROM web_events WHERE firm_id = $1 AND event_id = $2", [firmId, eventId]))[0];
        return there?.body_hash === bodyHash ? "same" : "different";
      }),
    events: (firmId, clientId, month) =>
      sql.tx(firmId, async (q) => (await q("SELECT event_id FROM web_events WHERE firm_id = $1 AND client_id = $2 AND month = $3 ORDER BY received_at, event_id", [firmId, clientId, month])).map((r) => s(r.event_id))),
    monthsToCheck: (firmId, since) =>
      sql.tx(firmId, async (q) =>
        (await q(
          `SELECT m.*, t.to_state, coalesce(t.at, m.started_at) AS moved_at FROM matters m
           LEFT JOIN LATERAL (SELECT to_state, at FROM matter_transitions WHERE matter_id = m.matter_id ORDER BY step DESC LIMIT 1) t ON true
           WHERE m.firm_id = $1 AND (coalesce(t.to_state, '') NOT IN ('finished', 'expired', 'rejected') OR t.at >= $2) ORDER BY m.started_at, m.matter_id`,
          [firmId, since],
        )).map((r) => ({ matter: matterOf(r), movedAt: time(r.moved_at) })),
      ),
    lostEvents: (firmId, before) =>
      sql.tx(firmId, async (q) =>
        (await q(
          `SELECT event_id, client_id, month FROM web_events e WHERE firm_id = $1 AND received_at < $2
           AND NOT EXISTS (SELECT 1 FROM case_records r WHERE r.firm_id = e.firm_id AND r.idempotency_key = 'event:' || e.event_id) ORDER BY received_at, event_id`,
          [firmId, before],
        )).map((r) => ({ eventId: s(r.event_id), clientId: s(r.client_id), month: s(r.month) })),
      ),
    recordMismatch: (firmId, m) =>
      sql.tx(firmId, async (q) => {
        const id = `mis_${crypto.randomUUID()}`;
        const made = await q("INSERT INTO mismatches (mismatch_id, firm_id, client_id, month, what, detail, key) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT DO NOTHING RETURNING mismatch_id", [id, firmId, m.clientId, m.month, m.what, m.detail, m.key]);
        if (!made.length) return false;
        await q("INSERT INTO outbox (outbox_id, firm_id, topic, mismatch_id) VALUES ($1, $2, 'month.mismatch', $1)", [id, firmId]);
        return true;
      }),
    mismatches: (firmId) =>
      sql.tx(firmId, async (q) =>
        (await q("SELECT * FROM mismatches WHERE firm_id = $1 ORDER BY found_at, mismatch_id", [firmId])).map((r) => ({ id: s(r.mismatch_id), clientId: s(r.client_id), month: s(r.month), what: r.what as Mismatch["what"], detail: s(r.detail), foundAt: time(r.found_at) })),
      ),
    waitingToSend: (firmId) =>
      sql.tx(firmId, async (q) =>
        // Its first transition is what says that a month has really started.
        (await q(
          `SELECT o.outbox_id, o.topic, coalesce(m.client_id, x.client_id) AS client_id, coalesce(m.month, x.month) AS month, x.what, x.detail
           FROM outbox o LEFT JOIN matters m USING (firm_id, matter_id) LEFT JOIN mismatches x USING (firm_id, mismatch_id)
           WHERE o.firm_id = $1 AND o.sent_at IS NULL AND (x.mismatch_id IS NOT NULL OR EXISTS (SELECT 1 FROM matter_transitions t WHERE t.matter_id = o.matter_id)) ORDER BY o.n`,
          [firmId],
        )).map((r) => ({
          id: s(r.outbox_id),
          topic: r.topic as OutboxRow["topic"],
          matterId: matterIdFor({ firmId, clientId: s(r.client_id), month: s(r.month) }),
          clientId: s(r.client_id),
          month: s(r.month),
          ...(r.what ? { about: { what: r.what as Mismatch["what"], detail: s(r.detail) } } : {}),
        })),
      ),
    markSent: (firmId, outboxId) => sql.tx(firmId, async (q) => (await q("SELECT outbox_mark_sent($1) AS done", [outboxId]))[0]?.done === true),
    outbox: (firmId) =>
      sql.tx(firmId, async (q) =>
        (await q("SELECT o.*, x.client_id, x.month FROM outbox o LEFT JOIN mismatches x USING (firm_id, mismatch_id) WHERE firm_id = $1 ORDER BY o.n", [firmId])).map((r) => ({ id: s(r.outbox_id), firmId: s(r.firm_id), topic: r.topic as OutboxRow["topic"], matterId: r.matter_id ? s(r.matter_id) : matterIdFor({ firmId, clientId: s(r.client_id), month: s(r.month) }), sentAt: r.sent_at ? time(r.sent_at) : null })),
      ),
  };
}
