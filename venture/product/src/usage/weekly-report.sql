-- Step 25, item 4: the weekly report, as one read-only query over the usage tables (src/usage/schema.sql and
-- schema-2.sql) and the founder's mark on the firm record. Run as usage_reporter, which reads those and nothing else
-- (src/usage/weekly-report.ts does it).
-- $1: the Monday the week starts, as YYYY-MM-DD. A week runs from Monday 00:00 UTC to the next Monday 00:00 UTC.
-- $2: true to leave out the firms marked as run by the founder's students or friends (the founder, 19 December 2026:
--     they count in the totals, and the report shows the totals without them too). The script runs it both ways.
--     Rehearsal firms (step 26) are left out of both runs.
-- Money stays exact: every amount is numeric, rounded to six places only where it is divided, and leaves as text.
WITH
week AS (
  SELECT ($1::date)::timestamp AS w,
         ($1::date)::timestamp AT TIME ZONE 'UTC' AS from_at,
         (($1::date) + 7)::timestamp AT TIME ZONE 'UTC' AS to_at
),
-- The made-up sample clients (src/sample/template.ts, SAMPLE_CLIENT_ID and SAMPLE_WORK_CLIENT_ID): never counted,
-- anywhere (metrics.md). A test checks these two match the product's.
samples AS (SELECT unnest(ARRAY['mock_sample', 'mock_sample_2']) AS client_id),
-- Firms the founder marked as their students' or friends', as the firm record says now.
marked AS (SELECT firm_id FROM door_firms WHERE student_or_friend),
-- Step 26: rehearsal firms (an AI-played client, never a pilot) are in no number, in either run.
rehearsals AS (SELECT firm_id FROM door_firms WHERE rehearsal),
left_out AS (SELECT firm_id FROM marked WHERE $2::boolean UNION SELECT firm_id FROM rehearsals),
-- Every measure below reads these: no sample client, and no marked firm when $2 is true.
jobs AS (
  SELECT j.* FROM usage_jobs j
  WHERE (j.client_id IS NULL OR j.client_id NOT IN (SELECT client_id FROM samples)) AND j.firm_id NOT IN (SELECT firm_id FROM left_out)
),
calls AS (
  SELECT u.* FROM usage u
  WHERE (u.client_id IS NULL OR u.client_id NOT IN (SELECT client_id FROM samples)) AND u.firm_id NOT IN (SELECT firm_id FROM left_out)
),
outcomes AS (
  SELECT o.* FROM usage_outcomes o
  WHERE (o.client_id IS NULL OR o.client_id NOT IN (SELECT client_id FROM samples)) AND o.firm_id NOT IN (SELECT firm_id FROM left_out)
),
entries AS (
  SELECT e.* FROM usage_job_entries e
  WHERE e.client_id NOT IN (SELECT client_id FROM samples) AND e.firm_id NOT IN (SELECT firm_id FROM left_out)
),
nudges AS (SELECT n.* FROM usage_nudges n WHERE n.firm_id NOT IN (SELECT firm_id FROM left_out)),
-- A firm is active in a week when it started a job or made a model call in it.
activity AS (
  SELECT firm_id, started_at AS at FROM jobs
  UNION ALL
  SELECT firm_id, called_at FROM calls
),
active_weeks AS (
  SELECT DISTINCT firm_id, date_trunc('week', at AT TIME ZONE 'UTC') AS wk FROM activity
),
-- A firm's cohort is the week it was first active.
cohorts AS (
  SELECT firm_id, min(wk) AS cohort FROM active_weeks GROUP BY firm_id
),
week_jobs AS (
  SELECT j.* FROM jobs j, week WHERE j.started_at >= week.from_at AND j.started_at < week.to_at
),
week_calls AS (
  SELECT u.* FROM calls u, week WHERE u.called_at >= week.from_at AND u.called_at < week.to_at
),
-- What each of the week's jobs cost, whenever its calls were made.
job_costs AS (
  SELECT j.kind, u.currency, sum(u.cost) AS cost
  FROM week_jobs j JOIN calls u ON u.firm_id = j.firm_id AND u.correlation_id = j.correlation_id
  GROUP BY j.kind, u.currency
),
currencies AS (SELECT DISTINCT currency FROM job_costs),
-- A job's newest outcome row is the one that counts (an end of the month may decide it again).
latest_outcome AS (
  SELECT DISTINCT ON (o.firm_id, o.correlation_id) o.*
  FROM outcomes o
  ORDER BY o.firm_id, o.correlation_id, o.written_at DESC, o.decided_at DESC, o.outcome_key DESC
),
week_outcomes AS (
  SELECT o.* FROM latest_outcome o, week WHERE o.decided_at >= week.from_at AND o.decided_at < week.to_at
),
-- Day 7 (the founder, 19 December 2026, changed the same day: change A): entries the AI proposed in both the firm's
-- first month-end week and the 7 days after it, because a firm's work comes in the last and first weeks of a month.
-- The month-end week is the last 7 days of the calendar month (UTC) of the firm's first job, not the days after its
-- first job. A firm is measured once the 7 days after have passed. An entry kept before step 25's second part has no
-- proposed time; its written time stands in.
first_job AS (SELECT firm_id, min(started_at) AS at FROM jobs GROUP BY firm_id),
month_end AS (
  SELECT firm_id, (date_trunc('month', at AT TIME ZONE 'UTC') + interval '1 month') AT TIME ZONE 'UTC' AS next_month FROM first_job
),
day7 AS (
  SELECT m.firm_id, m.next_month + interval '7 days' AS ends,
         EXISTS (SELECT 1 FROM entries e WHERE e.firm_id = m.firm_id AND coalesce(e.proposed_at, e.written_at) >= m.next_month - interval '7 days' AND coalesce(e.proposed_at, e.written_at) < m.next_month) AS week_1,
         EXISTS (SELECT 1 FROM entries e WHERE e.firm_id = m.firm_id AND coalesce(e.proposed_at, e.written_at) >= m.next_month AND coalesce(e.proposed_at, e.written_at) < m.next_month + interval '7 days') AS week_2
  FROM month_end m
),
-- The founder's change B (19 December 2026): after 14 days with no activity from an activated firm, the founder asks
-- by hand "busy, or not useful?". A person's activity: a job not started by the system (a chat turn, a tool call, a
-- month a person started, or one written before the starter was recorded), or a client month signed. Never a sample.
person_activity AS (
  SELECT firm_id, started_at AS at FROM jobs WHERE started_by IS DISTINCT FROM 'system'
  UNION ALL
  SELECT s.firm_id, s.signed_at FROM usage_months_signed s
  WHERE NOT s.sample AND s.client_id NOT IN (SELECT client_id FROM samples) AND s.firm_id NOT IN (SELECT firm_id FROM left_out)
),
-- Day 30 (the founder, 19 December 2026): month two started by a person at the firm, with no nudge of the founder's
-- recorded since month one started. Month one is the firm's first month close; month two is its first month close
-- for a later calendar month.
month_jobs AS (SELECT * FROM jobs WHERE kind = 'month_close' AND month IS NOT NULL),
month_one AS (SELECT DISTINCT ON (firm_id) firm_id, month, started_at FROM month_jobs ORDER BY firm_id, started_at, correlation_id),
month_two AS (
  SELECT DISTINCT ON (m.firm_id) m.firm_id, m.started_at, m.started_by, o.started_at AS one_at
  FROM month_jobs m JOIN month_one o ON o.firm_id = m.firm_id AND m.month > o.month
  ORDER BY m.firm_id, m.started_at, m.correlation_id
),
day30 AS (
  SELECT t.*, EXISTS (SELECT 1 FROM nudges n WHERE n.firm_id = t.firm_id AND n.nudged_at >= t.one_at AND n.nudged_at < t.started_at) AS nudged
  FROM month_two t
)
SELECT json_build_object(
  'week_from', (SELECT to_char(from_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') FROM week),
  'week_to', (SELECT to_char(to_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') FROM week),
  'active_firms', (SELECT count(DISTINCT a.firm_id) FROM active_weeks a, week WHERE a.wk = week.w),
  'marked_firms', (SELECT count(*) FROM marked WHERE firm_id NOT IN (SELECT firm_id FROM rehearsals)),
  'rehearsal_firms', (SELECT count(*) FROM rehearsals),
  'rehearsal_jobs_left_out', (
    SELECT count(*) FROM usage_jobs j, week
    WHERE j.firm_id IN (SELECT firm_id FROM rehearsals) AND j.started_at >= week.from_at AND j.started_at < week.to_at
  ),
  'sample_jobs_left_out', (
    SELECT count(*) FROM usage_jobs j, week
    WHERE j.client_id IN (SELECT client_id FROM samples) AND j.firm_id NOT IN (SELECT firm_id FROM left_out)
      AND j.started_at >= week.from_at AND j.started_at < week.to_at
  ),
  -- The founder's definition, in two functions they replace (src/usage/schema.sql). No rule: no number.
  -- Newly activated in the week, and activated so far (to the week's end).
  'activation', (
    SELECT json_build_object(
      'rule', r,
      'firms', CASE WHEN r IS NULL THEN NULL ELSE (SELECT count(*) FROM usage_activated_firms(week.from_at, week.to_at) AS a(firm_id) WHERE a.firm_id NOT IN (SELECT firm_id FROM left_out)) END,
      'firms_to_date', CASE WHEN r IS NULL THEN NULL ELSE (SELECT count(*) FROM usage_activated_firms('-infinity'::timestamptz, week.to_at) AS a(firm_id) WHERE a.firm_id NOT IN (SELECT firm_id FROM left_out)) END)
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
      -- A false positive in metrics.md: a review shorter than 2 minutes is a rubber stamp.
      'review_under_2', count(*) FILTER (WHERE review_minutes < 2),
      'rules', coalesce(json_agg(DISTINCT rule), '[]'::json)
    )
    FROM week_outcomes
  ),
  'jobs_without_outcome', (SELECT count(*) FROM week_jobs j WHERE NOT EXISTS (SELECT 1 FROM latest_outcome o WHERE o.firm_id = j.firm_id AND o.correlation_id = j.correlation_id)),
  'day7', (
    SELECT json_build_object(
      'this_week', json_build_object('measured', count(*) FILTER (WHERE d.ends > week.from_at AND d.ends <= week.to_at),
                                     'retained', count(*) FILTER (WHERE d.ends > week.from_at AND d.ends <= week.to_at AND d.week_1 AND d.week_2)),
      'so_far', json_build_object('measured', count(*) FILTER (WHERE d.ends <= week.to_at),
                                  'retained', count(*) FILTER (WHERE d.ends <= week.to_at AND d.week_1 AND d.week_2)))
    FROM week LEFT JOIN day7 d ON true
  ),
  -- Activated by the week's end (the founder's rule), with no activity of a person's in the 14 days before it.
  'quiet_14_days', (
    SELECT CASE WHEN r IS NULL THEN NULL ELSE coalesce((
      SELECT json_agg(a.firm_id ORDER BY a.firm_id)
      FROM usage_activated_firms('-infinity'::timestamptz, week.to_at) AS a(firm_id)
      WHERE a.firm_id NOT IN (SELECT firm_id FROM left_out)
        AND NOT EXISTS (SELECT 1 FROM person_activity p WHERE p.firm_id = a.firm_id AND p.at >= week.to_at - interval '14 days' AND p.at < week.to_at)
    ), '[]'::json) END
    FROM week, usage_activation_rule() AS r
  ),
  'day30', (
    SELECT json_build_object(
      'this_week', count(*) FILTER (WHERE t.started_by = 'person' AND NOT t.nudged AND t.started_at >= week.from_at AND t.started_at < week.to_at),
      'so_far', count(*) FILTER (WHERE t.started_by = 'person' AND NOT t.nudged AND t.started_at < week.to_at),
      'after_a_nudge', count(*) FILTER (WHERE t.started_by = 'person' AND t.nudged AND t.started_at < week.to_at),
      'by_system', count(*) FILTER (WHERE t.started_by = 'system' AND t.started_at < week.to_at),
      'starter_unknown', count(*) FILTER (WHERE t.started_by IS NULL AND t.started_at < week.to_at))
    FROM week LEFT JOIN day30 t ON true
  ),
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
-- - Day 7's month-end week is the last 7 days of the month of the firm's first job, even when that job came inside
--   them; a firm that starts on the month's last day has one day of week 1. Months are UTC, as weeks are.
-- - Quiet for 14 days is counted back from the week's end, so a firm is named in the week its 14 days run out and in
--   every week after until a person at the firm does something. Activity after the week's end is not seen.
-- - Day 7 and Day 30 show the week's number and the number so far, as activation does. Neither has a time limit of its
--   own beyond the founder's words: Day 30 counts month two whenever it starts, and the target date is metrics.md's.
-- - A nudge before month one started is about month one, so only nudges between the two starts stop month two counting.
-- - Month two is the first month close for a later calendar month than month one's, for any of the firm's clients.
-- - "Jobs" are the jobs started in the week; their cost includes calls made after the week (a month that ran on).
-- - "Spend in the week" is every call made in the week, also a call whose job row never arrived (counted separately).
-- - A firm whose only activity is a job's outcome being decided is not active that week: deciding is a person's work.
-- - Retention shows the last eight cohorts, so the report stays one screen; older cohorts are in the tables.
