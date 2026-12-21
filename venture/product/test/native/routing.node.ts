// Step 29, instruction 5: which worker made each model call, for what, over which data, and every hand-over with its
// reason, kept with the usage row and read back as a weekly report. Everything is made up.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { routingText, runRoutingReport } from "../../src/usage/routing-report";
import { writeUsage } from "../../src/usage/postgres-usage";
import type { UsageBatch } from "../../src/usage/usage";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const FIRMS = ["firm-routing-a", "firm-routing-b"];

const call = (id: string, over: Partial<UsageBatch["calls"][number]> = {}): UsageBatch["calls"][number] => ({
  callId: id, correlationId: `job-${id}`, jobKind: "chat_turn", clientId: "client-1", model: "claude-sonnet-5-5", provider: "anthropic", tokensIn: 100, tokensOut: 10, cacheRead: 20, cacheWrite: 0,
  cost: "0.010000", currency: "USD", budgetMonth: "2026-12", counted: true, calledAt: "2026-12-15T10:00:00.000Z",
  worker: "close", workerVersion: 1, activity: "chat", dataClass: "personal", ...over,
});
const batch = (calls: UsageBatch["calls"]): UsageBatch => ({ jobs: [], calls, entries: [], outcomes: [], signed: [] });

async function week() {
  const d = await freshLedger();
  open.push(d);
  const q = (text: string, params?: unknown[]) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  const said = await setUpDatabase(q, read, {}, { worker: `t_rw_${process.pid}`, auth: `t_ra_${process.pid}` });
  await writeUsage(d.records, FIRMS[0]!, batch([
    call("a1"), call("a2"),
    call("a3", { activity: "prepare_month", dataClass: "customer-financial", cost: "0.200000", jobKind: "month_close" }),
    call("a4", { model: "open-tested", provider: "cloudflare", cost: "0.000300", fallbackFrom: "claude-sonnet-5-5", fallbackReason: "model_error" }),
    call("late", { calledAt: "2026-12-21T00:00:00.000Z" }),
  ]));
  // Another firm, and a call from before this part: it has no worker, activity or stamp.
  await writeUsage(d.records, FIRMS[1]!, batch([call("b1", { worker: undefined, workerVersion: undefined, activity: undefined, dataClass: undefined } as never)]));
  const c = await d.ownerPool.connect();
  try {
    return { d, said, rows: await runRoutingReport(c, read("src/usage/routing-report.sql"), "2026-12-14") };
  } finally {
    c.release();
  }
}

describe("the weekly routing report", () => {
  it("counts calls and cost by worker, model, activity and data stamp, inside its week only", async () => {
    const { rows, said } = await week();
    expect(said).toContain("who made each model call, and why it was handed over (step 29): added");
    const brief = rows.map((r) => [r.worker, r.model, r.activity, r.dataClass, r.calls, r.cost]);
    expect(brief).toEqual([
      ["close v1", "claude-sonnet-5-5", "prepare_month", "customer-financial", 1, "0.200000"],
      ["close v1", "claude-sonnet-5-5", "chat", "personal", 2, "0.020000"],
      ["not recorded", "claude-sonnet-5-5", "not recorded", "not recorded", 1, "0.010000"],
      ["close v1", "open-tested", "chat", "personal", 1, "0.000300"],
    ]);
  });
  it("lists every hand-over with its reason, and says so when there was none", async () => {
    const { rows } = await week();
    const said = routingText("2026-12-14", rows);
    expect(said).toContain("claude-sonnet-5-5 to open-tested, 1 call: model_error");
    expect(said).toContain("Total: 5 calls, 0.230300 USD");
    expect(routingText("2026-12-14", rows.filter((r) => !r.fallbackFrom))).toContain("Hand-overs: none.");
    expect(routingText("2026-12-14", [])).toContain("No model call this week.");
  });
  it("a hand-over with no reason is refused by the database", async () => {
    const { d } = await week();
    await expect(writeUsage(d.records, FIRMS[0]!, batch([call("bad", { fallbackFrom: "claude-sonnet-5-5" })]))).rejects.toThrow("usage_fallback_has_reason");
  });
  it("only the report's role reads across firms: the Worker's role sees its own firm", async () => {
    const { d } = await week();
    const r = await d.asAppOfFirm("SELECT DISTINCT firm_id FROM usage", [], FIRMS[1]);
    expect(r.rows).toEqual([{ firm_id: FIRMS[1] }]);
  });
});

// Assumed by Claude: plain PostgreSQL 17 stands in for Neon, as in the other database tests.
