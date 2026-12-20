// Shared fixtures for the step 19 tests. Everything here is made up: no real firm, client or person.
// Each test gets its own firm, so one test's month can never be another's.
import { env, runInDurableObject } from "cloudflare:test";
import { afterAll } from "vitest";
import type { Coordinator, ExportArrived, MonthKey, MonthWorld, WorkInput, WorkStep } from "../src/month/contract";
import { workflowIdFor } from "../src/month/ids";
import { prepareFor } from "../src/month/prepare";
import type { CloseScript } from "../src/worker/contract";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry } from "./kit";

export const WEBHOOK_SECRET = "test-only-webhook-secret-not-a-real-key";
export const SIGNATURE_HEADER = "x-ledger-signature";
export const EVENT_PATH = "/events/export-arrived";

/** Recorded answers for the month's worker: it is asked to prepare, and it reports. No model call. */
export const SCRIPT: CloseScript = {
  [prepareFor({ clientId: CLIENT_1, month: MONTH })]: [{ text: "Two routine entries are prepared for the reviewer." }],
};

let n = 0;
/** A made-up firm of its own for one test, with two routine entries prepared for client one. */
export function monthWorld(over: Partial<MonthWorld> = {}): MonthWorld {
  const firmId = `firm-t${Date.now().toString(36)}${n++}`;
  const base: MonthWorld = {
    firm: firmSeed(FIRM_A),
    books: [booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), booksSeed({ firmId: FIRM_A, clientId: CLIENT_2 })],
    documents: { [CLIENT_1]: agreeingDocuments(), [CLIENT_2]: agreeingDocuments() },
    prepared: {
      [CLIENT_1]: [routineEntry(), routineEntry({ memo: "Fuel", vendor: "Sample Fuel Stop", lines: [{ account: "51100", amount: "40.00" }, { account: "20000", amount: "-40.00" }] })],
    },
    linkSecret: LINK_SECRET,
    webhookSecret: WEBHOOK_SECRET,
    ai: AI,
    reviewer: REVIEWER,
    script: SCRIPT,
    budgetUsd: "5.00",
    nowMs: NOW.getTime(),
  };
  // The fixtures all name firm A; this test's firm takes its place everywhere.
  const own = JSON.parse(JSON.stringify(base).replaceAll(`"${FIRM_A}"`, `"${firmId}"`)) as MonthWorld;
  return { ...own, ...over };
}

export const keyOf = (w: MonthWorld, clientId = CLIENT_1): MonthKey => ({ firmId: w.firm.firmId, clientId, month: MONTH });

export function coordinator(firmId: string) {
  const ns = (env as unknown as Record<string, DurableObjectNamespace | undefined>).COORDINATOR;
  if (!ns) throw new Error("COORDINATOR is not bound yet: the coordinator is built in step 19, after these tests");
  return ns.get(ns.idFromName(`firm:${firmId}`)) as unknown as DurableObjectStub & Coordinator;
}

/** A moment after every link made at `NOW` has run out, and before an approval given at `NOW` does. */
export const PAST_DEADLINE = NOW.getTime() + 8 * 24 * 3600_000;
/** The link's own deadline passes while this firm's month waits: the clock moves just before the month does `step`. */
export async function deadlinePassesBefore(firmId: string, step: WorkStep, suffix = ""): Promise<void> {
  await runInDurableObject(coordinator(firmId) as DurableObjectStub, (o) => {
    const made = Object.getPrototypeOf(o) as Coordinator;
    const work = made.work;
    made.work = async function (this: Coordinator, key: MonthKey, name: WorkStep, input?: WorkInput) {
      if (key.firmId === firmId && name === step && (input?.suffix ?? "") === suffix) await this.setClock(PAST_DEADLINE);
      return work.call(this, key, name, input);
    };
  });
}

export function monthlyClose() {
  const wf = (env as unknown as Record<string, Workflow | undefined>).MONTHLY_CLOSE;
  if (!wf) throw new Error("MONTHLY_CLOSE is not bound yet: the Workflow is built in step 19, after these tests");
  return wf;
}

const firms: MonthWorld[] = [];
/**
 * A month that a test started goes on working by itself. A test file that ends in the middle of that
 * work is reported as an error, so each month is first left to reach a wait or its end.
 */
afterAll(async () => {
  const atRest = async (key: MonthKey) => {
    for (let i = 0; i < 60; i++) {
      const state = (await coordinator(key.firmId).standIn("matter", [key]))?.state;
      if (state !== "started") return;
      const running = await monthlyClose().get(workflowIdFor(key)).then((w) => w.status()).then((w) => w.status === "running" || w.status === "queued", () => false);
      if (!running) return;
      await new Promise((done) => setTimeout(done, 50));
    }
  };
  await Promise.all(firms.flatMap((w) => [atRest(keyOf(w)), atRest(keyOf(w, CLIENT_2))]));
});

/** Loads a firm into its coordinator and returns the handles a test needs. */
export async function loaded(over: Partial<MonthWorld> = {}, shape: (w: MonthWorld) => MonthWorld = (w) => w) {
  const world = shape(monthWorld(over));
  const co = coordinator(world.firm.firmId);
  await co.setUp(world);
  firms.push(world);
  // Since the step 20 review, an expense needs a document we really received. These made-up receipts
  // stand for files that arrived by WhatsApp or Telegram for each client (fingerprints a..a and b..b).
  for (const c of world.firm.clients) for (const ch of ["a", "b"]) await co.shared(keyOf(world), "store", "saveDocument", [world.firm.firmId, c.clientId, { name: "receipt.png", mediaType: "image/png", sha256: ch.repeat(64) }]);
  return { world, co, key: keyOf(world) };
}

const hex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");

/** Signs a web event's body the way the sender would: HMAC-SHA256 of the exact bytes, in hex. */
/**
 * What a made-up reviewer writes for each open item before signing (step 26): every balance's code and the test firms'
 * holding accounts. The month keeps only the ones that are open; test/month/outcomes.test.ts tests the refusals.
 */
export const ANSWERED = {
  outcomes: Object.fromEntries([...Array.from({ length: 27 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`), "14100", "14900"].map((key) => [key, `Made-up outcome for ${key}: the client sends the paper by the 5th.`])),
};

export async function sign(body: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)));
}

export function exportArrived(key: MonthKey, eventId = `evt-${crypto.randomUUID()}`): ExportArrived {
  return { eventId, ...key, exportRef: `exports/${key.clientId}/${key.month}.csv` };
}

/** A web event as a request, signed with `secret` unless a signature is given (or withheld with null). */
export async function eventRequest(event: ExportArrived, secret: string, signature?: string | null): Promise<Request> {
  const body = JSON.stringify(event);
  const headers: Record<string, string> = { "content-type": "application/json" };
  const sig = signature === undefined ? await sign(body, secret) : signature;
  if (sig !== null) headers[SIGNATURE_HEADER] = sig;
  return new Request(`https://ledger-desk.test${EVENT_PATH}`, { method: "POST", headers, body });
}
