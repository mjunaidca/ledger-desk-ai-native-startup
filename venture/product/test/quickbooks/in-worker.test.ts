// Step 45: QuickBooks is off until every setting is there, and off means refused, never another client's or our own books.
import { describe, expect, it } from "vitest";
import type { RecordsConnection } from "../../src/db/records-connection";
import { quickbooksPages, withQuickbooks } from "../../src/dsor/adapters/quickbooks/in-worker";
import { BOOKS_1 } from "../contract/contract.shared";

const all = { QUICKBOOKS: "on", QUICKBOOKS_CLIENT_ID: "made-up-app", QUICKBOOKS_CLIENT_SECRET: "made-up-app-word", CONNECTIONS_KEY: btoa("k".repeat(32)), QUICKBOOKS_ENVIRONMENT: "sandbox", APP_ORIGIN: "https://ledger-desk.test" };
const records = { tx: async () => { throw new Error("not reached"); } } as unknown as RecordsConnection;
const others = () => { throw new Error("other books were opened"); };
const open = (env: object, r: RecordsConnection | undefined = records) => withQuickbooks(env as LedgerDeskEnv, r, others)(BOOKS_1, "quickbooks-online");

describe("QuickBooks in the Worker", () => {
  it("opens with every setting there", () => expect(open(all).name).toBe("quickbooks-online"));
  it("is refused as not connected when any one setting is missing, or the environment is not one we know", () => {
    for (const k of Object.keys(all)) expect(() => open({ ...all, [k]: undefined }), k).toThrow("not connected");
    expect(() => open({ ...all, QUICKBOOKS_ENVIRONMENT: "live" })).toThrow("not connected");
    expect(() => withQuickbooks(all as unknown as LedgerDeskEnv, undefined, others)(BOOKS_1, "quickbooks-online")).toThrow("not connected");
  });
  it("is refused when the switch is anything but the exact word on", () => {
    for (const QUICKBOOKS of ["", "off", "ON", "true", " on"]) expect(() => open({ ...all, QUICKBOOKS }), QUICKBOOKS).toThrow("not connected");
  });
  it("the connect page is there with every setting, and for Intuit's practice companies only", () => {
    const page = (over: object = {}) => quickbooksPages({ ...all, LINK_SECRET: "made-up-link-word", ...over } as unknown as LedgerDeskEnv, records, {} as never);
    expect(page()).not.toBeNull();
    for (const k of [...Object.keys(all), "LINK_SECRET"]) expect(page({ [k]: undefined }), k).toBeNull();
    expect(page({ QUICKBOOKS: "ON" })).toBeNull();
    expect(page({ QUICKBOOKS_ENVIRONMENT: "production" })).toBeNull();
  });
  it("leaves every other client's books to the ones who opened them before", () => {
    const mine = {} as never;
    expect(withQuickbooks(all as unknown as LedgerDeskEnv, records, () => mine)(BOOKS_1, "native-postgres")).toBe(mine);
  });
});

// Assumed by Claude: None.
