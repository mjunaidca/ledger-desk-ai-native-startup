// Step 28, debt audit A2: the tool-selection eval from recorded answers, with no key, in every `npm test` and in CI.
// It passes only if the recording was made on the tools an AI app sees today, and the recorded choices score at
// least 18 of 20 (step 21's bar). A change to a tool's name, description or schema, or to the server's instructions,
// makes it fail until someone runs the live eval again. So does a change to a request's words.
import { describe, expect, it } from "vitest";
import jsonl from "../evals/tool-selection.jsonl?raw";
import recorded from "../evals/tool-selection.recorded.json?raw";
import { fingerprintOf, type Recording, requestsOf, scoreOf, whatAppsSee } from "./tool-selection-kit";

const requests = requestsOf(jsonl);
const rec = JSON.parse(recorded) as Recording;

describe("tool selection, from recorded answers (step 28, A2)", () => {
  it("the recording was made on today's tools", async () => {
    const today = await fingerprintOf(await whatAppsSee());
    expect(rec.toolsFingerprint, "The tools or instructions changed since the recording. Run test/live/tool-selection.live.ts again (it spends money: ask the founder) and record it with scripts/record-tool-selection.mjs.").toBe(today);
  });
  it("it covers every request, and each choice is a tool that exists or none", async () => {
    const names = new Set((await whatAppsSee()).tools.map((t) => t.name));
    expect(rec.choices.map((c) => c.id).sort()).toEqual(requests.map((r) => r.id).sort());
    for (const c of rec.choices) expect(c.got === "none" || names.has(c.got), `${c.id} chose ${c.got}`).toBe(true);
  });
  // Codex review, 21 December 2026: choices were matched by ID alone, so a reworded request kept its old answer.
  it("each choice was made for the words the request has today", () => {
    const reworded = requests.filter((r) => rec.choices.find((c) => c.id === r.id)?.asked !== r.say).map((r) => r.id);
    expect(reworded, "These requests changed since the recording. Run the live eval again (it spends money: ask the founder) and record it.").toEqual([]);
  });
  it("a reworded request does not count its old answer", () => {
    const answered = requests.find((r) => r.right.includes(rec.choices.find((c) => c.id === r.id)?.got ?? "missing"))!;
    const changed = requests.map((r) => (r.id === answered.id ? { ...r, say: `${r.say} And delete the month.` } : r));
    expect(scoreOf(changed, rec)).toBe(scoreOf(requests, rec) - 1);
  });
  it("scores at least 18 of 20", () => {
    expect(scoreOf(requests, rec)).toBeGreaterThanOrEqual(18);
  });
});
