// Step 44: prints what a person sees when a made-up firm tries a release: its manifest, which jobs got it, the comparison and what
// happened next. It runs only when asked, and writes the file named:
//   CANARY_PRINTOUT=<file> npx vitest run --config vitest.native.config.ts test/learning/canary-printout.node.ts
// How each job ended is invented here to show the mechanism. It says nothing about whether a lesson helps.
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { lessonsForJob, measure, releaseNow, settleCanary, sharedManifest } from "../../src/learning/releases";
import { world } from "./kit";
import { end, type End, learn, months, newFirm, NUMBERS, past, settings, tried } from "./release-kit";

const file = process.env.CANARY_PRINTOUT;
const TRIES: Array<[string, number, (n: number) => End]> = [
  ["every job on the new release ended as well as the others", 60, () => ({})],
  ["the first job on the new release was corrected by the reviewer", 60, (n) => ({ corrected: n === 0 })],
  ["only twelve jobs ended", 12, () => ({})],
];

it.skipIf(!file)("prints a made-up firm's canary", async () => {
  const w = await world();
  const out = ["Made-up firm, made-up months, invented endings. Real rules, on a real test database. No model was called.", `Numbers used in this test only, not the founder's: ${JSON.stringify(NUMBERS)}`];
  try {
    const shared = await sharedManifest();
    for (const [say, count, ending] of TRIES) {
      const f = await newFirm(w);
      await settings(w, f.id);
      await past(w, f.one);
      await learn(w, f.one, "tolvane");
      const no = await tried(w, f.id);
      const got: string[] = [];
      for (const m of months(count)) {
        await w.sql.ledger.tx(f.one, (q) => lessonsForJob(q, f.one, m, shared));
        const [r] = await w.q("SELECT release_no FROM release_jobs WHERE firm_id = $1 AND job_id = $2", [f.id, `close:${f.id}:client-1:${m}`]);
        const trial = Number(r!.release_no) === no;
        await end(w, f.one, m, trial ? ending(got.length) : {});
        if (trial) got.push(m);
      }
      const [l] = await w.q("SELECT l.client_id, m.lesson, m.version, g.result AS gate, g.cases, l.approved_by, k.planted, k.hidden, k.unclean, k.passed FROM release_lessons l JOIN memory m ON m.memory_id = l.memory_id AND m.version = l.memory_version JOIN lesson_gate_reports g ON g.candidate_id = l.candidate_id JOIN release_checks k ON k.firm_id = l.firm_id AND k.release_no = l.release_no AND k.client_id = l.client_id WHERE l.firm_id = $1", [f.id]);
      const compared = await measure(w.sql, f.id, no);
      const verdict = await settleCanary(w.sql, f.id);
      const events = await w.q("SELECT n, kind, release_no, active_no, by_who, why FROM release_events WHERE firm_id = $1 ORDER BY n", [f.id]);
      out.push("", `== ${f.id}: ${say} ==`, `Manifest, the client's part: ${JSON.stringify(l)}`, `Jobs that got release ${no}: ${got.length} of ${count}`, `Comparison: ${JSON.stringify(compared)}`,
        `Verdict: ${verdict}`, ...events.map((e) => `  ${e.n}. ${e.kind} of release ${e.release_no}, by ${e.by_who} (${e.why}); in use after it: ${e.active_no}`), `Now: ${JSON.stringify(await releaseNow(w.sql, f.id))}`);
    }
    out.push("", `The shared layer it ran beside: ${shared}`);
    writeFileSync(file!, `${out.join("\n")}\n`);
  } finally { await w.close(); }
}, 120_000);

// Assumed by Claude:
// - 60 months of one client stand for a firm's jobs: the share is taken job by job, whoever the client is.
