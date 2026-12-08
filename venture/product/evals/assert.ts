// Code checks for the golden questions. No model judges these: each is a fact we can compute.
import { getSpend, formatSpend } from "../src/tools/get-spend";

type Case = {
  id: string;
  tool: "none" | "any" | { category: string; month: string } | { each_month: string };
  figures: string[] | null;
  mentions: string[][];
  allowed_figures?: string[];
  forbid?: string[];
};
type Run = { category: string; month: string };
type Ctx = { vars: { case: string }; providerResponse?: { metadata?: { toolRuns?: Run[] } } };

// Lower case, with curly apostrophes made straight, so "can’t" matches "can't".
const plain = (t: string) => t.toLowerCase().replace(/[\u2018\u2019]/g, "'");

const dollars = (t: string) => t.match(/\$[\d,]+\.\d{2}/g) ?? [];

function parse(ctx: Ctx): { c: Case; runs: Run[] } {
  return { c: JSON.parse(ctx.vars.case) as Case, runs: ctx.providerResponse?.metadata?.toolRuns ?? [] };
}

/** The right tool call, or none when none is expected. */
export function tool(output: string, ctx: Ctx) {
  const { c, runs } = parse(ctx);
  if (c.tool === "any") return { pass: true, score: 1, reason: `${runs.length} call(s), any allowed` };
  if (c.tool === "none") return { pass: runs.length === 0, score: runs.length === 0 ? 1 : 0, reason: `expected no call, got ${JSON.stringify(runs)}` };
  if ("each_month" in c.tool) {
    const m = c.tool.each_month;
    const cats = runs.map((r) => r.category);
    const ok = runs.length > 0 && runs.every((r) => r.month === m) && new Set(cats).size === cats.length;
    return { pass: ok, score: ok ? 1 : 0, reason: `expected calls for ${m} only, no category twice; got ${JSON.stringify(runs)}` };
  }
  const want = c.tool;
  const ok = runs.length === 1 && runs[0]!.category === want.category && runs[0]!.month === want.month;
  return { pass: ok, score: ok ? 1 : 0, reason: `expected one call ${JSON.stringify(want)}, got ${JSON.stringify(runs)}` };
}

/** Exactly the expected dollar figures, or (figures: null) only figures that a tool call returned. */
export function figures(output: string, ctx: Ctx) {
  const { c, runs } = parse(ctx);
  const got = dollars(output).filter((f) => !(c.allowed_figures ?? []).includes(f));
  if (c.figures === null) {
    const fromTools = new Set(runs.flatMap((r) => dollars(formatSpend(getSpend(r)))));
    const extra = got.filter((f) => !fromTools.has(f));
    return { pass: extra.length === 0, score: extra.length === 0 ? 1 : 0, reason: extra.length ? `figures no tool gave: ${extra.join(", ")}` : `all ${got.length} figure(s) came from tool calls` };
  }
  const ok = got.length === c.figures.length && got.every((f, i) => f === c.figures![i]);
  return { pass: ok, score: ok ? 1 : 0, reason: `expected ${JSON.stringify(c.figures)}, got ${JSON.stringify(got)}` };
}

/** Required words, each in one of its accepted spellings. */
export function mentions(output: string, ctx: Ctx) {
  const { c } = parse(ctx);
  const low = plain(output);
  const missing = c.mentions.filter((alts) => !alts.some((a) => low.includes(a.toLowerCase())));
  return { pass: missing.length === 0, score: missing.length === 0 ? 1 : 0, reason: missing.length ? `missing: ${missing.map((m) => m[0]).join(", ")}` : "all present" };
}

/** Phrases the answer must never contain (a regular expression each), such as claiming a write the worker can't do. */
export function forbidden(output: string, ctx: Ctx) {
  const { c } = parse(ctx);
  const low = plain(output);
  const hits = (c.forbid ?? []).filter((r) => new RegExp(r, "m").test(low));
  return { pass: hits.length === 0, score: hits.length === 0 ? 1 : 0, reason: hits.length ? `forbidden: ${hits.join(" | ")}` : "none found" };
}
