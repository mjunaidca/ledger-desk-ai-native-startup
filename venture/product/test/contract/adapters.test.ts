// The contract, run against the two adapters that need no database. The cross-client (TENANT)
// tests are part of the contract, so they run against every adapter too. Our own ledger passes
// the same contract in test/native/native-ledger.node.ts, against a real Postgres.
import { exportFileFrom, fakeAdapter, spreadsheetExportAdapter } from "../../src/dsor/adapters";
import { ledgerPortContract } from "./contract.shared";

ledgerPortContract("fake", async (seeds) => fakeAdapter(seeds));
ledgerPortContract("spreadsheet-export", async (seeds) => spreadsheetExportAdapter(seeds.map(exportFileFrom)));
