// Step 30: what a deletion must wait for. A save, or the writing of a file, that was let in before the firm's deletion was
// asked for may still be under way, and what it leaves can't be seen until it ends. Each one is inside a database
// transaction, so waiting for the open transactions waits for all of them. Later ones are refused (firm_leaving).
import { firmOfKey } from "../platform/evidence-key";

type Query = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;

/** The transactions open in this database now, but our own. Each holds a lock on its own number, which any role may see. */
const openNow = async (q: Query) => (await q(`SELECT l.virtualtransaction AS t FROM pg_locks l
    WHERE l.locktype = 'virtualxid' AND l.virtualxid = l.virtualtransaction AND l.granted AND l.pid <> pg_backend_pid()
      AND NOT EXISTS (SELECT 1 FROM pg_stat_activity a WHERE a.pid = l.pid AND a.datname <> current_database())`)).map((r) => String(r.t));

/** Waits until every transaction that is open now has ended. Answers how many had not, in the time given. */
export async function oldSavesEnd(q: Query, waitMs: number): Promise<number> {
  let old = await openNow(q);
  for (const until = Date.now() + waitMs; old.length && Date.now() < until; ) {
    await new Promise((r) => setTimeout(r, 200));
    const now = new Set(await openNow(q));
    old = old.filter((t) => now.has(t));
  }
  return old.length;
}

type Files = Pick<R2Bucket, "head" | "get" | "put">;
/**
 * The evidence bucket as every request writes to it. A file is written inside a transaction that first asks whether its firm
 * is leaving, so a deletion that begins meanwhile waits for the write, and one that began earlier refuses it.
 */
export function filesOfStayingFirms(records: { tx<T>(firmId: string, fn: (q: Query) => Promise<T>): Promise<T> }, bucket: Files): Files {
  return {
    head: (key) => bucket.head(key),
    get: ((...a: Parameters<R2Bucket["get"]>) => bucket.get(...a)) as R2Bucket["get"],
    put: (async (...a: Parameters<R2Bucket["put"]>) => {
      const firmId = firmOfKey(a[0]);
      return records.tx(firmId, async (q) => {
        if ((await q("SELECT firm_leaving($1) AS leaving", [firmId]))[0]?.leaving !== false) throw new Error("This firm is leaving. Nothing was kept.");
        return bucket.put(...a);
      });
    }) as R2Bucket["put"],
  };
}

// Assumed by Claude:
// - The wait counts every transaction in the database, whichever firm it is for: a lock does not say. The product's own
//   last seconds. Prepared transactions are not counted: nothing here makes one.
// - A Worker that Cloudflare stops in the middle of writing a file loses its transaction with it. We take it that the file is not
//   written after that.
