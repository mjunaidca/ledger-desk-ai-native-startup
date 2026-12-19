// Run by scripts/founder-marks.sh, never by hand. The founder's own records for step 25's measures (19 December 2026),
// as the database's owner. The connection string comes from OWNER_URL and is never printed.
//   list                       every firm: its ID, its name from sign-in, and whether it is marked
//   mark <firm ID>             a firm run by your students or friends: in the totals, and shown apart
//   unmark <firm ID>           takes the mark off
//   nudge <firm ID> [time]     you chased the firm (now, or at an ISO time such as 2026-12-18T09:30Z)
//   rehearsal <firm ID>        step 26: a firm run with an AI-played client, never a pilot; in no number of the report
//   not-rehearsal <firm ID>    takes that mark off
import pg from "pg";
import { firmsAndMarks, markFirm, markRehearsal, recordNudge } from "../src/usage/founder-marks";

const url = process.env.OWNER_URL;
if (!url) throw new Error("No connection string in OWNER_URL. Nothing was run.");
const [what, firmId, at] = process.argv.slice(2);
/** Neon's branches for Ledger Desk (read 19 December 2026): which one this ran on is printed first. */
const BRANCHES: Record<string, string> = { "br-wandering-bar-awncvvrr": "production", "br-steep-glitter-aw94ew1n": "the dev branch (staging's database)" };
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const branch = (await client.query("SELECT current_setting('neon.branch_id', true) AS b")).rows[0]?.b as string | null;
  console.log(`Branch: ${branch ?? "(not a Neon branch)"}, ${branch ? (BRANCHES[branch] ?? "not one of Ledger Desk's two") : "a local database"}.`);
  if (what === "list") {
    const firms = await firmsAndMarks(client);
    if (firms.length === 0) console.log("No firms yet.");
    for (const f of firms) console.log(`${f.firmId}  ${f.name ?? "(no name from sign-in)"}${f.studentOrFriend ? "  [student or friend]" : ""}${f.rehearsal ? "  [rehearsal]" : ""}`);
    console.log("Names are shown here only. Never copy them into a file in the repo.");
  } else if (what === "mark" || what === "unmark") {
    const r = await markFirm(client, String(firmId ?? ""), what === "mark");
    console.log(`${r.firmId}: ${r.studentOrFriend ? "marked as run by your students or friends" : "not marked"}. The weekly report reads this each time it runs.`);
  } else if (what === "rehearsal" || what === "not-rehearsal") {
    // Step 26: several firms in one run, so one copied connection string marks both rehearsal firms.
    const ids = process.argv.slice(3);
    if (ids.length === 0) ids.push("");
    for (const id of ids) {
      const r = await markRehearsal(client, id, what === "rehearsal");
      console.log(`${r.firmId}: ${r.rehearsal ? "a rehearsal (Rehearsal with an AI-played client, not a pilot): left out of every number of the weekly report" : "not a rehearsal"}. The report reads this each time it runs.`);
    }
  } else if (what === "nudge") {
    const r = await recordNudge(client, String(firmId ?? ""), at ?? new Date().toISOString());
    console.log(`Nudge recorded: ${r.firmId} at ${r.nudgedAt}. Month two started after this does not count for Day 30.`);
  } else {
    console.log("Say what to do: list, mark <firm ID>, unmark <firm ID>, rehearsal <firm ID ...>, not-rehearsal <firm ID ...>, or nudge <firm ID> [time].");
    process.exitCode = 1;
  }
} finally {
  await client.end();
}

// Assumed by Claude:
// - The founder runs this from their own terminal; Claude never sets a mark or records a nudge.
