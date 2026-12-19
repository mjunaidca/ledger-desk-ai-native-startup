// Run by scripts/rehearse-parts.sh, never by hand (docs/deploy.md, section 2, step 2). Tries every database part that
// is missing on the branch inside one transaction, as the database's owner, checks each part's marker inside it, and
// rolls the whole transaction back. Then it checks that nothing stayed: each marker reads "not there" again and no
// role the parts make is left. Names and yes or no only; never a row, never the connection string.
import { readFileSync } from "node:fs";
import pg from "pg";
import { PARTS } from "../src/db/dev-setup";

const BRANCHES: Record<string, string> = { production: "br-wandering-bar-awncvvrr", dev: "br-steep-glitter-aw94ew1n" };
const expect = process.env.EXPECT ?? "";
const url = process.env.SETUP_URL;
if (!url || !BRANCHES[expect]) throw new Error("No connection string, or EXPECT is not production or dev. Nothing was run.");
const client = new pg.Client({ connectionString: url });
await client.connect();
const q = (t: string, p?: unknown[]) => client.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
const roles = async () => (await q("SELECT rolname FROM pg_roles WHERE rolname NOT LIKE 'pg\\_%' ORDER BY 1")).map((r: Record<string, unknown>) => String(r.rolname));
try {
  const branch = String((await q("SELECT current_setting('neon.branch_id', true) AS b"))[0]?.b ?? "");
  if (branch !== BRANCHES[expect]) throw new Error(`This database is ${branch || "not a Neon branch"}, not the ${expect} branch. Nothing was run.`);
  console.log(`Branch ${branch} (${expect}): confirmed.`);
  const missing = [];
  for (const part of PARTS) if ((await q(part.marker))[0]?.there !== true) missing.push(part);
  if (missing.length === 0) {
    console.log("Every part is already there; nothing to rehearse.");
  } else {
    const rolesBefore = await roles();
    await q("BEGIN");
    try {
      for (const part of missing) {
        try {
          await q(readFileSync(part.file, "utf8"));
        } catch (e) {
          throw new Error(`"${part.name}" failed inside the rehearsal: ${(e as Error).message}`);
        }
        const there = (await q(part.marker))[0]?.there === true;
        console.log(`${part.name}: ran inside the transaction; its marker says ${there ? "there" : "NOT THERE"}`);
        if (!there) throw new Error(`"${part.name}" ran but its marker does not see it.`);
      }
    } finally {
      await q("ROLLBACK");
      console.log("Rolled back.");
    }
    let left = 0;
    for (const part of missing) {
      const there = (await q(part.marker))[0]?.there === true;
      if (there) left += 1;
      console.log(`${part.name}: after the rollback, ${there ? "STILL THERE" : "not there, as before"}`);
    }
    const extra = (await roles()).filter((r: string) => !rolesBefore.includes(r));
    console.log(extra.length ? `Roles left behind: ${extra.join(", ")}` : "No role was left behind.");
    if (left || extra.length) process.exitCode = 1;
  }
} finally {
  await client.end();
}
