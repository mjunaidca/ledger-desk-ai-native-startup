// Run by scripts/release.sh, never by hand. Step 44: a firm's releases of lessons, as the database's owner. The connection string
// comes from OWNER_URL and is never printed.
//   status <firm ID>                 the release in use, the canary and how they compare, and every change so far
//   rollback <firm ID> <release>     leaves that release for the one before it
//   off <firm ID>, on <firm ID>      switches the firm's learning off, or on again
//   numbers <firm ID> <seven numbers> the founder's numbers for the canary, the stop rules and the learning budget
import pg from "pg";
import { goBack, releaseStatus, setNumbers, SETTINGS, type Settings, switchLearning } from "../src/learning/founder";

const url = process.env.OWNER_URL;
if (!url) throw new Error("No connection string in OWNER_URL. Nothing was run.");
const [what, firmId = "", ...rest] = process.argv.slice(2);
/** Neon's branches for Ledger Desk, as in founder-marks-run.ts: which one this ran on is printed first. */
const BRANCHES: Record<string, string> = { "br-wandering-bar-awncvvrr": "production", "br-steep-glitter-aw94ew1n": "the dev branch (staging's database)" };
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const branch = (await client.query("SELECT current_setting('neon.branch_id', true) AS b")).rows[0]?.b as string | null;
  console.log(`Branch: ${branch ? (BRANCHES[branch] ?? "not one of Ledger Desk's two") : "a local database"}.`);
  if (what === "status") {
    const s = await releaseStatus(client, firmId);
    console.log(`${firmId}: release ${s.active || "none"} in use, ${s.canary ? `release ${s.canary} being tried` : "none being tried"}. Learning is ${s.learning}.`);
    if (s.measures) console.log(JSON.stringify(s.measures, null, 2));
    for (const e of s.events) console.log(`${e.n}. ${e.kind} of release ${e.release_no} (${e.why}, by ${e.by_who}); in use after it: ${e.active_no}`);
  } else if (what === "rollback" && /^[1-9]\d{0,8}$/.test(rest[0] ?? "")) {
    const said = await goBack(client, firmId, Number(rest[0]));
    console.log(`Release ${rest[0]}: ${said}. In use now: ${(await releaseStatus(client, firmId)).active || "no release"}.`);
  } else if ((what === "off" || what === "on") && !rest.length) {
    const said = await switchLearning(client, firmId, what);
    console.log(`Learning for ${firmId}: ${said}.${what === "off" ? " Nothing new is collected, proposed, tried, suggested or paid for. What was learned stays kept and unused." : ""}`);
  } else if (what === "numbers" && rest.length === SETTINGS.length) {
    await setNumbers(client, firmId, Object.fromEntries(SETTINGS.map((k, i) => [k, rest[i]])) as Settings);
    const { learning } = await releaseStatus(client, firmId);
    console.log(`Set for ${firmId}: ${SETTINGS.map((k, i) => `${k} ${rest[i]}`).join(", ")}. Learning is ${learning}.${learning === "off" ? " To use these numbers, run on." : ""}`);
  } else {
    console.log(`Say what to do: status <firm ID>, rollback <firm ID> <release number>, off <firm ID>, on <firm ID>, or numbers <firm ID> with these seven in order: ${SETTINGS.join(", ")}.`);
    process.exitCode = 1;
  }
} finally {
  await client.end();
}

// Assumed by Claude:
// - The founder runs this from their own terminal; Claude never sets the numbers.
