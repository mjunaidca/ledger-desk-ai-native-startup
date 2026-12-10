import { readFileSync } from "node:fs";

// Reads KEY=value lines from .dev.vars (git-ignored). Used by the scripts and
// tests that run in Node; the deployed Worker gets the same values from
// a Worker secret (`cf workers secrets update`).
export function readDevVars(path = ".dev.vars"): Record<string, string> {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    throw new Error(`${path} not found: copy .dev.vars.example to .dev.vars and fill in ADMIN_DATABASE_URL`);
  }
  const vars: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*"?(.*?)"?\s*$/);
    if (m) vars[m[1]] = m[2];
  }
  return vars;
}
