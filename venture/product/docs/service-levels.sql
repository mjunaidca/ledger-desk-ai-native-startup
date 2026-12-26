-- How well the three promises held for months started in the last 90 days (service-levels.md), one line for each firm and
-- calendar month (UTC): send a firm its own lines only. Only reads. Run it as
-- late-months.sql: Neon console, project ledger-desk, the branch, "SQL Editor", database ledger_desk.
-- Our own sample clients are counted apart, because they are not a customer's month.
-- A month the firm itself stopped (its stop switch, or its pause of the month work) in the first 4 hours, before anything else had
-- stopped it, stands in stopped_by_the_firm and is not late. A stop by the firm's AI budget still counts against us.
-- Not in here, because the product doesn't record them: whether we called a firm about a late month, and any credit we gave.
WITH months AS (
  SELECT m.firm_id, m.client_id, m.started_at, m.client_id LIKE 'mock\_sample%' AS made_up,
         'month-' || left(encode(sha256(convert_to('ledger-desk/month-job/' || m.workflow_id, 'UTF8')), 'hex'), 32) AS job,
         (SELECT min(t.at) FROM matter_transitions t WHERE t.matter_id = m.matter_id AND t.to_state LIKE 'waiting\_%') AS with_a_person_at,
         (SELECT r.body->>'reason' FROM case_records r WHERE r.matter_id = m.matter_id AND r.body->>'action' = 'stopped' AND r.occurred_at <= m.started_at + interval '4 hours' ORDER BY r.seq LIMIT 1) AS first_stop
  FROM matters m WHERE m.started_at > now() - interval '90 days'
), each AS (
  SELECT x.*, extract(epoch FROM x.with_a_person_at - x.started_at) / 3600 AS hours,
         -- How these two reasons begin is held together with the product by a test (OWN_STOPS in src/operations/late-months.ts).
         coalesce(x.with_a_person_at - x.started_at > interval '4 hours', true) AND coalesce(starts_with(x.first_stop, 'The firm''s stop switch is on.') OR starts_with(x.first_stop, 'The worker''s month work is paused.'), false) AS firms_own,
         (SELECT coalesce(sum(u.cost), 0) FROM usage u WHERE u.firm_id = x.firm_id AND u.correlation_id = x.job AND u.currency = 'USD') AS ai_usd,
         o.entries, o.corrected_entries
  FROM months x
  LEFT JOIN LATERAL (SELECT entries, corrected_entries FROM usage_outcomes y WHERE y.firm_id = x.firm_id AND y.correlation_id = x.job ORDER BY y.decided_at DESC LIMIT 1) o ON true
)
SELECT CASE WHEN made_up THEN 'our own samples' ELSE coalesce(max(g.name), 'a deleted firm') END AS whose,
       CASE WHEN NOT made_up THEN firm_id END AS firm_id, to_char(started_at AT TIME ZONE 'UTC', 'YYYY-MM') AS started_in, count(*) AS months_started,
       sum(entries) AS entries_decided, sum(entries - corrected_entries) AS accepted_as_proposed,
       round(max(ai_usd), 4) AS dearest_month_ai_usd, count(*) FILTER (WHERE ai_usd > 1) AS months_over_1_usd,
       count(*) FILTER (WHERE hours <= 4) AS with_a_person_in_4_hours,
       count(*) FILTER (WHERE firms_own) AS stopped_by_the_firm,
       count(*) FILTER (WHERE NOT firms_own AND (hours > 4 OR (hours IS NULL AND started_at < now() - interval '4 hours'))) AS later_or_never,
       round((max(hours) FILTER (WHERE NOT firms_own) * 60)::numeric, 1) AS slowest_minutes
FROM each LEFT JOIN "organization" g ON g.id = each.firm_id
GROUP BY made_up, CASE WHEN NOT made_up THEN firm_id END, started_in ORDER BY made_up, whose, firm_id, started_in;
