// Step 30: the Worker's part of deleting a firm that leaves: what lives in Cloudflare. Run from the scheduled runs
// (src/index.ts), three times a day; the founder's script (scripts/delete-company.ts) does the database part and
// finishes the run only once this part is recorded.
//
// Each store is cleared, then looked at again, and recorded with how much there was and how much is left. A store
// already recorded is not cleared again. If a store can't be cleared, the run records that and stops, so the script
// says so instead of calling the firm deleted.
import { errorKind } from "../privacy/clean";
import { conversationOfFirm } from "../month/ids";
import { firmPrefix } from "../platform/evidence-key";

export interface WaitingRun { runId: string; firmId: string; stage: string; conversation?: string | null; workflowIds: string[] }
export interface CloudSteps {
  waiting(): Promise<WaitingRun[]>;
  done(runId: string, store: string, action: "deleted" | "checked" | "could_not", before: number, after: number, note: string | null): Promise<void>;
}
export interface CloudStores {
  /** Waits for the saves and file writes that are open now, and answers how many did not end (src/deletion/open-saves.ts). */
  oldSavesEnd(): Promise<number>;
  evidence?: Pick<R2Bucket, "list" | "delete">;
  workflow?: { get(id: string): Promise<{ status(): Promise<{ status: string }>; terminate(): Promise<void> }> };
  coordinator(firmId: string): { conversations(firmId: string): Promise<string[]>; dropConversation(firmId: string, name: string): Promise<void>; forget(firmId: string): Promise<{ left: number }> };
  conversation(name: string): { forget(firmId: string): Promise<{ left: number }> };
  /** The files sent in one conversation: deletes those nothing else needs (src/deletion/conversation-files.ts). */
  filesOf(firmId: string, conversation: string): Promise<{ sent: number; kept: number }>;
}

const RUNNING = new Set(["queued", "running", "paused", "waiting", "waitingForPause"]);

/** Every key under a prefix, in pages, at most `cap` (the rest is found on the next run). */
async function keysUnder(bucket: Pick<R2Bucket, "list">, prefix: string, cap = 10_000): Promise<string[]> {
  const out: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await bucket.list({ prefix, cursor, limit: 1000 });
    out.push(...page.objects.map((o) => o.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor && out.length < cap);
  return out;
}

export async function clearCloud(steps: CloudSteps, stores: CloudStores): Promise<Array<{ runId: string; stores: string[] }>> {
  const report: Array<{ runId: string; stores: string[] }> = [];
  for (const run of await steps.waiting()) {
    const did: string[] = [];
    try {
      // One conversation, deleted on its own: the files only it needs, its object, then its line in the firm's list. Nothing else.
      if (run.stage === "conversation") {
        const name = run.conversation ?? "";
        if (!conversationOfFirm(name, run.firmId)) {
          await steps.done(run.runId, "cloud", "could_not", 0, 0, "the conversation's name is not this firm's");
          continue;
        }
        // First, while the conversation can still be deleted again: a failure here is caught below and tried on the next run.
        const files = await stores.filesOf(run.firmId, name);
        await steps.done(run.runId, "cloud:conversation-files", "deleted", files.sent, files.kept, files.kept > 0 ? "what is left is needed: a record of the firm names it, or somebody else sent it too" : null);
        const left = (await stores.conversation(name).forget(run.firmId)).left;
        if (left > 0) { await steps.done(run.runId, `cloud:conversation:failed-${Date.now()}`, "could_not", 1, left, "the conversation's storage is not empty"); continue; }
        await stores.coordinator(run.firmId).dropConversation(run.firmId, name);
        await steps.done(run.runId, "cloud", "deleted", 1, 0, "the conversation's object");
        report.push({ runId: run.runId, stores: ["cloud"] });
        continue;
      }
      // A store that could not be cleared gets its own line, named with the time, and the run stays waiting: a later
      // success is recorded under the store's own name, so the record tells a failure from a store cleared.
      const failed = (store: string, before: number, after: number, note: string) => steps.done(run.runId, `${store}:failed-${Date.now()}`, "could_not", before, after, note);
      // 1. The firm's months still running are stopped first, so none can write a file or a conversation behind us.
      // Only IDs that are the firm's own are touched; a finished Workflow keeps only short answers, and Cloudflare
      // removes it after its retention (7 days on the Workers Paid plan unless set, 30 at most), as deletion.md says.
      const mine = run.workflowIds.filter((id) => conversationOfFirm(`month:${id}`, run.firmId));
      const foreign = run.workflowIds.length - mine.length;
      if (foreign > 0) await failed("cloud:workflows:not-this-firm", foreign, foreign, "a matter names a Workflow ID that is not this firm's; it was not touched");
      if (mine.length > 0 && !stores.workflow) { await failed("cloud:workflows", mine.length, mine.length, "the Workflow binding is missing"); continue; }
      let stopped = 0;
      let unsure = 0;
      for (const id of mine) {
        let inst: Awaited<ReturnType<NonNullable<CloudStores["workflow"]>["get"]>>;
        try {
          inst = await stores.workflow!.get(id);
        } catch (e) {
          if (/not.?found/i.test(String((e as Error)?.message ?? e))) continue; // gone already
          unsure += 1;
          continue;
        }
        const now = await inst.status().then((x) => x.status, () => "unknown");
        if (now === "unknown") { unsure += 1; continue; }
        if (!RUNNING.has(now)) continue;
        await inst.terminate();
        const after = await inst.status().then((x) => x.status, () => "unknown");
        if (RUNNING.has(after) || after === "unknown") unsure += 1;
        else stopped += 1;
      }
      if (unsure > 0) { await failed("cloud:workflows", mine.length, unsure, "a Workflow's state could not be read, or it did not stop"); continue; }
      await steps.done(run.runId, "cloud:workflows", "deleted", mine.length, 0, `${stopped} still running were stopped`);
      did.push("cloud:workflows");
      // 2. Stored files: everything the firm sent, under evidence/<firm>/.
      if (!stores.evidence) { await failed("cloud:r2", 0, 0, "the evidence bucket is not bound to this Worker"); continue; }
      // A file let in before the deletion was asked for may still be on its way. Cleared before it lands, it would stay for good.
      const open = await stores.oldSavesEnd();
      if (open > 0) { await failed("cloud:open-saves", open, open, "saves that were open had not ended, and may still write a file"); continue; }
      const prefix = firmPrefix(run.firmId);
      const before = await keysUnder(stores.evidence, prefix);
      for (let i = 0; i < before.length; i += 1000) await stores.evidence.delete(before.slice(i, i + 1000));
      const after = (await keysUnder(stores.evidence, prefix, 1)).length;
      if (after > 0) { await failed("cloud:r2", before.length, after, "files left under the firm's prefix"); continue; }
      await steps.done(run.runId, "cloud:r2", "deleted", before.length, 0, null);
      did.push("cloud:r2");
      // 3. Every conversation the firm opened (as noted by its coordinator), and each month's own conversation.
      const co = stores.coordinator(run.firmId);
      const names = [...new Set([...(await co.conversations(run.firmId)), ...mine.map((id) => `month:${id}`)])].filter((n) => conversationOfFirm(n, run.firmId));
      let left = 0;
      for (const n of names) left += (await stores.conversation(n).forget(run.firmId)).left;
      if (left > 0) { await failed("cloud:conversations", names.length, left, "a conversation's storage is not empty"); continue; }
      await steps.done(run.runId, "cloud:conversations", "deleted", names.length, 0, null);
      did.push("cloud:conversations");
      // 4. The firm's coordinator, last: it held the list of conversations.
      const coLeft = (await co.forget(run.firmId)).left;
      if (coLeft > 0) { await failed("cloud:coordinator", 1, coLeft, "the coordinator's storage is not empty"); continue; }
      await steps.done(run.runId, "cloud:coordinator", "deleted", 1, 0, null);
      did.push("cloud:coordinator");
      await steps.done(run.runId, "cloud", "deleted", did.length, 0, "Workflows, files, conversations and the firm's coordinator");
    } catch (e) {
      // Recorded as a failed line, never as done; the run stays waiting and is tried on the next scheduled run.
      await steps.done(run.runId, `cloud:failed-${Date.now()}`, "could_not", 0, 0, "the Worker's clearing stopped with an error; see its log").catch(() => undefined);
      console.warn(JSON.stringify({ event: "deletion_cloud_failed", run: run.runId, error: errorKind(e) }));
    }
    report.push({ runId: run.runId, stores: did });
  }
  return report;
}

/** The two database functions the Worker may call for this (src/deletion/schema.sql), over its own connection. */
export function cloudStepsOver(noFirm: <T>(fn: (q: (t: string, p?: unknown[]) => Promise<Array<Record<string, unknown>>>) => Promise<T>) => Promise<T>): CloudSteps {
  return {
    waiting: () => noFirm(async (q) => (await q("SELECT run_id, firm_id, stage, conversation, workflow_ids FROM deletion_cloud_waiting()")).map((r) => ({ runId: String(r.run_id), firmId: String(r.firm_id), stage: String(r.stage), conversation: r.conversation === null ? null : String(r.conversation), workflowIds: (r.workflow_ids as string[] | null) ?? [] }))),
    done: (runId, store, action, before, after, note) => noFirm(async (q) => void (await q("SELECT deletion_cloud_done($1, $2, $3, $4, $5, $6)", [runId, store, action, before, after, note]))),
  };
}

// Assumed by Claude:
// - deletion_steps keeps one line per store. A store first recorded as could_not keeps that line; the next scheduled run
//   tries again, and once everything is clear it records "cloud", which is what the founder's script waits for.
// - Conversations opened before step 30 were not noted by their coordinator; a month's own conversation is still found
//   from its Workflow ID. deletion.md lists the rest as a copy that may stay.
