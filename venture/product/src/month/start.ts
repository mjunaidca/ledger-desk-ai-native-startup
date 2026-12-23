// Starting one client's month, so that it starts once. Four things can go wrong on the way: two
// starts at the same moment, a crash between any two steps, a second start long afterwards, and an
// engine that cannot be reached. The lock answers the first, the case file's row the rest.
import { mayBill } from "../billing/in-worker";
import { recordsOver } from "../db/records-connection";
import { postgresCaseFile } from "../ssor/postgres-case-file";
import type { CaseFile, MonthKey, StartDeps, StartResult } from "./contract";
import { workflowIdFor } from "./ids";
import { nudgeOutbox } from "./outbox";
import { monthJobId } from "../usage/usage";
import { may } from "../auth/roles";
import type { DoorStore } from "../dsor/store";
import type { Caller } from "../dsor/types";

export { workflowIdFor };

/**
 * Creates the Workflow, or finds that this ID has one. Cloudflare says so only in the error's text
 * (developers.cloudflare.com/workflows/build/workers-api/, read 13 December 2026): anything else is
 * a real failure and goes to the caller.
 */
export async function createOnce<P>(workflow: Pick<Workflow<P>, "create">, id: string, params: P): Promise<{ created: boolean }> {
  try {
    await workflow.create({ id, params });
    return { created: true };
  } catch (e) {
    if (e instanceof Error && e.message.includes("(instance.already_exists)")) return { created: false };
    throw e;
  }
}

export async function startMonth(deps: StartDeps, key: MonthKey): Promise<StartResult> {
  const workflowId = workflowIdFor(key);
  const may = await deps.mayStart();
  if (!may.ok) return { started: false, reason: may.reason };

  // A new holder for every call: two starts from the same person are still two starts.
  const holder = crypto.randomUUID();
  if (!(await deps.lock(key, holder)).granted) return { started: false, reason: "locked" };
  try {
    const { matter } = await deps.caseFile.openMatter(key, deps.now().toISOString());
    // Only a month whose Workflow was never confirmed may be started again, whatever the engine remembers.
    if (matter.state !== "starting") return { started: false, reason: "already_started", workflowId };
    if (deps.by) await deps.caseFile.append(key.firmId, { matterId: matter.id, kind: "episode", source: "door", occurredAt: deps.now().toISOString(), idempotencyKey: `started-by:${deps.by}`, body: { action: "started-by", by: deps.by } });
    // Here the Workflow may exist already: an earlier start died before the next line. Its ID finds it.
    await deps.createWorkflow(workflowId, key);
    await deps.caseFile.setState(key, "started", deps.now().toISOString(), "starting");
    return { started: true, workflowId };
  } finally {
    // The month is decided by now. A lock that cannot be given back runs out by itself.
    await deps.unlock?.(key, holder).catch(() => undefined);
  }
}

/**
 * Every start of a month by a person (the chat, a button, /api/v1) goes through here (step 20, C+).
 * The role table and the person's assignment are read from our own records on this call; the firm is
 * the caller's own, which the tenant module took from the session. A scheduled start is the system's
 * and does not come this way.
 */
export async function startMonthAs(
  deps: { store: Pick<DoorStore, "member" | "assigned"> & Partial<Pick<DoorStore, "client" | "sourceConfirmed">>; start: (key: MonthKey, by: string) => Promise<StartResult> },
  caller: Caller,
  clientId: string,
  month: string,
): Promise<StartResult | { started: false; reason: "not_allowed" | "source_not_confirmed" }> {
  const no = { started: false as const, reason: "not_allowed" as const };
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return no;
  const member = await deps.store.member(caller.firmId, caller.userId);
  if (!member || !may(member.roles, "workflow_start")) return no;
  if (!(await deps.store.assigned(caller.firmId, caller.userId, clientId))) return no;
  // Step 26: a month brought in by a package starts only once the reviewer has confirmed that package as the
  // client's books. Until then every figure in it is reported, and nothing built on it could be signed.
  const imported = deps.store.client ? (await deps.store.client(caller.firmId, clientId))?.import : undefined;
  if (imported && imported.month === month && !(await deps.store.sourceConfirmed?.(caller.firmId, clientId, month, imported.fingerprint))) {
    return { started: false, reason: "source_not_confirmed" };
  }
  return deps.start({ firmId: caller.firmId, clientId, month }, caller.userId);
}

/** The same start with this Worker's own bindings: the firm's coordinator, its case file and the Workflow. */
export async function startMonthIn(env: Pick<Env, "COORDINATOR" | "MONTHLY_CLOSE" | "RECORDS_DB" | "MONTH_EVENTS" | "BILLING" | "STRIPE_SECRET_KEY">, key: MonthKey, by?: string): Promise<StartResult> {
  const workflow = env.MONTHLY_CLOSE;
  if (!workflow) throw new Error("MONTHLY_CLOSE is not bound, so no month can be started.");
  const co = env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${key.firmId}`));
  const sql = env.RECORDS_DB ? recordsOver(env.RECORDS_DB.connectionString) : undefined;
  const caseFile: StartDeps["caseFile"] = sql
    ? postgresCaseFile(sql)
    : {
        openMatter: (...a) => co.standIn("openMatter", a) as ReturnType<CaseFile["openMatter"]>,
        matter: (...a) => co.standIn("matter", a) as ReturnType<CaseFile["matter"]>,
        setState: async (...a) => void (await co.standIn("setState", a)),
        append: (...a) => co.standIn("append", a) as unknown as ReturnType<CaseFile["append"]>,
      };
  try {
    const result = await startMonth(
      {
        // Step 37: the firm's own switches first, then whether it has paid.
        mayStart: async () => {
          const may = await co.mayStartMonth();
          return may.ok ? mayBill(env, sql, key) : may;
        },
        lock: (k, holder) => co.acquire(k.clientId, k.month, holder),
        unlock: (k, holder) => co.release(k.clientId, k.month, holder),
        caseFile,
        createWorkflow: (id, k) => createOnce(workflow, id, k),
        now: () => new Date(),
        ...(by ? { by } : {}),
      },
      key,
    );
    if (result.started) await nudgeOutbox(env, key.firmId, await monthJobId(key));
    return result;
  } finally {
    await sql?.close();
  }
}

// Assumed by Claude (step 25): the nudge after a start carries the started month's job ID.
