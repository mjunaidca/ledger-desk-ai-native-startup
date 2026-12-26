// The signed links a month has given out, kept in the firm's coordinator. The door decides whether a
// link counts; this table makes each one single-use and says which are still open.
import type { ApprovalRequest, ApprovalRequests } from "../tools/index";

export interface MonthLink extends Omit<ApprovalRequest, "status"> {
  kind: "batch" | "exception" | "workpapers";
  status: "open" | "approved" | "rejected" | "signed" | "expired" | "closed";
  /** True once the month's Workflow has been told that this one was decided. */
  woken: boolean;
  /** True from when the month was told of a new entry until it next looks at this link. */
  nudged: boolean;
  /** True when the last press of this link was by a self-confirmed reviewer (Codex's review of the solo change, 18 December 2026, finding 1). */
  selfConfirmed?: boolean;
}
type Row = Record<string, SqlStorageValue>;

const toLink = (r: Row): MonthLink => ({
  token: String(r.token),
  kind: r.kind as MonthLink["kind"],
  clientId: String(r.client_id),
  month: String(r.month),
  ...(r.proposal_id ? { proposalId: String(r.proposal_id) } : {}),
  payloadHashes: JSON.parse(String(r.hashes)) as Record<string, string>,
  expiresAt: Number(r.expires_at),
  status: r.status as MonthLink["status"],
  woken: Boolean(r.woken),
  nudged: Boolean(r.nudged),
  ...(r.self_confirmed ? { selfConfirmed: true } : {}),
});

/** What an event about this link is called. Cloudflare allows letters, digits, `-` and `_`. */
export const eventOf = (l: Pick<MonthLink, "kind" | "proposalId">): string => (l.kind === "workpapers" ? "signature" : l.kind === "batch" ? "approval" : `approval-${l.proposalId}`);

export class MonthLinks {
  constructor(private readonly sql: SqlStorage) {
    sql.exec(
      "CREATE TABLE IF NOT EXISTS month_links (seq INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, client_id TEXT NOT NULL, month TEXT NOT NULL, proposal_id TEXT, hashes TEXT NOT NULL, expires_at INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'open', woken INTEGER NOT NULL DEFAULT 0, nudged INTEGER NOT NULL DEFAULT 0)",
    );
    // Codex's review of the solo change, 18 December 2026, finding 1: a column added to a table that may already be there.
    try {
      sql.exec("ALTER TABLE month_links ADD COLUMN self_confirmed INTEGER NOT NULL DEFAULT 0");
    } catch {
      // Already there.
    }
  }
  private one(where: string, ...args: SqlStorageValue[]): MonthLink | null {
    const r = this.sql.exec<Row>(`SELECT * FROM month_links WHERE ${where} ORDER BY seq DESC LIMIT 1`, ...args).toArray()[0];
    return r ? toLink(r) : null;
  }
  add(l: Pick<MonthLink, "token" | "kind" | "clientId" | "month" | "proposalId" | "payloadHashes" | "expiresAt">): void {
    // A new batch link ends the one before it (Codex, 25 December 2026, finding 3). Nothing is awaited between the two
    // writes, so the storage keeps both or neither: a stop never leaves the entries with no link at all.
    if (l.kind === "batch") this.sql.exec("UPDATE month_links SET status = 'closed' WHERE kind = 'batch' AND client_id = ? AND month = ? AND status = 'open' AND token <> ?", l.clientId, l.month, l.token);
    this.sql.exec("INSERT INTO month_links (token, kind, client_id, month, proposal_id, hashes, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (token) DO NOTHING", l.token, l.kind, l.clientId, l.month, l.proposalId ?? null, JSON.stringify(l.payloadHashes), l.expiresAt);
  }
  byToken(token: string): MonthLink | null {
    return this.one("token = ?", token);
  }
  latest(clientId: string, month: string, kind: "batch" | "workpapers"): MonthLink | null {
    return this.one("client_id = ? AND month = ? AND kind = ?", clientId, month, kind);
  }
  forProposal(proposalId: string): MonthLink | null {
    return this.one("proposal_id = ?", proposalId);
  }
  /** Every link of one month, oldest first. */
  all(clientId: string, month: string): MonthLink[] {
    return this.sql.exec<Row>("SELECT * FROM month_links WHERE client_id = ? AND month = ? ORDER BY seq", clientId, month).toArray().map(toLink);
  }
  /** Only an open link changes, so whatever decided it first stands. */
  mark(token: string, status: Exclude<MonthLink["status"], "open">): void {
    this.sql.exec("UPDATE month_links SET status = ? WHERE token = ? AND status = 'open'", status, token);
  }
  /** Keeps who pressed, before the door decides: a decision read back from the door later keeps the mark (Codex's review of the solo change, 18 December 2026, finding 1). */
  pressed(token: string, selfConfirmed: boolean): void {
    this.sql.exec("UPDATE month_links SET self_confirmed = ? WHERE token = ? AND status = 'open'", selfConfirmed ? 1 : 0, token);
  }
  woke(token: string): void {
    this.sql.exec("UPDATE month_links SET woken = 1 WHERE token = ?", token);
  }
  /** One unread message about news is enough for each link: whoever reads it sees everything that arrived. */
  nudge(token: string, on: boolean): void {
    this.sql.exec("UPDATE month_links SET nudged = ? WHERE token = ?", on ? 1 : 0, token);
  }
  closeAll(clientId: string, month: string): void {
    this.sql.exec("UPDATE month_links SET status = 'closed' WHERE client_id = ? AND month = ? AND status = 'open'", clientId, month);
  }
  /** The same table as the tool that opens an approval expects it, so the Workflow and a chat use one tool. */
  forTool(): ApprovalRequests {
    const shown = (l: MonthLink | null): ApprovalRequest | null => l && ({ ...l, status: l.status === "signed" || l.status === "closed" ? "expired" : l.status });
    return {
      open: async (req) => this.add({ ...req, kind: req.proposalId ? "exception" : "batch" }),
      latest: async (clientId, month) => shown(this.latest(clientId, month, "batch")),
      forProposal: async (proposalId) => shown(this.forProposal(proposalId)),
    };
  }
}

// Assumed by Claude (25 December 2026, Codex's review of the new design):
// - The Durable Object keeps two writes with nothing awaited between them both or neither, as Cloudflare documents.
