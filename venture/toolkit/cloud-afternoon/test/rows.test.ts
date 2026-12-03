import { describe, expect, it } from "vitest";
import { handleRows } from "../src/rows";

// The Worker layer: /rows refuses before any query when no company is set.
describe("/rows in the Worker", () => {
  const noDb = async () => {
    throw new Error("the database must not be called");
  };

  it("refuses with 400 and never queries when no company is set", async () => {
    const res = await handleRows(new Request("https://x/rows"), noDb);
    expect(res.status).toBe(400);
  });

  it("refuses a badly formed company before any query", async () => {
    const res = await handleRows(new Request("https://x/rows", { headers: { "x-test-company": "Shop_A" } }), noDb);
    expect(res.status).toBe(400);
  });
});
