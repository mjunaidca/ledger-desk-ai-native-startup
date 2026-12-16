// Step 22: a reviewer's marks kept in the firm's own coordinator (firm:<firmId>). Another firm's name never opens them.
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { FirmCoordinator } from "../../src/month/coordinator";

const open = (firmId: string) => {
  const ns = (env as Env).COORDINATOR;
  return ns.get(ns.idFromName(`firm:${firmId}`)) as unknown as FirmCoordinator;
};

describe("a reviewer's marks in the firm's coordinator", () => {
  it("come back for the same person, client and month, and for nobody else", async () => {
    const co = open("firm-drafts-a");
    await co.draftChange("firm-drafts-a", "u-rev", "client-1", "2026-12", { p1: "ok", p2: "q" }, ["p1", "p2"]);
    expect(await co.draftGet("firm-drafts-a", "u-rev", "client-1", "2026-12")).toEqual({ p1: "ok", p2: "q" });
    expect(await co.draftGet("firm-drafts-a", "u-rev-2", "client-1", "2026-12")).toEqual({});
    expect(await co.draftGet("firm-drafts-a", "u-rev", "client-2", "2026-12")).toEqual({});
    expect(await co.draftGet("firm-drafts-a", "u-rev", "client-1", "2026-11")).toEqual({});
  });
  it("another firm's ID is refused by this firm's object, to read and to write", async () => {
    const co = open("firm-drafts-a");
    await co.draftChange("firm-drafts-a", "u-rev", "client-1", "2026-12", { p1: "ok" }, ["p1"]);
    // Each call is awaited inside its own function: a refused call to a Durable Object handed straight to expect() was
    // also reported as unhandled, so `npm test` stopped before the database tests (found in step 24).
    await expect((async () => await co.draftGet("firm-drafts-b", "u-rev", "client-1", "2026-12"))()).rejects.toThrow(/another firm/);
    await expect((async () => await co.draftChange("firm-drafts-b", "u-rev", "client-1", "2026-12", { p1: "q" }, ["p1"]))()).rejects.toThrow(/another firm/);
    expect(await co.draftGet("firm-drafts-a", "u-rev", "client-1", "2026-12")).toEqual({ p1: "ok" });
  });
  it("two screens changing different entries at once both keep their marks, and null clears one (Codex review, 15 December 2026)", async () => {
    const co = open("firm-drafts-d");
    await Promise.all([
      co.draftChange("firm-drafts-d", "u-rev", "client-1", "2026-12", { p1: "ok" }, ["p1", "p2"]),
      co.draftChange("firm-drafts-d", "u-rev", "client-1", "2026-12", { p2: "q" }, ["p1", "p2"]),
    ]);
    expect(await co.draftGet("firm-drafts-d", "u-rev", "client-1", "2026-12")).toEqual({ p1: "ok", p2: "q" });
    expect(await co.draftChange("firm-drafts-d", "u-rev", "client-1", "2026-12", { p1: null }, ["p1", "p2"])).toEqual({ p2: "q" });
  });
  it("a person's ID with odd characters cannot reach another person's key", async () => {
    const co = open("firm-drafts-c");
    await co.draftChange("firm-drafts-c", "a", "b:c", "2026-12", { p1: "ok" }, ["p1"]);
    expect(await co.draftGet("firm-drafts-c", "a:b", "c", "2026-12")).toEqual({});
  });
});
