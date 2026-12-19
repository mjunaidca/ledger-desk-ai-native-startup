// Run by scripts/feedback-week.sh, never by hand. Prints one week's feedback items (src/feedback/feedback-week.ts), read
// only, as usage_reporter. The connection string comes from REPORT_URL and is never printed.
//   --week YYYY-MM-DD   the Monday the week starts (default: the last full week, in UTC)
//   --json              the items as JSON instead of words
import pg from "pg";
import { feedbackWeekText, runFeedbackWeek } from "../src/feedback/feedback-week";
import { checkMonday, lastFullWeek } from "../src/usage/weekly-report";

const url = process.env.REPORT_URL;
if (!url) throw new Error("No connection string in REPORT_URL. Nothing was run.");
const args = process.argv.slice(2);
const at = args.indexOf("--week");
const week = checkMonday(at >= 0 ? String(args[at + 1] ?? "") : lastFullWeek(new Date()));
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const w = await runFeedbackWeek(client, week);
  console.log(args.includes("--json") ? JSON.stringify(w, null, 2) : feedbackWeekText(w));
} finally {
  await client.end();
}
