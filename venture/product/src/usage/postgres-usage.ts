// Step 25: usage rows into Postgres (src/usage/schema.sql), in one transaction as the app's role, with the firm set.
// Only the firm's coordinator calls this (src/month/coordinator.ts), with rows it already holds in its own storage,
// so a write that fails is tried again on its next turn. Every insert keeps the first row: the same call, job, entry
// or outcome sent twice is one row, and a repeat never changes what is on record.
import type { RecordsSql } from "../dsor/records/postgres-store";
import type { UsageBatch } from "./usage";

export async function writeUsage(sql: Pick<RecordsSql, "tx">, firmId: string, b: UsageBatch): Promise<void> {
  if (b.jobs.length + b.calls.length + b.entries.length + b.outcomes.length + b.signed.length === 0) return;
  await sql.tx(firmId, async (q) => {
    for (const j of b.jobs) {
      await q(
        "INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at, started_by) VALUES ($1, $2, $3, $4, $5, $6, $7::timestamptz, $8) ON CONFLICT DO NOTHING",
        [firmId, j.correlationId, j.kind, j.clientId, j.month, j.what, j.startedAt, j.startedBy ?? null],
      );
    }
    for (const c of b.calls) {
      await q(
        `INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at,
                            worker, worker_version, activity, data_class, fallback_from, fallback_reason)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::numeric, $13, $14, $15, $16::timestamptz, $17, $18, $19, $20, $21, $22) ON CONFLICT DO NOTHING`,
        [firmId, c.callId, c.correlationId, c.jobKind, c.clientId, c.model, c.provider, c.tokensIn, c.tokensOut, c.cacheRead, c.cacheWrite, exact(c.cost), c.currency, c.budgetMonth, c.counted, c.calledAt,
          // Step 29: who made the call, for what, over which data, and a hand-over with its reason (src/usage/routing.sql).
          c.worker ?? null, c.workerVersion ?? null, c.activity ?? null, c.dataClass ?? null, c.fallbackFrom ?? null, c.fallbackReason ?? null],
      );
    }
    for (const e of b.entries) {
      await q(
        "INSERT INTO usage_job_entries (firm_id, correlation_id, proposal_id, client_id, month, proposed_at) VALUES ($1, $2, $3, $4, $5, $6::timestamptz) ON CONFLICT DO NOTHING",
        [firmId, e.correlationId, e.proposalId, e.clientId, e.month, e.proposedAt ?? null],
      );
    }
    // written_at is the moment each row goes in, not the transaction's start (Codex's review of step 25): outcomes of
    // one job sent together keep their order, oldest first, so the report's "newest outcome" is the newest.
    for (const o of b.outcomes) {
      await q(
        `INSERT INTO usage_outcomes (firm_id, correlation_id, client_id, outcome, entries, corrected_entries, review_minutes, decided_at, rule, outcome_key, written_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7::numeric, $8::timestamptz, $9, $10, clock_timestamp()) ON CONFLICT DO NOTHING`,
        [firmId, o.correlationId, o.clientId, o.outcome, o.entries, o.correctedEntries, o.reviewMinutes, o.decidedAt, o.rule, o.key],
      );
    }
    // Activation (the founder's rule, 19 December 2026): a client month signed. A month is signed once; the first row stands.
    for (const m of b.signed) {
      await q(
        `INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample)
         VALUES ($1, $2, $3, $4, $5::timestamptz, $6, $7, $8) ON CONFLICT DO NOTHING`,
        [firmId, m.clientId, m.month, m.correlationId, m.signedAt, m.openItems, m.selfConfirmed, m.sample],
      );
    }
  });
}

/** A decimal as text, checked before Postgres sees it: numeric(18, 6) would round a seventh decimal place, not refuse it. */
function exact(cost: string): string {
  if (!/^\d{1,12}(\.\d{1,6})?$/.test(cost)) throw new Error("A usage row's cost must be a decimal of at most six places, never below zero.");
  return cost;
}

// Assumed by Claude:
// - A signed month is keyed by firm, client and month: a month signed again (after a new start) keeps its first row.
// - Batches are small (one chat turn's calls, one month's outcomes), so one statement per row in one transaction is enough.
// - ON CONFLICT DO NOTHING needs no SELECT right and checks only the insert's own wall, so a repeat inside another firm
//   cannot reveal that a row exists.
