// The Ledger Desk Worker. Step 16's comparison workers (Pi, Managed and its test double) and their spend tool
// were removed on 15 December 2026, by the founder's decision; their code is at the step-16-done tag.
// The close worker (step 18): one object per conversation, the ten tools, every one through the door.
export { CloseWorker } from "./worker/close-worker";
// The coordinator (step 19): one object per firm, with the month's lock, the budget and the stop switch.
export { FirmCoordinator } from "./month/coordinator";
// One client's month (step 19): the order of the work and the waits, as a Workflow.
export { MonthlyClose } from "./month/monthly-close";

import { CHECK_CRON, runCheck } from "./month/check";
import { consumeMonthEvents, EVENT_PATH, receiveExportArrived } from "./month/events";
import { runSchedule } from "./month/schedule";
import { appFromEnv } from "./app";

export default {
  queue: (batch: MessageBatch<unknown>, env: Env): Promise<void> => consumeMonthEvents(batch, env),
  scheduled: (controller: ScheduledController, env: Env): Promise<void> => (controller.cron === CHECK_CRON ? runCheck(env) : runSchedule(env, new Date(controller.scheduledTime))),

  // The signed web event is open to anyone and believes only a firm's own signature. The customer door
  // (src/app.ts) answers its own paths when it is set up. Nothing else is served: step 16's /live routes are gone.
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    if (new URL(request.url).pathname === EVENT_PATH) return receiveExportArrived(request, env);
    // Step 20: sign-in, the approval page, /api/v1 and the channels, only when their settings are all there.
    const door = await appFromEnv(env, ctx ?? { waitUntil: (p) => void p })?.handle(request);
    if (door) return door;
    return new Response("not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
