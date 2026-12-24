// Step 37: the founder's own script for a disputed month, run as a real process against a throwaway database.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";
import { A, world } from "./kit";

const run = (url: string, ...args: string[]) =>
  promisify(execFile)("zsh", ["scripts/billing-dispute.sh", ...args], { env: { ...process.env, OWNER_URL: url } }).then((r) => r.stdout, (e: { stdout: string }) => `FAILED ${e.stdout}`);

describe("scripts/billing-dispute.sh", () => {
  it("lists a dispute, takes one decision, and refuses a second", async () => {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-2", "2026-10", "2026-11-28T10:00:00Z");
    await w.run(A, "2026-12-01T03:00:00Z");
    expect(await w.store.dispute(A, { clientId: "client-2", month: "2026-10", by: `own-${A}`, reason: "wrong account", at: "2026-12-02T00:00:00Z" })).toBe("raised");
    const url = `postgresql://ledger_owner@${w.d.connectionStringFor("x").split("@")[1]}`;
    expect(await run(url, "list")).toMatch(/client-2 {2}2026-10 {2}waiting for you\n +They said: wrong account/);
    expect(await run(url, "refuse", A, "client-2", "2026-10")).toMatch(/FAILED[\s\S]*Say why/);
    expect(await run(url, "uphold", A, "client-2", "2026-10", "You were right.")).toContain("Upheld. The credit is not made yet");
    expect((await w.store.charges(A)).map((c) => c.answer)).toContain("You were right.");
    expect(await run(url, "refuse", A, "client-2", "2026-10", "No.")).toMatch(/FAILED[\s\S]*already decided/);
    expect(await run(url, "list")).toContain("upheld, credit not made yet");
    await w.run(A, "2026-12-03T03:00:00Z");
    expect(await run(url, "list")).toContain("upheld, credited in full");
  }, 120_000); // It starts the script six times; on a busy computer that passed the usual 30 seconds.
});

// Assumed by Claude: None.
