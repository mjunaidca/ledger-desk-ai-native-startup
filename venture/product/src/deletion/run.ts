// Step 30: the scheduled runs' part in deleting a firm that leaves (src/deletion/cloud.ts), with this Worker's own
// bindings and its own database connection (the app's role, through two functions only).
import { errorKind } from "../privacy/clean";
import { recordsOver } from "../db/records-connection";
import type { CloseWorker } from "../worker/close-worker";
import { letFilesGo } from "./conversation-files";
import { oldSavesEnd } from "./open-saves";
import { clearCloud, cloudStepsOver } from "./cloud";

export async function runDeletions(env: Env): Promise<void> {
  const url = env.RECORDS_DB?.connectionString;
  if (!url) return;
  const sql = recordsOver(url);
  try {
    const done = await clearCloud(cloudStepsOver((fn) => sql.noFirm(fn)), {
      oldSavesEnd: () => sql.noFirm((q) => oldSavesEnd(q, 60_000)),
      evidence: env.EVIDENCE,
      filesOf: (firmId, name) => letFilesGo(sql, env.EVIDENCE, firmId, name),
      workflow: env.MONTHLY_CLOSE,
      coordinator: (firmId) => env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`)),
      conversation: (name) => env.CLOSE_WORKER.get(env.CLOSE_WORKER.idFromName(name)) as unknown as Pick<CloseWorker, "forget">,
    });
    for (const d of done) console.log(JSON.stringify({ event: "deletion_cloud", run: d.runId, stores: d.stores }));
  } catch (e) {
    // The database or a binding was not reached: nothing is recorded, and the next scheduled run tries again.
    console.warn(JSON.stringify({ event: "deletion_cloud_skipped", error: errorKind(e) }));
  } finally {
    await sql.close();
  }
}

// Assumed by Claude:
// - Three scheduled runs a day are often enough for a promise counted in days.
