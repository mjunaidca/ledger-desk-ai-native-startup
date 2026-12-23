// Step 36: reads one month's usage rows for the statement, as usage_reporter, and first writes down that it did.
import type { Call, Job, Signed } from "./contribution";

export interface ReportClient { query(text: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }> }
export interface MonthRows { calls: Call[]; jobs: Job[]; signed: Signed[] }

export function checkMonth(month: string): string {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error(`"${month}" is not a month written as YYYY-MM.`);
  return month;
}

export async function loadMonth(client: ReportClient, sql: string, month: string, scope: "pilot" | "rehearsal"): Promise<MonthRows> {
  checkMonth(month);
  // The run is on record before anything is read, in its own transaction, so a report that fails later still shows.
  await as(client, "BEGIN", () => client.query("INSERT INTO report_runs (report, month, scope) VALUES ('contribution', $1, $2)", [month, scope]));
  return as(client, "BEGIN TRANSACTION READ ONLY", async () => (await client.query(sql, [`${month}-01`])).rows[0]!.rows as MonthRows);
}

async function as<T>(client: ReportClient, begin: string, fn: () => Promise<T>): Promise<T> {
  await client.query(begin);
  try {
    // As src/usage/weekly-report.ts: through Neon's pooler a connection can arrive with row security off.
    await client.query("SET LOCAL row_security = on");
    await client.query("SET LOCAL ROLE usage_reporter");
    const out = await fn();
    await client.query("COMMIT");
    return out;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw e;
  }
}
