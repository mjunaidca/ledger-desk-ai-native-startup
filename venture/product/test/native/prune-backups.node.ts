// Step 30, the founder's pick 1a (22 December 2026): our own backup files are deleted after 30 days, so the promise
// "within 30 days, except the copies the deletion page lists" holds for our own copies too.
import { mkdtempSync, readdirSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain script, without types
import { pruneBackups } from "../../scripts/prune-backups.mjs";

describe("our own backups older than 30 days are deleted", () => {
  it("deletes only our backup files older than 30 days, and nothing else in the folder", () => {
    const dir = mkdtempSync(join(tmpdir(), "prune-"));
    const now = new Date("2026-12-22T12:00:00Z");
    const make = (name: string, daysOld: number) => {
      writeFileSync(join(dir, name), "x");
      const t = new Date(now.getTime() - daysOld * 86_400_000);
      utimesSync(join(dir, name), t, t);
    };
    make("production-br-x-old.dump", 31);
    make("counts-staging-old.txt", 40);
    make("counts-restored-old.txt", 40);
    make("dev-br-y-recent.dump", 29);
    make("notes.txt", 90); // not ours: never touched
    const gone = pruneBackups(dir, 30, now);
    expect(gone.sort()).toEqual(["counts-restored-old.txt", "counts-staging-old.txt", "production-br-x-old.dump"]);
    expect(readdirSync(dir).sort()).toEqual(["dev-br-y-recent.dump", "notes.txt"]);
  });

});
