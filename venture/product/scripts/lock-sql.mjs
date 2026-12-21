// Adds new SQL files under src/ to src/db/sql-parts.lock.json (B8, step 28). It never changes a file that is
// already locked: an applied part is not edited; its change goes in a new file.
// node scripts/lock-sql.mjs
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { createHash } from "node:crypto";

const root = new URL("..", import.meta.url).pathname;
const LOCK = join(root, "src/db/sql-parts.lock.json");
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : n.endsWith(".sql") ? [join(d, n)] : []));
let lock = { files: {} };
try { lock = JSON.parse(readFileSync(LOCK, "utf8")); } catch {}
let added = 0;
for (const f of walk(join(root, "src")).sort()) {
  const file = relative(root, f).split(sep).join("/");
  if (file in lock.files) continue;
  lock.files[file] = createHash("sha256").update(readFileSync(f)).digest("hex");
  added += 1;
  console.log(`locked ${file}`);
}
writeFileSync(LOCK, `${JSON.stringify({ about: "Fingerprints of the SQL files under src/. An applied file is never edited; see B8 in scripts/check-architecture.mjs.", files: Object.fromEntries(Object.entries(lock.files).sort()) }, null, 2)}\n`);
console.log(`${added} file(s) added; ${Object.keys(lock.files).length} in the lock.`);
// Assumed by Claude: every SQL file under src/ on 20 December 2026 is what production and the tests run today.
