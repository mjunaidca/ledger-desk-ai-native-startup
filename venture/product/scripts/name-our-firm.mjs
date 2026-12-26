// Step 46: names the firm that is our own company, once, by hand. Our own workers run in the named firm only, and no
// setting and no code can name one. It refuses when a firm is already named: moving our workers means that a person first
// deletes the name in Cloudflare, knowing that the open cases stay behind in the old firm.
//   node scripts/name-our-firm.mjs staging|production <firm ID>
import { execFile } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const [where, firmId = ""] = process.argv.slice(2);
const bucket = { staging: "ledger-desk-staging-evidence", production: "ledger-desk-prod-evidence" }[where];
const stop = (say) => { console.log(say); process.exit(1); };
if (!bucket || !/^[A-Za-z0-9_-]{1,64}$/.test(firmId)) stop("Say staging or production, then the firm's ID. Nothing was written.");
/** The same key as STARTED_IN in src/operations/ours.ts; test/operations/ours.test.ts compares them. */
const place = `${bucket}/operations/our-firm`;
const wrangler = (...args) => new Promise((ok) => execFile("npx", ["wrangler", "r2", "object", ...args, "--remote"], (e, out, err) => ok({ failed: Boolean(e), out, all: `${err}${out}` })));
const now = await wrangler("get", place, "--pipe");
if (!now.failed) stop(now.out.trim() === firmId ? "This firm is already named as our own. Nothing was written." : "Another firm is already named as our own. Nothing was written.");
if (!/does not exist|not found|10007/i.test(now.all)) stop("The store could not be read, so nothing was written.");
const dir = mkdtempSync(join(tmpdir(), "our-firm-"));
try {
  writeFileSync(join(dir, "name"), firmId);
  const put = await wrangler("put", place, "--file", join(dir, "name"), "--content-type", "text/plain");
  const back = await wrangler("get", place, "--pipe");
  if (put.failed || back.out.trim() !== firmId) stop("Nobody knows whether the name was written. Run this again: it says what the store holds.");
  console.log(`Our own firm on ${where} is now ${firmId}. It must also have the rehearsal mark and no clients.`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
// Assumed by Claude: one person runs this once, so two runs at the same moment are not guarded against. The firm's ID is not a secret.
