// Step 44: three made-up finished months for the second sample client, on the DEV branch only (scripts/staging-lesson.sh), so one
// lesson can be proposed, approved by a signed-in reviewer and seen as a suggestion on staging without waiting three real months.
// A person's part stays a person's: this approves nothing, makes no release and writes no lesson. It only writes what a
// reviewer of made-up books would have answered.
import type { LedgerSql } from "../dsor/adapters/native-postgres";
import { recordExperience } from "../learning/experience";
import { sha256Hex } from "../search/hash";
import { SAMPLE_WORK_CLIENT_ID } from "../sample/template";
import type { Q } from "./dev-client";

/** Two made-up suppliers whose lines share general words, so only a supplier's own words can tell them apart. */
const LINES = [["Sample Fuel Stop Card charge pump", "62100"], ["Sample Supply Co Card charge parts", "51100"]] as const;
const MONTHS_BEFORE = 3;
/**
 * The open month's line the suggestion is shown on. The sample's own line (L4) can't show one: our ledger keeps a supplier's
 * name on the entry, and the whole made-up month is one entry with none, so L4 names nobody. This one is its own entry, as a
 * real one is. Like L4 it is held against equity, so the bank and the card stay as they were.
 */
export const SHOWN = { ref: "L6", vendor: "Sample Fuel Stop", memo: "Card charge, not sorted yet", amount: "41.30", holding: "14900", against: "33000" } as const;

const earlier = (month: string, by: number): string => {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m - 1 - by, 1)).toISOString().slice(0, 7);
};
const lastMoment = (month: string) => {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0, 12)).toISOString();
};
export const jobOf = (firmId: string, month: string) => `close:${firmId}:${SAMPLE_WORK_CLIENT_ID}:${month}`;

/** The number between 0 and 9999 that release_bucket() in releases.sql gives a job. Under 100 times the trial's share, the job is in the trial. */
export const bucketOf = async (firmId: string, releaseNo: number, job: string): Promise<number> =>
  Number.parseInt((await sha256Hex(`${firmId}|${releaseNo}|${job}`)).slice(0, 8), 16) % 10_000;

export interface Seeded { openMonth: string; months: string[]; kept: number; nextRelease: number; bucket: number }

/** Runs inside one transaction the caller opens and closes. Run again, it adds nothing. */
export async function seedLessonMonths(q: Q, firmId: string): Promise<Seeded> {
  const books = { firmId, clientId: SAMPLE_WORK_CLIENT_ID };
  const [client] = await q("SELECT settings ->> 'sample' AS sample FROM door_clients WHERE firm_id = $1 AND client_id = $2", [books.firmId, books.clientId]);
  if (client?.sample !== "true") throw new Error(`Firm ${firmId} has no second sample client. Nothing was changed.`);
  const [open] = await q("SELECT max(month) AS month FROM ledger_periods WHERE firm_id = $1 AND client_id = $2 AND status <> 'closed'", [books.firmId, books.clientId]);
  const openMonth = String(open?.month ?? "");
  if (!/^\d{4}-\d{2}$/.test(openMonth)) throw new Error("The sample client has no open month left to show a suggestion in. Use a fresh made-up firm. Nothing was changed.");
  // A month keeps the release it had when it was first looked at, so one already opened can't show a new lesson.
  if ((await q("SELECT 1 FROM release_jobs WHERE firm_id = $1 AND job_id = $2", [firmId, jobOf(firmId, openMonth)])).length) throw new Error(`${openMonth} was already opened, so it keeps the lessons it had then. Use a fresh made-up firm. Nothing was changed.`);

  await q("SELECT set_config('app.firm_id', $1, true), set_config('app.client_id', $2, true)", [books.firmId, books.clientId]);
  const months = Array.from({ length: MONTHS_BEFORE }, (_, i) => earlier(openMonth, MONTHS_BEFORE - i));
  let kept = 0;
  for (const [i, month] of months.entries()) {
    const did = await recordExperience(
      // The words are the two lines above, written by us, with no detail of anyone to hide.
      { sql: { tx: (_books: unknown, fn: (q: never) => unknown) => fn(q as never) } as LedgerSql, clean: async (_use, text) => ({ ok: true, text }) as never },
      books,
      {
        jobId: jobOf(firmId, month), month, outcome: "finished", correlationId: `made-up-${month}`, finishedAt: lastMoment(month),
        inputs: { madeUp: true }, output: { madeUp: true, posted: LINES.length, refused: 0 },
        items: LINES.map(([words, account], n) => ({ source: "reviewer", kind: "answer", words: `${words} ${i + 1}`, fromAccount: "14900", toAccount: account, evidenceId: `made-up-${month}-${n + 1}` })),
      },
    );
    if (did === "kept") kept += 1;
  }
  const ids = [books.firmId, books.clientId];
  if (!(await q("SELECT 1 FROM ledger_entries WHERE firm_id = $1 AND client_id = $2 AND idempotency_key = 'made-up-lesson-line'", ids)).length) {
    const [entry] = await q(
      "INSERT INTO ledger_entries (firm_id, client_id, month, entry_date, memo, currency, vendor, idempotency_key, payload_hash, rule_id, rulebook_version) VALUES ($1, $2, $3, $4::date, $5, 'USD', $6, 'made-up-lesson-line', 'made-up', 'made-up', 'made-up') RETURNING entry_id",
      [...ids, openMonth, `${openMonth}-18`, SHOWN.memo, SHOWN.vendor],
    );
    for (const [n, [account, amount, ref]] of ([[SHOWN.holding, SHOWN.amount, SHOWN.ref], [SHOWN.against, `-${SHOWN.amount}`, null]] as const).entries())
      await q("INSERT INTO ledger_lines (entry_id, line_no, firm_id, client_id, account, amount, line_ref, memo) VALUES ($1, $2, $3, $4, $5, $6::numeric, $7, $8)", [entry!.entry_id, n + 1, ...ids, account, amount, ref, SHOWN.memo]);
  }
  const [last] = await q("SELECT coalesce(max(release_no), 0) AS no FROM releases WHERE firm_id = $1", [firmId]);
  const nextRelease = Number(last!.no) + 1;
  return { openMonth, months, kept, nextRelease, bucket: await bucketOf(firmId, nextRelease, jobOf(firmId, openMonth)) };
}

// Assumed by Claude:
// - One more made-up line in the open month makes the sample's holding account 128.80 instead of 87.50 for this firm only.
// - The three months are the ones just before the sample's open month. Their rows say "madeUp" in what went in and what came out.
// - The privacy filter on staging leaves "Sample Fuel Stop" as it is. If it takes the name for a person, no suggestion shows, and that would be seen.
