// Builds the ZIP for OpenAI's directory. The skills and the icon come from ../plugin, so both apps get the same ones.
//   node build.mjs          writes dist/package and dist/ledger-desk-chatgpt.zip, and lists what is still owed
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { check, filesIn } from "./check.mjs";

const here = dirname(fileURLToPath(import.meta.url));

/** Puts the package's files into a new folder. */
export function assemble(to) {
  rmSync(to, { recursive: true, force: true });
  mkdirSync(join(to, "assets"), { recursive: true });
  for (const f of ["plugin.json", "mcp.json"]) cpSync(join(here, f), join(to, f));
  cpSync(join(here, "../plugin/skills"), join(to, "skills"), { recursive: true, filter: (f) => !f.endsWith(".DS_Store") });
  cpSync(join(here, "../plugin/.claude-plugin/icon.png"), join(to, "assets/icon.png"));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const to = join(here, "dist/package"), zip = join(here, "dist/ledger-desk-chatgpt.zip");
  assemble(to);
  const { wrong, owed } = check(to);
  rmSync(zip, { force: true });
  if (wrong.length) { console.error(`Not built. Repair first:\n- ${wrong.join("\n- ")}`); process.exit(1); }
  execFileSync("zip", ["-q", "-X", zip, ...filesIn(to)], { cwd: to });
  console.log(`Built ${zip}\n${filesIn(to).map((f) => `  ${f}`).join("\n")}`);
  console.log(owed.length ? `Still owed before Submit:\n- ${owed.join("\n- ")}` : "Nothing owed in the package.");
}

// Assumed by Claude:
// - The machine has the zip command. macOS has it.
// - The plugin's slash commands stay out: OpenAI's package has skills and a server, and no commands folder.
