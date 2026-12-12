// The contract, run against each adapter of the slice. The cross-client (TENANT) tests are
// part of the contract, so they run against every adapter too.
import { describe, expect, it } from "vitest";
import { exportFileFrom, fakeAdapter, nativeAdapterForTests, spreadsheetExportAdapter } from "../../src/dsor/adapters";
import { AdapterError } from "../../src/dsor/types";
import { MONTH, routineEntry } from "../kit";
import { BOOKS_1, contractSeeds, ledgerPortContract } from "./contract.shared";

ledgerPortContract("fake", async (seeds) => fakeAdapter(seeds));
ledgerPortContract("spreadsheet-export", async (seeds) => spreadsheetExportAdapter(seeds.map(exportFileFrom)));
ledgerPortContract("native-neon", async (seeds) => nativeAdapterForTests(seeds));

describe("the same made-up client gives the same figures through every adapter", () => {
  it("fake, spreadsheet export and our own ledger return the same trial balance", async () => {
    const seeds = contractSeeds();
    const ports = [fakeAdapter(seeds), spreadsheetExportAdapter(seeds.map(exportFileFrom)), await nativeAdapterForTests(seeds)];
    const balances = await Promise.all(
      ports.map(async (p) => (await p.trialBalance(BOOKS_1, MONTH)).data.map((a) => `${a.account}=${a.balance}`).sort()),
    );
    expect(balances[1]).toEqual(balances[0]);
    expect(balances[2]).toEqual(balances[0]);
  });
});

describe("our own ledger: posted entries are never changed (spec case 15)", () => {
  it("an update to a posted entry is refused by the database, as the app's own role", async () => {
    const port = await nativeAdapterForTests(contractSeeds());
    const posted = await port.postEntry(BOOKS_1, routineEntry(), "native-1");
    expect(await port.tryToChange(posted.entryId, "update")).toBe("refused");
    await port.close();
  });

  it("a delete of a posted entry is refused by the database, as the app's own role", async () => {
    const port = await nativeAdapterForTests(contractSeeds());
    const posted = await port.postEntry(BOOKS_1, routineEntry(), "native-1");
    expect(await port.tryToChange(posted.entryId, "delete")).toBe("refused");
    expect((await port.findByKey(BOOKS_1, "native-1"))?.entryId).toBe(posted.entryId);
    await port.close();
  });

  it("a correction is a new entry that reverses the old one; both stay on the ledger", async () => {
    const port = await nativeAdapterForTests(contractSeeds());
    const first = await port.postEntry(BOOKS_1, routineEntry(), "native-1");
    const reversal = routineEntry({
      memo: "Reverses the entry of 20 November",
      lines: [{ account: "51000", amount: "-125.50" }, { account: "20000", amount: "125.50" }],
      ruleId: "D3.17",
    });
    const second = await port.postEntry(BOOKS_1, reversal, "native-1-reversal");
    expect(second.entryId).not.toBe(first.entryId);
    expect((await port.findByKey(BOOKS_1, "native-1"))?.lines).toEqual(routineEntry().lines);
    const ap = (await port.trialBalance(BOOKS_1, MONTH)).data.find((a) => a.account === "20000");
    expect(ap?.balance).toBe("-2150.00");
    await port.close();
  });

  it("a post into a month that has been closed is refused as PERIOD_CLOSED", async () => {
    const port = await nativeAdapterForTests(contractSeeds());
    let code = "no error";
    try {
      await port.postEntry(BOOKS_1, routineEntry({ month: "2026-01", date: "2026-01-15" }), "native-old");
    } catch (e) {
      code = e instanceof AdapterError ? e.code : String(e);
    }
    expect(code).toBe("PERIOD_CLOSED");
    await port.close();
  });
});
