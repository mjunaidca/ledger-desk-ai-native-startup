// Step 33: the shapes the activity log and the access list have, for the Worker and the owner's page alike.
import type { FirmRole } from "../auth/roles";

/** What the Worker itself notes. Everything about people and sign-in is written by the database's own triggers. */
export type Noted = { who: string; what: "searched" | "opened_document" | "worker_changed" | "stopped" | "webhook_added" | "webhook_removed"; clientId?: string; about?: string };
export interface ActivityRow {
  id: string;
  /** log: this log. door: the door's own decision, read where it is kept. key, deletion: their own records. */
  source: "log" | "door" | "key" | "deletion";
  at: string;
  who: string | null;
  what: string;
  clientId: string | null;
  about: string | null;
  detail: string | null;
}
export interface AccessReview {
  month: string;
  madeAt: string;
  people: Array<{ userId: string; roles: FirmRole[]; clients: string[]; lastSeen: string | null; apps: number }>;
  keys: Array<{ name: string; scope: string; madeBy: string; clients: string[] }>;
  confirmed: { by: string; at: string } | null;
}

// Assumed by Claude: None.
