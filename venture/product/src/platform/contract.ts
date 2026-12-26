// Step 29: the role contract, checked in code before every tool runs and before a month's Workflow starts. The
// assignment is built by our code; the model's arguments are only what it asks for, never who or where it is.
import type { Assignment, Decision, WorkerDefinition } from "./types";

export interface Action {
  kind: "tool" | "process";
  name: string;
  clientId?: string;
  month?: string;
}
const no = (reason: string): Decision => ({ allow: false, reason });

export function authorize(a: Assignment, d: WorkerDefinition, action: Action): Decision {
  if (d.worker !== a.worker || d.version !== a.version) return no("this work was given to another worker or version");
  const keys = d.places[a.place];
  if (!keys) return no("this worker does not do this kind of work");
  const list = action.kind === "tool" ? keys.tools : keys.processes;
  if (!list.includes(action.name)) return no(a.place === "operation" ? `${action.name} is not in this worker's contract` : a.place === "month" ? `${action.name} is not open to the worker when it works alone in a month` : `${action.name} is not open to the worker in a chat`);
  // Alone in a month there is nobody to ask, so the client and month must be the ones it was started for.
  if (a.place === "month") {
    if (action.clientId !== undefined && action.clientId !== a.clientId) return no("this work is about another client");
    if (action.month !== undefined && action.month !== a.month) return no("this work is about another month");
  }
  return { allow: true };
}

// Assumed by Claude: this comes on top of the person's role (src/auth/roles.ts) and the door's own checks. It never
// allows anything they refuse.
