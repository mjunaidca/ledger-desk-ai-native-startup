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
    path.join(product, "src/dashboard/view.ts"),
    path.join(product, "src/approval/outcomes.ts"),
    path.join(product, "src/approval/press-flow.ts"),
    // Imported by a screen too, directly or through one above (found 19 December 2026; test/native/screens.node.ts
    // now fails when a screen reaches a file under src/ that is not listed here).
    path.join(product, "src/approval/signing.ts"),
    path.join(product, "src/auth/own-path.ts"),
    path.join(product, "src/auth/roles.ts"),
    path.join(product, "src/auth/sso-refusals.ts"),
    path.join(product, "src/billing/types.ts"),
    path.join(product, "src/controls/types.ts"),
    path.join(product, "src/controls/words.ts"),
    path.join(product, "src/dsor/money.ts"),
    path.join(product, "src/dsor/types.ts"),
    path.join(product, "src/month/end-state.ts"),
    path.join(product, "src/month/stopped-month.ts"),
    path.join(product, "src/operations/case.ts"),
  ];
}

export function screenSourceHash() {
  const h = createHash("sha256");
  for (const f of screenSources()) h.update(path.relative(product, f)).update("\0").update(readFileSync(f)).update("\0");
  return h.digest("hex");
}
