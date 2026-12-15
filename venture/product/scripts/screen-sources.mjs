// Step 22: the files the screens are built from, and one hash over them, so a test can tell a stale bundle
// (src/mcp/screens.generated.ts) from a current one. Added after the Codex review, 15 December 2026.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const product = path.resolve(import.meta.dirname, "..");
const walk = (d) => readdirSync(d).sort().flatMap((n) => { const f = path.join(d, n); return statSync(f).isDirectory() ? walk(f) : [f]; });

export function screenSources() {
  return [
    ...walk(path.join(product, "web/screens")),
    ...walk(path.join(product, "web/src")),
    path.join(product, "web/vite.screens.config.ts"),
    path.join(product, "src/needs/view.ts"),
    path.join(product, "src/approval/press-flow.ts"),
  ];
}

export function screenSourceHash() {
  const h = createHash("sha256");
  for (const f of screenSources()) h.update(path.relative(product, f)).update("\0").update(readFileSync(f)).update("\0");
  return h.digest("hex");
}
