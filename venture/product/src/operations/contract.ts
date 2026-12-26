// Step 46: the role contract of a worker that does our own company's work. It says what the worker may do alone, what
// it must ask first, what it hands over, to whom (by role) and how fast. A worker's answer only asks: this file decides,
// and anything that is not in the contract goes to a person.
import { z } from "zod";
import { CAN, type FirmRole } from "../auth/roles";
import type { WorkerDefinition } from "../platform/types";
import type { CompanyRole, Details, NextRole } from "./case";

/** The role each person of a contract holds in our own firm on the platform. */
export const COMPANY_ROLES = { founder: "owner", helper: "viewer", expert: "reviewer" } as const satisfies Record<CompanyRole, FirmRole>;

/** Which person hears first, how long they have to answer, and who is next. */
export interface Path {
  to: CompanyRole;
  minutes: number;
  then: NextRole;
}
export interface Operation {
  worker: string;
  version: number;
  /** Its job, in words a person reads in a message. */
  job: string;
  /** The model requests of one item may hold this many tokens. */
  contextTokens: number;
  /** Actions it may do with nobody asked. */
  alone: readonly string[];
  /** Actions it may only propose. Each is done once, exactly as shown, after the named role says yes. */
  asks: Readonly<Record<string, Path>>;
  /** Situations it hands to a person, with no action of its own. */
  cases: Readonly<Record<string, Path>>;
  /** Those of `cases` that may never be only on the page, however many come at once. */
  urgent?: readonly string[];
  /** The daily line asks a person to read each thing this worker did alone, because a model's opinion decided it. */
  readBack?: true;
  /** Everything else: an action outside this contract, an answer that can't be read, a failure, an unknown outcome. */
  otherwise: Path;
}
/** The code behind one action. `key` is the same every time this exact action is tried. */
export interface Act {
  details: z.ZodType<Details>;
  run(details: Details, key: string): Promise<void>;
}
/** Thrown by an action when it is certain that nothing was done. Any other error means nobody knows. */
export class NotDone extends Error {}
/** Thrown when it is certain that no model took a question, so asking again can't pay for it twice. */
export class NotAsked extends Error {}
/** Thrown by a look when work was found that nobody could be told about, so that the look never counts as a good one. */
export class NoCase extends Error {
  override name = "NoCase";
  constructor(many: number) { super(`${many} found, and no case could be opened: there is no address for the person.`); }
}

export interface Registered {
  operation: Operation;
  acts: Readonly<Record<string, Act>>;
}

const NAME = /^[a-z][a-z0-9_]{0,39}$/;
/** Reasons this file and the desk give by themselves; a contract may not use them as names. */
export const OWN_REASONS = ["outside_contract", "unreadable_answer", "wrong_details", "failed", "unknown_outcome", "worker_off"] as const;
const A_WEEK = 7 * 24 * 60;

/** What is wrong with a contract. With anything on this list the worker takes no work. */
export function faultsOf({ operation: o, acts }: Registered, reachable: readonly CompanyRole[]): string[] {
  const faults: string[] = [];
  const asked = Object.keys(o.asks);
  const actions = [...o.alone, ...asked];
  const names = [...actions, ...Object.keys(o.cases)];
  if (!NAME.test(o.worker) || o.worker === "close") faults.push(`"${o.worker}" can't be the name of a worker of our own`);
  for (const n of names) if (!NAME.test(n) || (OWN_REASONS as readonly string[]).includes(n)) faults.push(`"${n}" is not a name a contract may use`);
  for (const n of new Set(names.filter((x, i) => names.indexOf(x) !== i))) faults.push(`"${n}" is in the contract twice`);
  // A customer's books and months are behind these names. Our own workers never get one.
  for (const n of actions) if (n in CAN) faults.push(`"${n}" is a key to a customer's work`);
  for (const n of actions) if (!Object.hasOwn(acts, n)) faults.push(`no code does "${n}"`);
  for (const n of o.urgent ?? []) if (!Object.hasOwn(o.cases, n)) faults.push(`"${n}" is urgent but not a case of the contract`);
  for (const [name, p] of [...Object.entries(o.asks), ...Object.entries(o.cases), ["otherwise", o.otherwise] as const]) {
    if (!Object.hasOwn(COMPANY_ROLES, p.to)) faults.push(`"${name}" does not go to a person first`);
    if (p.to === p.then) faults.push(`"${name}" goes to the ${p.to} twice`);
    if (!Number.isInteger(p.minutes) || p.minutes < 1 || p.minutes > A_WEEK) faults.push(`"${name}" has no usable time`);
    for (const r of new Set([p.to, p.then])) if (r !== "assistant" && !reachable.includes(r)) faults.push(`"${name}" goes to the ${r}, and there is no address for that role`);
  }
  return faults;
}

/** The same contract as the control plane knows it: keys for our own work, and none in a chat or a month. */
export function definitionOf(o: Operation): WorkerDefinition {
  const none = { tools: [], processes: [], contextTokens: 0 };
  return { worker: o.worker, version: o.version, places: { chat: none, month: none, operation: { tools: [...o.alone, ...Object.keys(o.asks)], processes: [], contextTokens: o.contextTokens } } };
}

const Answer = z.discriminatedUnion("next", [
  z.strictObject({ next: z.literal("act"), action: z.string().max(40), details: z.record(z.string().max(40), z.union([z.string().max(200), z.number(), z.boolean()])) }),
  z.strictObject({ next: z.literal("hand_over"), case: z.string().max(40) }),
]);

export type Ruling =
  | { kind: "do"; action: string; details: Details }
  | { kind: "ask"; action: string; details: Details; path: Path }
  | { kind: "hand_over"; reason: string; path: Path };

/** What happens with one answer of the worker, exactly as it came back from the model. */
export function rule({ operation: o, acts }: Registered, raw: string): Ruling {
  const over = (reason: (typeof OWN_REASONS)[number]): Ruling => ({ kind: "hand_over", reason, path: o.otherwise });
  let said: z.infer<typeof Answer>;
  try {
    said = Answer.parse(JSON.parse(raw));
  } catch {
    return over("unreadable_answer");
  }
  if (said.next === "hand_over") return Object.hasOwn(o.cases, said.case) ? { kind: "hand_over", reason: said.case, path: o.cases[said.case]! } : over("outside_contract");
  const { action } = said;
  const alone = o.alone.includes(action);
  if (!alone && !Object.hasOwn(o.asks, action)) return over("outside_contract");
  const details = acts[action]!.details.safeParse(said.details);
  if (!details.success) return over("wrong_details");
  return alone ? { kind: "do", action, details: details.data } : { kind: "ask", action, details: details.data, path: o.asks[action]! };
}

// Assumed by Claude:
// - The helper is a viewer of our own firm (the least a member can be) and the expert a reviewer. The founder may choose others.
// - The founder chose an AI as the second person (25 December 2026). It has no role on the platform, so it can never answer a case:
//   it reminds and it pauses. Every case then waits for one person, and no contract hides that.
