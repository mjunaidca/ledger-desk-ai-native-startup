// Step 51, test 1: which AI app can have made each call of a made-up firm's month. READ ONLY, free, no AI model.
// The call log doesn't name the app. But a call needs a token, and a token lives 15 minutes (auth.ts, accessTokenExpiresIn).
// Each new token leaves a row, with its app and its time. So an app without a token at that time can't have made the call.
// Copy into venture/product/scripts/ and run from venture/product, where .dev.vars holds DATABASE_URL (the dev branch = staging):
//   node scripts/app-record.mjs "Made-up ChatGPT Month" "Made-up Claude Month" > app-records.txt
// Prints no token, ID, address or person's name. It refuses any database but the dev branch.
import { readFileSync } from "node:fs";
import pg from "pg";

const DEV_BRANCH = "br-steep-glitter-aw94ew1n";
const LIVES_MS = 15 * 60_000;
const SLACK_MS = 60_000; // clocks may differ a little: a call this long after the end still counts as possible
const names = process.argv.slice(2);
if (!names.length || names.some((n) => !n.startsWith("Made-up "))) throw new Error('Give one or more firm names that start with "Made-up ". Nothing was read.');
const url = process.env.MONTH_RECORD_URL ?? readFileSync(".dev.vars", "utf8").match(/^DATABASE_URL="?([^"\n]+)"?/m)?.[1];
if (!url) throw new Error("No DATABASE_URL in .dev.vars. Nothing was read.");
const db = new pg.Client({ connectionString: url });
const q = async (sql, args) => (await db.query(sql, args)).rows;
const at = (d) => (d ? new Date(d).toISOString().replace("T", " ").slice(0, 19) : "no");
const APPS = [[/^https:\/\/chatgpt\.com\//, "ChatGPT"], [/claude-code-client-metadata$/, "Claude Code"], [/^https:\/\/claude\.ai\//, "Claude (web, desktop or phone)"]];
const appOf = (id) => APPS.find(([is]) => is.test(id))?.[1] ?? "another app";

try {
  await db.connect();
  const branch = (await q("SHOW neon.branch_id").catch(() => []))[0]?.["neon.branch_id"];
  if (branch !== DEV_BRANCH && process.env.MONTH_RECORD_TEST !== "local") throw new Error("This is not the dev branch. Nothing was read.");
  await db.query("BEGIN TRANSACTION READ ONLY");
  console.log(`What staging's database keeps, read ${at(new Date())} UTC. All times UTC. Made-up firms only.`);
  for (const name of names) {
    console.log(`\n== ${name}`);
    const firms = await q("SELECT id FROM organization WHERE name = $1", [name]);
    if (firms.length !== 1) { console.log(`${firms.length} firms with this name: nothing more read.`); continue; }
    const firm = firms[0].id;
    await q("SELECT set_config('app.firm_id', $1, true)", [firm]);
    const signers = new Set((await q("SELECT DISTINCT by FROM door_workpaper_marks WHERE firm_id = $1 AND kind = 'signed'", [firm])).map((r) => r.by));
    const tokens = await q('SELECT "clientId" AS app, "userId" AS person, "createdAt" AS made, "rotatedAt" AS rotated, revoked FROM "oauthRefreshToken" WHERE "referenceId" = $1 ORDER BY 3', [firm]);
    console.log("Each time an app was given a new token for this firm:");
    for (const t of tokens) console.log(`  ${at(t.made)}  ${appOf(t.app)}, ${signers.has(t.person) ? "for the person who signed the month" : "for someone else"}; exchanged for a new one: ${at(t.rotated)}; ended: ${at(t.revoked)}`);
    if (!tokens.length) console.log("  none");
    console.log("Each call, and the apps that had a living token at that time:");
    for (const c of await q("SELECT started_at, what FROM usage_jobs WHERE firm_id = $1 AND kind = 'mcp_call' ORDER BY started_at", [firm])) {
      const when = new Date(c.started_at).getTime();
      // A token's row keeps whole seconds, so the start gets the same slack as the end.
      const could = [...new Set(tokens.filter((t) => when >= new Date(t.made).getTime() - SLACK_MS && when <= new Date(t.made).getTime() + LIVES_MS + SLACK_MS).map((t) => appOf(t.app)))];
      console.log(`  ${at(c.started_at)}  ${c.what}: ${could.join(" or ") || "no app on record"}`);
    }
  }
} catch (e) {
  console.error(String(e?.message ?? e).replace(/postgres(ql)?:\/\/\S+/g, "[connection string removed]"));
  process.exitCode = 1;
} finally {
  await db.query("ROLLBACK").catch(() => {});
  await db.end().catch(() => {});
}
// Assumed by Claude: Better Auth 1.7.30 adds a row for each new token and keeps the old one, marked as exchanged, as its code says.
