// One client's month as a Cloudflare Workflow: the order of the work and the waits, and nothing else.
// The work itself is in work.ts, behind the door.
//
// Cloudflare may run a step again, also one whose retries are off, when its engine restarts in the
// middle of it (developers.cloudflare.com/workflows/build/rules-of-workflows/, read 13 December 2026).
// So "retries off" is not what keeps a post from happening twice. The door is: each entry's attempt
// has one fixed name, and an attempt that comes back is settled by reading the books, never posted again.
import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from "cloudflare:workers";
import { NonRetryableError } from "cloudflare:workflows";
import type { CloseWorker } from "../worker/contract";
import type { Halt, MonthKey, Told, Wait, WorkInput, WorkStep } from "./contract";
import { workflowIdFor } from "./ids";
import { nudgeOutbox } from "./outbox";
import { inSpan } from "../trace/span";
import { monthJobId } from "../usage/usage";
import { prepareFor } from "./prepare";

const NO_RETRY = { retries: { limit: 0, delay: 0 } };
/** How often, and how many times, the books are read for a post that may still land. No adapter may need longer than this in all. */
const SETTLE_AGAIN = "5 minutes";
const MOST_READS = 13;
/** An event with no decision behind it only costs one round. A month woken this often is stopped for a person. */
const MOST_WAKES = 20;
/** Each turn after the first answers at least one new entry. This is only there so that nothing can go round for ever. */
const MOST_TURNS = 100;

const named = (step: string, suffix: string, round = 1) => [step, suffix, round > 1 ? String(round) : ""].filter(Boolean).join("-");

export class MonthlyClose extends WorkflowEntrypoint<Env, MonthKey> {
  async run(event: Readonly<WorkflowEvent<MonthKey>>, step: WorkflowStep): Promise<void> {
    const key = event.payload;
    // One month, one ID. A Workflow under any other name could run beside the real one.
    if (event.instanceId !== workflowIdFor(key)) throw new NonRetryableError("This Workflow's ID is not its month's.");
    // Step 25: the month is one job; its ID is worked out from the month, the same every time (src/usage/usage.ts).
    const job = await monthJobId(key);
    const ns = this.env.COORDINATOR;
    // Opened anew for every call: a connection to an object that died stays broken, and a retry over it would fail too.
    const work = async (name: WorkStep, input: WorkInput = {}): Promise<Told> =>
      // Step 35: the call as the Workflow saw it, beside the coordinator's own span: a gap between them is time spent waiting to be let in.
      inSpan({ correlation: job, part: "workflow", name: "workflow_step", attributes: { firm: key.firmId, step: name } }, async () => ({ ...(await ns.get(ns.idFromName(`firm:${key.firmId}`)).work(key, name, input)) }));

    const begun = await step.do("record-started", () => work("record-started"));
    if (begun.over) return;
    if (begun.halt) throw new NonRetryableError(begun.halt.reason);

    let ended: Halt | undefined;
    const current = { step: "" };
    try {
      ended = await this.month(key, step, work, current);
    } catch {
      // A step failed after its last try. The month ends with a clear state; the step's own history has the error.
      ended = current.step.startsWith("settle-unknown")
        ? { state: "outcome_unknown", reason: "It is not known whether an entry reached the books, and the read that should settle it failed." }
        : { state: "stopped", reason: `The step "${current.step}" failed.` };
    }
    const halt = ended;
    if (halt) {
      await step.do("end-month", async () => {
        const told = await work("end-month", { halt, run: begun.run ?? 0 });
        await nudgeOutbox(this.env, key.firmId, job);
        return told;
      });
    }
  }

  /** Runs the month to its end. Returns why it ended early, or nothing when it is finished. */
  private async month(key: MonthKey, step: WorkflowStep, work: (name: WorkStep, input?: WorkInput) => Promise<Told>, current: { step: string }): Promise<Halt | undefined> {
    const run = (name: string, fn: () => Promise<Told>, config?: typeof NO_RETRY): Promise<Told> => {
      current.step = name;
      return config ? step.do(name, config, fn) : step.do(name, fn);
    };
    const job = await monthJobId(key);

    for (const name of ["read-books", "prove-balances"] as const) {
      const r = await run(name, () => work(name));
      if (r.halt) return r.halt;
    }
    const prepared = await run("prepare-entries", async () => {
      const r = await work("prepare-entries");
      if (r.halt || r.done) return r;
      const id = workflowIdFor(key);
      const worker = this.env.CLOSE_WORKER.get(this.env.CLOSE_WORKER.idFromName(`month:${id}`)) as unknown as CloseWorker;
      // The same request ID again returns the same answer, so a retry asks the model nothing twice.
      return work("note-preparation", { said: await worker.askForMonth(key, { text: prepareFor(key), requestId: `${id}:prepare` }) });
    });
    if (prepared.halt) return prepared.halt;

    // An entry told in a chat can arrive at any moment until the signature. The month then goes round again:
    // it asks about that entry, posts it, and asks for the signature on what the books show after it.
    const asked = new Map<string, number>();
    const times = (base: string) => {
      asked.set(base, (asked.get(base) ?? 0) + 1);
      return asked.get(base) as number;
    };
    let late = false;
    /** Once a batch was approved or posted, rejecting a later one refuses only that one. */
    let underWay = false;
    for (let turn = 1; ; turn++) {
      if (turn > MOST_TURNS) return { state: "stopped", reason: "New entries kept arriving, and the month never came to its signature." };
      // The approval: the batch first, then each exception.
      const approval = await run(named("open-approval", "", turn), async () => {
        const told = await work("open-approval");
        // Step 23: a month that now waits for the reviewer is told to subscribed AI apps, through the queue.
        if (told.waits?.some((w) => !w.decision)) await nudgeOutbox(this.env, key.firmId, job);
        return told;
      });
      if (approval.halt) return approval.halt;
      let again = false;
      for (const wait of approval.waits ?? []) {
        const r: Told = wait.decision ? { decision: wait.decision } : await this.decided(step, run, work, times, "approval", wait, approval.waitMs ?? 0);
        if (wait.batch && r.decision === "rejected" && !underWay) return { state: "rejected", reason: "The reviewer rejected the month's entries." };
        if (wait.batch && r.decision === "approved") underWay = true;
        if (r.decision === "expired") late = true;
        if (r.again) {
          again = true;
          break;
        }
        if (!r.decision) return { state: "stopped", reason: "The month was woken many times with no decision on record." };
      }
      if (again) continue;

      // Posting. A round that was cut off is settled by a read before anything else is sent.
      let left = Number.POSITIVE_INFINITY;
      for (;;) {
        const round = times("post-entries");
        let failed = false;
        const posted = await run(named("post-entries", "", round), () => work("post-entries").catch((): Told => ({ cutOff: true })), NO_RETRY).catch((): Told => {
          // The step itself failed or ran out of time. An entry may still be on its way, so it is settled first.
          failed = true;
          return { cutOff: true };
        });
        if (posted.halt) return posted.halt;
        if (!posted.cutOff && !posted.unknown) break;
        let settled: Told = { unknown: true };
        for (let read = 1; settled.unknown && read <= MOST_READS; read++) {
          if (read > 1) await step.sleep(named("wait-for-the-books", "", times("wait-for-the-books")), SETTLE_AGAIN);
          settled = await run(named("settle-unknown", "", times("settle-unknown")), () => work("settle-unknown"));
        }
        if (settled.unknown) return { state: "outcome_unknown", reason: "It is not known whether an entry reached the books. It may still arrive, or someone may have changed it in the books, so a person must look." };
        if (settled.halt) return settled.halt;
        if (failed) return { state: "stopped", reason: "The posting step failed. What had been sent is settled; the rest was not sent." };
        if (!settled.left) break;
        if (settled.left >= left) return { state: "stopped", reason: "Approved entries could not be sent to the books." };
        left = settled.left;
      }
      underWay = true;
      if (late) return { state: "expired", reason: "Not every decision came before its link ran out." };

      const signature = await run(named("open-signature", "", turn), async () => {
        const told = await work("open-signature");
        if (told.waits?.length) await nudgeOutbox(this.env, key.firmId, job);
        return told;
      });
      if (signature.halt) return signature.halt;
      if (signature.again) continue;
      const wait = signature.waits?.[0];
      const signed: Told = wait ? await this.decided(step, run, work, times, "signature", wait, signature.waitMs ?? 0) : { decision: "signed" };
      if (signed.decision === "signed") break;
      if (signed.decision !== "expired" && signed.again) continue;
      // Only the link's own deadline makes a month expired. Waking it many times does not.
      if (!signed.decision) return { state: "stopped", reason: "The month was woken many times with no signature on record." };
      return { state: "expired", reason: "The workpapers were not signed before the link ran out." };
    }
    for (const name of ["hand-over", "announce-finished"] as const) {
      const r = await run(name, async () => {
        const told = await work(name);
        if (name === "announce-finished" && !told.halt) await nudgeOutbox(this.env, key.firmId, job);
        return told;
      });
      if (r.halt) return r.halt;
    }
    return undefined;
  }

  /** Waits until the door's records hold a decision, the link has run out, or an entry arrives that nobody was asked about. */
  private async decided(step: WorkflowStep, run: (name: string, fn: () => Promise<Told>) => Promise<Told>, work: (name: WorkStep, input?: WorkInput) => Promise<Told>, times: (base: string) => number, kind: "approval" | "signature", wait: Wait, waitMs: number): Promise<Told> {
    let left = waitMs;
    for (let wakes = 1; wakes <= MOST_WAKES; wakes++) {
      const round = times(named(`read-${kind}`, wait.suffix));
      let timedOut = left <= 0;
      if (!timedOut) {
        try {
          await step.waitForEvent(named(`wait-for-${kind}`, wait.suffix, round), { type: wait.event, timeout: Math.max(1000, left) });
        } catch (e) {
          // Cloudflare names no error for a wait that ran out. One that failed in another way is waited for again.
          timedOut = e instanceof Error && e.message.includes("timed out");
        }
      }
      const r = await run(named(`read-${kind}`, wait.suffix, round), () => work(`read-${kind}`, { suffix: wait.suffix, timedOut }));
      if (r.decision || r.again) return r;
      left = r.waitMs ?? 0;
    }
    return {};
  }
}

// Assumed by Claude (step 25): the month's job ID is worked out from its key, so working it out again after a restart
// gives the same ID without a step.
