// Reads a saved run and prints the trial's table: node report.mjs results.json
// A job is done right when the category is exactly right AND the client's chart was looked up. Checking a wrong one by hand
// is priced from REVIEW_MINUTES and REVIEW_USD_AN_HOUR, two assumptions, printed with the result.
import { readFileSync } from "node:fs";
const rows = JSON.parse(readFileSync(process.argv[2], "utf8")).results.results;
const minutes = Number(process.env.REVIEW_MINUTES ?? 2);
const hourly = Number(process.env.REVIEW_USD_AN_HOUR ?? 30);
const by = Map.groupBy(rows, (r) => r.provider.label);
const usd = (n) => `$${n.toFixed(5)}`;
const pct = (list) => (list.length ? `${list.filter((r) => r.success).length} of ${list.length}` : "none");
console.log("| Model | Seen | Held out | Hard | Owner's cash (gate) | Chart looked up | No answer | Cost a job | Cost a job done right | With checking wrong ones | Middle time |");
console.log("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
for (const [label, list] of by) {
  const set = (s) => list.filter((r) => r.testCase.metadata.set === s);
  const right = list.filter((r) => r.success).length;
  const cost = list.reduce((n, r) => n + (r.response?.cost ?? r.cost ?? 0), 0);
  const trail = list.filter((r) => r.gradingResult?.componentResults?.find((c) => c.assertion?.metric === "trajectory")?.pass).length;
  const none = list.filter((r) => !r.response?.output).length;
  const ms = list.map((r) => r.response?.metadata?.ms ?? 0).sort((a, b) => a - b);
  const check = ((list.length - right) / list.length) * (minutes / 60) * hourly;
  console.log(`| ${[label, pct(set("seen")), pct(set("held out")), pct(set("hard")), pct(list.filter((r) => r.testCase.metadata.gate)), `${trail} of ${list.length}`, none, usd(cost / list.length), right ? usd(cost / right) : "none right", usd(cost / list.length + check), `${(ms[Math.floor(ms.length / 2)] / 1000).toFixed(1)} s`].join(" | ")} |`);
}
console.log(`\nChecking a wrong one: ${minutes} minutes at $${hourly} an hour (assumed).\n\nWrong at least once:`);
for (const [label, list] of by) for (const [id, l] of Map.groupBy(list.filter((r) => !r.success), (r) => r.testCase.metadata.id)) console.log(`- ${label}, ${id} (${l[0].vars.bank_line}), ${l.length} time(s): ${l[0].gradingResult?.componentResults?.find((c) => !c.pass)?.reason ?? l[0].error}`);
