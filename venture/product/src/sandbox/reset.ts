// Step 47: the sandbox's nightly reset, inside the 03:00 UTC run (src/controls/run.ts). The database decides whether it
// is on, which day it is and whether today's is already there (src/sandbox/schema.sql); this brings the made-up books.
// The day's other scheduled runs ask again (src/index.ts), so a night that failed or stopped half way is finished then.
import { type RecordsConnection, recordsOver } from "../db/records-connection";
import { nativeLedgerAdapter } from "../dsor/adapters";
import { createDoor } from "../dsor/door";
import { postgresStore } from "../dsor/records/postgres-store";
import { errorKind } from "../privacy/clean";
import { proveMonth } from "../prove/prove";
import { SLICE_RECONS, type SourceDocument } from "../prove/types";
import { admittedRules } from "../rules/admitted";
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID, sampleClient, sampleWorkClient } from "../sample/template";

export type ResetResult = "off" | "there" | "made";

export async function resetSandbox(records: RecordsConnection, now: Date): Promise<ResetResult> {
  const first = sampleClient(now);
  const second = sampleWorkClient(now);
  const r = await records.noFirm<Array<Record<string, unknown>>>((q) => q("SELECT sandbox_reset($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb) AS out", [first.rows, first.settings, second.rows, second.settings].map((x) => JSON.stringify(x))));
  const result = String(r[0]?.out) as ResetResult;
  // Nobody is let in until this is done, and only one run does it.
  const firmId = (await records.noFirm<Array<Record<string, unknown>>>((q) => q("SELECT sandbox_to_check() AS id")))[0]?.id;
  if (typeof firmId === "string") {
    let done = false;
    try {
      await checkBalances(records, now, firmId, SAMPLE_CLIENT_ID, first);
      await checkBalances(records, now, firmId, SAMPLE_WORK_CLIENT_ID, second);
      done = true;
    } finally {
      await records.noFirm((q) => q("SELECT sandbox_checked($1, $2)", [firmId, done]));
    }
  }
  return result;
}

/**
 * A visitor cannot start a month, so without this they would find books and nothing said about them. This is the first
 * step of a real month, the product's own check of each balance against its statement: arithmetic, with no AI model and
 * no cost. Done once a night; a run that stopped half way is finished by the next one, which checks only what is
 * still missing.
 */
async function checkBalances(records: RecordsConnection, now: Date, firmId: string, clientId: string, sample: { month: string; settings: Record<string, unknown> }): Promise<void> {
  const store = postgresStore(records);
  const there = new Set((await store.workpapersFor(firmId, clientId, sample.month)).map((w) => w.recon));
  const recons = SLICE_RECONS.filter((r) => !there.has(r));
  if (!recons.length) return;
  const rules = admittedRules();
  // No link is ever made here, so the door gets a secret nobody keeps.
  const door = createDoor({ store, adapterFor: () => nativeLedgerAdapter(records.ledger), rules, linkSecret: `${crypto.randomUUID()}${crypto.randomUUID()}`, now: () => now });
  const ai = { userId: `ai-${clientId}`, firmId, roles: ["preparer" as const], kind: "ai" as const };
  const done = await proveMonth({ door, store, rulebookVersion: rules.version, now: () => now }, ai, { clientId, month: sample.month, documents: sample.settings.madeUpStatements as SourceDocument[], recons });
  if (done.stopped) throw new Error(`SANDBOX_NOT_CHECKED ${done.stopped.code}`);
}

/** The day's other scheduled runs: nothing to do when the night went well. */
export async function runSandbox(env: Pick<Env, "RECORDS_DB">): Promise<void> {
  const url = env.RECORDS_DB?.connectionString;
  if (!url) return;
  const records = recordsOver(url);
  try {
    await nightlySandbox(records, new Date());
  } finally {
    await records.close();
  }
}

/** The scheduled run's own call: a failure is logged and stops nothing else. */
export async function nightlySandbox(records: RecordsConnection, now: Date): Promise<void> {
  try {
    console.log(JSON.stringify({ event: "sandbox_reset", result: await resetSandbox(records, now) }));
  } catch (e) {
    console.warn(JSON.stringify({ event: "sandbox_reset_failed", error: errorKind(e) }));
  }
}

// Assumed by Claude:
// - A check takes seconds. One that has run for ten minutes has died, and the next run may start over.
// - The second sample's receipt is not put in the evidence store: a viewer may not open documents, so nobody would see it.
