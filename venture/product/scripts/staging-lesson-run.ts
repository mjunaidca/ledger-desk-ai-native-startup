// Run by scripts/staging-lesson.sh, never by hand. Writes to the Neon DEV branch only.
import pg from "pg";
import { seedLessonMonths, SHOWN } from "../src/db/dev-lesson";
import { SAMPLE_WORK_CLIENT_ID } from "../src/sample/template";

const DEV_BRANCH = "br-steep-glitter-aw94ew1n"; // project ledger-desk, branch dev, as in dev-add-client-run.ts
const SHARE = 50;
const url = process.env.SETUP_URL;
const [firmId] = process.argv.slice(2);
if (!url || !firmId || process.argv.length !== 3) throw new Error("Usage: zsh scripts/staging-lesson.sh <firm ID>. Nothing was run.");
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const branch = (await client.query("SHOW neon.branch_id").catch(() => ({ rows: [{ "neon.branch_id": "not a Neon database" }] }))).rows[0]?.["neon.branch_id"];
  if (branch !== DEV_BRANCH) throw new Error(`This database is ${String(branch)}, not the dev branch. Nothing was run.`);
  console.log(`Dev branch ${branch}: confirmed.`);
  await client.query("BEGIN");
  try {
    const s = await seedLessonMonths((t, p) => client.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows), firmId);
    await client.query("COMMIT");
    console.log(`- ${SAMPLE_WORK_CLIENT_ID}: ${s.kept} made-up finished months added (${s.months.join(", ")})`);
    console.log(`- one made-up line in ${s.openMonth} to show the suggestion on: ${SHOWN.ref}, ${SHOWN.vendor}, ${SHOWN.amount}`);
    const inTrial = s.bucket < SHARE * 100;
    console.log(`- ${s.openMonth} ${inTrial ? "WILL" : "will NOT"} be in the trial of release ${s.nextRelease} at a share of ${SHARE} in 100 (its number is ${s.bucket}, and under ${SHARE * 100} is in)`);
    console.log(inTrial ? `- Don't open ${s.openMonth} on staging until the trial has started.` : "- Use another fresh made-up firm for the showing.");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  }
} finally {
  await client.end();
}

// Assumed by Claude:
// - A share of 50 in 100 is for this made-up firm only. It is not the founder's number for real firms.
