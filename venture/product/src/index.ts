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
import { STRIPE_PATH } from "./billing/webhook";
import { runControls } from "./controls/run";
import { runDeletions } from "./deletion/run";
import { runLearning } from "./learning/in-worker";

export default {
  queue: (batch: MessageBatch<unknown>, env: Env): Promise<void> => consumeMonthEvents(batch, env),
  // Step 30: each scheduled run also clears what a leaving firm left in Cloudflare (Free allows no sixth cron).
  scheduled: async (controller: ScheduledController, env: Env): Promise<void> => {
    // The deletion runs even when the job before it fails.
    try {
      await (controller.cron === CHECK_CRON ? runCheck(env) : runSchedule(env, new Date(controller.scheduledTime)));
    } finally {
      await runDeletions(env);
      // Step 33: once a day, each firm's monthly access list and the clean-up of expired data.
      if (controller.cron === CHECK_CRON) {
        try {
          await runControls(env);
        } finally {
          // Step 37: once a day, each firm's charges, bill and credits.
          try {
            await runBilling(env);
          } finally {
            // Step 43: once a day, the ended months' experience, and each firm's dream for the week.
            await runLearning(env);
          }
        }
      }
    }
  },

  // The signed web event is open to anyone and believes only a firm's own signature. The customer door
  // (src/app.ts) answers its own paths when it is set up. Nothing else is served: step 16's /live routes are gone.
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    if (new URL(request.url).pathname === EVENT_PATH) return receiveExportArrived(request, env);
    if (new URL(request.url).pathname === STRIPE_PATH) return receiveStripe(request, env);
    if (new URL(request.url).pathname === CONTACT_PATH) return receiveContact(request, env.EVIDENCE);
    // Step 20: sign-in, the approval page, /api/v1 and the channels, only when their settings are all there.
    const door = await appFromEnv(env, ctx ?? { waitUntil: (p) => void p })?.handle(request);
    if (door) return door;
    return new Response("not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;

// Assumed by Claude:
// - Step 30 (22 December 2026): the firm's Cloudflare deletion runs after each scheduled job, because the Free plan allows no sixth trigger; a failure in it is logged and never stops the job before it.
