// Step 35, after the runbook's rehearsal: "some months are late" names no firm, so the runbook has one query that does.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { monthJobId } from "../../src/usage/usage";
import { workflowIdFor } from "../../src/month/ids";
import { OWN_STOPS } from "../../src/operations/late-months";
import { freshLedger } from "./harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
let d: Awaited<ReturnType<typeof freshLedger>>;
let c: Awaited<ReturnType<typeof d.ownerPool.connect>>;
beforeAll(async () => {
  d = await freshLedger();
  c = await d.ownerPool.connect();
  const q = (t: string, p?: unknown[]) => c.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_lw_${process.pid}`, auth: `t_la_${process.pid}` });
  await q(`INSERT INTO "organization" ("id", "name", "slug", "createdAt") VALUES ('firm-a', 'Made-up Firm A', 'a', now()), ('firm-b', 'Made-up Firm B', 'b', now()), ('firm-c', 'Made-up Firm C', 'c', now())`);
  await q("ALTER TABLE matters DISABLE TRIGGER USER");
  await q("ALTER TABLE matter_transitions DISABLE TRIGGER USER");
  const add = async (firmId: string, month: string, minutes: number, states: string[]) => {
    const id = `${firmId}:${month}`;
    await q("INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ($1, $2, 'rosa', $3, $4, 'starting', now() - $5 * interval '1 minute')", [id, firmId, month, workflowIdFor({ firmId, clientId: "rosa", month }), minutes]);
    for (const [i, to] of states.entries()) await q("INSERT INTO matter_transitions (matter_id, step, firm_id, from_state, to_state, at) VALUES ($1, $2, $3, 'starting', $4, now() - $5 * interval '1 minute')", [id, i + 1, firmId, to, minutes]);
  };
  await add("firm-a", "2026-01", 45, ["started"]);
  await add("firm-a", "2026-02", 5, ["started"]);
  await add("firm-a", "2026-03", 500, ["started", "waiting_approval"]);
  await add("firm-b", "2026-01", 60, []);
  await add("firm-b", "2026-02", 2, ["started", "stopped"]);
});
afterAll(async () => { c.release(); await d.close(); });

it("names every stuck month with its firm and job number, and no month that is well", async () => {
  const { rows } = await c.query(read("docs/late-months.sql"));
  expect(rows.map((r: Record<string, unknown>) => [r.firm, r.month, r.state])).toEqual([
    ["Made-up Firm B", "2026-02", "stopped"],
    ["Made-up Firm A", "2026-01", "started"],
    ["Made-up Firm B", "2026-01", "starting"],
  ]);
  expect(rows[1].job_number).toBe(await monthJobId({ firmId: "firm-a", clientId: "rosa", month: "2026-01" }));
});

it("measures the three promises, and a month that never reached a person is a broken one, not a missing one", async () => {
  const job = await monthJobId({ firmId: "firm-a", clientId: "rosa", month: "2026-03" });
  await c.query("ALTER TABLE usage DISABLE TRIGGER USER");
  await c.query("ALTER TABLE usage_outcomes DISABLE TRIGGER USER");
  await c.query(`INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at)
    VALUES ('firm-a', 'c1', $1, 'month_close', 'rosa', 'm', 'p', 1, 1, 0, 0, 0.75, 'USD', '2026-12', true, now()), ('firm-a', 'c2', $1, 'month_close', 'rosa', 'm', 'p', 1, 1, 0, 0, 0.5, 'USD', '2026-12', true, now())`, [job]);
  await c.query("INSERT INTO usage_outcomes (firm_id, correlation_id, client_id, outcome, entries, corrected_entries, decided_at, rule, outcome_key) VALUES ('firm-a', $1, 'rosa', 'corrected', 5, 2, now(), 'r', 'k1')", [job]);
  // Firm A's third month waits for approval since the moment it was started; this one took five hours.
  await c.query("INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ('late', 'firm-b', 'rosa', '2026-05', 'wf-late', 'starting', now() - interval '6 hours'), ('never', 'firm-b', 'rosa', '2026-06', 'wf-never', 'starting', now() - interval '6 hours')");
  await c.query("INSERT INTO matter_transitions (matter_id, step, firm_id, from_state, to_state, at) VALUES ('late', 1, 'firm-b', 'started', 'waiting_approval', now() - interval '1 hour')");
  // All of these in the middle of last month, whatever day the test runs; then one of firm A's and one sample from this month.
  const back = "now() - (date_trunc('month', now()) - interval '17 days')";
  await c.query(`UPDATE matter_transitions SET at = at - (${back})`);
  await c.query(`UPDATE matters SET started_at = started_at - (${back})`);
  await c.query("INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ('fresh', 'firm-a', 'rosa', '2026-06', 'wf-fresh', 'starting', now()), ('ours', 'firm-b', 'mock_sample_2', '2026-06', 'wf-ours', 'starting', now())");
  // Six hours ago too, and none reached a person. First what stopped it, and how many hours after its start; then what stopped it later.
  const stopped: Array<[name: string, client: string, ...Array<[hours: number, reason: string]>]> = [
    ["switch", "c1", [1, OWN_STOPS.stop_switch]],
    ["paused", "c2", [1, `${OWN_STOPS.paused} A reviewer can let it go on.`]],
    ["too-late", "c3", [5, OWN_STOPS.stop_switch]],
    ["ours-first", "c4", [1, 'The step "check" failed.'], [2, OWN_STOPS.stop_switch]],
    ["budget", "c5", [1, OWN_STOPS.budget]],
  ];
  let seq = 0;
  await c.query("ALTER TABLE case_records DISABLE TRIGGER USER");
  for (const [name, client, ...stops] of stopped) {
    await c.query("INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ($1, 'firm-c', $2, '2026-06', $1, 'starting', now() - interval '6 hours' - (" + back + "))", [name, client]);
    for (const [hours, reason] of stops) await c.query("INSERT INTO case_records (record_id, seq, firm_id, matter_id, kind, source, origin, occurred_at, body, idempotency_key) SELECT $1, $2, firm_id, matter_id, 'episode', 'worker', 'inferred', started_at + $4 * interval '1 hour', jsonb_build_object('action', 'stopped', 'reason', $5::text), $1 FROM matters WHERE matter_id = $3", [`${name}-${++seq}`, seq, name, hours, reason]);
  }
  const { rows } = await c.query(read("docs/service-levels.sql"));
  // Two the firm stopped in time. The other three stay ours: stopped by the firm after the 4 hours, by our fault first, or by the budget.
  expect(rows.find((r: Record<string, unknown>) => r.firm_id === "firm-c")).toMatchObject({ months_started: "5", stopped_by_the_firm: "2", later_or_never: "3" });
  rows.splice(rows.findIndex((r: Record<string, unknown>) => r.firm_id === "firm-c"), 1);
  const d0 = new Date();
  const [last, now] = [-1, 0].map((n) => new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + n, 1)).toISOString().slice(0, 7));
  const none = { entries_decided: null, accepted_as_proposed: null, dearest_month_ai_usd: "0.0000", months_over_1_usd: "0" };
  // A line for each firm and calendar month, because each firm is sent its own; our samples stand apart and last.
  expect(rows).toEqual([
    { whose: "Made-up Firm A", firm_id: "firm-a", started_in: last, months_started: "3", entries_decided: "5", accepted_as_proposed: "3", dearest_month_ai_usd: "1.2500", months_over_1_usd: "1", with_a_person_in_4_hours: "1", stopped_by_the_firm: "0", later_or_never: "2", slowest_minutes: "0.0" },
    { whose: "Made-up Firm A", firm_id: "firm-a", started_in: now, months_started: "1", ...none, with_a_person_in_4_hours: "0", stopped_by_the_firm: "0", later_or_never: "0", slowest_minutes: null },
    { whose: "Made-up Firm B", firm_id: "firm-b", started_in: last, months_started: "4", ...none, with_a_person_in_4_hours: "0", stopped_by_the_firm: "0", later_or_never: "4", slowest_minutes: "300.0" },
    { whose: "our own samples", firm_id: null, started_in: now, months_started: "1", ...none, with_a_person_in_4_hours: "0", stopped_by_the_firm: "0", later_or_never: "0", slowest_minutes: null },
  ]);
});
