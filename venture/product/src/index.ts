// The Ledger Desk Worker. Step 16's comparison workers (Pi, Managed and its test double) and their spend tool
// were removed on 15 December 2026, by the founder's decision; their code is at the step-16-done tag.
// The close worker (step 18): one object per conversation, the ten tools, every one through the door.
export { CloseWorker } from "./worker/close-worker";
// The coordinator (step 19): one object per firm, with the month's lock, the budget and the stop switch.
export { FirmCoordinator } from "./month/coordinator";
// One client's month (step 19): the order of the work and the waits, as a Workflow.
export { MonthlyClose } from "./month/monthly-close";
// Step 32: makes an uploaded document searchable, in the background.
export { DocumentIngest } from "./search/document-ingest";
// Step 43: a firm's weekly dream, which proposes lessons and tries them on held-out cases.
export { Dream } from "./learning/dream-workflow";
// Step 31's privacy filter, in its own container (step 32 puts it on staging).
export { PrivacyFilter } from "./privacy/filter-container";

// Step 35: what the status page asks, reached only by a binding (src/health/entry.ts).
export { Health } from "./health/entry";

import { CONTACT_PATH, receiveContact } from "./support/contact";
import { CHECK_CRON, runCheck } from "./month/check";
import { consumeMonthEvents, EVENT_PATH, receiveExportArrived } from "./month/events";
import { runSchedule } from "./month/schedule";
import { appFromEnv } from "./app";
import { receiveStripe, runBilling } from "./billing/in-worker";
import { runWeeklyBrief } from "./brief/run";
import { STRIPE_PATH } from "./billing/webhook";
import { runControls } from "./controls/run";
import { runDeletions } from "./deletion/run";
import { runCompanyCheck } from "./operations/in-worker";
import { runLearning } from "./learning/in-worker";
import { runSandbox } from "./sandbox/reset";
import { notOverHttp, rememberHttps } from "./platform/https-only";

/** The paths this Worker answers itself. Where it serves the screens, every other path is one of their files, or their index page. */
const OURS = [/^\/(api|channels|events|live|\.well-known)\//, /^\/(approve|resume)(\/|$)/, /^\/(mcp|contact|connect\/quickbooks\/back)$/];

/** Runs every job in turn, whatever the ones before it did, and then fails with every failure named (step 42). */
async function everyJob(jobs: Array<() => Promise<unknown>>): Promise<void> {
  const failed: unknown[] = [];
  for (const job of jobs) {
    try {
      await job();
    } catch (e) {
      failed.push(e);
    }
  }
  if (failed.length === 1) throw failed[0];
  if (failed.length > 1) throw new AggregateError(failed, `${failed.length} scheduled jobs failed: ${failed.map((e) => (e instanceof Error ? e.message : "unknown")).join(" | ")}`);
}

async function answer(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (env.ASSETS && !OURS.some((p) => p.test(pathname))) return env.ASSETS.fetch(request);
  if (pathname === EVENT_PATH) return receiveExportArrived(request, env);
  if (pathname === STRIPE_PATH) return receiveStripe(request, env);
  if (pathname === CONTACT_PATH) return receiveContact(request, env.EVIDENCE);
  // Step 20: sign-in, the approval page, /api/v1 and the channels, only when their settings are all there.
  const door = await appFromEnv(env, ctx ?? { waitUntil: (p) => void p })?.handle(request);
  if (door) return door;
  return new Response("not found", { status: 404 });
}

export default {
  queue: (batch: MessageBatch<unknown>, env: Env): Promise<void> => consumeMonthEvents(batch, env),
  // Step 30: each scheduled run also clears what a leaving firm left in Cloudflare (Free allows no sixth cron).
  scheduled: async (controller: ScheduledController, env: Env): Promise<void> => {
    const at = new Date(controller.scheduledTime);
    const daily = controller.cron === CHECK_CRON;
    await everyJob([
      () => (daily ? runCheck(env) : runSchedule(env, at)),
      () => runDeletions(env),
      // Once a day: step 33's access lists and clean-up of expired data, step 37's bills, step 42's weekly brief for the founder,
      // step 43's experience from ended months and each firm's dream for the week.
      ...(daily ? [() => runControls(env), () => runBilling(env), () => runWeeklyBrief(env, at), () => runLearning(env)]
        // Step 47: the 03:00 run makes the sandbox (in runControls); the others finish one that failed or stopped.
        : [() => runSandbox(env)]),
      // Step 46: says once a day when our own workers are off. Every run asks, so a message that Telegram refused goes out at the next one.
      () => runCompanyCheck(env, at),
    ]);
  },

  // The signed web event is open to anyone and believes only a firm's own signature. The customer door
  // (src/app.ts) answers its own paths when it is set up. Nothing else is served but
  // the screens: step 16's /live routes are gone. Plain http is answered before any of them (27 December 2026).
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    return notOverHttp(request, env.APP_ORIGIN) ?? rememberHttps(request, await answer(request, env, ctx), env.APP_ORIGIN);
  },
} satisfies ExportedHandler<Env>;

// Assumed by Claude:
// - Step 30 (22 December 2026): the firm's Cloudflare deletion runs after each scheduled job, because the Free plan allows no sixth trigger; a failure in it is logged and never stops the job before it.
