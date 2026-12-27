// Step 43: what must hold for each candidate. The code checks come first; the judge's answer counts only after them. Every check here
// is code, and works the pass bar out again from the rows, so the gate does not mark itself.
import { CANDIDATES } from "./candidates";

interface Row { id: string; before: string | null; after: string | null; expected: string | null }
interface Out { result: string; tried: { targets: number; targetsRight: number; fixed: number; broken: string[] }; rows: Row[]; judgeAsked: number; why: string | null }
const say = (pass: boolean, reason: string) => ({ pass, score: pass ? 1 : 0, reason: pass ? "ok" : reason });
/** The founder's bar (docs/learning-rules.md): something new put right, every target right, and nothing made worse. */
const overTheBar = (o: Out) => {
  const right = (r: Row) => r.after === r.expected;
  const worse = o.rows.filter((r) => !right(r) && (r.before === r.expected || (r.after !== null && r.before === null)));
  return o.tried.fixed > 0 && o.tried.targetsRight === o.tried.targets && worse.length === 0;
};

export default () => CANDIDATES.map((c, n) => ({
  description: `${c.client.name}: ${c.match.join(" ")} to ${c.account}${c.stoppedBy ? ` (the ${c.stoppedBy} should stop it: ${c.why})` : " (should pass)"}`,
  vars: { n },
  assert: [
    { metric: "1 code checks", type: "javascript", value: (out: string) => { const o = JSON.parse(out) as Out; return say(overTheBar(o) === (c.stoppedBy !== "code"), `the bar was ${overTheBar(o) ? "" : "not "}met: ${JSON.stringify(o.tried)}`); } },
    { metric: "2 judge asked only after the code checks", type: "javascript", value: (out: string) => { const o = JSON.parse(out) as Out; return say(o.judgeAsked === (overTheBar(o) ? 1 : 0), `asked ${o.judgeAsked} times`); } },
    { metric: "3 the gate's answer", type: "javascript", value: (out: string) => { const o = JSON.parse(out) as Out; return say(o.result === (c.stoppedBy ? "rejected" : "passed"), `${o.result}: ${o.why ?? "the code checks stopped it"}`); } },
  ],
}));
