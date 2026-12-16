// Step 23: events are read from the case file's month changes. The firm wall is the database's own
// (forced row-level security), so another firm's changes never come back, whatever the position asked for.
import { afterEach, describe, expect, it } from "vitest";
import { transitionsOver } from "../../src/mcp/transitions";
import { postgresCaseFile } from "../../src/ssor/postgres-case-file";
import { CLIENT_1, FIRM_A, FIRM_B, MONTH } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});

describe("month changes for events", () => {
  it("returns only the reader's firm, oldest first, and a position never repeats or skips a change", async () => {
    const db = await freshLedger();
    open.push(db);
    const cf = postgresCaseFile(db.records);
    const A = { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
    const B = { firmId: FIRM_B, clientId: CLIENT_1, month: MONTH };
    await cf.openMatter(A, "2026-12-05T08:00:00.000Z");
    await cf.openMatter(B, "2026-12-05T08:00:00.000Z");
    await cf.setState(A, "started", "2026-12-05T08:01:00.000Z");
    await cf.setState(B, "started", "2026-12-05T08:01:00.000Z");
    await cf.setState(B, "stopped", "2026-12-05T08:02:00.000Z");
    await cf.setState(A, "waiting_approval", "2026-12-05T08:03:00.000Z");

    const readA = transitionsOver(db.records, FIRM_A);
    const all = await readA(null, 50);
    expect(all.map((t) => t.toState)).toEqual(["started", "waiting_approval"]);
    expect(all.every((t) => t.workflowId.startsWith(`close-${FIRM_A}-`))).toBe(true);

    const first = await readA(null, 1);
    const rest = await readA({ at: first[0]!.at, matterId: first[0]!.matterId, step: first[0]!.step }, 50);
    expect([...first, ...rest]).toEqual(all);
    expect(await readA({ at: all[1]!.at, matterId: all[1]!.matterId, step: all[1]!.step }, 50)).toEqual([]);

    const readB = transitionsOver(db.records, FIRM_B);
    expect((await readB(null, 50)).map((t) => t.toState)).toEqual(["started", "stopped"]);
  });
});

// Assumed by Claude:
// - Plain PostgreSQL 17 with forced row-level security stands in for Neon here, as in the other database tests.
