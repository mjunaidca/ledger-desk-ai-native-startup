// Step 46: a real coordinator object's storage with the desk in it, and a made-up clock, mailbox and control plane.
import { env, runInDurableObject } from "cloudflare:test";
import { NotDelivered } from "../../src/brief/brief";
import type { FirmRole } from "../../src/auth/roles";
import type { CompanyRole } from "../../src/operations/case";
import { definitionOf, type Registered } from "../../src/operations/contract";
import { type OperationsDesk, operationsDesk } from "../../src/operations/desk";
import { memoryControlPlane } from "../../src/platform/control-plane";
import type { Assignment, Decision } from "../../src/platform/types";
import { plants } from "./kit";

export const START = Date.parse("2026-12-24T09:00:00Z");
export const MIN = 60_000;
export const human = (userId: string, ...roles: FirmRole[]) => ({ userId, kind: "human", roles });
export const FOUNDER = human("u-founder", "owner");
export const HELPER = human("u-helper", "viewer");
export const EXPERT = human("u-expert", "reviewer");

export interface World { desk: OperationsDesk; again(): OperationsDesk; at(minutes: number): void; sent: string[]; mail: Partial<Record<CompanyRole, "refused" | "unknown" | "died">>; may: { now: Decision }; refusals: string[]; paused: Set<string>; resumed: string[] }
let n = 0;
export async function world(use: (w: World) => Promise<void>, workers: Registered[] = [plants()], start = START, reachable: CompanyRole[] = ["founder", "helper", "expert"]) {
  const stub = env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:desk-${n++}`));
  await runInDurableObject(stub, async (_o, state) => {
    let now = start;
    const sent: string[] = [];
    const mail: World["mail"] = {};
    const may: World["may"] = { now: { allow: true } };
    const refusals: string[] = [];
    const plane = memoryControlPlane(workers.map((w) => definitionOf(w.operation)));
    const paused = new Set<string>();
    const resumed: string[] = [];
    const given = new Map<string, Assignment>();
    const again = () => operationsDesk({
      sql: state.storage.sql, together: (f) => state.storage.transactionSync(f), now: () => now, workers, reachable, origin: "https://us.example",
      assign: (ask) => { const r = plane.assign("us", ask); if (r.ok) given.set(ask.id, r.assignment); return r; },
      assignment: (id) => given.get(id) ?? null,
      mayAct: (a) => (may.now.allow ? plane.mayRun(a, { firmId: "us" }) : may.now),
      pause: (worker) => (paused.has(worker) ? false : (paused.add(worker), plane.setState("us", worker, "suspended", "operation").allow)),
      goOn: (worker, by) => (resumed.push(`${worker} by ${by}`), paused.delete(worker), void plane.setState("us", worker, "active", "operation")),
      refused: (_a, action) => void refusals.push(action),
      async send(role, text) {
        if (mail[role] === "refused") throw new NotDelivered("no");
        // The object stopped before the message left, and nothing after this line ever runs.
        if (mail[role] === "died") return new Promise<void>(() => {});
        sent.push(`${role}: ${text}`);
        if (mail[role] === "unknown") throw new Error("lost");
      },
    });
    await use({ desk: again(), again, at: (m) => void (now = start + m * MIN), sent, mail, may, refusals, paused, resumed });
  });
}

// Assumed by Claude: the clock and the mailbox are stand-ins; Telegram itself is not called in any test.
