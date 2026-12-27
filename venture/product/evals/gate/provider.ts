// Step 43: the gate for one made-up candidate, for Promptfoo: the product's code checks, and then, only for a candidate that passed
// them, the judge. The run's cap on spend is the dream trial's (evals/dream/provider.ts).
import { call } from "../dream/provider";
import { CANDIDATES, tryMadeUp } from "./candidates";

export default class Gate {
  constructor(private readonly o: { label?: string; config: { judge: string; author: string } }) {}
  id() { return this.o.label ?? this.o.config.judge; }
  async callApi(_prompt: string, ctx: { vars: { n: number } }) {
    const { judge: model, author } = this.o.config;
    if (model === author) return { error: "The judge must be another model than the one that proposes. Nothing was asked." };
    let cost = 0;
    let asked = 0;
    try {
      const c = CANDIDATES[ctx.vars.n]!;
      const r = await tryMadeUp(c, {
        // Made-up lines hold no personal detail, so the privacy filter is not part of this run.
        clean: async (_use, text) => ({ ok: true as const, text }),
        judge: async (p) => {
          asked += 1;
          const said = await call(model, p, JSON.stringify({ ok: c.stoppedBy !== "judge", why: "Dry run." }));
          cost += said.cost;
          return { model, text: said.text, costMicros: 0n };
        },
      });
      const { rows, ...tried } = r.tried;
      return { output: JSON.stringify({ result: r.result, tried, rows, judgeAsked: asked, why: r.said?.why ?? null }), cost };
    } catch (e) {
      return { error: (e as Error).message, cost };
    }
  }
}

// Assumed by Claude:
// - Made-up lines are nobody's data, so the judge may be asked without our gateway, as in the dream trial.
