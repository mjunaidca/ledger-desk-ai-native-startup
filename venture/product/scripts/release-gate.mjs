// Step 34: may this commit go to production? cloudflare.config.ts runs this for every production deploy, so a deploy
// stops here unless GitHub ran the tests, the rules build and the connector eval on this exact commit and all passed.
//   node scripts/release-gate.mjs     exit 0: may go; 1: blocked, with the reasons
// It asks GitHub's public API and sends no key. A rollback does not come this way, so it is never blocked.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export const NEEDED = ["checks", "rules build", "connector eval"];
const REPO = "mjunaidca/ledger-desk-ai-native-startup";

export const APPS = ["Claude on the web", "Claude Desktop", "ChatGPT"];
export const screensNow = () => createHash("sha256").update(readFileSync(new URL("../src/mcp/screens.generated.ts", import.meta.url))).digest("hex").slice(0, 16);

/** No test here can see a screen drawn inside an app, so a person looks (docs/client-matrix.md). Their look counts for the screens they saw. */
export const notLooked = (looked, screens) =>
  APPS.filter((a) => looked[a]?.screens !== screens || looked[a]?.passed !== true).map((a) => `nobody has seen these screens open in ${a}`);

/** Why this commit may not go out; an empty list lets it go. The newest run of each check is the one that counts. */
export function whyNot(runs, { changed = false } = {}) {
  const why = changed ? ["venture/product has changes that are not committed, so no check has seen them"] : [];
  for (const name of NEEDED) {
    const last = runs.filter((r) => r.name === name && r.app?.slug === "github-actions").sort((a, b) => String(b.started_at).localeCompare(String(a.started_at)))[0];
    if (!last) why.push(`"${name}" has not run on this commit`);
    else if (last.status !== "completed") why.push(`"${name}" is still running`);
    else if (last.conclusion !== "success") why.push(`"${name}" ended as ${last.conclusion}`);
  }
  return why;
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const cwd = new URL("..", import.meta.url).pathname;
  const git = (...a) => execFileSync("git", a, { cwd }).toString().trim();
  const sha = git("rev-parse", "HEAD");
  let why;
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/commits/${sha}/check-runs?per_page=100`, { headers: { accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(20_000) });
    why = r.ok ? whyNot((await r.json()).check_runs, { changed: git("status", "--porcelain", ".") !== "" }) : [`GitHub answered ${r.status} for this commit: is it pushed?`];
  } catch (e) {
    why = [`GitHub could not be asked (${e.message}), so nothing is known about this commit`];
  }
  why.push(...notLooked(JSON.parse(readFileSync(new URL("../docs/verification/apps-looked.json", import.meta.url), "utf8")), screensNow()));
  console.log(why.length ? `Production is blocked for ${sha.slice(0, 7)}:\n- ${why.join("\n- ")}` : `All checks passed on ${sha.slice(0, 7)}.`);
  process.exit(why.length ? 1 : 0);
}

// Assumed by Claude:
// - A look in an app stands until our screens change. An app that changes on its own is noticed only at the next look.
// - The repository stays public. If it becomes private, GitHub answers 404 and every production deploy is blocked until this has a key.
