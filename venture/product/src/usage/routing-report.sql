-- Step 29: the weekly routing report. $1 is the week's Monday (UTC). Run read only, as usage_reporter.
-- Every model call is in it, sample clients and rehearsal firms included: this report is about where the money for
-- models goes, and a made-up client's call costs the same as a real one's.
SELECT coalesce(worker || ' v' || worker_version, 'not recorded') AS worker,
       model,
       provider,
       coalesce(activity, 'not recorded') AS activity,
       coalesce(data_class, 'not recorded') AS data_class,
       fallback_from,
       fallback_reason,
       currency,
       count(*)::int AS calls,
       sum(tokens_in + cache_read_tokens + cache_write_tokens)::text AS tokens_in,
       sum(tokens_out)::text AS tokens_out,
       sum(cost)::text AS cost
  FROM usage
 WHERE called_at >= $1::date::timestamp AT TIME ZONE 'UTC'
   AND called_at < ($1::date + 7)::timestamp AT TIME ZONE 'UTC'
 GROUP BY 1, 2, 3, 4, 5, 6, 7, 8
 ORDER BY sum(cost) DESC, 1, 2, 3, 4, 5, 6, 7;

-- Assumed by Claude: tokens read are the plain ones plus those read from and written to the prompt cache.
