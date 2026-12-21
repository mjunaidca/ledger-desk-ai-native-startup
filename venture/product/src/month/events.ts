// The signed web event "a new export arrived for a client", in two halves.
// The route checks the signature, claims the event's ID once and puts it on a queue, so the sender
// gets a quick answer. The consumer does the work. Both may see the same event more than once.
//
// The body names a firm, but only to find whose secret must have signed it. Nothing is believed
// until that firm's own secret has proved the exact bytes.
import { z } from "zod";
import type { EventAnswer, ExportArrived, MonthKey } from "./contract";
import { workflowIdFor } from "./ids";
import { deliverWaitingIn, nudgeOutbox } from "./outbox";
import { deliverHooksIn, deliverReadyIn } from "../mcp/deliver-in";
import { startMonthIn } from "./start";
import { logJob, monthJobId } from "../usage/usage";

export const EVENT_PATH = "/events/export-arrived";
const SIGNATURE_HEADER = "x-ledger-signature";
/** An event is a few short names. Anything longer is not one. */
const MOST_CHARACTERS = 4096;
const RETRY_SECONDS = 30;

const id = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/);
/** Only a month that can be named is taken in. ids.ts holds the rules, so that there is one set of them. */
function nameable(key: MonthKey): boolean {
  try {
    return Boolean(workflowIdFor(key));
  } catch {
    return false;
  }
}
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const ExportArrivedSchema = z.strictObject({
  eventId: id,
  firmId: id,
  clientId: id,
  month,
  exportRef: z.string().min(1).max(500),
}).refine(nameable);
const MessageSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("export-arrived"), event: ExportArrivedSchema }),
  z.strictObject({ kind: z.literal("month-due"), firmId: id, clientId: id, month }),
  z.strictObject({ kind: z.literal("outbox-waiting"), firmId: id }),
  z.strictObject({ kind: z.literal("check-months"), firmId: id }),
]);
export type MonthMessage = z.infer<typeof MessageSchema>;

/** Reads an event from the exact text that was signed. Null when it is not one. */
export function eventFrom(raw: string): ExportArrived | null {
  try {
    const r = ExportArrivedSchema.safeParse(JSON.parse(raw));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

/** Checks an HMAC-SHA256 in hex over the exact text. The comparison is the platform's, in constant time. */
export async function signedBy(secret: string, raw: string, signature: string | null): Promise<boolean> {
  if (!signature || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  const bytes = Uint8Array.from(signature.match(/../g) ?? [], (h) => Number.parseInt(h, 16));
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key, bytes, enc.encode(raw));
}

const coordinatorOf = (env: Pick<Env, "COORDINATOR">, firmId: string) => env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`));
const say = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

const ANSWERS: Record<Exclude<EventAnswer["answer"], "new" | "repeat">, () => Response> = {
  // The same words for an unknown firm, a wrong secret and a changed body: a stranger learns nothing.
  refused: () => say(401, { error: "refused" }),
  no_client: () => say(404, { error: "This firm has no such client." }),
  conflict: () => say(409, { error: "This event ID was used before, for a different event." }),
};

/** The route. It answers as soon as the event is safely on the queue, and does none of the work. */
export async function receiveExportArrived(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") return new Response("Only POST is answered here.", { status: 405, headers: { allow: "POST" } });
  if (Number(request.headers.get("content-length") ?? 0) > MOST_CHARACTERS) return say(413, { error: "too long" });
  const raw = await request.text();
  if (raw.length > MOST_CHARACTERS) return say(413, { error: "too long" });
  const event = eventFrom(raw);
  if (!event) return say(400, { error: "This is not an export-arrived event." });

  const r = await coordinatorOf(env, event.firmId).receiveEvent(raw, request.headers.get(SIGNATURE_HEADER));
  if (r.answer !== "new" && r.answer !== "repeat") return ANSWERS[r.answer]();
  // A repeat is queued again until its month has started.
  if (!r.handled) {
    try {
      if (!env.MONTH_EVENTS) throw new Error("MONTH_EVENTS is not bound.");
      await env.MONTH_EVENTS.send({ kind: "export-arrived", event } satisfies MonthMessage);
    } catch {
      // The ID is claimed but the work is not queued: say so, and the sender's next try queues it.
      return say(503, { error: "Not accepted yet. Send it again." });
    }
  }
  return r.answer === "new" ? say(202, { accepted: true }) : say(200, { accepted: false, reason: "duplicate" });
}

/**
 * The consumer. The arrival goes into the case file first, as something reported, and then the month is
 * started if it has not been. A month that is under way or over is left alone: the record stands for a person.
 */
export async function consumeMonthEvents(batch: MessageBatch<unknown>, env: Env): Promise<void> {
  for (const message of batch.messages) {
    const read = MessageSchema.safeParse(message.body);
    if (!read.success) {
      console.warn("A queue message that is not a month event was dropped.");
      message.ack();
      continue;
    }
    try {
      if (read.data.kind === "export-arrived") await arrived(read.data.event, env);
      else if (read.data.kind === "outbox-waiting") {
        // Step 23: the same nudge posts the firm's webhook events. One failing does not hold the other back.
        const sent = await Promise.allSettled([deliverWaitingIn(env, read.data.firmId), deliverHooksIn(env, read.data.firmId), deliverReadyIn(env, read.data.firmId)]);
        for (const r of sent) if (r.status === "rejected") throw r.reason;
      }
      else if (read.data.kind === "check-months") await check(read.data.firmId, env);
      else await due({ firmId: read.data.firmId, clientId: read.data.clientId, month: read.data.month }, env);
      message.ack();
    } catch (e) {
      // Step 25: a message about one month carries that month's job ID; a firm's outbox or check is not one job.
      // Step 28 (A3): the line names the kind of error, so a month that keeps failing can be diagnosed. Only the
      // error's name and code are logged: its message can quote a customer's row (PostgreSQL's do).
      const say = `A month event could not be handled yet (${causeOf(e)}). It will be tried again.`;
      const about = read.data.kind === "export-arrived" ? read.data.event : read.data.kind === "outbox-waiting" || read.data.kind === "check-months" ? null : read.data;
      if (about) logJob(await monthJobId({ firmId: about.firmId, clientId: about.clientId, month: about.month }), { event: "month_event_retry", firm: about.firmId, say }, "warn");
      else console.warn(say);
      message.retry({ delaySeconds: RETRY_SECONDS });
    }
  }
}

/** The error's name and code for a log line, such as `NeonDbError 23505`. Never its message. A name or code that is
 *  not one plain word is left out, so nothing from a customer's data can ride along. */
function causeOf(e: unknown): string {
  const err = e as { name?: unknown; code?: unknown } | null | undefined;
  const plain = (v: unknown) => (typeof v === "string" && /^[A-Za-z][A-Za-z0-9_.]{0,59}$|^[0-9A-Z]{5}$/.test(v) ? v : null);
  return [plain(err?.name) ?? "Error", plain(err?.code)].filter(Boolean).join(" ");
}

async function arrived(event: ExportArrived, env: Env): Promise<void> {
  const { noted } = await coordinatorOf(env, event.firmId).noteArrival(event);
  if (!noted) {
    logJob(await monthJobId({ firmId: event.firmId, clientId: event.clientId, month: event.month }), { event: "month_event_dropped", firm: event.firmId, say: "A month event for a client its firm does not have was dropped." }, "warn");
    return;
  }
  await start({ firmId: event.firmId, clientId: event.clientId, month: event.month }, env);
}

/** The client's day has come. A firm that is stopped or out of budget stays due, and the schedule's next run asks again. */
async function due(key: MonthKey, env: Env): Promise<void> {
  if (!(await coordinatorOf(env, key.firmId).hasClient(key.clientId))) {
    logJob(await monthJobId(key), { event: "month_event_dropped", firm: key.firmId, say: "A month that was due for a client its firm does not have was dropped." }, "warn");
    return;
  }
  await start(key, env);
}

/** What is found is on record before this says so. If some months could not be read, the rest are announced all the same. */
async function check(firmId: string, env: Env): Promise<void> {
  try {
    await coordinatorOf(env, firmId).checkMonths();
  } finally {
    await nudgeOutbox(env, firmId);
  }
}

async function start(key: MonthKey, env: Env): Promise<void> {
  const r = await startMonthIn(env, key);
  // Someone else is starting it right now. Come back, in case that start dies.
  if (!r.started && r.reason === "locked") throw new Error("The month is being started by someone else.");
}

// Assumed by Claude (step 25): a queue message about one client's month carries that month's job ID on its lines; a
// firm's outbox or check, or a message that is not a month event, is not one job.
