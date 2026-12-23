// Step 34: which code a deployed Worker runs. The build writes this stamp beside the screens (/build.txt, wrangler.config.ts),
// and the connector eval compares it with its own checkout, so a score never counts for code staging is not running.
//   node scripts/build-stamp.mjs <file>
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

/** What a deploy is made of. Notes, tests and evals are left out: changing them changes nothing that runs. */
const DEPLOYED = ["src", "web", "cloudflare.config.ts", "wrangler.config.ts", "package-lock.json"];

/** A hash of the deployed files' names and contents, the same before and after a commit or a merge. */
export function stamp(root = new URL("..", import.meta.url).pathname) {
  const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ...DEPLOYED], { cwd: root, maxBuffer: 1 << 26 }).toString().split("\0").filter(Boolean);
  const all = createHash("sha256");
  for (const f of [...new Set(files)].sort()) if (existsSync(`${root}/${f}`)) all.update(`${f}\0${createHash("sha256").update(readFileSync(`${root}/${f}`)).digest("hex")}\n`);
  return all.digest("hex").slice(0, 32);
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  if (!process.argv[2]) { console.log("Name the file to write."); process.exit(1); }
  writeFileSync(process.argv[2], `${stamp()}\n`);
}
