// The status board's own extra database connections ("lines"), 25 December 2026. One request has one connection, which runs
// one transaction at a time, so a board's clients waited for each other. Here up to three clients are read side by side,
// each over a line of its own. Every line logs in as the same role, sets the firm in every transaction, and carries the same
// signed-in person, so every wall, check and record is the one it was. Only show_dashboard's month reads use this.
import { type RecordsConnection, recordsOver } from "../db/records-connection";
import type { Door } from "../dsor/types";
import { type DoorStore, StoreUnavailable } from "../dsor/store";
import type { Suggester } from "../learning/suggest";
import { briefOrNull } from "../ssor/case-file";
import { postgresCaseFile } from "../ssor/postgres-case-file";
import type { Connection } from "./server";

/** The request's own connection and at most two more. Cloudflare's Free plan gives all our requests about 20 together. */
export const MOST_LINES = 3;

/**
 * Gives each piece of work a line nobody is using. A new one is opened only when every open one is busy; then the work waits.
 * An extra line that is `lost` is put aside and not replaced, and its work, which must only read, is done again over another.
 * The first line is never put aside, so extra lines cannot fail a board that would have worked without them.
 */
export function sharedLines<T>(first: T, open: (() => T) | undefined, lost: (e: unknown) => boolean = () => false, most = MOST_LINES): <R>(work: (line: T) => Promise<R>) => Promise<R> {
  const free = [first];
  const waiting: Array<(line: T) => void> = [];
  let count = 1;
  const take = async (): Promise<T> => {
    const line = free.shift();
    if (line !== undefined) return line;
    if (open && count < most) {
      count += 1;
      return open();
    }
    return new Promise((r) => waiting.push(r));
  };
  const give = (line: T) => {
    const next = waiting.shift();
    if (next) next(line);
    else free.push(line);
  };
  return async function share(work) {
    const line = await take();
    try {
      const done = await work(line);
      give(line);
      return done;
    } catch (e) {
      // A lost line fails at once, so given back it would take the next client too, and the next (found by a test).
      if (line !== first && lost(e)) return share(work);
      give(line);
      throw e;
    }
  };
}

/** One board's reads: up to three side by side when the connection can open more, and one at a time when it cannot. */
export function boardLines(c: Connection, correlation: string) {
  const notReached = (event: string) => (e: unknown) => {
    if (!(e instanceof StoreUnavailable)) return false;
    c.log({ event, firm: c.person.firmId, correlation });
    return true;
  };
  const share = sharedLines(c, c.beside && (() => c.beside!(c)), notReached("board_line_lost"));
  return <T>(work: (over: Connection) => Promise<T>): Promise<T> => share(async (over) => {
    const read = await work(over);
    if (over.lineLost?.()) throw new StoreUnavailable();
    return read;
  }).catch((e: unknown) => {
    notReached("board_client_not_read")(e);
    throw e;
  });
}

export interface LineParts {
  store(sql: RecordsConnection): DoorStore;
  door(store: DoorStore, sql: RecordsConnection): Door;
  suggest?(sql: RecordsConnection): Suggester | undefined;
}

/** The extra connections of one request. `close` ends every one that was opened. */
export function extraLines(url: string, parts: LineParts, connect: typeof recordsOver = recordsOver): { open(c: Connection): Connection; close(): Promise<void> } {
  const opened: RecordsConnection[] = [];
  return {
    open(c) {
      const own = connect(url);
      opened.push(own);
      // The door answers a lost connection with a refusal, so the loss is noted here, where nothing can turn it into an answer.
      let lost = false;
      const noted = <R>(p: Promise<R>) => p.catch((e: unknown) => { lost ||= e instanceof StoreUnavailable; throw e; });
      const sql: RecordsConnection = { ...own, tx: (firmId, fn) => noted(own.tx(firmId, fn)), ledger: { tx: (books, fn) => noted(own.ledger.tx(books, fn)) } };
      const store = parts.store(sql);
      const suggest = parts.suggest?.(sql);
      // The same person and settings. What a month's read does not use stays on the request's own connection.
      return {
        ...c, lineLost: () => lost, store, door: parts.door(store, sql), ...(suggest ? { suggest } : {}),
        ...(c.matter ? { matter: async (clientId: string, month: string) => {
          const m = await postgresCaseFile(sql).matter({ firmId: c.person.firmId, clientId, month });
          return m ? { state: m.state, startedAt: m.startedAt } : null;
        } } : {}),
        ...(c.brief ? { brief: (clientId: string, month: string) => briefOrNull(postgresCaseFile(sql), { firmId: c.person.firmId, clientId, month }) } : {}),
      };
    },
    async close() {
      await Promise.allSettled(opened.splice(0).map((sql) => sql.close()));
    },
  };
}

// Assumed by Claude:
// - Three is enough for a small firm's board, and few enough for the Free plan's shared pool. Nobody has loaded it with many boards at once.
