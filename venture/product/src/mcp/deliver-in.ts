// Step 23: webhook delivery with this Worker's own bindings. Run by the queue consumer whenever a firm's month
// changes (the same "outbox-waiting" nudge), and by the scheduled run, so no tool call ever waits on a post.
import { recordsOver } from "../db/records-connection";
import { postgresStore } from "../dsor/records/postgres-store";
import { transitionsOver } from "./transitions";
import { deliverHooks, type HookStore } from "./webhooks";

type Hooks = { hookPut: HookStore["put"]; hookGet: HookStore["get"]; hookDrop: HookStore["drop"]; hookList: HookStore["list"]; hookAdvance: HookStore["advance"]; hookClaim: HookStore["claim"]; hookRelease: HookStore["release"] };
export const hooksOf = (co: unknown): HookStore => {
  const h = co as Hooks;
  return { put: (f, x) => h.hookPut(f, x), get: (f, id) => h.hookGet(f, id), drop: (f, id) => h.hookDrop(f, id), list: (f) => h.hookList(f), advance: (f, id, from, to) => h.hookAdvance(f, id, from, to), claim: (f, id, holder, now, until) => h.hookClaim(f, id, holder, now, until), release: (f, id, holder) => h.hookRelease(f, id, holder) };
};

export async function deliverHooksIn(env: Pick<Env, "COORDINATOR" | "RECORDS_DB">, firmId: string): Promise<void> {
  if (!env.RECORDS_DB) return;
  const sql = recordsOver(env.RECORDS_DB.connectionString);
  try {
    const store = postgresStore(sql);
    const r = await deliverHooks(firmId, {
      hooks: hooksOf(env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`))),
      fetch: (url, init) => fetch(url, init),
      now: () => Date.now(),
      transitions: (after) => transitionsOver(sql, firmId)(after, 200),
      person: async (userId) => {
        const m = await store.member(firmId, userId);
        if (!m || m.kind !== "human") return null;
        const rows = await sql.tx(firmId, (q) => q("SELECT client_id FROM door_assignments WHERE firm_id = $1 AND user_id = $2", [firmId, userId]));
        return { roles: m.roles, clients: rows.map((x) => String(x.client_id)) };
      },
    });
    if (r.posted || r.failed || r.ended) console.log(JSON.stringify({ event: "webhooks", firm: firmId, ...r }));
    if (r.failed) throw new Error(`${r.failed} webhook deliveries failed; they are tried again.`);
    // Another round holds a subscription. Trying again later picks up anything that came too late for it.
    if (r.busy) throw new Error("Another delivery round is under way.");
  } finally {
    await sql.close();
  }
}

// Assumed by Claude:
// - A delivery that fails throws, so the queue tries the message again; the position only moves past accepted posts.
