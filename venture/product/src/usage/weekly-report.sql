-- Step 25, item 4: the weekly report, as one read-only query over the five usage tables (src/usage/schema.sql).
-- Run as usage_reporter, which reads the usage tables across firms and nothing else (src/usage/weekly-report.ts does it).
-- $1: the Monday the week starts, as YYYY-MM-DD. A week runs from Monday 00:00 UTC to the next Monday 00:00 UTC.
-- Money stays exact: every amount is numeric, rounded to six places only where it is divided, and leaves as text.
WITH
week AS (
  SELECT ($1::date)::timestamp AS w,
         ($1::date)::timestamp AT TIME ZONE 'UTC' AS from_at,
         (($1::date) + 7)::timestamp AT TIME ZONE 'UTC' AS to_at
),
-- A firm is active in a week when it started a job or made a model call in it.
activity AS (
  SELECT firm_id, started_at AS at FROM usage_jobs
  UNION ALL
  SELECT firm_id, called_at FROM usage
),
active_weeks AS (
  SELECT DISTINCT firm_id, date_trunc('week', at AT TIME ZONE 'UTC') AS wk FROM activity
),
-- A firm's cohort is the week it was first active.
cohorts AS (
  SELECT firm_id, min(wk) AS cohort FROM active_weeks GROUP BY firm_id
),
week_jobs AS (
  SELECT j.* FROM usage_jobs j, week WHERE j.started_at >= week.from_at AND j.started_at < week.to_at
),
week_calls AS (
  SELECT u.* FROM usage u, week WHERE u.called_at >= week.from_at AND u.called_at < week.to_at
),
-- What each of the week's jobs cost, whenever its calls were made.
job_costs AS (
  SELECT j.kind, u.currency, sum(u.cost) AS cost
  FROM week_jobs j JOIN usage u ON u.firm_id = j.firm_id AND u.correlation_id = j.correlation_id
  GROUP BY j.kind, u.currency
),
currencies AS (SELECT DISTINCT currency FROM job_costs),
-- A job's newest outcome row is the one that counts (an end of the month may decide it again).
latest_outcome AS (
  SELECT DISTINCT ON (o.firm_id, o.correlation_id) o.*
  FROM usage_outcomes o
  ORDER BY o.firm_id, o.correlation_id, o.written_at DESC, o.decided_at DESC, o.outcome_key DESC
),
week_outcomes AS (
  SELECT o.* FROM latest_outcome o, week WHERE o.decided_at >= week.from_at AND o.decided_at < week.to_at
)
SELECT json_build_object(
  'week_from', (SELECT to_char(from_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') FROM week),
  'week_to', (SELECT to_char(to_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') FROM week),
  'active_firms', (SELECT count(DISTINCT a.firm_id) FROM active_weeks a, week WHERE a.wk = week.w),
  -- The founder's definition, in two functions they replace (src/usage/schema.sql). No rule: no number.
  -- Newly activated in the week, and activated so far (to the week's end).
  'activation', (
    SELECT json_build_object(
      'rule', r,
      'firms', CASE WHEN r IS NULL THEN NULL ELSE (SELECT count(*) FROM usage_activated_firms(week.from_at, week.to_at)) END,
      'firms_to_date', CASE WHEN r IS NULL THEN NULL ELSE (SELECT count(*) FROM usage_activated_firms('-infinity'::timestamptz, week.to_at)) END)
    FROM week, usage_activation_rule() AS r
  ),
  'jobs', (
    SELECT json_build_object('all', count(*), 'month_close', count(*) FILTER (WHERE kind = 'month_close'), 'chat_turn', count(*) FILTER (WHERE kind = 'chat_turn'), 'mcp_call', count(*) FILTER (WHERE kind = 'mcp_call'))
    FROM week_jobs
  ),
  'model_calls', (SELECT count(*) FROM week_calls),
  'calls_without_a_job', (SELECT count(*) FROM week_calls u WHERE NOT EXISTS (SELECT 1 FROM usage_jobs j WHERE j.firm_id = u.firm_id AND j.correlation_id = u.correlation_id)),
  -- Money spent in the week (every call, also one the budget refused to count), and what the budget counted.
  'spend_in_week', (
    SELECT coalesce(json_agg(json_build_object('currency', currency, 'all', round(all_cost, 6)::text, 'counted', round(counted_cost, 6)::text) ORDER BY currency), '[]'::json)
    FROM (SELECT currency, sum(cost) AS all_cost, coalesce(sum(cost) FILTER (WHERE counted), 0) AS counted_cost FROM week_calls GROUP BY currency) s
  ),
  'cost_per_job', (
    SELECT coalesce(json_agg(json_build_object('currency', c.currency, 'kind', k.kind, 'jobs', n.jobs, 'cost', round(coalesce(s.cost, 0), 6)::text,
                                               'per_job', CASE WHEN n.jobs = 0 THEN NULL ELSE round(coalesce(s.cost, 0) / n.jobs, 6)::text END) ORDER BY c.currency, k.ord), '[]'::json)
    FROM currencies c
    CROSS JOIN (VALUES ('all', 0), ('month_close', 1), ('chat_turn', 2), ('mcp_call', 3)) AS k(kind, ord)
    CROSS JOIN LATERAL (SELECT count(*) AS jobs FROM week_jobs j WHERE k.kind = 'all' OR j.kind = k.kind) n
    LEFT JOIN LATERAL (SELECT sum(jc.cost) AS cost FROM job_costs jc WHERE jc.currency = c.currency AND (k.kind = 'all' OR jc.kind = k.kind)) s ON true
  ),
  -- The verified autonomy rate's baseline: of the jobs whose outcome was decided in the week, the share accepted.
  'autonomy', (
    SELECT json_build_object(
      'with_outcome', count(*),
      'accepted', count(*) FILTER (WHERE outcome = 'accepted'),
      'corrected', count(*) FILTER (WHERE outcome = 'corrected'),
      'accepted_share', CASE WHEN count(*) = 0 THEN NULL ELSE round(count(*) FILTER (WHERE outcome = 'accepted')::numeric / count(*), 4)::text END,
      'review_minutes_median', round((percentile_cont(0.5) WITHIN GROUP (ORDER BY review_minutes::float8))::numeric, 2)::text,
      'review_minutes_mean', round(avg(review_minutes), 2)::text,
      'review_minutes_unknown', count(*) FILTER (WHERE review_minutes IS NULL),
      'rules', coalesce(json_agg(DISTINCT rule), '[]'::json)
    )
    FROM week_outcomes
  ),
  'jobs_without_outcome', (SELECT count(*) FROM week_jobs j WHERE NOT EXISTS (SELECT 1 FROM latest_outcome o WHERE o.firm_id = j.firm_id AND o.correlation_id = j.correlation_id)),
  -- The cohorts of the report's week and the seven before it; each week from the cohort's to the report's.
  'retention', (
    SELECT coalesce(json_agg(json_build_object(
      'cohort', to_char(c.cohort, 'YYYY-MM-DD'),
      'firms', c.firms,
      'active', (
        SELECT json_agg(json_build_object('week', to_char(g.wk, 'YYYY-MM-DD'), 'firms',
                  (SELECT count(*) FROM active_weeks a JOIN cohorts h ON h.firm_id = a.firm_id WHERE h.cohort = c.cohort AND a.wk = g.wk)) ORDER BY g.wk)
        FROM week, generate_series(c.cohort, week.w, interval '7 days') AS g(wk)
      )) ORDER BY c.cohort), '[]'::json)
    FROM (SELECT h.cohort, count(*) AS firms FROM cohorts h, week WHERE h.cohort <= week.w AND h.cohort > week.w - interval '8 weeks' GROUP BY h.cohort) c
  )
) AS report;

-- Assumed by Claude:
-- - "Jobs" are the jobs started in the week; their cost includes calls made after the week (a month that ran on).
-- - "Spend in the week" is every call made in the week, also a call whose job row never arrived (counted separately).
-- - A firm whose only activity is a job's outcome being decided is not active that week: deciding is a person's work.
-- - Retention shows the last eight cohorts, so the report stays one screen; older cohorts are in the tables.
