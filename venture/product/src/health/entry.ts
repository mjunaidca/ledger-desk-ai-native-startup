// Step 35: the status page's only way in (status/). It is a named entrypoint, reached through a binding between our own
// two Workers. No web address leads here, so there is no key to keep and nothing for a stranger to call.
import { WorkerEntrypoint } from "cloudflare:workers";
import { authPoolOver } from "../db/auth-connection";
import { recordsOver } from "../db/records-connection";
import { postgresCaseFile } from "../ssor/postgres-case-file";
import { healthNow, type HealthNow } from "./health";

export class Health extends WorkerEntrypoint<Env> {
  async now(): Promise<HealthNow> {
    const { RECORDS_DB, AUTH_DB } = this.env;
    if (!RECORDS_DB || !AUTH_DB) throw new Error("No database is bound, so nothing can be said about health.");
    const records = recordsOver(RECORDS_DB.connectionString);
    const pool = authPoolOver(AUTH_DB.connectionString);
    try {
      return await healthNow({ now: () => new Date(), signIn: () => pool.query("SELECT 1"), firmIds: () => records.firmIds(), caseFile: postgresCaseFile(records) });
    } finally {
      this.ctx.waitUntil(Promise.allSettled([records.close(), pool.end()]));
    }
  }
}

// Assumed by Claude: the status page calls this at most once a minute from each place it runs, so it costs a few short reads.
