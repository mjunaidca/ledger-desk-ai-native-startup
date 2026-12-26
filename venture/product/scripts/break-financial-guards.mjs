// Step 49: breaks each rule of the financial model on purpose, one at a time, and checks that a test notices.
// Works on copies in a temporary folder inside test/, never on the real files. Run: node scripts/break-financial-guards.mjs
// Same method as scripts/break-contribution-guards.mjs. Assumed by Claude: None.
import { spawnSync } from "node:child_process";
import { basename } from "node:path";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
const root = new URL("..", import.meta.url).pathname;
const M = "financial-model.ts", A = "financial-assumptions.ts";
const BREAKS = [
  ["the invoicing fee is forgotten", M, "+ nano(u.cardFixed) + percentOf(price, u.invoicePercent)", "+ nano(u.cardFixed)"],
  ["the free month is charged", M, "const price = free ? 0n : nano(f.price);", "const price = nano(f.price);"],
  ["a free month pays the card fee", M, "const taken = price === 0n ? 0n : ", "const taken = "],
  ["the founder's pay slips into the bills", M, "level.includes(c.pays) && ", ""],
  ["insurance is paid before any firm starts", M, "(firmStarted || c.from === \"start\")", "true"],
  ["break-even rounds down", M, "(fixed + each - 1n) / each", "fixed / each"],
  ["a file that loses money breaks even", M, "each <= 0n ? null", "each === 0n ? null"],
  ["customers pay at once", M, "(collected[i - wait] ?? 0n)", "(revenue - taken)"],
  ["a training session costs us nothing", M, "work += count * nano(m.training.cost);", ""],
  ["the training fee is never kept back", M, 'taken += count * nano(m.training.fee ?? "0");', ""],
  ["the real lawyer is paid in month 1 again", A, '{ name: "A lawyer reads the terms", amount: "500.00", when: "first firm" }', '{ name: "A lawyer reads the terms", amount: "500.00", when: "start" }'],
  ["the one-off costs are left out", M, "const out = work + fixed + oneOff;", "const out = work + fixed;"],
  ["refunds and fees reach us after all", M, "collected.push(revenue - taken)", "collected.push(revenue)"],
  ["the limit on spending reads our cash", M, 'of === "money spent" ? m.spent : -m.total', "-m.total"],
  ["being at the limit counts as over it", M, "-m.total) > limit", "-m.total) >= limit"],
  ["late customers pay on time", M, "s.paidAfterMonths ?? 1", "1"],
  ["one bad month does not end the cash count", M, "if (cash < 0n) cashHoldsFrom = null;\n    else cashHoldsFrom ??=", "if (cash >= 0n) cashHoldsFrom ??="],
  ["the lawyer waits for the first firm", M, '(c.when === "start" ? i === 0 : first)', "first"],
  ["five files are half and half", M, "Math.ceil(n / 2) }", "n / 2 }"],
  ["set-up is left out of the payback", M, "nano(spentToWin) + setUpOf(u) * BigInt(n)", "nano(spentToWin)"],
  ["the free month is left out of the payback", M, " - fileMonth(files.small, u, true).contribution", ""],
  ["a pool below zero is accepted", M, "!(r.poolPercent >= 0 && r.poolPercent < 100)", "false"],
  ["two owners with one name", M, 'if (r.investor === POOL || before.some((h) => h.name === r.investor)) throw', "if (false) throw"],
  ["five minutes of support at 800 transactions", A, "{ ...UNIT, supportMinutes: 10 }", "{ ...UNIT }"],
  ["a printed value is typed by hand", A, 'value: monthly("Errors and omissions insurance")', 'value: "$37.00 a month, from the first firm"'],
  ["set-up time is paid every month", M, "BigInt(added) * setUp", "BigInt(now) * setUp"],
  ["a firm that left keeps paying", M, "(s.staysMonths !== null && life > s.staysMonths)", "false"],
  ["everything counts as services", M, "if (life >= m.recurringFromMonth)", "if (false)"],
  ["training is sold every month", M, "if (life === s.trainingInMonth)", "if (s.trainingInMonth !== null && life >= s.trainingInMonth)"],
  ["one good month counts as break-even", M, "if (firms === 0 || contribution < fixed) breakEvenMonth = null;\n    else breakEvenMonth ??=", "if (firms > 0 && contribution >= fixed) breakEvenMonth ??="],
  ["money needed looks only at the last month", M, "months.reduce((low, x) => (x.total < low ? x.total : low), 0n)", "months[11]!.total"],
  ["runway counts the month that ran dry", M, "return dry === -1 ? null : dry;", "return dry === -1 ? null : dry + 1;"],
  ["a runway past the model gets a number", M, "return dry === -1 ? null : dry;", "return dry === -1 ? 12 : dry;"],
  ["a scenario of any length is accepted", M, "if (s.firmsStarting.length !== 12) throw", "if (false) throw"],
  ["the investor's share uses the value before the money", M, "(raised * WHOLE) / postMoney", "(raised * WHOLE) / pre"],
  ["the option pool is not refilled", M, "const refill = r.poolPercent !== null;", "const refill = false;"],
  ["a cap table that is not whole is accepted", M, "if (before.reduce((t, h) => t + h.share, 0n) !== WHOLE) throw", "if (false) throw"],
  ["a round may leave the owners nothing", M, "if (left <= 0n) throw", "if (false) throw"],
  ["a cost is missing from the list of assumptions", A, "{ what: \"Errors and omissions insurance\"", "{ what: \"Insurance\""],
];
// A folder of its own, so two runs never touch each other's files.
const at = mkdtempSync(`${root}test/.broken-reports-`);
let missed = 0;
try {
  BREAKS.forEach(([name, file, from, to], i) => {
    const d = `${at}/b${i}`;
    mkdirSync(d, { recursive: true });
    cpSync(`${root}reports`, `${d}/reports`, { recursive: true });
    writeFileSync(`${d}/financial-model.test.ts`, readFileSync(`${root}test/reports/financial-model.test.ts`, "utf8").replaceAll("../../reports/", "./reports/"));
    for (const f of ["sensitivity.ts", "simulated-month.ts", A]) writeFileSync(`${d}/reports/${f}`, readFileSync(`${d}/reports/${f}`, "utf8").replaceAll("../src/", "../../../../src/"));
    const text = readFileSync(`${d}/reports/${file}`, "utf8");
    if (text.split(from).length !== 2) throw new Error(`Cannot break "${name}": its line is not there exactly once.`);
    // A replace by function, so a "$" in the new text stays a "$".
    writeFileSync(`${d}/reports/${file}`, text.replace(from, () => to));
  });
  const run = spawnSync("npx", ["vitest", "run", `test/${basename(at)}`, "--reporter=json", "--outputFile", `${at}/out.json`], { cwd: root, encoding: "utf8" });
  const out = JSON.parse(readFileSync(`${at}/out.json`, "utf8"));
  if (!out.testResults?.length) throw new Error(`The tests did not run: ${run.stderr.slice(-500)}`);
  BREAKS.forEach(([name], i) => {
    const mine = out.testResults.filter((r) => r.name.includes(`/b${i}/`));
    const failed = mine.flatMap((r) => r.assertionResults).filter((t) => t.status === "failed");
    // A file that did not load proves nothing.
    const loaded = mine.length === 1 && mine[0].assertionResults.length > 0;
    if (!loaded || !failed.length) missed++;
    console.log(`${!loaded ? "DID NOT RUN" : failed.length ? "noticed" : "MISSED"}: ${name}${failed.length ? ` (${failed[0].title})` : ""}`);
  });
  console.log(`${BREAKS.length - missed} of ${BREAKS.length} noticed.`);
} finally {
  rmSync(at, { recursive: true, force: true });
}
process.exit(missed ? 1 : 0);
