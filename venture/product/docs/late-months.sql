-- Which months are stuck, in which firm? Only reads. Runbook, incident 1: open the Neon console, project ledger-desk,
-- branch production, "SQL Editor", database ledger_desk, paste all of this and press Run.
SELECT o."name" AS firm, m.client_id AS client, m.month, coalesce(t.to_state, m.state) AS state,
       round(extract(epoch FROM now() - coalesce(t.at, m.started_at)) / 60) AS minutes_since_it_moved,
       'month-' || left(encode(sha256(convert_to('ledger-desk/month-job/' || m.workflow_id, 'UTF8')), 'hex'), 32) AS job_number
FROM matters m
LEFT JOIN LATERAL (SELECT to_state, at FROM matter_transitions x WHERE x.matter_id = m.matter_id ORDER BY step DESC LIMIT 1) t ON true
LEFT JOIN "organization" o ON o."id" = m.firm_id
WHERE coalesce(t.to_state, m.state) IN ('stopped', 'outcome_unknown')
   OR (coalesce(t.to_state, m.state) IN ('starting', 'started') AND coalesce(t.at, m.started_at) < now() - interval '30 minutes')
ORDER BY minutes_since_it_moved;
