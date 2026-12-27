// Run by scripts/dev-add-client.sh, never by hand. Adds one made-up client to a firm on the Neon DEV branch only.
import pg from "pg";
import { addMadeUpClient, costTwice, DEV_CLIENT_ID, inMonth, oneCardBreak } from "../src/db/dev-client";
import { agreeingDocuments, booksSeed, MONTH } from "../test/kit";

const DEV_BRANCH = "br-steep-glitter-aw94ew1n"; // project ledger-desk, branch dev (step 16, 8 December 2026)
// Flags (stage 8j): --client madeup-hvac-<n> adds another made-up client; --card-break gives it one 50.00 break on R03.
const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  const [, value] = args.splice(i, name === "--client" || name === "--month" ? 2 : 1);
  return value ?? "";
};
const clientId = flag("--client") ?? DEV_CLIENT_ID;
// --cost-twice (step 21): the books hold one parts payment twice, so the bank does not agree.
const twice = flag("--cost-twice") !== undefined;
// --quickbooks (step 45): a client whose books are in QuickBooks, not connected yet, with no books and no statements of ours.
const quickbooks = flag("--quickbooks") !== undefined;
const cardBreak = flag("--card-break") !== undefined;
// --month YYYY-MM (step 20, Telegram): the same made-up books, moved to that month.
const month = flag("--month");
const moved = <T,>(x: T): T => (month ? inMonth(x, MONTH, month) : x);
if (args.some((a) => a.startsWith("--"))) throw new Error(`Unknown option ${args.find((a) => a.startsWith("--"))}. Nothing was run.`);
const [firmId, reviewerEmail, preparerEmail] = args;
const url = process.env.SETUP_URL;
if (!url || !firmId || !reviewerEmail) throw new Error("Usage: zsh scripts/dev-add-client.sh <firm ID> <reviewer email> [preparer email] [--client madeup-hvac-<n>] [--card-break] [--cost-twice] [--month YYYY-MM] [--quickbooks]. Nothing was run.");
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const branch = (await client.query("SHOW neon.branch_id").catch(() => ({ rows: [{ "neon.branch_id": "not a Neon database" }] }))).rows[0]?.["neon.branch_id"];
  if (branch !== DEV_BRANCH) throw new Error(`This database is ${String(branch)}, not the dev branch. Nothing was run.`);
  console.log(`Dev branch ${branch}: confirmed.`);
  await client.query("BEGIN");
  try {
    const report = await addMadeUpClient((t, p) => client.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows), {
      firmId,
      clientId,
      reviewerEmail,
      ...(preparerEmail ? { preparerEmail } : {}),
      books: moved(twice ? costTwice(booksSeed({ firmId, clientId })) : booksSeed({ firmId, clientId })),
      statements: quickbooks ? [] : moved(cardBreak ? oneCardBreak(agreeingDocuments()) : agreeingDocuments()),
      knownVendors: ["Sample Supply Co", "Sample Fuel Stop"],
      ...(quickbooks ? { quickbooks } : {}),
    });
    await client.query("COMMIT");
    for (const line of report) console.log(`- ${line}`);
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  }
} finally {
  await client.end();
}
