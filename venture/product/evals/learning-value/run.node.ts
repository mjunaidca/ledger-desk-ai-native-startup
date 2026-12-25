// Runs PLAN.md once and writes report.json. No model is called and nothing is paid for.
//   VALUE_REPORT=<file> npx vitest run --config evals/learning-value/vitest.config.ts
//   VALUE_LOOK=1 prints one other client's lines and scores nothing.
import { writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { approveLesson } from "../../src/learning/approve";
import { runDream } from "../../src/learning/dream";
import { runGate } from "../../src/learning/gate";
import { findLessons, suggest } from "../../src/learning/memory";
import { testEmbedder } from "../../src/search/embed";
import { A, A2, addCase, B, facts, keep, world } from "../../test/learning/kit";
import { testClean } from "../../test/privacy/kit";
import { type Client, type Kind, type Line, makeClient, MONTHS } from "./clients";
import { lessons, monthName, perfectAnswer, plainRule, type Way, wordCounting } from "./ways";

const CLIENTS = 200;
const FIRST_SCORED = 4;
/** VALUE_FRESH: clients nobody looked at before that run. 1 is PLAN-FIX.md, 2 is PLAN-RETURN.md with its trap. */
const TRAP = process.env.VALUE_FRESH === "2";
const SEED = TRAP ? { tidy: 47_000, messy: 48_000 } : process.env.VALUE_FRESH === "1" ? { tidy: 45_000, messy: 46_000 } : { tidy: 43_000, messy: 44_000 };
const WAYS = ["plain rule", "word counting", "lessons at their best"] as const;
type Name = (typeof WAYS)[number];
interface Tally { lines: number; right: number; wrong: number; silent: number }
const none = (): Tally => ({ lines: 0, right: 0, wrong: 0, silent: 0 });
const count = (t: Tally, said: string | null, truth: string) => { t.lines += 1; if (said === null) t.silent += 1; else if (said === truth) t.right += 1; else t.wrong += 1; };
const share = (n: number, of: number) => (of ? Math.round((1000 * n) / of) / 10 : 0);
const shown = (t: Tally) => ({ ...t, rightPct: share(t.right, t.lines), wrongPct: share(t.wrong, t.lines), wrongOfSuggestionsPct: share(t.wrong, t.right + t.wrong) });

async function score(messy: boolean) {
  const all = Object.fromEntries(WAYS.map((w) => [w, { total: none(), byMonth: {} as Record<string, Tally>, byKind: {} as Record<string, Tally>, perClient: [] as number[], oldAccountAgain: 0 }])) as Record<Name, { total: Tally; byMonth: Record<string, Tally>; byKind: Record<string, Tally>; perClient: number[]; oldAccountAgain: number }>;
  let approvals = 0;
  let cases = 0;
  for (let n = 0; n < CLIENTS; n++) {
    const c = makeClient((messy ? SEED.messy : SEED.tidy) + n, messy, TRAP);
    cases += c.cases.length;
    const approved = new Set<string>();
    const mine = Object.fromEntries(WAYS.map((w) => [w, none()])) as Record<Name, Tally>;
    for (let m = FIRST_SCORED; m <= MONTHS; m++) {
      const past = c.months.slice(0, m - 1);
      const learned = await lessons(c, past);
      for (const l of learned.approved) approved.add(`${l.matchWords.join(" ")} ${l.account}`);
      const ways: Record<Name, Way> = { "plain rule": plainRule(past), "word counting": wordCounting(past), "lessons at their best": learned.way };
      for (const l of c.months[m - 1]!) for (const w of WAYS) {
        const said = ways[w](l.words); const a = all[w];
        for (const t of [a.total, mine[w], (a.byMonth[m] ??= none()), (a.byKind[l.kind] ??= none())]) count(t, said, l.truth);
        const s = c.suppliers.find((x) => x.id === l.supplier);
        // Only once a month with the new account has been answered can any way know of the change.
        if (s?.changes && m > s.changes && said === s.oldAccount && past.slice(s.changes - 1).flat().some((x) => x.supplier === s.id && x.filed !== s.oldAccount)) a.oldAccountAgain += 1;
      }
    }
    approvals += approved.size;
    for (const w of WAYS) all[w].perClient.push(share(mine[w].right, mine[w].lines));
  }
  const spread = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return { lowest: s[0], tenth: s[Math.floor(s.length * 0.1)], middle: s[Math.floor(s.length / 2)], ninetieth: s[Math.floor(s.length * 0.9)], highest: s.at(-1) }; };
  const map = (r: Record<string, Tally>) => Object.fromEntries(Object.entries(r).map(([k, t]) => [k, shown(t)]));
  return {
    clients: CLIENTS, peopleWork: { heldOutCasesAClient: cases / CLIENTS, approvalsAClient: approvals / CLIENTS },
    ways: Object.fromEntries(WAYS.map((w) => [w, { ...shown(all[w].total), oldAccountAgain: all[w].oldAccountAgain, rightPctAcrossClients: spread(all[w].perClient), byMonth: map(all[w].byMonth), byKind: map(all[w].byKind as Record<Kind, Tally>) }])),
  };
}

/** The same client through the database: experience, dream, gate, approval and search, month after month. */
async function throughTheDatabase() {
  const w = await world();
  let same = 0; const differ: unknown[] = [];
  try {
    for (const [books, seed, messy] of [[A, SEED.tidy, false], [A2, SEED.tidy + 1, false], [B, SEED.messy, true], [{ ...B, clientId: "client-2" }, SEED.messy + 1, true]] as const) {
      const c: Client = makeClient(seed, messy, TRAP);
      for (const k of c.cases) await addCase(w, books, k.id, "held_out", k.about, k.words, k.expected);
      for (let m = 1; m <= MONTHS; m++) {
        const month: Line[] = c.months[m - 1]!;
        if (m >= FIRST_SCORED) {
          const past = c.months.slice(0, m - 1);
          const all = (JSON.parse(perfectAnswer(c, past)) as { lessons: unknown[] }).lessons;
          for (let i = 0; i < all.length; i += 20) {
            const text = JSON.stringify({ lessons: all.slice(i, i + 20) });
            const { candidates } = await runDream({ sql: w.sql, ask: async () => ({ model: "written", text, costMicros: 0n }) }, books, { dreamId: `value-${m}-${i}`, now: new Date() });
            for (const id of candidates) {
              const g = await runGate({ sql: w.sql, clean: testClean, judge: async () => ({ model: "written-judge", text: '{"ok":true,"why":"Written."}', costMicros: 0n }) }, books, id, `value-${m}`);
              if (g.result === "passed") await approveLesson({ sql: w.sql, approver: w.approver, clean: testClean, embedder: testEmbedder() }, books, { candidateId: id, by: `rev-${books.firmId}` });
            }
          }
          const fast = (await lessons(c, past)).way;
          for (const l of month) {
            const real = suggest(await findLessons({ sql: w.sql.ledger, embedder: testEmbedder() }, books, l.words), l.words)?.account ?? null;
            if (real === fast(l.words)) same += 1; else differ.push({ client: seed, month: m, line: l.words, kind: l.kind, database: real, fast: fast(l.words), truth: l.truth });
          }
        }
        await keep(w, books, facts(books, monthName(m), month.map((l, i) => ({ source: "reviewer", kind: "answer", words: l.words, fromAccount: "69999", toAccount: l.filed, evidenceId: `v-${m}-${i}` }))));
      }
    }
  } finally {
    await w.close();
  }
  return { linesTheSame: same, differ };
}

it("is the learning worth having", async () => {
  if (process.env.VALUE_LOOK === "1") {
    for (const messy of [false, true]) console.log(makeClient(7, messy).months.slice(0, 2).map((m) => m.map((l) => `${l.kind.padEnd(18)} ${l.filed} ${l.words}`).join("\n")).join("\n--\n"));
    const c = makeClient(7, false);
    expect((await lessons(c, c.months)).approved.length).toBeGreaterThan(0);
    return;
  }
  const report = { at: new Date().toISOString(), model: "none", tidy: await score(false), messy: await score(true), database: await throughTheDatabase() };
  if (process.env.VALUE_REPORT) writeFileSync(process.env.VALUE_REPORT, `${JSON.stringify(report, null, 2)}\n`);
});
// Assumed by Claude:
// - The database part uses the tests' stand-ins for the privacy filter and the embeddings model.
