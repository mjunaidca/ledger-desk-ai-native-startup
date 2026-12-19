// The founder, 19 December 2026: "fix all five now". The made-up sample clients (src/sample/template.ts) must use the
// approved chart of accounts, number and name: rulebook Part B, B2.1 to B2.7. The chart is read here from the KSoR's
// admitted documents (venture/ksor/knowledge/rules/lr-b2-0*.md, the rulebook's tables with the text unchanged), and
// each document is checked against the fingerprint the build admitted, so only approved text is compared.
// Written before the fix. Everything here is made up.
import { describe, expect, it } from "vitest";
import { BUILD } from "../src/rules/admitted.generated";
import { SAMPLE_HOLDING_ACCOUNT, sampleClient, sampleWorkClient } from "../src/sample/template";
import b21 from "../../ksor/knowledge/rules/lr-b2-01-assets-1xxxx.md?raw";
import b22 from "../../ksor/knowledge/rules/lr-b2-02-liabilities-2xxxx.md?raw";
import b23 from "../../ksor/knowledge/rules/lr-b2-03-equity-3xxxx-opened-by-entity-type-s01.md?raw";
import b24 from "../../ksor/knowledge/rules/lr-b2-04-revenue-4xxxx.md?raw";
import b25 from "../../ksor/knowledge/rules/lr-b2-05-job-cost-5xxxx.md?raw";
import b26 from "../../ksor/knowledge/rules/lr-b2-06-overhead-6xxxx.md?raw";
import b27 from "../../ksor/knowledge/rules/lr-b2-07-other-income-and-expense-7xxxx.md?raw";

const DOCS: Record<string, string> = { "B2.1": b21, "B2.2": b22, "B2.3": b23, "B2.4": b24, "B2.5": b25, "B2.6": b26, "B2.7": b27 };
const DEC = new Date("2026-12-19T12:00:00.000Z");

const sha256 = async (text: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("");

/** The approved chart: each account's number and name, from the rows of the B2 tables. */
function approvedChart(): Map<string, string> {
  const chart = new Map<string, string>();
  for (const text of Object.values(DOCS)) {
    for (const m of text.matchAll(/^\| (\d{5}) \| ([^|]+?) \|/gm)) chart.set(m[1]!, m[2]!);
  }
  return chart;
}

/**
 * A name matches the approved one when it is the same words, with each placeholder such as "[bank, last four]"
 * either left out or filled in ("Operating checking", or "Operating checking Sample Bank 0001").
 */
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const sameName = (approved: string, name: string) => new RegExp(`^${approved.split(/ \[[^\]]+\]/).map(escape).join("(?: .+)?")}$`).test(name);

type Sample = ReturnType<typeof sampleClient>;
const SAMPLES: Array<[string, Sample]> = [["mock_sample", sampleClient(DEC)], ["mock_sample_2", sampleWorkClient(DEC)]];

/** Each account's balance at the month's end: the opening entry plus the month's lines, as our own ledger adds them. */
function closing(s: Sample): Map<string, bigint> {
  const cents = (t: string) => BigInt(Math.round(Number(t) * 100));
  const out = new Map<string, bigint>();
  for (const l of s.rows.entries.flatMap((e) => e.lines)) out.set(l.account, (out.get(l.account) ?? 0n) + cents(l.amount));
  return out;
}

describe("the approved chart, as the build admitted it", () => {
  it("each B2 document is the text the build admitted, and the chart has the accounts the samples need", async () => {
    for (const [id, text] of Object.entries(DOCS)) {
      const admitted = BUILD.documents.find((d) => d.id === id);
      expect(admitted, `${id} is not admitted`).toBeDefined();
      expect(await sha256(text), `${id} is not the text the build admitted`).toBe(admitted!.sha256);
    }
    const chart = approvedChart();
    expect(chart.size).toBeGreaterThan(100);
    expect(chart.get("14900")).toBe("Pending: ask owner");
    expect(chart.get("62100")).toBe("Vehicle fuel");
    expect(chart.get("51100")).toBe("Job materials and equipment installed");
    expect(chart.has("69999")).toBe(false);
  });

  it("a placeholder in an approved name may be left out or filled in, and nothing else may differ", () => {
    expect(sameName("Business credit card [issuer, last four]", "Business credit card")).toBe(true);
    expect(sameName("Business credit card [issuer, last four]", "Business credit card Sample Card 0001")).toBe(true);
    expect(sameName("Business credit card [issuer, last four]", "Company card")).toBe(false);
    expect(sameName("Undeposited Funds", "Undeposited funds")).toBe(false);
    expect(sameName("Pending: ask owner", "Pending: ask owner (holding)")).toBe(false);
  });
});

describe("the sample clients' chart is the approved chart", () => {
  it.each(SAMPLES)("%s: every account on its chart has an approved number and the approved name", (_name, s) => {
    const chart = approvedChart();
    const wrong = s.rows.accounts
      .filter((a) => !chart.has(a.code) || !sameName(chart.get(a.code)!, a.name))
      .map((a) => `${a.code} "${a.name}": ${chart.has(a.code) ? `the approved name is "${chart.get(a.code)}"` : "not in the approved chart"}`);
    expect(wrong).toEqual([]);
  });

  it.each(SAMPLES)("%s: every account its lines, statements and settings use is on its own chart", (_name, s) => {
    const own = new Set(s.rows.accounts.map((a) => a.code));
    const used = [
      ...s.rows.entries.flatMap((e) => e.lines.map((l) => `line ${l.ref || "(balancing)"}: ${l.account}`)),
      ...(s.settings.madeUpStatements as Array<{ recon: string; account: string }>).filter((d) => d.account !== "journal-register").map((d) => `statement ${d.recon}: ${d.account}`),
      ...((s.settings.holdingAccounts as string[] | undefined) ?? []).map((a) => `holding account: ${a}`),
    ];
    expect(used.filter((u) => !own.has(u.split(": ")[1]!))).toEqual([]);
  });

  it.each(SAMPLES)("%s: the books balance: every entry's debits equal its credits", (_name, s) => {
    for (const e of s.rows.entries) expect(e.lines.reduce((sum, l) => sum + Math.round(Number(l.amount) * 100), 0), e.memo).toBe(0);
  });

  it("the second sample parks its unknown card charge only in 14900 Pending: ask owner (A2.5.2), and the fuel account it moves to is there", () => {
    const [, s] = SAMPLES[1]!;
    expect(SAMPLE_HOLDING_ACCOUNT).toBe("14900");
    expect(s.settings.holdingAccounts).toEqual(["14900"]);
    const names = new Map(s.rows.accounts.map((a) => [a.code, a.name]));
    expect(names.get("14900")).toBe("Pending: ask owner");
    expect(names.get("62100")).toBe("Vehicle fuel");
    const held = s.rows.entries.flatMap((e) => e.lines).filter((l) => l.account === "14900");
    expect(held.map((l) => [l.ref, l.amount])).toEqual([["L4", "87.50"]]);
  });

  it("the month-end balances that carry the arithmetic: equity in 33000, the charge in 14900, the card unchanged", () => {
    const [one, two] = SAMPLES.map(([, s]) => closing(s)) as [Map<string, bigint>, Map<string, bigint>];
    // The first sample: 33000 is -11782.40 before the copied 420.00 payment, -11362.40 after it.
    expect([one.get("10100"), one.get("33000"), one.get("21100")]).toEqual([1783040n, -1136240n, -94010n]);
    // The second: the same, plus 87.50 in 14900 (an asset) held against 87.50 more credit in 33000.
    expect([two.get("10100"), two.get("33000"), two.get("21100"), two.get("14900")]).toEqual([1783040n, -1144990n, -94010n, 8750n]);
    for (const c of [one, two]) expect([...c.values()].reduce((a, b) => a + b, 0n)).toBe(0n);
  });
});
