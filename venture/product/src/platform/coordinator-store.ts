// Step 29: the control plane's store inside the firm's coordinator (one Durable Object per firm). Each read or write is
// one step in that object's own SQLite, with nothing awaited, so two callers cannot both pass.
import type { PlaneStore } from "./control-plane";
import type { Assignment, Lifecycle, Place } from "./types";

type Row = Record<string, SqlStorageValue>;

/** A refusal by the role contract: what was asked for and why it was not done. Never what a person or a document said. */
export interface Refusal {
  at: string;
  correlationId: string;
  worker: string;
  version: number;
  place: Place;
  action: string;
  reason: string;
}

export function coordinatorPlaneStore(sql: SqlStorage, own: (firmId: string) => void): PlaneStore & {
  given(): Assignment[];
  refuse(r: Refusal): void;
  refusals(): Refusal[];
  log(worker: string, place: Place | null, state: Lifecycle, by: string, at: number): void;
} {
  // Every change of state is kept with who made it. The last row for a worker and place is where it stands.
  sql.exec("CREATE TABLE IF NOT EXISTS platform_states (n INTEGER PRIMARY KEY AUTOINCREMENT, worker TEXT NOT NULL, place TEXT NOT NULL, state TEXT NOT NULL, by TEXT NOT NULL, at INTEGER NOT NULL)");
  sql.exec("CREATE TABLE IF NOT EXISTS platform_assignments (id TEXT PRIMARY KEY, row TEXT NOT NULL)");
  sql.exec("CREATE TABLE IF NOT EXISTS platform_refusals (n INTEGER PRIMARY KEY AUTOINCREMENT, row TEXT NOT NULL)");
  const log = (worker: string, place: Place | null, state: Lifecycle, by: string, at: number) =>
    void sql.exec("INSERT INTO platform_states (worker, place, state, by, at) VALUES (?, ?, ?, ?, ?)", worker, place ?? "", state, by, at);
  return {
    state(firmId, worker, place) {
      own(firmId);
      return (sql.exec<Row>("SELECT state FROM platform_states WHERE worker = ? AND place = ? ORDER BY n DESC LIMIT 1", worker, place ?? "").toArray()[0]?.state as Lifecycle | undefined) ?? "active";
    },
    // The coordinator writes the row itself (log), with who asked and when.
    setState: (firmId) => own(firmId),
    assignment(firmId, id) {
      own(firmId);
      const r = sql.exec<Row>("SELECT row FROM platform_assignments WHERE id = ?", id).toArray()[0];
      return r ? (JSON.parse(String(r.row)) as Assignment) : null;
    },
    keep(a) {
      own(a.firmId);
      return sql.exec("INSERT INTO platform_assignments (id, row) VALUES (?, ?) ON CONFLICT DO NOTHING", a.id, JSON.stringify(a)).rowsWritten > 0;
    },
    given: () => sql.exec<Row>("SELECT row FROM platform_assignments ORDER BY rowid").toArray().map((r) => JSON.parse(String(r.row)) as Assignment),
    refuse: (r) => void sql.exec("INSERT INTO platform_refusals (row) VALUES (?)", JSON.stringify(r)),
    refusals: () => sql.exec<Row>("SELECT row FROM platform_refusals ORDER BY n").toArray().map((r) => JSON.parse(String(r.row)) as Refusal),
    log,
  };
}

// Assumed by Claude: assignments and refusals stay in the firm's own object, beside its usage rows, and are not copied to
// Postgres yet. The usage rows that go there carry the worker, its version and the correlation ID.
