// The fake adapter: books in memory, with switches for the failures an outside system can produce.
import type { BooksSeed, FakeControls } from "../adapters";
import { refuseIfRecorded } from "../duplicates";
import { fingerprintOf, fromCents, sumCents, toCents } from "../money";
import { AdapterError, type BooksRef, type EntryInput, type LedgerLine, type LedgerPort, type PostedEntry, type ReadResult } from "../types";

interface Books {
  seed: BooksSeed;
  balances: Map<string, bigint>;
  lines: LedgerLine[];
  byKey: Map<string, PostedEntry>;
  documents: number;
}

const keyOf = (b: BooksRef) => `${b.firmId}/${b.clientId}`;

export function buildFakeAdapter(seeds: BooksSeed[], saved?: unknown): LedgerPort & FakeControls & { dump(): unknown } {
  // `saved` is an earlier dump(): the development worker keeps the made-up books across a restart this way.
  const from = saved ? (structuredClone(saved) as { all: Map<string, Books>; landed: PostedEntry[]; entrySeq: number }) : undefined;
  const all = from?.all ?? new Map<string, Books>();
  if (!from) {
    for (const seed of seeds) {
      all.set(keyOf(seed.books), {
        seed,
        balances: new Map(seed.accounts.map((a) => [a.account, toCents(a.balance)])),
        lines: seed.lines.map((l) => ({ ...l })),
        byKey: new Map(),
        documents: 0,
      });
    }
  }
  const landed: PostedEntry[] = from?.landed ?? [];
  let revoked = false;
  let failAfter = false;
  let failBefore = false;
  let entrySeq = from?.entrySeq ?? 0;

  function open(books: BooksRef): Books {
    if (revoked) throw new AdapterError("ACCESS_REVOKED", "Access to the books was revoked.");
    const found = all.get(keyOf(books));
    if (!found) throw new AdapterError("NOT_FOUND", "No such books.");
    return found;
  }
  async function read<T>(data: T): Promise<ReadResult<T>> {
    return { data, meta: { adapter: "fake", observedAt: new Date().toISOString(), fingerprint: await fingerprintOf(data), origin: "observed" } };
  }

  return {
    dump: () => structuredClone({ all, landed, entrySeq }),
    name: "fake",
    canPost: true,
    // In memory: the entry is there when the call ends, or it never will be.
    landsWithinMs: 0,
    async trialBalance(books) {
      const b = open(books);
      return read(b.seed.accounts.map((a) => ({ ...a, balance: fromCents(b.balances.get(a.account) ?? 0n) })));
    },
    async ledgerLines(books, _month, account) {
      const b = open(books);
      return read(b.lines.filter((l) => !account || l.account === account).map((l) => ({ ...l })));
    },
    async agingList(books, kind) {
      const b = open(books);
      return read((kind === "receivable" ? b.seed.receivables : b.seed.payables).map((r) => ({ ...r })));
    },
    async postEntry(books, entry: EntryInput, idempotencyKey, unless) {
      const b = open(books);
      const earlier = b.byKey.get(idempotencyKey);
      if (earlier) return earlier;
      if (entry.lines.length < 2 || sumCents(entry.lines.map((l) => l.amount)) !== 0n) throw new AdapterError("UNBALANCED", "The entry's lines do not sum to zero.");
      if (entry.lines.some((l) => !b.balances.has(l.account))) throw new AdapterError("NOT_FOUND", "The entry names an account the chart does not have.");
      // No pause from here to the write, so nothing can come between the look and it.
      if (unless) refuseIfRecorded(entry, b.lines, unless);
      if (failBefore) {
        failBefore = false;
        throw new AdapterError("TIMEOUT", "The books did not answer in time.");
      }
      const posted: PostedEntry = { entryId: `fake-entry-${++entrySeq}`, idempotencyKey, clientId: books.clientId, month: entry.month, date: entry.date, lines: entry.lines.map((l) => ({ ...l })) };
      for (const [i, l] of entry.lines.entries()) {
        b.balances.set(l.account, (b.balances.get(l.account) ?? 0n) + toCents(l.amount));
        b.lines.push({ id: `${posted.entryId}-${i + 1}`, entryId: posted.entryId, date: entry.date, account: l.account, amount: l.amount, memo: entry.memo, vendor: entry.vendor });
      }
      b.byKey.set(idempotencyKey, posted);
      landed.push(posted);
      if (failAfter) {
        failAfter = false;
        throw new AdapterError("TIMEOUT", "The books did not answer in time.");
      }
      return posted;
    },
    async findByKey(books, idempotencyKey) {
      return open(books).byKey.get(idempotencyKey) ?? null;
    },
    async attachDocument(books) {
      const b = open(books);
      return { documentId: `fake-doc-${books.clientId}-${++b.documents}` };
    },
    failAfterNextPost: () => void (failAfter = true),
    failBeforeNextPost: () => void (failBefore = true),
    revokeAccess: () => void (revoked = true),
    changeBalance(account, balance) {
      const first = all.values().next().value;
      first?.balances.set(account, toCents(balance));
    },
    posted: () => landed.map((p) => ({ ...p })),
  };
}
