// Checks step 51's pages: every local link and heading opens, every figure below is the figure in the file linked beside
// it, no contact details, and the founder's own lines are still theirs to fill.
// Run from the repository root:  node step-51-capstone-demo-day/evidence/check-capstone.mjs [--filled]
// Add --filled before the tag: every line that is the founder's, and every "not done yet" that must be gone, then counts.
// It compares figures and a few key words. Whether a sentence is fair still needs a person.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { claimProblems, linkProblems, looseNumbers, privacyProblems } from "../../step-50-the-company-story/evidence/claims.mjs";

const step = "step-51-capstone-demo-day", docs = "venture/docs";
const pages = [
  ...["scale-gate", "evidence-trail", "traction", "three-questions", "universal-ai-application", "next-90-days", "operations/parked"].map((n) => `${docs}/${n}.md`),
  ...["NOTES", "bootcamp-feedback", "status-board-speed-plan", "defence-7-cues"].map((n) => `${step}/${n}.md`),
  ...["after-your-first-pick", "demo-plan", "evidence-table", "hard-questions"].map((n) => `${step}/evidence/${n}.md`),
];
const gate = `${docs}/scale-gate.md`, trail = `${docs}/evidence-trail.md`, traction = `${docs}/traction.md`, tests = `${docs}/universal-ai-application.md`;
const questions = `${docs}/three-questions.md`, ninety = `${docs}/next-90-days.md`, notes = `${step}/NOTES.md`, plan = `${step}/status-board-speed-plan.md`, demo = `${step}/evidence/demo-plan.md`;
const funnel = `${docs}/funnel.md`, fleet = `${docs}/finance/fleet-and-price.md`, pricing = `${docs}/pricing.md`, costs = `${docs}/unit-economics.md`, launch = `${docs}/launch-gate.md`;
const pilots = "venture/evidence/pilots/week-01.md", isolation = "step-51-capstone-demo-day/evidence/production-cross-tenant-63575f48.txt";
const released = `${step}/evidence/last-release.md`, suite = `${step}/evidence/tests-last-release.txt`;
const rehearsal = "step-29-the-worker-platform/evidence/staging/month-2026-12-21.txt", counted = `${step}/evidence/status-board/result.txt`;

const sent = /^\| Reached with a first message \| (\d+) \| \| (\d+) \|\n(?:\|[^\n]*\n)?\| Replied \| (\d+) \| \S+ \| (\d+) \|/;
const total = ([owners, practices, a, b]) => [Number(owners) + Number(practices), owners, practices, Number(a) + Number(b)];
const split = ([owners, practices, a, b]) => [owners, practices, Number(a) + Number(b)];
const swap = ([a, b]) => [b, a];

const claims = {
  [gate]: [
    { says: /^\| (\d+) rule documents, approved/, from: "venture/ksor/knowledge/index.md", has: /()Ledger Desk rules$/, read: () => ["143"] },
    { says: /\*\*(\d+ of \d+) real hard cases\*\* are in it/, from: `${docs}/moat.md`, has: /Real cases from a working accountant: (\d+ of \d+)\./ },
    { says: /On (\d+) new ones, after it was given freer tools, it got (\d+) right and plain Claude (\d+)/, from: `${docs}/moat.md`, has: /On (\d+) new cases by an AI expert our worker got (\d+) right with our rules and \d+ without them, and plain Claude got (\d+)/ },
    { says: /our worker did worse than plain Claude: (\d+) right of (\d+), against (\d+)/, from: "step-45-your-moat/evidence/hard-cases/README.md", has: /^\*\*Our worker loses to plain Claude: (\d+) right of (\d+), against (\d+)\.\*\*/ },
    { says: /the adapter passed (all \d+) shared checks/, from: "step-45-your-moat/evidence/sandbox/README.md", has: /\*\*Pass on its one run: (all \d+) shared checks\.\*\*/ },
    { says: /the check took (\d+) to (\d+) minutes/, from: "venture/evidence/interviews/synthesis-2.md", has: /Where the time to check was given, it was (\d+) to (\d+) minutes/ },
    { says: /^\| Price \| (\$\d+) a signed client month up to (\d+) transactions, (\$\d+) above/, from: pricing, has: /^\| Price \| \*\*(\$\d+)\.00\*\* for each signed client month of up to (\d+) bank and card transactions, \*\*(\$\d+)\.00\*\* above/ },
    { says: /and (\$[\d.]+) for each transaction above (\d+)\. Nobody/, from: pricing, has: /^\| Above (\d+) \| \*\*(\$[\d.]+)\*\*/, read: swap },
    { says: /The estimate is (\$[\d.]+) left of (\$\d+) \((\d+) transactions\)/, from: fleet, has: /^\| Small, (\d+) transactions \| (\$\d+)\.00 \| \S+ \| \S+ \| (\$[\d.]+) \|/, read: ([size, price, left]) => [left, price, size] },
    { says: /, and (\$[\d.]+) left of (\$\d+) \((\d+) transactions\)/, from: fleet, has: /^\| Bigger, (\d+) \| (\$\d+)\.00 \| \S+ \| \S+ \| (\$[\d.]+) \|/, read: ([size, price, left]) => [left, price, size] },
    { says: /(\d+) trades owners and (\d+) accounting practices were written to, and (\d+) replied/, from: funnel, has: sent, read: split },
    { says: /^\| AI cost of one month \| (\$[\d.]+ to \$[\d.]+), measured/, from: costs, has: /five signed rehearsal months on production: (\$[\d.]+ to \$[\d.]+), on small made-up books/ },
    { says: /\| (\d+) for the bills apart from the founder's (\$\d+) Claude plan, after a first firm starts/, from: fleet, has: /^\| The bills, apart from the Claude plan \(the working plan\) \| \S+ \| (\d+) \|\n\| All bills, with the (\$\d+) Claude plan/ },
    { says: /; (\d+) with that plan/, from: fleet, has: /^\| All bills, with the \$220 Claude plan \| \S+ \| (\d+) \|/ },
    { says: /, (\d+) with the expert paid too/, from: fleet, has: /^\| All bills and the expert \| \S+ \| (\d+) \|/ },
    { says: /, (\d+) with the founder paid as well/, from: fleet, has: /^\| All bills, the expert and the founder \| \S+ \| (\d+) \|/ },
    { says: /It takes (half) the files to be small \(\$25\) and half bigger \(\$37\)/, from: fleet, has: /if (half) are small and half are bigger/ },
    { says: /made-up jobs: (\d+) of the (\d+) decided that week/, from: "venture/evidence/step-25/weekly-report-dev-2026-12-19-2.txt", has: /^Model calls made: 59[\s\S]*?^Accepted without correction: (\d+) of (\d+) / },
    { says: /the first of the two is now (\d+ February) 2027/, from: launch, has: /the day is now \*\*(\d+ \w+) 2027\*\*/ },
    { says: /The first firm is asked by (\d+ January) and (\d+) people by (\d+ January)/, from: `${docs}/gtm/pipeline.md`, has: /the first firm is asked by (\d+ \w+) 2027, and (\d+) people by (\d+ \w+)/ },
    { says: /"(going back if nothing works till 30th Jan)" \(the founder's words, 24 December; "works" means (one real firm starts a month)/, from: launch, has: /"(going back if nothing works till 30th Jan)" [\s\S]*?What counts as "works": (one real firm starts a month)/ },
    { says: /beat our worker (\d+) to (\d+) on one set/, from: "step-45-your-moat/evidence/hard-cases/README.md", has: /^\*\*Our worker loses to plain Claude: (\d+) right of \d+, against (\d+)\.\*\*/, read: swap },
    { says: /and got (\d+) to our (\d+) on the next/, from: `${docs}/moat.md`, has: /our worker got (\d+) right with our rules and \d+ without them, and plain Claude got (\d+)/, read: swap },
    { says: /became a case after about (\d+) minutes/, from: "step-46-the-company-runs-on-workers/evidence/production/README.md", has: /About (\d+) minutes after it was sent/ },
    { says: /^\| \[Launch\]\(launch-gate\.md\), (\d+) December \| (Go on to Scale, with growth not met) \|/, from: launch, has: /^\*\*(Go on to Scale, with growth not met)\.\*\*[\s\S]*?Picked by the founder, (\d+) December/, read: swap },
  ],
  [trail]: [
    { says: /cash gaps of about (\$[\d,]+)/, from: `${docs}/problem.md`, has: /a cash gap of about (\$[\d,]+) with a credit card/ },
    { says: /(\d+) firms were written to, \d+ trades owners and \d+ accounting practices, and \d+ replied/, from: `${docs}/idea-gate.md`, has: /(\d+) firms sent a first message/ },
    { says: /(\d+ talks) were held, (all with people) the founder knows/, from: `${docs}/idea-gate.md`, has: /(Five) interviews, (all with people) I know/, read: ([n, who]) => [n === "five" ? "5 talks" : n, who] },
    { says: /caught (\d of \d) planted mistakes, three times/, from: pilots, has: /^\| Rehearsal firm 1, the founder as reviewer[^|]*\|[^|]*\| (\d of \d) \|/ },
    { says: /caught (\d of \d) planted mistakes, (three) times/, from: pilots, has: /^\| Rehearsal firm 2, one made-up person \|[^|]*\| (\d of \d) \|[^\n]*\n\| Rehearsal firm 2 again[^|]*\|[^|]*\| (\d of \d) \|/, read: ([a, b]) => [a === b ? a : `${a} and ${b}`, "three"] },
    { says: /(Go on to Scale, with growth not met)\*\*, and go back if no real firm starts a month by (\d+) January/, from: launch, has: /"going back if nothing works till (\d+)th Jan"[\s\S]*?()/, read: ([day]) => ["go on to scale with growth not met", day] },
    { says: /The \[test log\]\S+ has (no rows)/, from: "venture/evidence/tie-out-test-log.md", has: /^(No rows) yet\.$/ },
  ],
  [traction]: [
    { says: /^\| Firms written to \| (\d+): (\d+) owners and (\d+) practices, (\d+) replies/, from: funnel, has: sent, read: total },
    { says: /^\| Talks held \| 10\. The first (\d) were all with people the founder knows/, from: "venture/evidence/interviews/synthesis-1.md", has: /^## Who the (five) are/, read: () => ["5"] },
    { says: /Of the 5 written up on \d+ December, (\d) were with accounting firms and (\d) with/, from: "venture/evidence/interviews/synthesis-2.md", has: /^### Accounting firms \((\d)\)[\s\S]*?^### A company's own finance \((\d)\)/ },
    { says: /^\| Provider bills, 1 to (23) December \| (\$[\d.]+) \|/, from: costs, has: /really billed, 1 to (\d+) December 2026[\s\S]*?^\| Anthropic \| (\S+) \|[^\n]*\n\| Cloudflare \| (\S+) \|/, read: ([day, ai, cloud]) => [day, (Number(ai) + Number(cloud)).toFixed(2)] },
  ],
  [questions]: [
    { says: /(\d+) firms written to, (\d+) trades owners and (\d+) accounting practices, with different messages\. (\d+) replies/, from: funnel, has: sent, read: total },
    { says: /passed (all \d+) shared checks/, from: "step-45-your-moat/evidence/sandbox/README.md", has: /\*\*Pass on its one run: (all \d+) shared checks\.\*\*/ },
    { says: /\[checks (twelve) balances\]/, from: `${docs}/scope.md`, has: /\*\*Proves (twelve) balances/ },
  ],
  [tests]: [
    { says: /in (\d+ of \d+) questions on (production) on (\d+) December/, from: "step-34-every-client-every-release/evidence/production/connector-eval-2026-12-23.md", has: /^# Connector eval, 2026-12-(\d+) [\s\S]*?^\*\*(\d+ of \d+) right[\s\S]*?ledger-desk-(prod)\./, read: ([day, right, where]) => [right, `${where}uction`, day] },
    { says: /right in (\d+ of \d+) questions, exactly the pass mark/, from: "step-38-generative-ui/evidence/intents-run-2.md", has: /(\d+ of \d+) right/ },
    { says: /release of (\d+) December, (\d+) checks were made and (\d+) went wrong/, from: isolation, has: /production, \S+ 2026-12-(\d+)T[\s\S]*?^(\d+) checks, (\d+) not as they should be/ },
    { says: /A run on (\d+) December marked (\d+) of (\d+) as failed/, from: "step-34-every-client-every-release/NOTES.md", has: /(\d+) checks, \d+ held, (\d+) marked failed \(\[output\]\(evidence\/production\/cross-tenant-2026-12-(\d+)\.txt/, read: ([checks, failed, day]) => [day, failed, checks] },
    { says: /each caught (\d of \d) planted mistakes/, from: pilots, has: /^\| Rehearsal firm 1, the founder as reviewer[^|]*\|[^|]*\| (\d of \d) \|/ },
  ],
  [`${docs}/operations/parked.md`]: [
    { says: /counts (\$[\d.]+) a month for all bills while no firm has started/, from: `${docs}/finance/model-output.md`, has: /^\| Bills, apart from the Claude plan \| (\$[\d.]+) \|/ },
  ],
  [notes]: [
    { says: /^\| Production \| `(\w+)` \| `(\w+)`, build `(\w+)` \| One firm against another, (\d+) checks/, from: released, has: /^\| Commit and build stamp \| `(\w+)` \(pull request 62\), `(\w{8})\w+`[\s\S]*?^\| Version on production \| `(\w{8})-[\s\S]*?: (\d+) checks on this version/, read: ([commit, build, version, checks]) => [version, commit, build, checks] },
    { says: /^\| Staging \| `(\w+)` \| `(\w+)`, build `\w+` \|/, from: released, has: /^\| Version on staging \| `(\w{8})-\S+, since [^|]* from commit `(\w+)`/ },
    { says: /^\| Staging, until [^|]*\| `(\w+)` \| `(\w+)`, build `(\w+)` \|/, from: "step-47-enterprise-ready/evidence/staging-26-dec.md", has: /^Version `(\w+)`, commit `(\w+)`, build stamp `(\w{8})\w+`/ },
    { says: /The product's own tests, in full on `(\w+)`/, from: suite, has: /^Commit (\w+)/ },
    { says: /([\d,]+) tests passed, none failed and none were skipped/, from: suite, has: /^ +Tests +(\d+) passed \(\d+\)$/ },
  ],
  [ninety]: [
    { says: /^\| (\d+) December \| Look again at the speed.*?more than (eight) clients/, from: `${docs}/decision-log.md`, has: /before a firm with more than (eight) clients starts \| Record it.*?on (\d+) December/, read: swap },
    { says: /^\| (\d+ February) \| Back to Launch if no real firm has started a month/, from: launch, has: /the day is now \*\*(\d+ \w+) 2027\*\*/ },
  ],
  [plan]: [
    { says: /\*\*([\d.]+) seconds for (\d) clients\*\*/, from: "step-38-generative-ui/evidence/staging-dashboard.txt", has: /^\| status board, all clients \| yes \| 1745 \|[\s\S]*?^\| status board, all clients \| yes \| (\d+) \|/, read: ([ms]) => [(Number(ms) / 1000).toFixed(1), "3"] },
    { says: /it would be about (\d+) seconds/, from: "step-38-generative-ui/NOTES.md", has: /Twenty would take about (\d+)/ },
  ],
  [demo]: [
    { says: /^\| Ran before \| "([^"]+)", which ran/, from: rehearsal, has: /^\+ +\d+s firm: (.+)$/ },
  ],
};
// What a table or a paragraph takes from a file named above it, so the link isn't on the same line: [page, words, file, words].
const elsewhere = [
  [demo, /^\| Client \| `(\w+)` \|/, rehearsal, /client (\w+), month/],
  [demo, /approval came at (\d+) seconds, the wait for a signature at (\d+), the signature at (\d+) and the end at (\d+)/, rehearsal, /^\+ +(\d+)s PASS the reviewer approves[\s\S]*?^\+ +(\d+)s month: waiting_signature[\s\S]*?^\+ +(\d+)s PASS the reviewer signs[\s\S]*?^\+ +(\d+)s month: finished/],
  ...["1", "2", "3", "8"].map((n) => [plan, new RegExp(`^\\| ${n} \\| ([\\d,]+) \\| ([\\d,]+) \\|$`), counted, new RegExp(`^ +${n} +0 +1 +(\\d+) +(\\d+)`)]),
];
// Phrases a person has read whose numbers are dates, step numbers, counts of parts, or the founder's own.
const known = {
  [gate]: ["My guess is 10 days, so Jan 10th is right.", "**Ledger Desk has 0 customers and has earned $0.**", "0 of 20 real hard cases, 0 integrations used", "3 of 15 on the five moats", "is planned for 11 to", "**0 customers use any of them.**"],
  [traction]: ["accounting firms | **0** |", "trades owners | **0** (no longer", "started a month | **0** |", "letters of intent | **0** |", "| Revenue | **$0** |", "without its founder | **0**;", "five days are planned for 11 to", "([synthesis 1", "[synthesis 2", "Of the 5 written up on", "8 of the 10 count toward", "| Prototype sessions | 6, all seen by the founder", "2 were on the prototype", "and 4 people stopped", '"Signed pilots: 0"'],
};

const problems = [];
let compared = 0;
const read = (path) => (existsSync(path) ? readFileSync(path, "utf8") : undefined);
for (const page of pages) {
  const text = read(page);
  if (text === undefined) { problems.push(`${page} is missing`); continue; }
  problems.push(...linkProblems(page, text), ...privacyProblems(page, text), ...claimProblems(page, text, claims[page] ?? []));
  if (known[page]) problems.push(...looseNumbers(page, text, claims[page], known[page]));
  if (!text.includes("## Assumed by Claude")) problems.push(`${page}: no list of assumptions`);
  compared += (claims[page] ?? []).length;
}
for (const [page, says, from, has] of elsewhere) {
  const [said, meant] = [[page, says], [from, has]].map(([path, words]) => (read(path) ?? "").match(new RegExp(words.source, "m"))?.slice(1).map((v) => v.replace(/,/g, "")));
  if (!said || !meant) problems.push(`${page}: not found in ${said ? from : page}: ${(said ? has : says).source}`);
  else if (said.join() !== meant.join()) problems.push(`${page}: says "${said.join(", ")}", but ${from} says "${meant.join(", ")}"`);
  else compared += 1;
}
// A summary is only as good as its lines.
const run = read(isolation) ?? "";
const held = run.split("\n").filter((l) => /^HELD /.test(l)).length, other = run.split("\n").filter((l) => /^(FAILED|NO ANSWER) /.test(l)).length;
if (`${held + other} checks, ${other} not` !== run.match(/^\d+ checks, \d+ not/m)?.[0]) problems.push(`${isolation}: its lines say ${held} held and ${other} not, and its summary says something else`);

// The isolation run has to be production's, and named after the version that the release record says is live.
const live = (read(released) ?? "").match(/^\| Version on production \| `(\w{8})-/m)?.[1];
if (!live || !isolation.includes(live)) problems.push(`${isolation}: ${released} says version ${live}, so this run is for another one`);
if (!/^Cross-tenant suite against production, https:\/\/ledger-desk-prod\./.test(run)) problems.push(`${isolation}: it doesn't say that it ran against production`);

// Test 1 may say "shown" only while both records hold a whole month for each app, with no other app able to have made its calls.
const [months, apps] = ["month", "app"].map((n) => read(`${step}/evidence/months-in-each-app/${n}-records.txt`) ?? "");
const whole = ["the month is opened", "waiting_signature to waiting_approval", "becomes APPROVED, by a person", "becomes COMMITTED", "signed by the reviewer", "waiting_signature to finished"];
if (/^\| 1\. It works where customers work \| \*\*Shown in our tests\*\*/m.test(read(tests) ?? "")) for (const [app, name] of [["ChatGPT", "ChatGPT"], ["Claude", "Claude (web, desktop or phone)"]]) {
  const [month, calls] = [months, apps].map((t) => t.split("\n== ").find((part) => part.startsWith(`Made-up ${app} Month\n`)) ?? "");
  let from = 0;
  for (const words of whole) if ((from = month.indexOf(words, from)) < 0) { problems.push(`${tests}: the record of ${app}'s month doesn't show "${words}" in its place`); break; }
  const made = calls.split("had a living token at that time:\n")[1]?.split("\n").filter((l) => l.startsWith("  ")).slice(1) ?? []; // the first call is the script's that made the firm
  for (const tool of ["start_month", "answer_question", "what_needs_me"]) if (!made.some((l) => l.endsWith(`${tool}: ${name}`))) problems.push(`${tests}: no ${tool} by ${app} on record`);
  if (made.some((l) => !l.endsWith(`: ${name}`))) problems.push(`${tests}: another app can have made a call in ${app}'s month`);
}

// The founder's lines: each must exist, and may be empty only until --filled.
const OWN = [
  [notes, ["Done when:", "Hours:", "**My first pick, and why:**", "**My final pick:**", "1. **Runs without me:**", "2. **The moat holds:**", "3. **Earns more than it costs, and keeps improving:**", "**My paragraph:**", "Score:", "Domains missed:", "- **What I learned:**", "- **What was hard and how I got past it:**", "- **What I will learn next:**"]],
  [gate, ["**My first pick, and why:**", "**My final decision, and why:**", "**What would change my mind, with a date:**"]],
];
const empty = [];
for (const [page, lines] of OWN) for (const line of lines) {
  const found = (read(page) ?? "").split("\n").find((l) => l.startsWith(line));
  if (found === undefined) problems.push(`${page}: the founder's line is gone: ${line}`);
  else if (found.trim() === line) empty.push(`${page}: ${line}`);
}
// Places that say in words that something is still missing.
const OPEN = [[trail, "*(the founder's)*"], [notes, "Defence 7 (Demo Day recording): not done yet"], [notes, "Not done yet on this step's commit."], [ninety, "| 1 | | | |"], [ninety, "| 2 | | | |"], [ninety, "| 3 | | | |"]];
for (const [page, words] of OPEN) if ((read(page) ?? "").includes(words)) empty.push(`${page}: ${words}`);
if (!/^\*\*Defence 7:\*\* https:\/\/youtu\.be\/[\w-]{11}$/m.test(read(notes) ?? "")) problems.push(`${notes}: no link to Defence 7 at the top`);
if (process.argv.includes("--filled")) problems.push(...empty.map((line) => `still empty: ${line}`));

console.log(`${pages.length} pages. ${compared} claims compared with the file each one comes from. ${empty.length} of the founder's lines, or things to finish, are open.`);
console.log(problems.length ? `${problems.length} problems:\n${problems.join("\n")}` : "No problems found.");
process.exitCode = problems.length ? 1 : 0;

// Assumed by Claude: a founder's answer starts on the same line as its label.
