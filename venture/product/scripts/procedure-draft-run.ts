// Run by scripts/procedure-draft.sh, never by hand. Step 43: the ways of working one firm's case files hold, as the database's owner.
// The connection string comes from OWNER_URL and is never printed.
//   list <firm ID>               each proposal: its ID, its steps and how many finished months hold them
//   write <firm ID> <draft ID>   writes that one as a draft document into the rulebook's record, for the expert to read
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";
import { draftOf, drafts } from "../src/learning/founder";
import { draftDocument } from "../src/learning/procedures";

const url = process.env.OWNER_URL;
if (!url) throw new Error("No connection string in OWNER_URL. Nothing was run.");
const [what, firmId = "", draftId = ""] = process.argv.slice(2);
const BRANCHES: Record<string, string> = { "br-wandering-bar-awncvvrr": "production", "br-steep-glitter-aw94ew1n": "the dev branch (staging's database)" };
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const branch = (await client.query("SELECT current_setting('neon.branch_id', true) AS b")).rows[0]?.b as string | null;
  console.log(`Branch: ${branch ? (BRANCHES[branch] ?? "not one of Ledger Desk's two") : "a local database"}.`);
  if (what === "list" && firmId) {
    const all = await drafts(client, firmId);
    for (const d of all) console.log(`${d.draftId}  ${d.months} months  ${d.steps.join(" > ")}${d.rules.length ? `  (${d.rules.join(", ")})` : ""}`);
    if (!all.length) console.log("No way of working has come back in three finished months yet.");
  } else if (what === "write" && draftId) {
    const { path, text } = draftDocument(await draftOf(client, firmId, draftId), new Date());
    const file = join(process.cwd(), "..", "ksor", "knowledge", path);
    // The expert may have worked on it already.
    if (existsSync(file)) throw new Error(`${path} is there already. Nothing was changed.`);
    writeFileSync(file, text);
    console.log(`Written: venture/ksor/knowledge/${path}, as a draft. Read it, then give it to the expert. Only the expert's approval lets it reach the worker.`);
  } else {
    console.log("Say what to do: list <firm ID>, or write <firm ID> <draft ID>.");
    process.exitCode = 1;
  }
} finally {
  await client.end();
}

// Assumed by Claude:
// - The founder runs this from their own terminal, as scripts/release.sh.
