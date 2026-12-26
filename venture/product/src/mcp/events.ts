// Step 23: Events. A month that comes to wait for a person is told to that person's AI app, by poll (any app that
// knows Events) or by webhook (ChatGPT, the only delivery it supports on 16 December 2026, per the client matrix).
//
// What is told comes from the case file's own transitions (matter_transitions): each is written in the same
// transaction as the change it records, so nothing is told that did not happen, and nothing that happened is lost.
// An event carries IDs and one fixed sentence, never a figure, a name or a document's words: the app fetches the
// rest with tools, under the person's own sign-in.
// Read 16 December 2026: github.com/modelcontextprotocol/ext-events, specification/beta/events/events.mdx.
import { z } from "zod";
import type { FirmRole } from "../auth/roles";
import type { MatterState } from "../month/contract";

export interface Transition {
  workflowId: string;
  clientId: string;
  month: string;
  step: number;
  toState: MatterState;
  /** ISO time of the change. */
  at: string;
  /** The matter's own ID, for the cursor's order. */
  matterId: string;
}

export const EVENT_NAMES = ["close.ready_to_approve", "close.waiting_for_you"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

/** Which change says what. A state not listed here tells nobody: the task's status already shows it. */
const TOLD: Record<EventName, { states: MatterState[]; roles: readonly FirmRole[]; say: Partial<Record<MatterState, string>> }> = {
  "close.ready_to_approve": {
    states: ["waiting_approval", "waiting_signature"],
    roles: ["reviewer"],
    say: {
      waiting_approval: "A month's entries wait for the reviewer's approval on Ledger Desk's page.",
      waiting_signature: "A month's workpapers wait for the reviewer's signature on Ledger Desk's page.",
    },
  },
  "close.waiting_for_you": {
    states: ["stopped", "outcome_unknown", "expired", "rejected"],
    roles: ["reviewer", "preparer"],
    say: {
      stopped: "A month stopped and waits for a person at the firm to look at it.",
      outcome_unknown: "A month cannot tell whether an entry reached the books. A person should look; nothing is sent again.",
      expired: "A month ended because a decision did not come before its link ran out.",
      rejected: "A month's entries were rejected, so nothing was posted.",
    },
  },
};

export const statesOf = (name: EventName) => TOLD[name].states;
/** Step 24 (founder's decision, 18 December 2026): roles are a list; a person hears an event when any of their roles does. */
export const mayHear = (name: EventName, roles: readonly FirmRole[]) => roles.some((r) => TOLD[name].roles.includes(r));

const Args = z.strictObject({ clientId: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/).optional() });
export type EventArgs = z.infer<typeof Args>;
export const parseArgs = (a: unknown) => Args.safeParse(a ?? {});

const payloadSchema = {
  type: "object",
  properties: {
    taskId: { type: "string", description: "The month's handle: ask get_job_status or tasks/get with it" },
    clientId: { type: "string" },
    month: { type: "string" },
    state: { type: "string" },
    summary: { type: "string", description: "One fixed sentence. Fetch figures and items with what_needs_me." },
  },
  required: ["taskId", "clientId", "month", "state", "summary"],
};

/** events/list for one person's roles: only the events this person may hear. A webhook is named only while webhooks are on. */
export function eventList(roles: readonly FirmRole[], webhooks: boolean) {
  return EVENT_NAMES.filter((n) => mayHear(n, roles)).map((name) => ({
    name,
    title: name === "close.ready_to_approve" ? "A month waits for the reviewer" : "A month waits for a person",
    description:
      name === "close.ready_to_approve"
        ? "Fires when one of your clients' months waits for the reviewer to approve its entries or sign its workpapers. The decision is taken on Ledger Desk's page, never in the chat."
        : "Fires when one of your clients' months stops, cannot tell whether an entry reached the books, expires or is rejected.",
    delivery: webhooks ? ["poll", "webhook"] : ["poll"],
    inputSchema: { type: "object", properties: { clientId: { type: "string", description: "Only this client's months. Leave out for all of yours." } }, additionalProperties: false },
    payloadSchema,
  }));
}

/** One occurrence. Its ID is the month's handle and the step, so the same change is the same event however it arrives. */
export function occurrence(name: EventName, t: Transition) {
  return {
    eventId: `${t.workflowId}-${t.step}`,
    name,
    timestamp: t.at,
    data: { taskId: t.workflowId, clientId: t.clientId, month: t.month, state: t.toState, summary: TOLD[name].say[t.toState] ?? "A month changed." },
  };
}

// The cursor is a position in the firm's transitions: the time, the matter and the step, in that order.
// It is only a position. Whatever it says, the reader sees only its own firm's rows and its own clients.
export interface Position {
  at: string;
  matterId: string;
  step: number;
}
export const encodeCursor = (p: Position) => btoa(JSON.stringify([p.at, p.matterId, p.step])).replace(/=+$/, "");
export function decodeCursor(c: unknown): Position | null | "bad" {
  if (c === null || c === undefined) return null;
  if (typeof c !== "string" || c.length > 400) return "bad";
  try {
    const [at, matterId, step] = JSON.parse(atob(c)) as unknown[];
    if (typeof at !== "string" || Number.isNaN(Date.parse(at)) || typeof matterId !== "string" || !Number.isInteger(step)) return "bad";
    return { at, matterId, step: step as number };
  } catch {
    return "bad";
  }
}
export const positionOf = (t: Transition): Position => ({ at: t.at, matterId: t.matterId, step: t.step });

/**
 * Cursors a poll hands out are sealed (AES-GCM, a key derived from the link secret). A poll's cursor points at the
 * last row of the firm it read past, which may be another client's month: plain, it would name a client the reader
 * is not assigned to. A webhook's cursor is the reader's own event, so it stays plain, and either kind is accepted.
 */
export function cursors(secret: string) {
  const enc = new TextEncoder();
  const key = (async () => {
    const mac = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const raw = await crypto.subtle.sign("HMAC", mac, enc.encode("ledger-desk/step-23/cursor"));
    return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
  })();
  const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (ch) => ch.charCodeAt(0));
  return {
    async seal(p: Position): Promise<string> {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key, enc.encode(JSON.stringify([p.at, p.matterId, p.step]))));
      return `s.${b64(iv)}.${b64(ct)}`;
    },
    async open(c: unknown): Promise<Position | null | "bad"> {
      if (typeof c !== "string" || !c.startsWith("s.")) return decodeCursor(c);
      try {
        const [, iv, ct] = c.split(".");
        const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv!) }, await key, unb64(ct!));
        return decodeCursor(btoa(new TextDecoder().decode(plain)));
      } catch {
        return "bad";
      }
    },
  };
}

/** The transitions a person may hear about under one subscription: their roles, their clients, the arguments. */
export function forPerson(name: EventName, roles: readonly FirmRole[], mine: readonly string[], args: EventArgs, rows: Transition[]) {
  if (!mayHear(name, roles)) return [];
  const states = new Set(statesOf(name));
  return rows.filter((t) => states.has(t.toState) && mine.includes(t.clientId) && (!args.clientId || t.clientId === args.clientId));
}

// Assumed by Claude:
// - The two event names are the README's example for Ledger Desk. Which moments a customer hears about is the
//   founder's call; finishing is left out because the task's status already says it, and a started month is the
//   person's own act.
// - A preparer does not hear close.ready_to_approve: only a reviewer can act on it.
// - A client ID in an event is the firm's own ID for its client, not a client's data: the step's rule is "IDs and a
//   short summary, never record contents".
