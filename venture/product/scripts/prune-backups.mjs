// Step 30, the founder's pick 1a (22 December 2026): our own backup files in ~/ledger-desk-backups/ are deleted once
// they are older than 30 days, so a leaving firm's data does not outlive the promise in our own copies.
// Only the files backup-branch-run.mjs writes are touched: *.dump and the counts-*.txt files. Called after each backup.
import { readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const OURS = /^(?:(?:dev|production|staging)-.*\.dump|counts-.*\.txt)$/;

/** Deletes our backup files older than `days`; returns their names. */
export function pruneBackups(dir, days = 30, now = new Date()) {
  const limit = now.getTime() - days * 86_400_000;
  const gone = [];
  for (const name of readdirSync(dir)) {
    if (!OURS.test(name)) continue;
    const at = statSync(join(dir, name)).mtime.getTime();
    if (at < limit) { rmSync(join(dir, name)); gone.push(name); }
  }
  return gone;
}

// Assumed by Claude:
// - A file's last-changed time is its backup time; the script never changes a dump after writing it.
// - "staging-" is matched too, in case a dump is ever named by its environment rather than "dev".
