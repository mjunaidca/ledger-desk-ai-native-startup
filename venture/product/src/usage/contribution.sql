-- Step 36: one calendar month (UTC) of usage rows for the contribution statement (reports/contribution.ts). Read only, as
-- usage_reporter. $1: the month's first day. Every row comes back, with why a pilot statement leaves it out, because the
-- provider's bill has the rehearsals and the samples in it too.
WITH month AS (
  SELECT ($1::date)::timestamp AT TIME ZONE 'UTC' AS from_at, (($1::date) + interval '1 month') AT TIME ZONE 'UTC' AS to_at
),
-- The made-up sample clients, as in weekly-report.sql. A test checks they match the product's.
samples AS (SELECT unnest(ARRAY['mock_sample', 'mock_sample_2']) AS client_id),
rehearsals AS (SELECT firm_id FROM door_firms WHERE rehearsal)
SELECT json_build_object(
  'calls', (SELECT coalesce(json_agg(json_build_object(
      'firm', u.firm_id, 'client', u.client_id, 'callId', u.call_id, 'correlationId', u.correlation_id, 'worker', u.worker, 'activity', u.activity,
      'provider', u.provider, 'model', u.model, 'tokensIn', u.tokens_in, 'tokensOut', u.tokens_out, 'cacheRead', u.cache_read_tokens, 'cacheWrite', u.cache_write_tokens,
      'cost', u.cost::text, 'currency', u.currency,
      'leftOut', CASE WHEN u.firm_id IN (SELECT firm_id FROM rehearsals) THEN 'rehearsal' WHEN u.client_id IN (SELECT client_id FROM samples) THEN 'sample' END)
    ORDER BY u.firm_id, u.called_at, u.call_id), '[]'::json) FROM usage u, month WHERE u.called_at >= month.from_at AND u.called_at < month.to_at),
  'jobs', (SELECT coalesce(json_agg(json_build_object('firm', j.firm_id, 'client', j.client_id, 'correlationId', j.correlation_id,
      'leftOut', CASE WHEN j.firm_id IN (SELECT firm_id FROM rehearsals) THEN 'rehearsal' WHEN j.client_id IN (SELECT client_id FROM samples) THEN 'sample' END)
    ORDER BY j.firm_id, j.started_at, j.correlation_id), '[]'::json) FROM usage_jobs j, month WHERE j.started_at >= month.from_at AND j.started_at < month.to_at),
  'signed', (SELECT coalesce(json_agg(json_build_object('firm', s.firm_id, 'client', s.client_id, 'month', s.month,
      'leftOut', CASE WHEN s.firm_id IN (SELECT firm_id FROM rehearsals) THEN 'rehearsal' WHEN s.sample OR s.client_id IN (SELECT client_id FROM samples) THEN 'sample' END)
    ORDER BY s.firm_id, s.client_id, s.month), '[]'::json) FROM usage_months_signed s, month WHERE s.signed_at >= month.from_at AND s.signed_at < month.to_at)
) AS rows;
