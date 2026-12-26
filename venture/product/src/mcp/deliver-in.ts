// Step 23: webhook delivery with this Worker's own bindings. Run by the queue consumer whenever a firm's month
// changes (the same "outbox-waiting" nudge), and by the scheduled run, so no tool call ever waits on a post.
import { connectRuleFrom, mayConnect } from "../auth/connect-rule";
import { type FirmRole, rolesOf } from "../auth/roles";
import { type RecordsConnection, recordsOver } from "../db/records-connection";
import { transitionsOver } from "./transitions";
import { deliverReady, READY_PAGE, type ReadyStore } from "../platform/webhook";
import { deliverHooks, type HookStore, webhooksOn } from "./webhooks";

type Hooks = { hookPut: HookStore["put"]; hookGet: HookStore["get"]; hookDrop: HookStore["drop"]; hookList: HookStore["list"]; hookAdvance: HookStore["advance"]; hookClaim: HookStore["claim"]; hookRelease: HookStore["release"] };
export const hooksOf = (co: unknown): HookStore => {
  const h = co as Hooks;
  return { put: (f, x) => h.hookPut(f, x), get: (f, id) => h.hookGet(f, id), drop: (f, id) => h.hookDrop(f, id), list: (f) => h.hookList(f), advance: (f, id, from, to) => h.hookAdvance(f, id, from, to), claim: (f, id, holder, now, until) => h.hookClaim(f, id, holder, now, until), release: (f, id, holder) => h.hookRelease(f, id, holder) };
};

/**
 * Step 39: an AI app's subscription outlives its connection, so before each post we ask again who the person is in the firm,
 * whom the owner lets connect, and which clients are theirs. One statement, so it is one moment: someone demoted meanwhile is
 * read either as before or as after, never half of each. Null: they may hear nothing more.
 */
export async function mayStillHear(sql: Pick<RecordsConnection, "tx">, firmId: string, userId: string): Promise<{ roles: FirmRole[]; clients: string[] } | null> {
  const [r] = await sql.tx<Array<Record<string, unknown>>>(firmId, (q) =>
    q(`SELECT m.roles, (SELECT c.roles FROM firm_connect_rules c WHERE c.firm_id = $1 ORDER BY c.seq DESC LIMIT 1) AS connect,
         ARRAY(SELECT a.client_id FROM door_assignments a WHERE a.firm_id = $1 AND a.user_id = $2) AS clients
       FROM door_members m WHERE m.firm_id = $1 AND m.user_id = $2 AND m.kind = 'human'`, [firmId, userId]));
  if (!r) return null;
  const roles = rolesOf(r.roles);
  return mayConnect(connectRuleFrom(r.connect), roles) ? { roles, clients: r.clients as string[] } : null;
}

export async function deliverHooksIn(env: Pick<Env, "COORDINATOR" | "RECORDS_DB" | "WEBHOOKS">, firmId: string): Promise<void> {
  if (!webhooksOn(env) || !env.RECORDS_DB) return;
  const sql = recordsOver(env.RECORDS_DB.connectionString);
  try {
    const r = await deliverHooks(firmId, {
      hooks: hooksOf(env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`))),
      fetch: (url, init) => fetch(url, init),
      now: () => Date.now(),
      transitions: (after) => transitionsOver(sql, firmId)(after, 200),
      person: (userId) => mayStillHear(sql, firmId, userId),
    });
    if (r.posted || r.failed || r.ended) console.log(JSON.stringify({ event: "webhooks", firm: firmId, ...r }));
    if (r.failed) throw new Error(`${r.failed} webhook deliveries failed; they are tried again.`);
    // Another round holds a subscription. Trying again later picks up anything that came too late for it.
    if (r.busy) throw new Error("Another delivery round is under way.");
  } finally {
    await sql.close();
  }
}

/** Step 29: the firm's own close.ready addresses, kept in its coordinator. */
type Ready = { readyPut: ReadyStore["put"]; readyList: ReadyStore["list"]; readyDrop: ReadyStore["drop"]; readyAdvance: ReadyStore["advance"]; hookClaim: ReadyStore["claim"]; hookRelease: ReadyStore["release"] };
export const readyHooksOf = (co: unknown): ReadyStore => {
  const h = co as Ready;
  return { put: (f, x) => h.readyPut(f, x), list: (f) => h.readyList(f), drop: (f, id) => h.readyDrop(f, id), advance: (f, id, from, to, sent) => h.readyAdvance(f, id, from, to, sent), claim: (f, id, holder, now, until) => h.hookClaim(f, id, holder, now, until), release: (f, id, holder) => h.hookRelease(f, id, holder) };
};
export async function deliverReadyIn(env: Pick<Env, "COORDINATOR" | "RECORDS_DB" | "WEBHOOKS">, firmId: string): Promise<void> {
  if (!webhooksOn(env) || !env.RECORDS_DB) return;
  const hooks = readyHooksOf(env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`)));
  if (!(await hooks.list(firmId)).length) return;
  const sql = recordsOver(env.RECORDS_DB.connectionString);
  try {
    const r = await deliverReady(firmId, { hooks, fetch: (url, init) => fetch(url, init), now: () => Date.now(), transitions: (after) => transitionsOver(sql, firmId)(after, READY_PAGE) });
    if (r.posted || r.failed) console.log(JSON.stringify({ event: "close_ready", firm: firmId, ...r }));
    if (r.failed) throw new Error(`${r.failed} close.ready messages were not taken; they are tried again.`);
    if (r.busy) throw new Error("Another delivery round is under way.");
  } finally {
    await sql.close();
  }
}

// Assumed by Claude:
// - A delivery that fails throws, so the queue tries the message again; the position only moves past accepted posts.
