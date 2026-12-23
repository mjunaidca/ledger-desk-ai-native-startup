// Step 36: breaks each guard of the contribution statement on purpose, one at a time, and checks that a test notices.
// Works on copies in a temporary folder inside test/, never on the real files. Run: node scripts/break-contribution-guards.mjs
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
const root = new URL("..", import.meta.url).pathname;
const C = "contribution.ts", S = "sensitivity.ts";
const BREAKS = [
  ["a call recorded twice is counted twice", C, "if (!first) seen.set(key, c);", "if (!first || true) seen.set(`${key}|${seen.size}`, c);"],
  ["one call ID with two costs is accepted", C, "nano(first.cost) !== nano(c.cost) || first.model !== c.model", "false"],
  ["the firm's time is taken off our margin", C, "const contribution1 = direct === null ? null : l.revenue - direct;", "const contribution1 = direct === null ? null : l.revenue - direct - (l.firmReview ?? 0n);"],
  ["a missing cost counts as zero", C, "const add = (a: bigint | null, b: bigint | null) => (a === null || b === null ? null : a + b);", "const add = (a: bigint | null, b: bigint | null) => (a ?? 0n) + (b ?? 0n);"],
  ["one file's missing minutes are ignored", C, "|| checked.some((k) => workedMinutes[k] === undefined)", ""],
  ["learning is counted as doing the work", C, "LEARNING.has(c.activity ?? \"\") === learning", "(learning ? false : true)"],
  ["the leftover billionths of a shared cost are lost", C, "out[i]! += one;", "out[i]! += 0n;"],
  ["rehearsals and samples get into a pilot statement", C, "(scope === \"pilot\" ? r.leftOut === null", "(scope === \"pilot\" ? true"],
  ["the label is missing from the headings", C, "const tag = s.scope === \"pilot\" ? \"\" : ` (${s.scope}, not a pilot)`;", "const tag = \"\";"],
  ["the firm's ID is printed", C, "const at = `Firm ${firmIds.indexOf(firm) + 1}`;", "const at = `Firm 1 ${firm}`;"],
  ["a planned price reads as money received", C, "the planned price, nobody has paid it", "revenue"],
  ["another currency is added as dollars", C, "if (other) throw", "if (false) throw"],
  ["the bill check leaves out the rehearsals", C, "for (const c of onlyOnce(calls).calls) rows.set", "for (const c of onlyOnce(calls).calls.filter((x) => !x.leftOut)) rows.set"],
  ["a difference over five percent passes without a reason", C, "bill * 5n", "bill * 50n"],
  ["a provider with no bill is dropped", C, "[...rows.keys(), ...billed.keys()]", "[...billed.keys()]"],
  ["every signed month counts as billed", C, "price.basis === \"planned\" ? nano(price.perSignedMonth)", "true ? nano(price.basis === \"planned\" ? price.perSignedMonth : \"25\")"],
  ["a pilot pays for the rehearsals' runtime", C, "k === \"support\" || k === \"paymentFees\" ? keys : everyKey", "keys"],
  ["a file with no job this month pays nothing", C, "Math.max(1, input.jobs.filter((j) => fileKey(j) === k).length)", "input.jobs.filter((j) => fileKey(j) === k).length || (input.jobs.length ? 0 : 1)"],
  ["costs entered by hand are not compared with the bill", C, "for (const c of byHand) rows.set", "for (const c of []) rows.set"],
  ["an empty month reads as zero", C, "contribution1: null, contribution2: null };", "};"],
  ["checking an open month is not counted", C, "workedMinutes[k] !== undefined || signed.some", "signed.some"],
  ["an ID in a reason is printed", C, "t.replaceAll(id, \"[ID removed]\")", "t"],
  ["an old model in a rehearsal stops the report", S, "if (!inScope(input.scope, c)) return c;", ""],
  ["checking twice as much changes nothing", S, "m * change.reviewTimes!", "m"],
  ["a longer context changes nothing", S, "Math.round(tokens * contextTimes)", "Math.round(tokens)"],
  ["embeddings are priced as a chat model", S, "change.model && !embeds", "change.model"],
  ["the price floor rounds down", S, "(top + step - 1n) / step", "top / step"],
  ["the price floor forgets the card fee", S, "- BigInt(Math.round(cardFee.percent * 1000))", ""],
  ["no customers gives a CAC of zero", S, "a.customersWon > 0", "true || a.customersWon > 0"],
  ["a customer that loses money pays back", S, "c <= 0n", "false"],
];
const at = `${root}test/.broken-reports`;
let missed = 0;
try {
  rmSync(at, { recursive: true, force: true });
  // Every break has its own copy of the reports and the tests; one test run covers them all.
  BREAKS.forEach(([, file, from, to], i) => {
    const d = `${at}/b${i}`;
    mkdirSync(d, { recursive: true });
    cpSync(`${root}reports`, `${d}/reports`, { recursive: true });
    for (const f of ["contribution.test.ts", "sensitivity.test.ts"]) writeFileSync(`${d}/${f}`, readFileSync(`${root}test/reports/${f}`, "utf8").replaceAll("../../reports/", "./reports/"));
    for (const f of [S, "simulated-month.ts"]) writeFileSync(`${d}/reports/${f}`, readFileSync(`${d}/reports/${f}`, "utf8").replaceAll("../src/", "../../../../src/"));
    const text = readFileSync(`${d}/reports/${file}`, "utf8");
    if (text.split(from).length !== 2) throw new Error(`Cannot break "${BREAKS[i][0]}": its line is not there exactly once.`);
    // A replace by function, so a "$" in the new text stays a "$".
    writeFileSync(`${d}/reports/${file}`, text.replace(from, () => to));
  });
  const run = spawnSync("npx", ["vitest", "run", "test/.broken-reports", "--reporter=json", "--outputFile", `${at}/out.json`], { cwd: root, encoding: "utf8" });
  const out = JSON.parse(readFileSync(`${at}/out.json`, "utf8"));
  if (!out.testResults?.length) throw new Error(`The tests did not run: ${run.stderr.slice(-500)}`);
  BREAKS.forEach(([name], i) => {
    const mine = out.testResults.filter((r) => r.name.includes(`/b${i}/`));
    const failed = mine.flatMap((r) => r.assertionResults).filter((t) => t.status === "failed");
    // A file that did not load proves nothing.
    const loaded = mine.length === 2 && mine.every((r) => r.assertionResults.length > 0);
    if (!loaded || !failed.length) missed++;
    console.log(`${!loaded ? "DID NOT RUN" : failed.length ? "noticed" : "MISSED"}: ${name}${failed.length ? ` (${failed[0].title})` : ""}`);
  });
  console.log(`${BREAKS.length - missed} of ${BREAKS.length} noticed.`);
} finally {
  rmSync(at, { recursive: true, force: true });
}
process.exit(missed ? 1 : 0);
