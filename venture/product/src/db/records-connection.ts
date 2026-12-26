// The Worker's own connection to Postgres, for the door's records (src/dsor/records/).
// - It logs in as `ledger_worker`: not the owner, owns no table, cannot pass row-level security,
//   and on its own can read nothing. Every transaction steps into the app's role (`ledger_app`,
//   SELECT and INSERT only) and sets one firm, both for that transaction only.
// - The connection string comes from a binding (Hyperdrive), never from a file or from input.
// - One connection, one transaction at a time, in the order the calls arrive.
import pg from "pg";

/** The part of the driver's client used here. */
interface PgClient {
  connect(): Promise<void>;
  end(): Promise<void>;
  on(event: "error", listener: (e: Error) => void): void;
  query(text: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>;
}
const Client = (pg as unknown as { Client: new (config: { connectionString: string; connectionTimeoutMillis?: number }) => PgClient }).Client;
import type { LedgerSql } from "../dsor/adapters/native-postgres";
import type { RecordsSql } from "../dsor/records/postgres-store";
import { StoreUnavailable } from "../dsor/store";
import type { BooksRef } from "../dsor/types";

/** Run once by the owner, outside the Worker. $PASSWORD is put in by whoever runs it, never kept in a file. */
export const WORKER_ROLE_SQL = [
  "CREATE ROLE ledger_worker LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD $PASSWORD",
  "GRANT ledger_app TO ledger_worker WITH INHERIT FALSE, SET TRUE",
] as const;

/** Step 43: the dream's and the gate's own roles. Neither can write memory, and neither is the app's (src/learning/schema.sql). */
export type LearningRole = "lesson_dreamer" | "lesson_gate";
const LEARNING_ROLES: ReadonlySet<string> = new Set<LearningRole>(["lesson_dreamer", "lesson_gate"]);

export interface Meter { transactions: number; queries: number; ms: number; connections?: number }

const FIRM_ID = /^[A-Za-z0-9_-]{1,64}$/;
/** Errors that mean the database was not reached, as opposed to a statement it refused. Hyperdrive's words for a full pool are among them. */
export const notReached = (e: unknown) => {
  const code = (e as { code?: string }).code ?? "";
  return /^(ECONN|ENOTFOUND|ETIMEDOUT|EPIPE|EAI_|57P0|08)/.test(code) || /Connection terminated|not queryable|timeout|socket|Failed to acquire a connection/i.test(String((e as Error)?.message));
};

/**
 * The first statement of every transaction: the app's role, and the firm and client set for this transaction only.
 * The IDs go into the SQL text (one round trip, not three), so this is where they must be plain.
 */
export function beginStatement(firmId: string | null, clientId = "", role: "ledger_app" | LearningRole = "ledger_app"): string {
  // Step 28 (A7): checked here as well as in tx() and ledger.tx(), so no path into a transaction can skip it.
  if ((firmId !== null && !FIRM_ID.test(firmId)) || (clientId !== "" && !FIRM_ID.test(clientId))) throw new Error("No transaction: a firm or client ID is not plain letters, digits, dash or underscore.");
  return `BEGIN; SET LOCAL ROLE ${role}; SELECT set_config('app.firm_id', '${firmId ?? ""}', true), set_config('app.client_id', '${clientId}', true)`;
}

export interface RecordsConnection extends RecordsSql {
  /** Every firm's ID and nothing else, for the schedule. The only read that is not inside one firm. */
  firmIds(): Promise<string[]>;
  /**
   * One transaction as the app's role with no firm set: the wall shows no firm's rows. For the
   * channel lookups that must run before a message's firm is known (src/channels/postgres-store.ts).
   */
  noFirm<T>(fn: Parameters<RecordsSql["tx"]>[1]): Promise<T>;
  /** Our own ledger, for a client kept there: the same role and turn, with the client set as well as the firm. */
  ledger: LedgerSql;
  /** Step 43: one transaction as the dream's or the gate's role, for one firm's client. */
  learning: { tx<T>(role: LearningRole, books: BooksRef, fn: Parameters<RecordsSql["tx"]>[1]): Promise<T> };
  close(): Promise<void>;
}

export function recordsOver(connectionString: string, meter?: Meter): RecordsConnection {
  let client: PgClient | undefined;
  let last: Promise<unknown> = Promise.resolve();

  async function connected(): Promise<PgClient> {
    if (client) return client;
    const c = new Client({ connectionString, connectionTimeoutMillis: 15_000 });
    c.on("error", () => { if (client === c) client = undefined; });
    try {
      await c.connect();
    } catch {
      throw new StoreUnavailable();
    }
    if (meter) meter.connections = (meter.connections ?? 0) + 1;
    client = c;
    return c;
  }

  /** With no firm, the wall shows the transaction no row of any firm. */
  async function one<T>(firmId: string | null, fn: Parameters<RecordsSql["tx"]>[1], clientId = "", role?: LearningRole): Promise<T> {
    const started = Date.now();
    const c = await connected();
    if (meter) meter.transactions += 1;
    const run = async (text: string, params?: unknown[]) => { if (meter) meter.queries += 1; return (await c.query(text, params)).rows; };
    try {
      // One round trip, not three.
      await run(beginStatement(firmId, clientId, role));
      const out = (await fn(run)) as T;
      await run("COMMIT");
      return out;
    } catch (e) {
      const lost = notReached(e);
      if (lost) { client = undefined; void c.end().catch(() => undefined); } else await c.query("ROLLBACK").catch(() => { client = undefined; });
      // Nothing is tried again here: whether a write landed is for the door's reconciliation to settle.
      throw lost ? new StoreUnavailable() : e;
    } finally {
      if (meter) meter.ms += Date.now() - started;
    }
  }

  function inTurn<T>(firmId: string | null, fn: Parameters<RecordsSql["tx"]>[1], clientId?: string, role?: LearningRole): Promise<T> {
    const next = last.then(() => one<T>(firmId, fn, clientId, role), () => one<T>(firmId, fn, clientId, role));
    last = next.catch(() => undefined);
    return next;
  }

  return {
    firmIds: () => inTurn<string[]>(null, async (q) => (await q("SELECT id FROM firms_for_schedule() AS id")).map((r) => String(r.id))),
    noFirm: <T>(fn: Parameters<RecordsSql["tx"]>[1]) => inTurn<T>(null, fn),
    tx<T>(firmId: string, fn: Parameters<RecordsSql["tx"]>[1]): Promise<T> {
      if (typeof firmId !== "string" || !FIRM_ID.test(firmId)) return Promise.reject(new Error("No transaction without a firm: the firm ID is missing or is not plain letters, digits, dash or underscore."));
      return inTurn<T>(firmId, fn);
    },
    ledger: {
      tx<T>({ firmId, clientId }: BooksRef, fn: Parameters<RecordsSql["tx"]>[1]): Promise<T> {
        if (![firmId, clientId].every((x) => typeof x === "string" && FIRM_ID.test(x))) return Promise.reject(new Error("No ledger transaction without a firm and a client: the firm or client ID is missing or is not plain letters, digits, dash or underscore."));
        return inTurn<T>(firmId, fn, clientId);
      },
    },
    learning: {
      tx<T>(role: LearningRole, { firmId, clientId }: BooksRef, fn: Parameters<RecordsSql["tx"]>[1]): Promise<T> {
        if (!LEARNING_ROLES.has(role)) return Promise.reject(new Error("No learning transaction: this is not the dream's or the gate's role."));
        if (![firmId, clientId].every((x) => typeof x === "string" && FIRM_ID.test(x))) return Promise.reject(new Error("No learning transaction without a firm and a client."));
        return inTurn<T>(firmId, fn, clientId, role);
      },
    },
    async close() {
      await last;
      const c = client;
      client = undefined;
      await c?.end().catch(() => undefined);
    },
  };
}
