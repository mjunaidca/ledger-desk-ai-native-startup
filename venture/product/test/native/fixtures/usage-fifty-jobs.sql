-- Step 25, item 4: fifty made-up jobs for the weekly report's test, for a throwaway local Postgres only. Never run on
-- the dev branch (staging) or anywhere real. Firms, clients and IDs are invented; amounts are exact and match the
-- tokens at src/prices.ts's claude-sonnet-5-5 list price ($2 in, $10 out per million tokens).
-- The report's week: Monday 2026-12-07 00:00 UTC to Monday 2026-12-14 00:00 UTC.
-- Run as the database's owner (the test's superuser), which row-level security does not hold back.

-- 20 jobs in the weeks before: chat turns, one model call each (4,000 in + 200 out = $0.010000).
--   alder: week of 2026-11-23 (5) and week of 2026-11-30 (5); birch: week of 2026-11-23 (5), then nothing;
--   cedar: week of 2026-11-30 (5).
INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at)
SELECT f, 'chat_turn-' || split_part(f, '-', 3) || '-' || tag || '-' || i, 'chat_turn', 'client-sample-1', '2026-11', NULL, at + make_interval(hours => i)
FROM (VALUES ('firm-sample-alder', 'a1', timestamptz '2026-11-23 09:00Z'), ('firm-sample-birch', 'b1', timestamptz '2026-11-24 09:00Z'),
             ('firm-sample-alder', 'a2', timestamptz '2026-11-30 09:00Z'), ('firm-sample-cedar', 'c1', timestamptz '2026-12-01 09:00Z')) AS g(f, tag, at),
     generate_series(1, 5) AS i;

-- 24 jobs in the week: 6 month closes, 12 chat turns, 6 MCP calls.
INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at)
SELECT f, k || '-' || split_part(f, '-', 3) || '-' || i, k, 'client-sample-1', '2026-11', CASE WHEN k = 'mcp_call' THEN 'what_needs_me' END,
       CASE k WHEN 'month_close' THEN timestamptz '2026-12-07 08:00Z' WHEN 'chat_turn' THEN timestamptz '2026-12-08 08:00Z' ELSE timestamptz '2026-12-09 08:00Z' END + make_interval(hours => i)
FROM (VALUES ('firm-sample-alder', 'month_close', 3), ('firm-sample-alder', 'chat_turn', 5), ('firm-sample-alder', 'mcp_call', 2),
             ('firm-sample-cedar', 'month_close', 2), ('firm-sample-cedar', 'chat_turn', 4), ('firm-sample-cedar', 'mcp_call', 2),
             ('firm-sample-dogwood', 'month_close', 1), ('firm-sample-dogwood', 'chat_turn', 3), ('firm-sample-dogwood', 'mcp_call', 2)) AS g(f, k, n),
     generate_series(1, n) AS i;

-- 6 jobs after the week: elm's first ever (3), and alder's next week (3). Neither may reach the report.
INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at)
SELECT f, 'chat_turn-' || split_part(f, '-', 3) || '-later-' || i, 'chat_turn', 'client-sample-1', '2026-12', NULL, at + make_interval(hours => i)
FROM (VALUES ('firm-sample-elm', timestamptz '2026-12-14 09:00Z'), ('firm-sample-alder', timestamptz '2026-12-15 09:00Z')) AS g(f, at),
     generate_series(1, 3) AS i;

-- Every chat turn: one call at $0.010000, a minute after it started.
INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at)
SELECT firm_id, correlation_id || ':c1', correlation_id, kind, client_id, 'claude-sonnet-5-5', 'anthropic', 4000, 200, 0, 0, 0.010000, 'USD', to_char(started_at AT TIME ZONE 'UTC', 'YYYY-MM'), true, started_at + interval '1 minute'
FROM usage_jobs WHERE kind = 'chat_turn';

-- Every month close: four calls at $0.050000 (20,000 in + 1,000 out). cedar's second month's last call was refused by
-- the budget: spent, kept, and not counted.
INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at)
SELECT firm_id, correlation_id || ':c' || c, correlation_id, kind, client_id, 'claude-sonnet-5-5', 'anthropic', 20000, 1000, 0, 0, 0.050000, 'USD', '2026-12',
       NOT (correlation_id = 'month_close-cedar-2' AND c = 4), started_at + make_interval(mins => c)
FROM usage_jobs, generate_series(1, 4) AS c WHERE kind = 'month_close';

-- alder's first month went on into the next week: one more call there ($0.030000: 10,000 in + 1,000 out). It is a
-- cost of a job of this week, but not money spent in this week.
INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at)
VALUES ('firm-sample-alder', 'month_close-alder-1:c5', 'month_close-alder-1', 'month_close', 'client-sample-1', 'claude-sonnet-5-5', 'anthropic', 10000, 1000, 0, 0, 0.030000, 'USD', '2026-12', true, '2026-12-15 08:00Z');

-- One call in the week whose job row never arrived (a worker that stopped before sending it): $0.005000.
INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at)
VALUES ('firm-sample-dogwood', 'chat_turn-dogwood-lost:c1', 'chat_turn-dogwood-lost', 'chat_turn', 'client-sample-1', 'claude-sonnet-5-5', 'anthropic', 2000, 100, 0, 0, 0.005000, 'USD', '2026-12', true, '2026-12-10 08:00Z');

-- Outcomes. The newest row of a job counts; only those decided in the week are the week's.
INSERT INTO usage_outcomes (firm_id, correlation_id, client_id, outcome, entries, corrected_entries, review_minutes, decided_at, rule, outcome_key, written_at) VALUES
  ('firm-sample-alder',   'month_close-alder-1',  'client-sample-1', 'accepted',  3, 0,  30.00, '2026-12-09 10:00Z', 'default-2026-12-19', 'o-1',  '2026-12-09 10:01Z'),
  ('firm-sample-alder',   'month_close-alder-2',  'client-sample-1', 'accepted',  2, 0,  45.00, '2026-12-10 10:00Z', 'default-2026-12-19', 'o-2',  '2026-12-10 10:01Z'),
  ('firm-sample-alder',   'month_close-alder-3',  'client-sample-1', 'accepted',  4, 0,  60.00, '2026-12-11 10:00Z', 'default-2026-12-19', 'o-3',  '2026-12-11 10:01Z'),
  ('firm-sample-cedar',   'month_close-cedar-1',  'client-sample-1', 'accepted',  2, 0,  15.00, '2026-12-09 12:00Z', 'default-2026-12-19', 'o-4',  '2026-12-09 12:01Z'),
  -- cedar's second month: accepted at first, then an entry expired at a later end of the month: corrected counts.
  ('firm-sample-cedar',   'month_close-cedar-2',  'client-sample-1', 'accepted',  3, 0,  20.00, '2026-12-10 12:00Z', 'default-2026-12-19', 'o-5a', '2026-12-10 12:01Z'),
  ('firm-sample-cedar',   'month_close-cedar-2',  'client-sample-1', 'corrected', 3, 1,  90.00, '2026-12-11 12:00Z', 'default-2026-12-19', 'o-5b', '2026-12-11 12:01Z'),
  ('firm-sample-alder',   'chat_turn-alder-1',    'client-sample-1', 'accepted',  1, 0,   NULL, '2026-12-12 09:00Z', 'default-2026-12-19', 'o-6',  '2026-12-12 09:01Z'),
  ('firm-sample-cedar',   'chat_turn-cedar-1',    'client-sample-1', 'corrected', 1, 1, 120.00, '2026-12-12 10:00Z', 'default-2026-12-19', 'o-7',  '2026-12-12 10:01Z'),
  -- A job from the week before, decided in this one: this week's.
  ('firm-sample-alder',   'chat_turn-alder-a2-1', 'client-sample-1', 'accepted',  1, 0,  10.00, '2026-12-08 09:00Z', 'default-2026-12-19', 'o-8',  '2026-12-08 09:01Z'),
  -- Decided the week before: not this week's.
  ('firm-sample-birch',   'chat_turn-birch-b1-1', 'client-sample-1', 'accepted',  1, 0,   5.00, '2026-11-25 09:00Z', 'default-2026-12-19', 'o-9',  '2026-11-25 09:01Z');

-- Signed client months, for activation (the founder's rule, 19 December 2026: a firm's first client month signed).
--   alder: first signed the week before (1 December), and a second client's month in this week: not activated again.
--   dogwood: first signed in this week, with 2 open items, by a self-confirmed reviewer: activated this week.
--   birch: signed only the made-up sample client's month: never activated by it.
--   cedar: its month was approved (an accepted outcome above) but not signed: not activated.
--   elm: first signed after the week.
INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample) VALUES
  ('firm-sample-alder',   'client-sample-1', '2026-11', 'month-alder-earlier',   '2026-12-01 10:00Z', 0, false, false),
  ('firm-sample-alder',   'client-sample-2', '2026-11', 'month_close-alder-2',   '2026-12-10 10:00Z', 1, false, false),
  ('firm-sample-dogwood', 'client-sample-1', '2026-11', 'month_close-dogwood-1', '2026-12-11 10:00Z', 2, true,  false),
  ('firm-sample-birch',   'mock_sample_2',   '2026-11', 'month-birch-sample',    '2026-12-09 10:00Z', 0, false, true),
  ('firm-sample-elm',     'client-sample-1', '2026-11', 'month-elm-later',       '2026-12-15 10:00Z', 0, false, false);

-- Assumed by Claude:
-- - The signed months are made up like everything else here; mock_sample_2 is the product's own sample client ID.
-- - The report counts a firm as active in a week when it started a job or made a model call in it.
-- - Fifty jobs: 20 before the week, 24 in it, 6 after it.
