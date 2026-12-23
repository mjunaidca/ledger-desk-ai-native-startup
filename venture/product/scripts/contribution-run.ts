// Run by scripts/contribution.sh, never by hand. Prints the contribution statement (step 36).
//   --simulated          the made-up month in reports/simulated-month.ts; touches no database
//   --month YYYY-MM      a real month (default: this one, in UTC, so far)
//   --rehearsals         the AI-played rehearsal firms instead of the pilots; labelled so
//   --costs <file>       the month's bill totals and measured costs, as JSON (docs/contribution-report.md). Without it they are "not measured"
import { readFileSync } from "node:fs";
import pg from "pg";
import { entered, NOT_A_PILOT, reconcile, statement, statementText, usd, withoutIds, type StatementInput } from "../reports/contribution";
import { checkMonth, loadMonth } from "../reports/load";
import { priceFloor, sensitivity } from "../reports/sensitivity";
import { simulatedMonth } from "../reports/simulated-month";

const args = process.argv.slice(2);
const after = (flag: string) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; };
const show = (v: bigint | null) => (v === null ? "not measured" : `$${usd(v)}`);

function sensitivityText(input: StatementInput): string {
  const tag = input.scope === "pilot" ? "" : ` (${input.scope}, not a pilot)`;
  const now = statement(input);
  const out = [`## One assumption changed at a time${tag}`, "", "| Assumption | Case | Our Contribution I | The firm's checking time |", "| --- | --- | --- | --- |", `| none | as it is | ${show(now.total.contribution1)} | ${show(now.total.firmReview)} |`];
  for (const r of sensitivity(input)) for (const c of [r.low, r.high]) out.push(`| ${r.assumption} | ${c.name} | ${show(c.s.total.contribution1)} | ${show(c.s.total.firmReview)} |`);
  out.push("", `## Price floor for one client month${tag}`, "");
  const t = now.total;
  if (t.contribution1 === null || t.paymentFees === null || now.signedMonths === 0) out.push("Not worked out: it needs every direct cost and at least one signed month.");
  else {
    // The card fee is worked out again at the floor's own price, so it is taken out of the cost first.
    const each = (t.revenue - t.contribution1 - t.paymentFees) / BigInt(now.signedMonths);
    out.push(`Direct cost of one signed month before the card fee: ${show(each)}. Card fee: 2.9 percent and $0.30.`, "");
    for (const m of [50, 70]) out.push(`- ${m} percent margin: (${show(each)} + $0.30) / (1 - ${m / 100} - 0.029) = **${show(priceFloor(each, m, { percent: 2.9, fixed: "0.30" }))}**`);
  }
  return out.join("\n");
}

if (args.includes("--simulated")) {
  const input = simulatedMonth();
  console.log(`${statementText(statement(input))}\n\n${sensitivityText(input)}`);
} else {
  const url = process.env.REPORT_URL;
  if (!url) throw new Error("No connection string in REPORT_URL. Nothing was run.");
  const month = checkMonth(after("--month") ?? new Date().toISOString().slice(0, 7));
  const scope = args.includes("--rehearsals") ? "rehearsal" : "pilot";
  const file = after("--costs");
  const given = file ? (JSON.parse(readFileSync(file, "utf8")) as Partial<Pick<StatementInput, "price" | "direct" | "running" | "firmReview">> & { bills?: Array<{ provider: string; amount: string }>; reasons?: Record<string, string> }) : {};
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    const rows = await loadMonth(client, readFileSync("src/usage/contribution.sql", "utf8"), month, scope);
    const input: StatementInput = {
      month, scope, currency: "USD", ...rows,
      price: given.price ?? { perSignedMonth: "25", basis: "planned" },
      direct: { runtime: null, privacyFilter: null, database: null, support: null, paymentFees: null, ...given.direct },
      running: { plans: null, learningNotInRows: null, ...given.running },
      firmReview: given.firmReview ?? { workedMinutes: null, hourly: null },
    };
    const out = [statementText(statement(input))];
    const now = new Date().toISOString();
    if (now.slice(0, 7) === month) out.push(`This month is not over: rows up to ${now.slice(0, 16)} UTC. The missing days are not estimated.`);
    if (scope === "rehearsal") out.push("", NOT_A_PILOT.rehearsal);
    out.push("", "## Against the bills (every row, rehearsals and samples included)", "");
    for (const r of reconcile(rows.calls, given.bills ?? [], given.reasons ?? {}, entered(input))) {
      out.push(`- ${r.provider}: rows $${usd(r.rows, 4)}, bill ${r.bill === null ? "not given" : `$${usd(r.bill, 4)}`}${r.percent === null ? "" : `, ${r.percent} percent apart`}: ${r.status}${r.why ? ` (${r.why})` : ""}`);
    }
    try {
      out.push("", sensitivityText(input));
    } catch (e) {
      out.push("", `The sensitivity part was not worked out: ${e instanceof Error ? e.message : "unknown reason"} The statement above stands.`);
    }
    console.log(withoutIds(out.join("\n"), [...rows.calls, ...rows.jobs, ...rows.signed]));
  } finally {
    await client.end();
  }
}

// Assumed by Claude: the card fee is Stripe's 2.9 percent and $0.30, as in venture/docs/first-price.md (S15); step 37 sets the real one.
