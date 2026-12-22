// Step 30, the cross-tenant suite: the stores that are not tables. Stored files carry the firm in their name, and a log
// line carries no question, answer or document text. Made-up data only, no model.
import { afterEach, describe, expect, it, vi } from "vitest";
import { evidenceKey, evidenceKeyOrNull, firmPrefix } from "../../src/platform/evidence-key";
import { answerMcp } from "../../src/mcp/server";
import { logJob } from "../../src/usage/usage";
import { CLIENT_1, LINK_SECRET, MONTH, NOW, PREPARER, RULES, world } from "../kit";
import { draftArgs } from "../draft-kit";

const SHA = "d".repeat(64);
afterEach(() => vi.restoreAllMocks());

describe("R2: a stored file's name carries its firm and client", () => {
  it("every kind of kept file sits under its own firm's prefix", () => {
    for (const name of [SHA, `${SHA}.txt`, `imports/${SHA}`]) {
      expect(evidenceKey("firm-a", "client-1", name).startsWith(firmPrefix("firm-a"))).toBe(true);
      expect(evidenceKey("firm-a", "client-1", name).startsWith(firmPrefix("firm-b"))).toBe(false);
    }
    // A firm whose ID starts like another's still has its own folder: the prefix ends with a slash.
    expect(evidenceKey("firm-ab", "client-1", SHA).startsWith(firmPrefix("firm-a"))).toBe(false);
  });
  it("a name from input that could point into another firm's folder names no file at all", () => {
    for (const name of [`../../firm-b/client-b1/${SHA}`, `x/${SHA}`, SHA.toUpperCase(), `${SHA}/`, "", `imports/../${SHA}`]) {
      expect(evidenceKeyOrNull("firm-a", "client-1", name), name).toBeNull();
      expect(() => evidenceKey("firm-a", "client-1", name)).toThrow();
    }
    for (const [firm, client] of [["firm-a/../firm-b", "client-1"], ["firm-a", "client-1/../../firm-b/client-b1"], ["", "client-1"]]) {
      expect(evidenceKeyOrNull(firm!, client!, SHA)).toBeNull();
    }
  });
});

describe("logs: what happened, never what was said", () => {
  it("a job's log line carries only the fields it is given, and its job number", () => {
    const lines: string[] = [];
    vi.spyOn(console, "log").mockImplementation((l: string) => void lines.push(l));
    logJob("job-1", { event: "tool", name: "draft_entry", ok: true });
    expect(lines.map((l) => JSON.parse(l))).toEqual([{ event: "tool", name: "draft_entry", ok: true, correlation: "job-1" }]);
  });
  it("a connector call with a client's words writes none of them to the log", async () => {
    const MARK = "Bluefin Marine owes 4471.18 for hull repair";
    const lines: string[] = [];
    for (const k of ["log", "warn", "error", "info"] as const) vi.spyOn(console, k).mockImplementation((...a: unknown[]) => void lines.push(a.map(String).join(" ")));
    const w = await world();
    await w.store.saveDocument("firm-a", CLIENT_1, { name: "bill.pdf", mediaType: "application/pdf", sha256: SHA });
    const args = draftArgs({ clientId: CLIENT_1, month: MONTH }, SHA, { vendor: MARK, date: "2026-11-21", total: "4471.18", currency: "USD", account: "51000" });
    const r = await answerMcp(
      new Request("https://ledger.test/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "draft_entry", arguments: { ...args, memo: MARK } } }) }),
      {
        person: PREPARER, store: w.store, door: w.door, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, origin: "https://ledger.test", now: () => NOW,
        // The connector's own log goes where the Worker's goes.
        log: (line: unknown) => console.log(JSON.stringify(line)),
        file: async () => new TextEncoder().encode(MARK),
        startMonth: async () => { throw new Error("not this test"); },
        desk: (clientId: string, month: string) => ({ about: { firmId: "firm-a", clientId, month }, desk: { openLink: async () => null, openPages: async () => [], brief: async () => null, takesEntries: async () => ({ ok: true }), entryArrived: async () => "told" } }),
      },
    );
    expect(await r!.text()).toContain("Bluefin");
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) {
      expect(l).not.toContain("Bluefin");
      expect(l).not.toContain("4471");
    }
  });
});

// Assumed by Claude:
// - The log test catches the console in the test's own Worker; logs written by Cloudflare itself are not seen here.
