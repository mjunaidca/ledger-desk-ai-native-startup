// Sign-in's own connection to Postgres (step 20, stage 8). Better Auth's tables (src/auth/postgres.sql)
// are reached only as `ledger_auth`, through its own login `ledger_auth_login` (src/db/dev-setup.ts),
// on its own Hyperdrive configuration. That role is granted sign-in's tables and nothing of the door's.
// The connection string comes from the binding, never from a file or from input.
import pg from "pg";

export interface AuthPool {
  /** A connection of this request's own (step 26: the kept Better Auth asks for one through src/auth/shared-auth.ts). */
  connect(): Promise<unknown>;
  query(text: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>;
  end(): Promise<void>;
}
const Pool = (pg as unknown as { Pool: new (config: { connectionString: string; max: number; connectionTimeoutMillis: number }) => AuthPool }).Pool;

/** One small pool per request: a Worker request may not hold a connection open for the next one. */
export function authPoolOver(connectionString: string): AuthPool {
  return new Pool({ connectionString, max: 1, connectionTimeoutMillis: 15_000 });
}

// Assumed by Claude
// - Hyperdrive gives each request its own connection string, so a pool per request with one connection is enough.
