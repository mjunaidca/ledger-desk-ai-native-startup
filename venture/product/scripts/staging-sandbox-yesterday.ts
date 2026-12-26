// Step 47, a test for staging only: puts a sandbox in place that carries yesterday's date, so the next real scheduled run
// finds that a night has passed and renews it. The rule is not touched: the run, its clock and src/sandbox/schema.sql
// decide as on any night. It writes as the sandbox's own keeper, with every wall standing, and in one transaction.
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID, sampleClient, sampleWorkClient } from "../src/sample/template";

export type Ask = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
const HOUR = 3600_000;
/** The day's scheduled runs that ask for the sandbox, in UTC (cloudflare.config.ts). */
const RUNS = [3, 12, 18];
const dayOf = (at: Date) => at.toISOString().slice(0, 10);

/** Made 21 hours ago on paper: a sandbox shuts after 27, so its visitors can stay for six more. */
export const AGE_HOURS = 21;

export function plan(now: Date): { firmId: string; nextRun: string; shutsAt: string } {
  const run = RUNS.map((h) => new Date(`${dayOf(now)}T${String(h).padStart(2, "0")}:00:00Z`)).find((r) => r > now);
  if (!run) throw new Error("No scheduled run is left today (UTC), so nothing would renew it. Run this after 00:00 UTC, 5 AM in Karachi.");
  const shuts = new Date(now.getTime() + (27 - AGE_HOURS) * HOUR);
  if (shuts <= run) throw new Error(`The next run is at ${run.toISOString()}. Run this less than ${27 - AGE_HOURS} hours before it, or the visit ends by its age and proves nothing.`);
  return { firmId: `sandbox-${dayOf(new Date(now.getTime() - 24 * HOUR))}`, nextRun: run.toISOString(), shutsAt: shuts.toISOString() };
}

/** `q` is one connection, as the database's owner. */
export async function makeYesterdays(q: Ask, now: Date): Promise<{ firmId: string; nextRun: string; shutsAt: string }> {
  const p = plan(now);
  await q("BEGIN");
  try {
    // The same lock as the real run's, so the two never work at once.
    await q("SELECT pg_advisory_xact_lock(hashtext('sandbox_reset'))");
    const there = await q(`SELECT id FROM "organization" WHERE id = ANY($1)`, [[p.firmId, `sandbox-${dayOf(now)}`]]);
    if (there.length) throw new Error(`${String(there[0]!.id)} is already there, so this is not needed or comes too late. Nothing was changed.`);
    await q("UPDATE sandbox_switch SET open = true, ready = $1, checking_since = NULL", [p.firmId]);
    await q("SET LOCAL ROLE sandbox_keeper");
    await q(`INSERT INTO "user" (id, name, email, "emailVerified") VALUES ('sandbox-host', 'Sandbox host', 'host@sandbox.invalid', false) ON CONFLICT DO NOTHING`);
    await q(`INSERT INTO "organization" (id, name, slug, "createdAt") VALUES ($1, 'Sandbox (made-up books, new every night)', $1, $2::timestamptz)`, [p.firmId, new Date(now.getTime() - AGE_HOURS * HOUR).toISOString()]);
    await q(`INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $1, 'sandbox-host', 'owner', now())`, [p.firmId]);
    await q("SELECT set_config('app.firm_id', $1, true)", [p.firmId]);
    for (const [client, s] of [[SAMPLE_CLIENT_ID, sampleClient(now)], [SAMPLE_WORK_CLIENT_ID, sampleWorkClient(now)]] as const)
      await q("SELECT add_sample_client_named('sandbox-host', $1, $2::jsonb, $3::jsonb)", [client, JSON.stringify(s.rows), JSON.stringify(s.settings)]);
    // The books' own check that every entry balances runs at the end, as the owner: the keeper may not read the books.
    await q("RESET ROLE");
    await q("COMMIT");
  } catch (e) {
    await q("ROLLBACK");
    throw e;
  }
  return p;
}

/** Reads only: the switch, each sandbox with its visitors and checked balances. Every name here is made up. */
export async function look(q: Ask): Promise<Record<string, unknown>> {
  const [s] = await q("SELECT now() AS at, open, ready FROM sandbox_switch");
  const firms = await q(`SELECT o.id, o."createdAt" AS made_at, (SELECT count(*)::int FROM door_clients c WHERE c.firm_id = o.id) AS clients,
    (SELECT count(*)::int FROM door_workpapers w WHERE w.firm_id = o.id) AS balances_checked,
    ARRAY(SELECT m."userId" FROM "member" m WHERE m."organizationId" = o.id AND m."userId" LIKE 'visitor-%' ORDER BY 1) AS visitors
    FROM "organization" o WHERE o.id LIKE 'sandbox-%' ORDER BY o.id DESC LIMIT 3`);
  const [n] = await q(`SELECT count(*)::int AS n FROM "session" WHERE "userId" LIKE 'visitor-%'`);
  return { ...s, newest_first: firms, visitors_signed_in: n?.n };
}

// Assumed by Claude:
// - The sandbox made here has no checked balances, because only a real run checks them. The renewed one has.
// - Its one missing part is the night itself. A real night, at 03:00 UTC, is still to be seen.
