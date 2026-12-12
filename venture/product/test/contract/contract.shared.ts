// One contract for every adapter behind the ledger port. A later adapter (QuickBooks, step 45)
// must pass this same file. The contract differs in one place on purpose: an adapter that
// cannot post (a spreadsheet export) must refuse to, and must never change what it read from.
import { describe, expect, it } from "vitest";
import type { BooksSeed } from "../../src/dsor/adapters";
import { AdapterError, type AdapterName, type BooksRef, type LedgerPort } from "../../src/dsor/types";
import { booksSeed, CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, MONTH, MONTH_END, routineEntry } from "../kit";

export const BOOKS_1: BooksRef = { firmId: FIRM_A, clientId: CLIENT_1 };
export const BOOKS_2: BooksRef = { firmId: FIRM_A, clientId: CLIENT_2 };
export const BOOKS_OTHER_FIRM: BooksRef = { firmId: FIRM_B, clientId: CLIENT_1 };

/** The seeds every adapter is loaded with: two clients of one firm, with different bank balances. */
export function contractSeeds(): BooksSeed[] {
  const two = booksSeed(BOOKS_2);
  two.accounts = two.accounts.map((a) => (a.account === "10100" ? { ...a, balance: "777.00" } : a.account === "30000" ? { ...a, balance: "5691.00" } : a));
  two.lines = [{ id: "M1", date: "2026-11-09", account: "10100", amount: "-12.00", memo: "Client two only", cleared: true }];
  return [booksSeed(BOOKS_1), two];
}

async function codeOf(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
    return "no error";
  } catch (e) {
    return e instanceof AdapterError ? e.code : `not an AdapterError: ${String(e)}`;
  }
}

export function ledgerPortContract(name: AdapterName, make: (seeds: BooksSeed[]) => Promise<LedgerPort>) {
  describe(`ledger port contract: ${name}`, () => {
    it("says its own name and whether it can post", async () => {
      const port = await make(contractSeeds());
      expect(port.name).toBe(name);
      expect(port.canPost).toBe(name !== "spreadsheet-export");
    });

    it("the trial balance returns every account with exact decimals and sums to zero", async () => {
      const port = await make(contractSeeds());
      const tb = await port.trialBalance(BOOKS_1, MONTH);
      expect(tb.data).toHaveLength(14);
      const bank = tb.data.find((a) => a.account === "10100");
      expect(bank?.balance).toBe("18250.40");
      expect(bank?.currency).toBe("USD");
      // Summed in whole cents, so the test itself does no floating-point money.
      const cents = tb.data.reduce((sum, a) => sum + BigInt(a.balance.replace(".", "")), 0n);
      expect(cents).toBe(0n);
    });

    it("every read carries the adapter's name, the time observed and a fingerprint", async () => {
      const port = await make(contractSeeds());
      const tb = await port.trialBalance(BOOKS_1, MONTH);
      expect(tb.meta.adapter).toBe(name);
      expect(Number.isNaN(Date.parse(tb.meta.observedAt))).toBe(false);
      expect(tb.meta.fingerprint).toMatch(/^sha256:[0-9a-f]{64}$/);
    });

    it("the same books read twice give the same fingerprint", async () => {
      const port = await make(contractSeeds());
      const a = await port.trialBalance(BOOKS_1, MONTH);
      const b = await port.trialBalance(BOOKS_1, MONTH);
      expect(b.meta.fingerprint).toBe(a.meta.fingerprint);
    });

    it("different books give a different fingerprint", async () => {
      const port = await make(contractSeeds());
      const one = await port.trialBalance(BOOKS_1, MONTH);
      const two = await port.trialBalance(BOOKS_2, MONTH);
      expect(two.meta.fingerprint).not.toBe(one.meta.fingerprint);
    });

    it("ledger lines can be read for the month and narrowed to one account", async () => {
      const port = await make(contractSeeds());
      // The bank account's lines. A real ledger's lines always come in balanced entries, so the
      // month as a whole may hold more lines than the three the seed names.
      const bank = await port.ledgerLines(BOOKS_1, MONTH, "10100");
      expect(bank.data.map((l) => l.id).sort()).toEqual(["L1", "L2", "L3"]);
      const none = await port.ledgerLines(BOOKS_1, MONTH, "21100");
      expect(none.data).toEqual([]);
    });

    it("the aging lists return each party with an exact amount and an age in days", async () => {
      const port = await make(contractSeeds());
      const ar = await port.agingList(BOOKS_1, "receivable", MONTH_END);
      expect(ar.data).toEqual([
        { party: "Sample Customer One", amount: "4400.00", ageDays: 12 },
        { party: "Sample Customer Two", amount: "2000.00", ageDays: 41 },
      ]);
    });

    it("books that were never loaded are NOT_FOUND, with nothing about any other books in the message", async () => {
      const port = await make(contractSeeds());
      let message = "";
      const code = await codeOf(async () => {
        try {
          await port.trialBalance({ firmId: FIRM_A, clientId: "client-missing" }, MONTH);
        } catch (e) {
          message = String(e);
          throw e;
        }
      });
      expect(code).toBe("NOT_FOUND");
      expect(message).not.toContain(CLIENT_1);
      expect(message).not.toContain("18250.40");
    });

    it("TENANT: one client's read never returns another client's lines", async () => {
      const port = await make(contractSeeds());
      const two = await port.ledgerLines(BOOKS_2, MONTH, "10100");
      expect(two.data.map((l) => l.id)).toEqual(["M1"]);
      expect(JSON.stringify((await port.ledgerLines(BOOKS_2, MONTH)).data)).not.toContain("Sample Supply Co");
      expect(JSON.stringify(two.data)).not.toContain("Sample Supply Co");
    });

    it("TENANT: the same client ID under another firm reaches nothing", async () => {
      const port = await make(contractSeeds());
      expect(await codeOf(() => port.trialBalance(BOOKS_OTHER_FIRM, MONTH))).toBe("NOT_FOUND");
      expect(await codeOf(() => port.postEntry(BOOKS_OTHER_FIRM, routineEntry(), "tenant-key"))).not.toBe("no error");
    });

    if (name === "spreadsheet-export") {
      it("READ ONLY: a post is refused, and a later read shows the books unchanged", async () => {
        const port = await make(contractSeeds());
        const before = await port.trialBalance(BOOKS_1, MONTH);
        expect(await codeOf(() => port.postEntry(BOOKS_1, routineEntry(), "sheet-key"))).toBe("READ_ONLY");
        const after = await port.trialBalance(BOOKS_1, MONTH);
        expect(after.meta.fingerprint).toBe(before.meta.fingerprint);
        expect(await port.findByKey(BOOKS_1, "sheet-key")).toBeNull();
      });
      return;
    }

    it("a balanced entry posts, can be found by its key, and moves the balances it names", async () => {
      const port = await make(contractSeeds());
      const posted = await port.postEntry(BOOKS_1, routineEntry(), "post-1");
      expect(posted.entryId).toBeTruthy();
      expect(posted.lines).toEqual(routineEntry().lines);
      expect((await port.findByKey(BOOKS_1, "post-1"))?.entryId).toBe(posted.entryId);
      const ap = (await port.trialBalance(BOOKS_1, MONTH)).data.find((a) => a.account === "20000");
      expect(ap?.balance).toBe("-2275.50"); // -2150.00 less 125.50
    });

    it("the same key again returns the first entry and posts nothing more", async () => {
      const port = await make(contractSeeds());
      const a = await port.postEntry(BOOKS_1, routineEntry(), "post-1");
      const b = await port.postEntry(BOOKS_1, routineEntry(), "post-1");
      expect(b.entryId).toBe(a.entryId);
      const ap = (await port.trialBalance(BOOKS_1, MONTH)).data.find((x) => x.account === "20000");
      expect(ap?.balance).toBe("-2275.50");
    });

    it("an entry whose lines do not sum to zero is refused as UNBALANCED and changes nothing", async () => {
      const port = await make(contractSeeds());
      const before = await port.trialBalance(BOOKS_1, MONTH);
      const bad = routineEntry({ lines: [{ account: "51000", amount: "10.00" }, { account: "20000", amount: "-9.99" }] });
      expect(await codeOf(() => port.postEntry(BOOKS_1, bad, "bad-1"))).toBe("UNBALANCED");
      expect((await port.trialBalance(BOOKS_1, MONTH)).meta.fingerprint).toBe(before.meta.fingerprint);
    });

    it("a key that was never used finds nothing", async () => {
      const port = await make(contractSeeds());
      expect(await port.findByKey(BOOKS_1, "never-used")).toBeNull();
    });

    it("TENANT: a key used for one client finds nothing when asked through another client", async () => {
      const port = await make(contractSeeds());
      await port.postEntry(BOOKS_1, routineEntry(), "post-1");
      expect(await port.findByKey(BOOKS_2, "post-1")).toBeNull();
    });

    it("TENANT: a post to one client leaves the other client's books untouched", async () => {
      const port = await make(contractSeeds());
      const before = await port.trialBalance(BOOKS_2, MONTH);
      await port.postEntry(BOOKS_1, routineEntry(), "post-1");
      expect((await port.trialBalance(BOOKS_2, MONTH)).meta.fingerprint).toBe(before.meta.fingerprint);
    });

    it("a document can be attached and gets an ID", async () => {
      const port = await make(contractSeeds());
      const doc = await port.attachDocument(BOOKS_1, { name: "receipt.pdf", mediaType: "application/pdf", sha256: "a".repeat(64) });
      expect(doc.documentId).toBeTruthy();
    });
  });
}
