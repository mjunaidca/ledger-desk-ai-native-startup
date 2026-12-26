// Changes one thing at a time in a copy of the repository's pages, and checks that a check script notices. Used by
// break-story.mjs here and by step 51's break-capstone.mjs. The real files are never touched. Assumed by Claude: None.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** `breaks` are [what is wrong, file, text or pattern, new text, words the check must say]. A null new text removes the file. `args` go to the check. */
export function breakChecks(check, breaks, args = []) {
  const at = mkdtempSync(join(tmpdir(), "break-checks-"));
  let missed = 0;
  try {
    cpSync(".", at, { recursive: true, filter: (from) => !/(^|\/)(node_modules|\.git|\.wrangler|dist)(\/|$)|\.(mp4|webm|zip|pdf)$/.test(from) });
    const run = () => spawnSync("node", [check, ...args], { cwd: at, encoding: "utf8" });
    const clean = run();
    if (clean.status !== 0) throw new Error(`The check fails before anything is broken:\n${clean.stdout}${clean.stderr}`);
    for (const [name, file, from, to, words] of breaks) {
      const path = join(at, file), before = readFileSync(path, "utf8");
      if (to === null) rmSync(path);
      else {
        const after = before.replace(from, () => to);
        if (after === before) throw new Error(`Cannot break "${name}": the text is not there.`);
        writeFileSync(path, after);
      }
      const { status, stdout } = run();
      const line = stdout.split("\n").slice(2).find((l) => l.includes(words));
      if (status !== 1 || !line) missed++;
      console.log(`${status === 1 && line ? "noticed" : "MISSED"}: ${name}${line ? ` (${line.slice(0, 150)})` : ""}`);
      writeFileSync(path, before);
    }
  } finally {
    rmSync(at, { recursive: true, force: true });
  }
  console.log(`${breaks.length - missed} of ${breaks.length} noticed.`);
  process.exitCode = missed ? 1 : 0;
}
