// Breaks step 51's pages, or the files they quote, one way at a time. Run from the repository root:
//   node step-51-capstone-demo-day/evidence/break-capstone.mjs
// Assumed by Claude: None.
import { spawnSync } from "node:child_process";
import { breakChecks } from "../../step-50-the-company-story/evidence/break-checks.mjs";

const check = "step-51-capstone-demo-day/evidence/check-capstone.mjs", docs = "venture/docs";
const gate = `${docs}/scale-gate.md`, trail = `${docs}/evidence-trail.md`, tests = `${docs}/universal-ai-application.md`;
const isolation = "step-51-capstone-demo-day/evidence/production-cross-tenant-709df63d.txt", demo = "step-51-capstone-demo-day/evidence/demo-plan.md";
const apps = "step-51-capstone-demo-day/evidence/months-in-each-app";
const notes = "step-51-capstone-demo-day/NOTES.md", released = "step-51-capstone-demo-day/evidence/last-release.md", suite = "step-51-capstone-demo-day/evidence/tests-last-release.txt";
breakChecks(check, [
  ["the $37 price becomes $370", gate, "$37 above", "$370 above", 'says "'],
  ["a figure changes in the source only", `${docs}/finance/fleet-and-price.md`, "| $2,219.88 | 103 |", "| $2,219.88 | 104 |", 'says "104"'],
  ["the isolation run is gone", isolation, "", null, "does not exist"],
  ["one isolation line failed, and the summary doesn't say so", isolation, /^HELD /m, "FAILED ", "its lines say 83 held and 1 not"],
  ["the page says some checks went wrong", tests, "84 checks were made and 0 went wrong", "84 checks were made and 3 went wrong", 'says "'],
  ["somebody replied after all", `${docs}/funnel.md`, "| Replied | 0 | 0% | 0 |", "| Replied | 0 | 0% | 1 |", 'says "'],
  ["a rehearsal found 2 of 3", "venture/evidence/pilots/week-01.md", /(\| Rehearsal firm 1, the founder as reviewer[^|]*\|[^|]*\| )3 of 3/, "| Rehearsal firm 1, the founder as reviewer | x | 2 of 3", '2 of 3"'],
  ["the adapter passed fewer checks at Intuit", "step-45-your-moat/evidence/sandbox/README.md", "all 17 shared checks.**", "all 16 shared checks.**", 'says "all 17"'],
  ["the check took longer than the talks say", gate, "10 to 20 minutes", "10 to 40 minutes", 'says "40"'],
  ["the demo names another firm", demo, "Made-up Test Firm 29", "Made-up Test Firm 30", "firm 30"],
  ["the demo's client is not the one that ran", demo, /^\| Client \| `\w+`/m, "| Client | `nobody`", 'says "nobody"'],
  ["production moved on, and the notes and the run didn't", released, /^\| Version on production \| `\w{8}/m, "| Version on production | `0123abcd", "so this run is for another one"],
  ["the notes name another build for production", notes, "`e24e4226`, build `59bb288a`", "`e24e4226`, build `ffffffff`", 'says "ffffffff"'],
  ["the isolation run was staging's", isolation, "https://ledger-desk-prod.", "https://ledger-desk-staging.", "ran against production"],
  ["the clean test run is gone", suite, "", null, "does not exist"],
  ["a new figure with no source", gate, "**Ledger Desk has 0 customers", "It saves 40% of a reviewer's time. **Ledger Desk has 0 customers", '"40%" has no source'],
  ["a link that does not open", `${docs}/traction.md`, "(funnel.md", "(funnels.md", "link does not open"],
  ["a link to a heading that isn't there", gate, "NOTES.md#codexs-review-and-what-was-done-about-it", "NOTES.md#codexs-verdict", "no such heading"],
  ["the founder's line is gone", gate, "**My final decision, and why:**", "**The decision:**", "the founder's line is gone"],
  ["the day for going back to Launch moves on one page only", `${docs}/launch-gate.md`, "the day is now **28 February 2027**", "the day is now **31 March 2027**", 'says "31 march"'],
  ["the day for asking 10 people moves on one page only", `${docs}/gtm/pipeline.md`, "and 10 people by 31 January (10 January before)", "and 10 people by 15 February (10 January before)", 'says "15 february"'],
  ["ChatGPT's month was never signed", `${apps}/month-records.txt`, "10 balances signed by the reviewer", "nothing signed", "the record of ChatGPT's month doesn't show"],
  ["another app can have answered in Claude's month", `${apps}/app-records.txt`, "answer_question: Claude (web, desktop or phone)", "answer_question: Claude Code or Claude (web, desktop or phone)", "another app can have made a call in Claude's month"],
  ["the record of the two months is gone", `${apps}/month-records.txt`, "", null, "doesn't show"],
  ["an email address", trail, "## Assumed by Claude", `${["someone", "example.test"].join("@")}\n\n## Assumed by Claude`, "an email address"],
  ["no list of assumptions", trail, "## Assumed by Claude", "## Notes", "no list of assumptions"],
]);
// Before the tag, every open line has to stop the check.
const { status, stdout } = spawnSync("node", [check, "--filled"], { encoding: "utf8" });
const said = Number(stdout.match(/(\d+) of the founder's lines/)?.[1]), listed = stdout.split("\n").filter((l) => l.startsWith("still empty: ")).length;
const right = status === (said ? 1 : 0) && said === listed;
console.log(`${right ? "right" : "WRONG"}: with --filled, ${said} open lines, ${listed} of them listed, exit ${status}.`);
if (!right) process.exitCode = 1;
