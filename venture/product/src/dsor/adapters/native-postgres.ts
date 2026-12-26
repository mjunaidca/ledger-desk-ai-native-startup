// Our own ledger behind the ledger port. The tables and their guards are in native/schema.sql;
// this file only reads and inserts. It does not know which Postgres driver runs it: the caller
// supplies `tx`, which must run its function inside one transaction, as the app's role, with the
// firm and the client set for that transaction.
import { monthsToRead, refuseIfRecorded } from "../duplicates";
import { canonical, fingerprintOf, sha256Hex, sumCents } from "../money";
import { AdapterError, type AccountBalance, type AgingRow, type BooksRef, type EntryInput, type LedgerLine, type LedgerPort, type PostedEntry, type ReadResult } from "../types";

export type Query = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;

export interface LedgerSql {
  /** Runs `fn` in one transaction, as the app's role, with app.firm_id and app.client_id set for it. */
  tx<T>(books: BooksRef, fn: (q: Query) => Promise<T>): Promise<T>;
}

/** Turns a database refusal into the port's own error. Anything unrecognised is passed on unchanged. */
function translate(e: unknown): unknown {
  const message = e instanceof Error ? e.message : String(e);
  for (const code of ["PERIOD_CLOSED", "UNBALANCED", "IMMUTABLE"] as const) {
    if (message.includes(`${code}:`)) return new AdapterError(code, message);
  }
  if (/BAD_REVERSAL|CROSS_CLIENT|ledger_entries_reverses_key/.test(message)) return new AdapterError("IMMUTABLE", message);
  if (/row-level security|violates foreign key/.test(message)) return new AdapterError("NOT_FOUND", "No such books, month or account.");
  return e;
}

const s = (v: unknown) => String(v);

export function nativeLedgerAdapter(sql: LedgerSql): LedgerPort {
  async function read<T>(data: T): Promise<ReadResult<T>> {
    return { data, meta: { adapter: "native-postgres", observedAt: new Date().toISOString(), fingerprint: await fingerprintOf(data), origin: "observed" } };
  }
  async function chart(q: Query): Promise<Array<Record<string, unknown>>> {
    const rows = await q("SELECT code, name, currency, control_kind FROM ledger_accounts ORDER BY code");
    if (rows.length === 0) throw new AdapterError("NOT_FOUND", "No such books.");
    return rows;
  }
  const hashOf = async (entry: EntryInput) => `sha256:${await sha256Hex(canonical(entry))}`;

  async function load(q: Query, where: string, param: string): Promise<(PostedEntry & { payloadHash: string }) | null> {
    const [e] = await q(`SELECT entry_id::text, idempotency_key, client_id, month, entry_date::text, reverses::text, payload_hash FROM ledger_entries WHERE ${where}`, [param]);
    if (!e) return null;
    const lines = await q("SELECT account, amount::text FROM ledger_lines WHERE entry_id = $1::uuid ORDER BY line_no", [e.entry_id]);
    const posted: PostedEntry & { payloadHash: string } = {
      entryId: s(e.entry_id),
      idempotencyKey: s(e.idempotency_key),
      clientId: s(e.client_id),
      month: s(e.month),
      date: s(e.entry_date),
      lines: lines.map((l) => ({ account: s(l.account), amount: s(l.amount) })),
      payloadHash: s(e.payload_hash),
    };
    if (e.reverses) posted.reverses = s(e.reverses);
    return posted;
  }
  /** One at a time for one key, until the transaction ends. A post whose caller died holds this until the database has ended it. */
  const alone = (q: Query, books: BooksRef, idempotencyKey: string) => q("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`post|${books.firmId}|${books.clientId}|${idempotencyKey}`]);
  /**
   * One post at a time for one client, until the transaction ends, so that a look for the same cost and the write are
   * one step. Always taken after `alone`: a post that waits here is already seen by a read of its own key.
   */
  const oneForClient = (q: Query, books: BooksRef) => q("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`posts|${books.firmId}|${books.clientId}`]);

  async function linesOf(q: Query, months: string[], account?: string): Promise<LedgerLine[]> {
    const rows = await q(
      `SELECT coalesce(l.line_ref, l.entry_id::text || '-' || l.line_no) AS id, e.entry_date::text AS date, l.account, l.amount::text,
              coalesce(l.memo, e.memo) AS memo, e.vendor, l.cleared, l.entry_id::text AS entry_id
         FROM ledger_lines l JOIN ledger_entries e ON e.entry_id = l.entry_id
        WHERE e.month = ANY($1::text[]) AND ($2::text IS NULL OR l.account = $2)
        ORDER BY e.entry_date, e.posted_at, l.line_no`,
      [months, account ?? null],
    );
    return rows.map((r) => {
      const line: LedgerLine = { id: s(r.id), date: s(r.date), account: s(r.account), amount: s(r.amount), memo: s(r.memo), entryId: s(r.entry_id) };
      if (r.vendor) line.vendor = s(r.vendor);
      if (r.cleared !== null && r.cleared !== undefined) line.cleared = Boolean(r.cleared);
      return line;
    });
  }
  const strip = ({ payloadHash: _h, ...p }: PostedEntry & { payloadHash: string }): PostedEntry => p;

  return {
    name: "native-postgres",
    canPost: true,
    // A read of the same key waits for a post that is under way (`alone` below), so it cannot miss one.
    landsWithinMs: 0,

    trialBalance: (books, month) =>
      sql.tx(books, async (q) => {
        await chart(q);
        const rows = await q(
          `SELECT a.code, a.name, a.currency, coalesce(sum(l.amount) FILTER (WHERE e.month <= $1), 0)::numeric(18,2)::text AS balance
             FROM ledger_accounts a
             LEFT JOIN ledger_lines l ON l.firm_id = a.firm_id AND l.client_id = a.client_id AND l.account = a.code
             LEFT JOIN ledger_entries e ON e.entry_id = l.entry_id
            GROUP BY a.code, a.name, a.currency ORDER BY a.code`,
          [month],
        );
        return read(rows.map((r): AccountBalance => ({ account: s(r.code), name: s(r.name), balance: s(r.balance), currency: s(r.currency) })));
      }),

    ledgerLines: (books, month, account) =>
      sql.tx(books, async (q) => {
        await chart(q);
        return read(await linesOf(q, [month], account));
      }),

    agingList: (books, kind, asOf) =>
      sql.tx(books, async (q) => {
        await chart(q);
        const rows = await q(
          `SELECT party, sum(amount)::numeric(18,2)::text AS amount, ($2::date - min(doc_date))::int AS age_days
             FROM ledger_open_items WHERE kind = $1 AND doc_date <= $2::date
            GROUP BY party HAVING sum(amount) <> 0 ORDER BY min(doc_date) DESC, party`,
          [kind, asOf],
        );
        return read(rows.map((r): AgingRow => ({ party: s(r.party), amount: s(r.amount), ageDays: Number(r.age_days) })));
      }),

    async postEntry(books, entry, idempotencyKey, unless, mayStillPost) {
      const hash = await hashOf(entry);
      const again = async (q: Query) => {
        const earlier = await load(q, "idempotency_key = $1", idempotencyKey);
        if (earlier && earlier.payloadHash !== hash) throw new AdapterError("IMMUTABLE", "IMMUTABLE: this key was already used for a different entry.");
        return earlier ? strip(earlier) : null;
      };
      try {
        return await sql.tx(books, async (q) => {
          await alone(q, books, idempotencyKey);
          await oneForClient(q, books);
          const accounts = await chart(q);
          const earlier = await again(q);
          if (earlier) return earlier;
          if (entry.lines.length < 2 || sumCents(entry.lines.map((l) => l.amount)) !== 0n) throw new AdapterError("UNBALANCED", "UNBALANCED: the entry's lines do not sum to zero.");
          const kinds = new Map(accounts.map((a) => [s(a.code), a.control_kind as string | null]));
          if (entry.lines.some((l) => !kinds.has(l.account))) throw new AdapterError("NOT_FOUND", "The entry names an account the chart does not have.");
          if (unless) refuseIfRecorded(entry, await linesOf(q, monthsToRead(entry, unless.windowDays)), unless);
          // Waiting for the locks above can take a while, so the approval is looked at once more here, with only the write left.
          await mayStillPost?.(q);
          const [row] = await q(
            `INSERT INTO ledger_entries (firm_id, client_id, month, entry_date, memo, currency, vendor, idempotency_key, payload_hash, rule_id, rulebook_version, reverses)
             VALUES ($1, $2, $3, $4::date, $5, $6, $7, $8, $9, $10, $11, $12::uuid) RETURNING entry_id::text`,
            [books.firmId, books.clientId, entry.month, entry.date, entry.memo, entry.currency, entry.vendor ?? null, idempotencyKey, hash, entry.ruleId, entry.rulebookVersion, entry.reverses ?? null],
          );
          const entryId = s(row?.entry_id);
          for (const [i, l] of entry.lines.entries()) {
            await q("INSERT INTO ledger_lines (entry_id, line_no, firm_id, client_id, account, amount) VALUES ($1::uuid, $2, $3, $4, $5, $6::numeric)", [entryId, i + 1, books.firmId, books.clientId, l.account, l.amount]);
            const kind = kinds.get(l.account);
            if (kind) {
              // A line on a control account opens (or settles) an item for the party. Payables are credits, so the sign turns.
              await q(`INSERT INTO ledger_open_items (firm_id, client_id, kind, party, amount, doc_date, entry_id) VALUES ($1, $2, $3, $4, ${kind === "payable" ? "-" : ""}($5::numeric), $6::date, $7::uuid)`, [books.firmId, books.clientId, kind, entry.vendor ?? "Not named", l.amount, entry.date, entryId]);
            }
          }
          const posted: PostedEntry = { entryId, idempotencyKey, clientId: books.clientId, month: entry.month, date: entry.date, lines: entry.lines.map((l) => ({ ...l })) };
          if (entry.reverses) posted.reverses = entry.reverses;
          return posted;
        });
      } catch (e) {
        // Two posts with one key at the same moment: the loser finds the winner's entry.
        if (e instanceof Error && /ledger_entries_firm_id_client_id_idempotency_key_key/.test(e.message)) {
          const winner = await sql.tx(books, again);
          if (winner) return winner;
        }
        throw translate(e);
      }
    },

    findByKey: (books, idempotencyKey) =>
      sql.tx(books, async (q) => {
        await alone(q, books, idempotencyKey);
        const found = await load(q, "idempotency_key = $1", idempotencyKey);
        return found ? strip(found) : null;
      }),

    attachDocument: (books, doc) =>
      sql.tx(books, async (q) => {
        await chart(q);
        const [row] = await q("INSERT INTO ledger_documents (firm_id, client_id, name, media_type, sha256) VALUES ($1, $2, $3, $4, $5) RETURNING document_id::text", [books.firmId, books.clientId, doc.name, doc.mediaType, doc.sha256]);
        return { documentId: s(row?.document_id) };
      }),
  };
}
