// Step 46: stand-ins for what our two workers look at: the store of support messages and the firms' months. All made up.
import type { MonthsDeps, Stuck } from "../../src/operations/late-months";
import { contactKey } from "../../src/support/contact";
import { monthJobId } from "../../src/usage/usage";

export const FILE = (severity: number, about: string) => JSON.stringify({ next: "act", action: "file_message", details: { severity, about } });
export const HAND_OVER = (name: string) => JSON.stringify({ next: "hand_over", case: name });

export function mailbox() {
  const kept = new Map<string, string>();
  const raw = (day: string, text: string) => {
    let n = 1;
    while (kept.has(contactKey(day, n))) n++;
    kept.set(contactKey(day, n), text);
    return `${day}/${String(n).padStart(2, "0")}`;
  };
  return {
    down: false,
    raw,
    put: (day: string, message: string, at: number, who: { reply?: string; firm?: string } = {}) => raw(day, JSON.stringify({ at: new Date(at).toISOString(), reply: "someone@example.test", firm: "", ...who, message })),
    get bucket() {
      return { get: async (key: string) => { if (this.down) throw new Error("the store is down"); const t = kept.get(key); return t === undefined ? null : { json: async () => JSON.parse(t) as unknown }; } } as unknown as Pick<R2Bucket, "get">;
    },
  };
}

/** A made-up private store, as far as our checks use one: a key can be written only once when that is asked. */
export function store(kept = new Map<string, string>()) {
  const it = {
    kept, down: false,
    get: async (key: string) => { if (it.down) throw new Error("the store is down"); const t = kept.get(key); return t === undefined ? null : { text: async () => t, json: async () => JSON.parse(t) as unknown }; },
    delete: async (key: string) => { if (it.down) throw new Error("the store is down"); kept.delete(key); },
    put: async (key: string, text: string, o?: { onlyIf?: Headers }) => { if (it.down) throw new Error("the store is down"); if (o?.onlyIf?.get("if-none-match") === "*" && kept.has(key)) return null; kept.set(key, text); return { key }; },
  };
  return it;
}

export interface MadeUpMonth { firmId: string; clientId: string; state: string; movedAt: number; reason?: string }
export function months(list: MadeUpMonth[], now: () => number) {
  const look = { down: false };
  const stuck: MonthsDeps["stuck"] = async (firmId, says) => Promise.all(list.filter((m) => m.firmId === firmId && ["outcome_unknown", "stopped", "starting", "started"].includes(m.state)).map(async (m) => {
    const say = m.state === "stopped" ? says.findIndex((x) => m.reason?.startsWith(x)) : -1;
    return { job: await monthJobId({ firmId, clientId: m.clientId, month: "2026-11" }), state: m.state as Stuck["state"], movedAt: m.movedAt, say: say < 0 ? null : say };
  }));
  return { look, deps: { now, stuck, firmIds: async () => { if (look.down) throw new Error("the database is down"); return [...new Set(list.map((m) => m.firmId))]; } } satisfies MonthsDeps };
}

// Assumed by Claude: the store fills a day's places in order, as src/support/contact.ts does.
