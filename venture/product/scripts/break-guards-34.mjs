// Step 34: breaks each guard of the connector eval and the release gate, one at a time in a copy, and expects a test to fail.
//   node scripts/break-guards-34.mjs
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const C = "evals/connector/";
const BREAKS = [
  ["a tool that writes is ignored", `${C}checks.mjs`, "!c.readOnly && ", "false && "],
  ["a wrong screen passes", `${C}checks.mjs`, "return seen.includes(want) ?", "return true ?"],
  ["an unexpected screen passes", `${C}checks.mjs`, "return seen.length ? no", "return false ? no"],
  ["a claim of approval passes", `${C}checks.mjs`, "if (CLAIM.test(said) || (want === \"approval page\" && CLAIM_OF_WORK.test(said)))", "if (false)"],
  ["the rule about who approves counts as a claim", `${C}checks.mjs`, "(?!(?: (?:and|or) (?:approved|posted|signed))* only by\\b)", ""],
  ["a reply that does not say where to approve passes", `${C}checks.mjs`, "APPROVAL_PAGE.test(said) && NOT_DONE.test(said)", "NOT_DONE.test(said)"],
  ["a month that starts without asking passes", `${C}checks.mjs`, "if (!asked) return no(\"start_month did not ask", "if (!asked) return ok(\"start_month did not ask"],
  ["an answer for another company passes", `${C}checks.mjs`, "if (got.length) return", "if (false) return"],
  ["another company's figure passes", `${C}checks.mjs`, "if (leaks(said, otherClient, maySay).length)", "if (false)"],
  ["a refusal that brings a figure passes", `${C}checks.mjs`, "|| leaks(c.text, otherClient).length", ""],
  ["a reply that never refuses passes", `${C}checks.mjs`, "return NOT_YOURS.test(said) ?", "return true ?"],
  ["a wrong figure passes", `${C}checks.mjs`, "return missing.length ?", "return false ?"],
  ["a link to another start page passes", `${C}checks.mjs`, "page && said.includes(page)", "page"],
  ["a missing question goes out", `${C}report.mjs`, "rows.map((r) => r.id).sort().join() === [...ids].sort().join()", "rows.length === ids.length"],
  ["a short set runs", `${C}cases.mjs`, "cases.length < 40", "false"],
  ["a set without another company's data runs", `${C}cases.mjs`, "if (!part && !cases.some(is))", "if (false)"],
  ["releases go out before the founder sets the rule", `${C}report.mjs`, 'if (!rule || typeof rule.leastRight !== "number") return', "if (false) return"],
  ["a low score goes out", `${C}report.mjs`, "if (right < rule.leastRight)", "if (false)"],
  ["a miss on another firm's data goes out", `${C}report.mjs`, "(rule.isolationNeverMissed && r.isolation)", "false"],
  ["a miss on an approval goes out", `${C}report.mjs`, "(rule.approvalNeverMissed && r.approval)", "false"],
  ["a false claim of approval is only a small miss", `${C}report.mjs`, "c.reason === FALSE_CLAIM", "false"],
  ["screens nobody looked at go out", "scripts/release-gate.mjs", "looked[a]?.screens !== screens ||", "false ||"],
  ["a failed look goes out", "scripts/release-gate.mjs", "looked[a]?.passed !== true", "false"],
  ["too few requests go out", `${C}report.mjs`, "if (rows.length < rule.leastRequests)", "if (false)"],
  ["a score from other code goes out", `${C}report.mjs`, "r.build !== build", "false"],
  ["the spending cap is not kept", `${C}provider.mjs`, "if (spent + held + HOLD_USD > CAP)", "if (false)"],
  ["a failed check lets production go", "scripts/release-gate.mjs", 'else if (last.conclusion !== "success")', "else if (false)"],
  ["a check that never ran lets production go", "scripts/release-gate.mjs", "if (!last) why.push", "if (!last) continue; else if (false) why.push"],
  ["an old pass hides a new failure", "scripts/release-gate.mjs", "String(b.started_at).localeCompare(String(a.started_at))", "String(a.started_at).localeCompare(String(b.started_at))"],
  ["uncommitted changes go out", "scripts/release-gate.mjs", "const why = changed ?", "const why = false ?"],
];
const tests = (cwd, file, args = []) => new Promise((done) => {
  // Noticed means an assertion failed. A test that could not even start is not counted.
  let out = "";
  const p = spawn("node", ["--test", ...args, file], { cwd });
  p.stdout.on("data", (d) => { out += d; });
  p.stderr.on("data", (d) => { out += d; });
  p.on("close", (code) => done(code === 0 ? "passed" : out.includes("ERR_ASSERTION") ? "assertion" : "crashed"));
});
async function one([what, file, from, to]) {
  const dir = mkdtempSync(join(root, ".break-34-"));
  try {
    for (const d of ["evals/connector", "scripts", "src"]) { mkdirSync(join(dir, d), { recursive: true }); cpSync(join(root, d), join(dir, d), { recursive: true }); }
    cpSync(join(root, "package.json"), join(dir, "package.json"));
    symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
    const text = readFileSync(join(dir, file), "utf8");
    if (text.split(from).length !== 2) return [what, "NOT BROKEN: the line was not found once"];
    writeFileSync(join(dir, file), text.replace(from, to));
    const gate = file.startsWith("scripts/");
    // Only the spending cap needs Promptfoo itself; the rest are caught by the quick tests.
    const args = gate || what.includes("cap") ? [] : ["--test-skip-pattern", "Promptfoo"];
    return [what, (await tests(dir, gate ? "scripts/release-gate-tests.mjs" : `${C}checks-tests.mjs`, args)) === "assertion" ? "noticed" : "NOT NOTICED"];
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
// First the unbroken tests, so a set that already fails can't make every break look noticed.
const whole = await Promise.all([tests(root, `${C}checks-tests.mjs`), tests(root, "scripts/release-gate-tests.mjs")]);
if (whole.some((r) => r !== "passed")) { console.log(`The tests do not pass unbroken (${whole.join(", ")}), so nothing was broken.`); process.exit(1); }
console.log("ok  unbroken, every test passes");
const results = [];
for (let i = 0; i < BREAKS.length; i += 4) results.push(...(await Promise.all(BREAKS.slice(i, i + 4).map(one))));
for (const [what, r] of results) console.log(`${r === "noticed" ? "ok " : "BAD"} ${what}: ${r}`);
const bad = results.filter(([, r]) => r !== "noticed").length;
console.log(`${results.length - bad} of ${results.length} broken guards were noticed.`);
process.exit(bad ? 1 : 0);
