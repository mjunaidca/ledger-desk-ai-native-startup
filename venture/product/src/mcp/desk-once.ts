// One question to the firm's coordinator for each month in a request, not six to nine (26 December 2026). The coordinator is
// one object in one place, and that place can be far from the database and from us: a firm's object stays where it was
// first made. A board asked it for each link, page, mark and brief in turn. Here a tool that only reads asks once for the
// links, the pages and the marks, when the first of them is needed, so after the same checks as before. The brief comes from
// the case file over the request's own database connection (Connection.brief), and is not asked of the coordinator at all.
import type { MonthDesk } from "../month/for-person";
import type { MonthKey, MonthPages } from "../month/contract";
import type { Connection } from "./server";

/** What one request asked of the coordinator, for its log line. Never what was answered. */
export interface DeskCost { calls: number; ms: number; slowest: number }

/**
 * The same connection, for one request that only reads. Answers are kept for this request and this person alone: the
 * map lives in this call, and its key names the client and the month. A failed question is not kept.
 */
export function deskOnce(c: Connection, cost: DeskCost = { calls: 0, ms: 0, slowest: 0 }): Connection {
  if (c.deskIsOnce) return c;
  const pages = new Map<string, Promise<MonthPages>>();
  const timed = async <T>(ask: () => Promise<T>): Promise<T> => {
    const from = Date.now();
    try {
      return await ask();
    } finally {
      const ms = Date.now() - from;
      cost.calls += 1;
      cost.ms += ms;
      cost.slowest = Math.max(cost.slowest, ms);
    }
  };
  /** The month's pages for the signed-in person, or null where the desk cannot give them together. `after`: not the ones kept then. */
  const together = (clientId: string, month: string, after?: Promise<MonthPages>): Promise<MonthPages> | null => {
    const { desk, about } = c.desk(clientId, month);
    if (!desk.monthPages) return null;
    const at = JSON.stringify([clientId, month]);
    const kept = pages.get(at);
    if (kept && kept !== after) return kept;
    const asked = timed(() => desk.monthPages!(about, c.person.userId));
    pages.set(at, asked);
    asked.catch(() => { if (pages.get(at) === asked) pages.delete(at); });
    return asked;
  };
  const { drafts } = c;
  return {
    ...c,
    deskIsOnce: true,
    // Kept answers were given before the month's state was read. A month that waits for a person is told from pages asked
    // after it, or somebody who has just approved would be asked to approve (Codex, 26 December 2026).
    async pagesNow(clientId, month) {
      return together(clientId, month, pages.get(JSON.stringify([clientId, month])));
    },
    desk(clientId, month) {
      const { desk, about } = c.desk(clientId, month);
      const mine = (key: MonthKey) => (key.firmId === about.firmId && key.clientId === clientId && key.month === month ? together(clientId, month) : null);
      const once: MonthDesk = {
        openLink: async (key, id) => { const p = await mine(key); return p ? (id ? (p.byEntry[id] ?? null) : p.batch) : timed(() => desk.openLink(key, id)); },
        openPages: async (key) => (await mine(key))?.open ?? timed(() => desk.openPages(key)),
        ...(desk.decidedPages ? { decidedPages: async (key: MonthKey) => (await mine(key))?.decided ?? timed(() => desk.decidedPages!(key)) } : {}),
        brief: (key) => timed(() => desk.brief(key)),
        takesEntries: (key) => desk.takesEntries(key),
        entryArrived: (key, id, cause) => desk.entryArrived(key, id, cause),
      };
      return { desk: once, about };
    },
    ...(drafts ? { drafts: {
      get: async (firmId: string, userId: string, clientId: string, month: string) => {
        const p = firmId === c.person.firmId && userId === c.person.userId ? await together(clientId, month) : null;
        return p ? p.marks : timed(() => drafts.get(firmId, userId, clientId, month));
      },
      change: drafts.change.bind(drafts),
    } } : {}),
  };
}

// Assumed by Claude:
// - One more question for each month that waits for a person is worth its time on the board; the log line counts it.
// - Links, pages and marks as they stood at one moment are as good as the same ones asked a second apart, as before.
