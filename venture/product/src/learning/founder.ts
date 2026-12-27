// The founder's own commands, run as the database's owner: step 44's (scripts/release.sh), which the Worker can't do, and
// step 43's two for draft procedures (scripts/procedure-draft.sh).
import type { Draft, Step } from "./procedures";

type Client = { query(text: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }> };

/** One transaction with the firm set, as every wall and function expects. */
async function inFirm<T>(c: Client, firmId: string, fn: () => Promise<T>): Promise<T> {
  await c.query("BEGIN");
  try {
    await c.query("SELECT set_config('app.firm_id', $1, true)", [firmId]);
    if (!(await c.query("SELECT 1 FROM door_firms WHERE firm_id = $1", [firmId])).rows.length) throw new Error(`There is no firm "${firmId}". Nothing was changed.`);
    const out = await fn();
    await c.query("COMMIT");
    return out;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  }
}

/** The founder's numbers, in the order the command takes them. None has a default. */
export const SETTINGS = ["canary_percent", "min_jobs", "corrected_points", "minutes_percent", "cost_percent", "month_budget_usd", "failed_dreams"] as const;
export type Settings = Record<(typeof SETTINGS)[number], string>;

export function setNumbers(c: Client, firmId: string, s: Settings): Promise<void> {
  for (const k of SETTINGS) if (!/^\d+(\.\d{1,6})?$/.test(s[k] ?? "")) throw new Error(`Say every number, "${k}" included. Nothing was changed.`);
  return inFirm(c, firmId, async () => {
    await c.query(
      `INSERT INTO learning_settings (firm_id, n, canary_percent, min_jobs, corrected_points, minutes_percent, cost_percent, month_budget_micros, failed_dreams, set_by)
       SELECT $1, (SELECT coalesce(max(n), 0) + 1 FROM learning_settings WHERE firm_id = $1), $2::integer, $3::integer, $4::numeric, $5::numeric, $6::numeric, ($7::numeric * 1000000)::bigint, $8::integer, 'founder'`,
      [firmId, ...SETTINGS.map((k) => s[k])]);
  });
}

/** Switches the firm's learning off, or on again. Off holds at once, also for what runs that night. The same command twice changes nothing. */
export const switchLearning = (c: Client, firmId: string, learning: "on" | "off"): Promise<string> =>
  inFirm(c, firmId, async () => String((await c.query("SELECT learning_switch_founder($1) AS said", [learning])).rows[0]!.said));

export interface Status { /** Not set: the founder never gave the firm its numbers. */ learning: "on" | "off" | "not set"; active: number; canary: number | null; measures: unknown; events: Array<Record<string, unknown>> }
export const releaseStatus = (c: Client, firmId: string): Promise<Status> =>
  inFirm(c, firmId, async () => {
    const now = (await c.query("SELECT active_no, canary_no FROM release_now()")).rows[0]!;
    const events = (await c.query("SELECT n, kind, release_no, active_no, canary_no, by_who, why, at FROM release_events WHERE firm_id = $1 ORDER BY n", [firmId])).rows;
    const [has] = (await c.query("SELECT learning_off() AS off, EXISTS (SELECT 1 FROM learning_settings WHERE firm_id = $1) AS numbers", [firmId])).rows;
    const measures = now.canary_no === null ? null : (await c.query("SELECT release_measure($1) AS m", [now.canary_no])).rows[0]!.m;
    return { learning: has!.off === true ? "off" : has!.numbers === true ? "on" : "not set", active: Number(now.active_no), canary: now.canary_no === null ? null : Number(now.canary_no), measures, events };
  });

/** Leaves this release for the one before it. The same command twice goes back once. */
export const goBack = (c: Client, firmId: string, no: number): Promise<string> =>
  inFirm(c, firmId, async () => String((await c.query("SELECT release_rollback_founder($1) AS said", [no])).rows[0]!.said));

/** The ways of working proposed from a firm's case files. No client and no matter is read out: neither belongs in the rulebook's record. */
export const drafts = (c: Client, firmId: string): Promise<Draft[]> =>
  inFirm(c, firmId, async () => (await c.query("SELECT draft_id::text AS id, steps, rule_ids, cardinality(evidence_matters) AS months FROM procedure_drafts WHERE firm_id = $1 ORDER BY at, draft_id", [firmId])).rows
    .map((r) => ({ draftId: String(r.id), steps: r.steps as Step[], rules: r.rule_ids as string[], months: Number(r.months) })));
export async function draftOf(c: Client, firmId: string, draftId: string): Promise<Draft> {
  const d = (await drafts(c, firmId)).find((x) => x.draftId === draftId);
  if (!d) throw new Error("This firm has no such proposal. Nothing was written.");
  return d;
}

// Assumed by Claude:
// - None.
