import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readDevVars } from "../src/devvars";
import { readNotesAs, readNotesWithNoCompany } from "../src/notes";

// These tests talk to the real database in .dev.vars. They run as BOTH roles:
// toolkit_owner owns the table (FORCE ROW LEVEL SECURITY is what walls it in),
// toolkit_worker is the Worker's login (walled by row-level security as a non-owner).
const vars = readDevVars();
const roles = [
  ["toolkit_owner", vars.OWNER_DATABASE_URL],
  ["toolkit_worker", vars.DATABASE_URL],
] as const;

describe.each(roles)("the wall, as %s", (_role, url) => {
  const db = new pg.Client({ connectionString: url });
  beforeAll(() => db.connect());
  afterAll(() => db.end());

  it("as shop-a, returns only shop-a's rows", async () => {
    const rows = await readNotesAs(db, "shop-a");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.company_id === "shop-a")).toBe(true);
  });

  it("as shop-a asking for shop-b's rows, returns nothing", async () => {
    expect(await readNotesAs(db, "shop-a", "shop-b")).toEqual([]);
  });

  it("with no company set, returns nothing, not everything", async () => {
    expect(await readNotesWithNoCompany(db)).toEqual([]);
  });
});
