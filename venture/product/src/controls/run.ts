// Step 33: once a day, inside the 03:00 run: each firm's access list for the month, if it has none yet, then the
// clean-up of expired data. Both can run twice with no harm: a list is made once a month, and what is gone is gone.
import { recordsOver } from "../db/records-connection";
import { errorKind } from "../privacy/clean";
import { nightlySandbox } from "../sandbox/reset";
import { accessReviews, cleanUp } from "./records";

export interface ControlsDeps {
  firmIds(): Promise<string[]>;
  make(firmId: string): Promise<boolean>;
  clean(): Promise<Record<string, number>>;
}

export async function controlsFor(d: ControlsDeps): Promise<void> {
  let made = 0;
  let failed = 0;
  // Step 28's follow-up (25 December 2026): the kind of each error is kept, name and code only, never its message.
  const errors = new Set<string>();
  try {
    for (const firmId of await d.firmIds()) {
      try {
        if (await d.make(firmId)) made += 1;
      } catch (e) {
        failed += 1;
        errors.add(errorKind(e));
      }
    }
  } catch (e) {
    console.warn(JSON.stringify({ event: "access_lists_skipped", error: errorKind(e) }));
  }
  if (failed) console.warn(JSON.stringify({ event: "access_lists", made, failed, errors: [...errors] }));
  else console.log(JSON.stringify({ event: "access_lists", made }));
  try {
    console.log(JSON.stringify({ event: "clean_up", counts: await d.clean() }));
  } catch (e) {
    console.warn(JSON.stringify({ event: "clean_up_skipped", error: errorKind(e) }));
  }
}

export async function runControls(env: Pick<Env, "RECORDS_DB">): Promise<void> {
  const url = env.RECORDS_DB?.connectionString;
  if (!url) return;
  const sql = recordsOver(url);
  try {
    await controlsFor({ firmIds: () => sql.firmIds(), make: accessReviews(sql).make, clean: () => cleanUp(sql) });
    // Step 47: a new sandbox firm each night, only where the founder turned it on.
    await nightlySandbox(sql, new Date());
  } finally {
    await sql.close();
  }
}

// Assumed by Claude:
// - A firm made after the month began gets its first list at the next 03:00 run, not on the first of the next month.
