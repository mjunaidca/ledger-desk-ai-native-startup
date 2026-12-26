// Codex's review of the new design, 25 December 2026, finding 4: the setup page must know the made-up clients by ID,
// so that it never offers a real client's month. The page cannot import the server's template, so this holds the two together.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID } from "../../src/sample/template";

const page = readFileSync(join(import.meta.dirname, "../../web/src/pages/setup/set-up.tsx"), "utf8");

describe("the setup page", () => {
  it("names exactly the made-up clients the server makes", () => {
    const ids = page.match(/const SAMPLE_CLIENTS: ReadonlySet<string> = new Set\(\[([^\]]*)\]\)/)?.[1]?.split(",").map((t) => t.trim().replace(/"/g, "")).sort();
    expect(ids).toEqual([SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID].sort());
  });
  it("counts, starts and reports only those clients", () => {
    expect(page).toMatch(/const samples = \(clients \?\? \[\]\)\.filter\(\(c\) => SAMPLE_CLIENTS\.has\(c\.id\)\)/);
    expect(page).toMatch(/const toStart = samples\.filter/);
    expect(page).toMatch(/const running = started \?\? samples\.find/);
    expect(page).not.toMatch(/clients\?\.find\(\(c\) => c\.state\)/);
  });
});

// Assumed by Claude:
// - A real client is never given one of the two made-up IDs. The server makes those IDs itself.
