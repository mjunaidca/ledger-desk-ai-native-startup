// Step 29: the control plane. It knows each worker's state in each firm, gives out work, and says whose cost it is.
// One set of rules over a small store: in memory for tests, in the firm's coordinator for real (coordinator-store.ts).
// The firm always comes from our own code (the session, or the coordinator's name), never from what was sent.
import type { Assignment, Decision, Lifecycle, Place, WorkerDefinition } from "./types";

export interface UsageCharge {
  firmId: string;
  worker: string;
  correlationId: string;
  model: string;
  costMicros: string;
}
export interface PlaneStore {
  /** The state of a worker in a firm, or of one of its places. Active when nothing was ever set. */
  state(firmId: string, worker: string, place: Place | null): Lifecycle;
  setState(firmId: string, worker: string, place: Place | null, state: Lifecycle): void;
  assignment(firmId: string, id: string): Assignment | null;
  /** Keeps the first: false when this firm already has this ID. */
  keep(a: Assignment): boolean;
}
export interface AssignAsk {
  id: string;
  worker: string;
  place: Place;
  clientId: string | null;
  month: string | null;
  /** The job's own ID when it has one (src/usage/usage.ts). */
  correlationId?: string;
}
const no = (reason: string) => ({ allow: false as const, reason });

export function controlPlane(store: PlaneStore, definitions: readonly WorkerDefinition[]) {
  const stopped = (firmId: string, worker: string, place: Place): string | null => {
    for (const [state, what] of [[store.state(firmId, worker, null), "worker"], [store.state(firmId, worker, place), { month: "worker's month work", chat: "worker's chat", operation: "worker's own work" }[place]]] as const) {
      if (state !== "active") return `the ${what} is ${state} for this firm`;
    }
    return null;
  };
  return {
    setState(firmId: string, worker: string, state: Lifecycle, place: Place | null = null): Decision {
      if (!definitions.some((d) => d.worker === worker)) return no("there is no such worker");
      if (store.state(firmId, worker, place) === "retired" && state !== "retired") return no("retired is final");
      store.setState(firmId, worker, place, state);
      return { allow: true };
    },
    assign(firmId: string, ask: AssignAsk): { ok: true; assignment: Assignment } | { ok: false; reason: string } {
      const known = store.assignment(firmId, ask.id);
      if (known) {
        const same = known.worker === ask.worker && known.place === ask.place && known.clientId === ask.clientId && known.month === ask.month;
        return same ? { ok: true, assignment: known } : { ok: false, reason: "this ID was already given to other work" };
      }
      const version = definitions.filter((d) => d.worker === ask.worker).at(-1)?.version;
      if (version === undefined) return { ok: false, reason: "there is no such worker" };
      const why = stopped(firmId, ask.worker, ask.place);
      if (why) return { ok: false, reason: why };
      const assignment: Assignment = { id: ask.id, firmId, worker: ask.worker, version, place: ask.place, clientId: ask.clientId, month: ask.month, correlationId: ask.correlationId ?? crypto.randomUUID() };
      store.keep(assignment);
      return { ok: true, assignment };
    },
    /** Asked again before each action, so a worker suspended in the middle stops at its next one. */
    mayRun(a: Assignment, instance: { firmId: string }): Decision {
      if (a.firmId !== instance.firmId) return no("this work belongs to another firm");
      const why = stopped(a.firmId, a.worker, a.place);
      return why ? no(why) : { allow: true };
    },
    /** Whether a cost may be written against this work: only its own firm, worker and correlation ID. */
    mayCharge(a: Assignment, c: UsageCharge): Decision {
      return c.firmId === a.firmId && c.worker === a.worker && c.correlationId === a.correlationId ? { allow: true } : no("this cost belongs to other work");
    },
  };
}
export type ControlPlane = ReturnType<typeof controlPlane>;

/** The same rules with a store in memory, for tests. */
export function memoryControlPlane(definitions: readonly WorkerDefinition[]) {
  const states = new Map<string, Lifecycle>();
  const made = new Map<string, Assignment>();
  const charges: UsageCharge[] = [];
  const at = (...p: (string | null)[]) => JSON.stringify(p);
  const plane = controlPlane({
    state: (f, w, p) => states.get(at(f, w, p)) ?? "active",
    setState: (f, w, p, s) => void states.set(at(f, w, p), s),
    assignment: (f, id) => made.get(at(f, id)) ?? null,
    keep: (a) => (made.has(at(a.firmId, a.id)) ? false : (made.set(at(a.firmId, a.id), a), true)),
  }, definitions);
  return {
    ...plane,
    charge(a: Assignment, c: UsageCharge): Decision {
      const d = plane.mayCharge(a, c);
      if (d.allow) charges.push(c);
      return d;
    },
    assignments: () => [...made.values()],
    charges: () => charges,
  };
}

// Assumed by Claude:
// - Work already given may be asked for again (a retry) while the worker is suspended: it gets the same assignment back, and
//   mayRun is what stops it.
// - Suspending a place leaves the other place working (the founder's A2: months can be paused while chats go on).
