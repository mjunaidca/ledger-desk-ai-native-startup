// Step 51, test 1: what the database keeps about one made-up firm's month, taken in an AI app. READ ONLY, free, no AI model.
// Copy into venture/product/scripts/ and run from venture/product, where .dev.vars holds DATABASE_URL (the dev branch = staging):
//   node scripts/month-record.mjs "Made-up ChatGPT Month" "Made-up Claude Month" > month-records.txt
// Prints no ID, no address, no person's name and no text a person wrote. It refuses any database but the dev branch.
import { readFileSync } from "node:fs";
import pg from "pg";

const DEV_BRANCH = "br-steep-glitter-aw94ew1n";
const names = process.argv.slice(2);
if (!names.length || names.some((n) => !n.startsWith("Made-up "))) throw new Error('Give one or more firm names that start with "Made-up ". Nothing was read.');
const url = process.env.MONTH_RECORD_URL ?? readFileSync(".dev.vars", "utf8").match(/^DATABASE_URL="?([^"\n]+)"?/m)?.[1];
if (!url) throw new Error("No DATABASE_URL in .dev.vars. Nothing was read.");
const db = new pg.Client({ connectionString: url });
const q = async (sql, args) => (await db.query(sql, args)).rows;
const at = (d) => (d ? new Date(d).toISOString().replace("T", " ").slice(0, 19) : "?");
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
    const firms = await q('SELECT id, "createdAt" AS made FROM organization WHERE name = $1', [name]);
    if (firms.length !== 1) { console.log(`${firms.length} firms with this name: nothing more read.`); continue; }
    const [{ id: firm, made }] = firms;
    await q("SELECT set_config('app.firm_id', $1, true)", [firm]);
    console.log(`Made ${at(made)}`);
    console.log("AI apps a person has allowed for this firm, and still connected:");
    const yes = await q('SELECT "clientId" AS app, "createdAt" AS made FROM "oauthConsent" WHERE "referenceId" = $1 ORDER BY 2', [firm]);
    for (const y of yes) console.log(`  ${at(y.made)}  ${appOf(y.app)}`);
    if (!yes.length) console.log("  none");
    const months = await q("SELECT matter_id, client_id, month, started_at FROM matters WHERE firm_id = $1 ORDER BY started_at", [firm]);
    if (!months.length) console.log("No month was started.");
    for (const m of months) {
      console.log(`Month ${m.month} of ${m.client_id}`);
      const lines = [[m.started_at, "the month is opened"]];
      for (const s of await q("SELECT from_state, to_state, at FROM matter_transitions WHERE firm_id = $1 AND matter_id = $2 ORDER BY step", [firm, m.matter_id])) lines.push([s.at, `the month moves from ${s.from_state} to ${s.to_state}`]);
      for (const t of await q(`SELECT t.written_at AS at, t.to_state, t.actor, p.prepared_by, mem.kind FROM door_transitions t JOIN door_proposals p USING (proposal_id)
          LEFT JOIN door_members mem ON mem.firm_id = t.firm_id AND mem.user_id = t.actor WHERE t.firm_id = $1 AND p.client_id = $2 AND p.month = $3`, [firm, m.client_id, m.month]))
        lines.push([t.at, `an entry becomes ${t.to_state}, by ${t.kind === "human" ? "a person" : t.kind === "ai" ? "the AI" : "the product"}`]);
      const papers = await q("SELECT w.body, k.at FROM door_workpapers w JOIN door_workpaper_marks k USING (workpaper_id) WHERE w.firm_id = $1 AND w.client_id = $2 AND w.month = $3 AND k.kind = 'signed'", [firm, m.client_id, m.month]);
      for (const [when, n] of Object.entries(Object.groupBy(papers, (p) => String(p.at))).map(([w, rows]) => [w, rows.length])) lines.push([when, `${n} balance${n === 1 ? "" : "s"} signed by the reviewer`]);
      lines.sort((a, b) => new Date(a[0]) - new Date(b[0]));
      for (const [when, what] of lines) console.log(`  ${at(when)}  ${what}`);
    }
    console.log("What was asked through an AI app or our own chat:");
    const asked = await q("SELECT started_at, kind, what, client_id, month FROM usage_jobs WHERE firm_id = $1 AND kind <> 'month_close' ORDER BY started_at", [firm]);
    for (const j of asked) console.log(`  ${at(j.started_at)}  ${j.kind === "mcp_call" ? `connector: ${j.what}` : "our own chat"}${j.client_id ? `, ${j.client_id}` : ""}${j.month ? ` ${j.month}` : ""}`);
    if (!asked.length) console.log("  nothing");
    const cost = await q("SELECT count(*)::int AS calls FROM usage WHERE firm_id = $1", [firm]);
    console.log(`Calls to an AI model by the product: ${cost[0].calls}`);
  }
} catch (e) {
  console.error(String(e?.message ?? e).replace(/postgres(ql)?:\/\/\S+/g, "[connection string removed]"));
  process.exitCode = 1;
} finally {
  await db.query("ROLLBACK").catch(() => {});
  await db.end().catch(() => {});
}
// Assumed by Claude: a consent belongs to the firm in its referenceId, as src/auth/auth.ts writes it. "Disconnect" deletes it, so an app
// that was disconnected since isn't listed, and the list alone can't say which app made one call.
