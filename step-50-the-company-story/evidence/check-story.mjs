// Checks the five story files: every local link opens, every figure in the memo is the figure in the file it links to, no
// contact details. Run from the repository root:  node step-50-the-company-story/evidence/check-story.mjs
// It compares figures and a few key words. Whether a sentence is fair, and whether a link to a person's page should be
// there, still needs a person. Assumed by Claude: None.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { claimProblems, linkProblems, looseNumbers, privacyProblems } from "./claims.mjs";

const docs = "venture/docs", story = `${docs}/story`, step34 = "step-34-every-client-every-release";
const isolation = "venture/evidence/production/cross-tenant-2026-12-24.txt";
const onProduction = `${step34}/evidence/production/connector-eval-2026-12-23.md`;
const pilots = "venture/evidence/pilots/week-01.md", funnel = `${docs}/funnel.md`;
const fleet = `${docs}/finance/fleet-and-price.md`, output = `${docs}/finance/model-output.md`, plan = `${docs}/finance/plan.md`;
const sum = (groups) => [groups.reduce((total, n) => total + Number(n), 0)];

const memo = [
  { says: /\[five (talks)\]/, from: "venture/evidence/interviews/synthesis-1.md", has: /^## Who the (five) are/, read: () => ["talks"] },
  { says: /\[(\d+) firms\]\S* before we changed buyer/, from: funnel, has: /^\| Reached with a first message \| (\d+) \| \| (\d+) \|/, read: sum },
  { says: /: (\d+) trades businesses and (\d+) accounting practices/, from: funnel, has: /^\| Reached with a first message \| (\d+) \| \| (\d+) \|/ },
  { says: /\*\*(\w+) replied\.\*\*/, from: funnel, has: /^\| Replied \| (\d+) \| \S+ \| (\d+) \|/, read: (n) => [Number(sum(n)) === 0 ? "nobody" : "somebody"] },
  { says: /\[checks (\w+) balances\]\S*: (\w+) against outside statements and (\w+) against/, from: `${docs}/scope.md`, has: /\*\*Proves (\w+) balances\.\*\* (\w+) against a third party's statement and (\w+)/ },
  { says: /found \[(\d of \d) planted mistakes\]/, from: pilots, has: /^\| Rehearsal firm 1, the founder as reviewer[^|]*\|[^|]*\| (\d of \d) \|/ },
  { says: /found \[(\d of \d) planted/, from: pilots, has: /^\| Rehearsal firm 2, one made-up person \|[^|]*\| (\d of \d) \|/ },
  { says: /found \[(\d of \d) planted mistakes\]\S+ in each of three/, from: pilots, has: /^\| Rehearsal firm 2 again, after the first change \|[^|]*\| (\d of \d) \|/ },
  { says: /\[(\d+) checks\]\S+ that one firm can't reach another's data: (\d+) went wrong/, from: isolation, has: /^(\d+) checks, (\d+) not as they should be/ },
  { says: /went wrong \| (\w+), made-up firms, (\d+) December/, from: isolation, has: /against (production),.*2026-12-(\d+)T/ },
  { says: /of (\d+) December\]\S+ marked (\d+) of the (\d+) failed/, from: `${step34}/NOTES.md`, has: /(\d+) checks, \d+ held, (\d+) marked failed \(\[output\]\(evidence\/production\/cross-tenant-2026-12-(\d+)\.txt/, read: ([checks, failed, day]) => [day, failed, checks] },
  { says: /\[(\d+ of \d+)\]\S+ test requests handled correctly/, from: onProduction, has: /^\*\*(\d+ of \d+) right/ },
  { says: /on (production), (\d+) December, version `(\w+)`/, from: onProduction, has: /^# Connector eval, 2026-12-(\d+) [\s\S]*?ledger-desk-(prod)\.[\s\S]*?Commit: (\w+)\./, read: ([day, where, commit]) => [`${where}uction`, day, commit] },
  { says: /same day got 36, 38 and \[(\d+)\]/, from: `${step34}/evidence/connector-eval-2026-12-23-third.md`, has: /^\*\*(\d+) of 40 right/ },
  { says: /\[(\d+ of \d+) months\]/, from: "venture/product/docs/load-report.md", has: /^\| Ten months started together \| [^|]*\| (\d+ of \d+),/ },
  { says: /\[all ([\d,]+) rows\]/, from: "venture/product/docs/restore-drill.md", has: /^\| Tables and rows, before and restored \| \d+ tables and ([\d,]+) rows, both/ },
  { says: /^\| Price \| (\$\d+) for a signed client month up to (\d+) transactions, (\$\d+) above/, from: `${docs}/pricing.md`, has: /^\| Price \| \*\*(\$\d+)\.00\*\* for each signed client month of up to (\d+) bank and card transactions, \*\*(\$\d+)\.00\*\* above/ },
  { says: /and (\$[\d.]+) for each transaction over (\d+)\. (First) month (free)/, from: `${docs}/pricing.md`, has: /^\| Above (\d+) \| \*\*(\$[\d.]+)\*\*[\s\S]*?^\| (First) month \| [^|]* is the (free) one/, read: ([over, price, ...rest]) => [price, over, ...rest] },
  { says: /^\| AI cost \| (\$[\d.]+ to \$[\d.]+) for a rehearsal month/, from: `${docs}/unit-economics.md`, has: /five signed rehearsal months on production: (\$[\d.]+ to \$[\d.]+), on small made-up books/ },
  { says: /(\$[\d.]+) of a (\$\d+) month \((\d+) transactions\)\. \$/, from: fleet, has: /^\| Small, (\d+) transactions \| (\$\d+)\.00 \| \S+ \| \S+ \| (\$[\d.]+) \|/, read: ([size, price, left]) => [left, price, size] },
  { says: /transactions\)\. (\$[\d.]+) of a (\$\d+) month \((\d+) transactions\)/, from: fleet, has: /^\| Bigger, (\d+) \| (\$\d+)\.00 \| \S+ \| \S+ \| (\$[\d.]+) \|/, read: ([size, price, left]) => [left, price, size] },
  { says: /Cold email took about (\$\d+) of the founder's time/, from: funnel, has: /^\| Founder's time \| 5 x \$5 = \*\*(\$\d+)\*\*/ },
  { says: /estimated \| (\d+) client files a month to cover the bills once a first firm has started \((\$[\d.]+),/, from: fleet, has: /^\| The bills, apart from the Claude plan \(the working plan\) \| (\S+) \| (\d+) \|/, read: ([cost, files]) => [files, cost] },
  { says: /(\d+) with the plan \((\$[\d.]+)\)/, from: fleet, has: /^\| All bills, with the \$220 Claude plan \| (\S+) \| (\d+) \|/, read: ([cost, files]) => [files, cost] },
  { says: /(\d+) to pay the expert and the founder too \((\$[\d.,]+)\)/, from: fleet, has: /^\| All bills, the expert and the founder \| (\S+) \| (\d+) \|/, read: ([cost, files]) => [files, cost] },
  { says: /It takes half the files to be \$25 ones and (half) \$37 ones/, from: fleet, has: /if (half) are small and half are bigger/ },
  { says: /It costs (\$[\d,.]+\d) beyond the Claude plan, and (\$[\d,.]+\d) with it/, from: plan, has: /puts that year at (\$[\d,.]+\d) beyond the Claude plan[^\n]*it is (\$[\d,.]+\d)\./ },
  { says: /until (\w+) firms have each paid for a second month/, from: "venture/docs/finance/raising.md", has: /after (\w+) firms have paid for a second month/ },
  { says: /slowest part in (\w+) of the (\w+) firms, and waiting for the client was in (\w+) (\w+)\. Where a time to check was given, it was (\d+) to (\d+) minutes/, from: "venture/evidence/interviews/synthesis-2.md", has: /Checking was the slowest part in (\w+) of the (\w+) firms\. Waiting for the client's side was, in (\w+) (\w+)[\s\S]*?it was (\d+) to (\d+) minutes/ },
  { says: /The founder can commit (\$\d+) for the year, beyond the Claude plan/, from: plan, has: /and \*\*(\$\d+)\*\* can be committed for the whole year on top of it/ },
  { says: /It (covers) the running bills for a whole year with no firm \((\$[\d.]+)\)/, from: plan, has: /^\| The running bills for a whole year with no firm \| (\$[\d.]+) \| (Yes), with/, read: ([cost, yes]) => [yes === "yes" ? "covers" : "does not cover", cost] },
  { says: /It (does not) cover the month a first firm starts \((\$[\d,.]+), of which (\$\d+) is forming a company and (\$\d+) a lawyer reading the terms\)/, from: plan, has: /^\| The month the first firm starts \| (\$[\d,.]+), of which (\$\d+) is forming a company and (\$\d+) a lawyer reading the terms, both assumed \| \*\*(No)\.\*\*/, read: ([cost, company, lawyer, no]) => [String(no).toLowerCase() === "no" ? "does not" : "does", cost, company, lawyer] },
  { says: /the (lawyer waits until a firm is close to signing)/, from: plan, has: /and that the (lawyer waits until a firm is close to signing)/ },
  { says: /\[(\d+) rule documents\]/, from: `${docs}/founders.md`, has: /Now: the (\d+) rule documents of Ledger Desk Rulebook v1 carry the expert's approval/ },
  { says: /\[(\d+) of the (\d+) real cases\]/, from: `${docs}/moat.md`, has: /Real cases from a working accountant: (\d+) of (\d+)\./ },
  { says: /On (\d+) made-up cases written by an AI \[it did worse\]\S+ \(draft\): (\d+) right, against (\d+) for plain Claude/, from: "step-45-your-moat/evidence/hard-cases/README.md", has: /^\*\*Our worker loses to plain Claude: (\d+) right of (\d+), against (\d+)\.\*\*/, read: ([ours, all, plain]) => [all, ours, plain] },
  { says: /On (\d+) other cases written by an AI \[the result was unclear\]\S+ \(draft\): (\d+) right with our rules, (\d+) without them, and (\d+) for plain Claude/, from: "step-45-your-moat/evidence/three-way-test/README.md", has: /Right of (\d+) \|[\s\S]*?^\| \*\*Our worker, with our rules\*\* \| \*\*(\d+)\*\* \|[^\n]*\n\| \*\*The same worker, without our rules\*\* \| \*\*(\d+)\*\* \|[^\n]*\n\| \*\*Plain Claude\*\* \| \*\*(\d+)\*\* \|/ },
  { says: /Those cases were (too easy) to tell/, from: "step-45-your-moat/evidence/three-way-test/README.md", has: /^## The result: no sign that our rules help, and the cases were (too easy) to tell/ },
  { says: /agreed as about (\d+|two) hours a week for (two to three) weeks/, from: `${docs}/founders.md`, has: /^\| Committed expert .* about (\d) hours a week for (two to three) weeks/, read: ([hours, weeks]) => [hours === "2" ? "two" : hours, weeks] },
];
// Numbers a person has read that are not figures about the company, or that a claim above already compares elsewhere.
const known = ["got 36, 38 and", "**We have 0 customers.", "for 20 minutes", "- 20 minutes is enough"];

const others = {
  "data-room.md": [
    { says: /\| (\d+) firms sent a first message, (\d+) replies/, from: funnel, has: /^\| Reached with a first message \| (\d+) \| \| (\d+) \|\n(?:\|[^\n]*\n)?\| Replied \| (\d+) \| \S+ \| (\d+) \|/, read: ([a, b, c, d]) => [Number(a) + Number(b), Number(c) + Number(d)] },
    { says: /\| (Go on to Scale, with growth not met), (\d+) December/, from: `${docs}/launch-gate.md`, has: /^\*\*(Go on to Scale, with growth not met)\.\*\*[\s\S]*?options worded by Claude, (\d+) December/ },
  ],
  "next.md": [{ says: /the bills were \[(\$[\d.]+)\]\S+ (\$[\d.]+) for the AI and (\$[\d.]+) for Cloudflare/, from: `${docs}/unit-economics.md`, has: /^\| Anthropic \| (\S+) \|[^\n]*\n\| Cloudflare \| (\S+) \|/, read: ([ai, cloud]) => [(Number(ai) + Number(cloud)).toFixed(2), ai, cloud] }],
  "case-study.md": [],
  "portfolio.md": [],
};

const problems = [];
let figures = 0;
for (const [name, claims] of Object.entries({ "memo.md": memo, ...others })) {
  const page = join(story, name);
  if (!existsSync(page)) { problems.push(`${page} is missing`); continue; }
  const text = readFileSync(page, "utf8");
  problems.push(...linkProblems(page, text), ...privacyProblems(page, text), ...claimProblems(page, text, claims));
  if (name === "memo.md") problems.push(...looseNumbers(page, text, claims, known));
  // Figures from the model before 25 December 2026, when the founder corrected the Claude plan's cost.
  if (name === "memo.md") problems.push(...["$123.38", "$234.55", "$583.21", "$2,099.88", "$1,980.56", "$2,600", "$780.56", "$3,420.56", "$651.80", "more than 12 months", "$334.55", "$2,199.88", "$3,180.56", "lasts 8 months"].filter((old) => text.includes(old)).map((old) => `${page}: "${old}" is a figure from before the model was run again`));
  if (!text.includes("## Assumed by Claude")) problems.push(`${page}: no list of assumptions`);
  figures += claims.length;
}
console.log(`5 story files. ${figures} claims compared with the file each one links to.`);
console.log(problems.length ? `${problems.length} problems:\n${problems.join("\n")}` : "No problems found.");
process.exitCode = problems.length ? 1 : 0;
