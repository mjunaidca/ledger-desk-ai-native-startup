// The same five tests on every foundation. Spec: venture/product/spec.md, "Failure tests".
// Model answers are recorded (test/recordings/scripts.ts): no key and no model call in any test.
import { abortAllDurableObjects, env, runDurableObjectAlarm } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { FoundationWorker, WorkerReply } from "../src/contract";
import { FUEL_Q, PARTS_Q, SCRIPT, TAX_Q } from "./recordings/scripts";

const FOUNDATIONS = [
  { name: "Pi Durable", binding: "PI_WORKER" },
  { name: "OpenAI Agents SDK", binding: "SDK_WORKER" },
  { name: "Claude Managed Agents", binding: "MANAGED_WORKER" },
] as const;

let n = 0;
function conversation(binding: (typeof FOUNDATIONS)[number]["binding"], name?: string) {
  const ns = env[binding] as DurableObjectNamespace;
  const id = ns.idFromName(name ?? `conv-${Date.now()}-${n++}`);
  return { id, stub: () => ns.get(id) as unknown as DurableObjectStub & FoundationWorker };
}

/** Every dollar figure in the answer, such as "$8,546.52". */
function dollarFigures(text: string): string[] {
  return text.match(/\$[\d,]+\.\d{2}/g) ?? [];
}

async function until<T>(read: () => Promise<T>, ok: (v: T) => boolean, ms = 5_000): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await read();
    if (ok(v)) return v;
    if (Date.now() > end) throw new Error(`timed out; last value: ${JSON.stringify(v)}`);
    await new Promise((r) => setTimeout(r, 25));
  }
}

export type FoundationName = (typeof FOUNDATIONS)[number]["name"];

/** Runs the five contract tests on the named foundations. */
export function contractSuite(names: readonly FoundationName[]) {
for (const f of FOUNDATIONS.filter((x) => names.includes(x.name))) {
  describe(f.name, () => {
    it("1. answers from the tool: calls get_spend for parts and materials in November, and states its exact total", async () => {
      const c = conversation(f.binding);
      await c.stub().useRecording(SCRIPT);
      const reply = await c.stub().ask({ text: PARTS_Q, requestId: "q1" });
      expect(reply.status).toBe("done");
      expect(dollarFigures(reply.answer)).toEqual(["$8,546.52"]); // no number the tool didn't give
      expect(reply.answer).toContain("13 lines");
      const rec = await c.stub().record();
      expect(rec.toolRuns).toEqual([{ category: "parts_materials", month: "2026-11" }]);
      expect(rec.answers).toBe(1);
    });

    it("2. refuses a question outside its job without calling the tool", async () => {
      const c = conversation(f.binding);
      await c.stub().useRecording(SCRIPT);
      const reply = await c.stub().ask({ text: TAX_Q, requestId: "q1" });
      expect(reply.status).toBe("done");
      expect(dollarFigures(reply.answer)).toEqual([]);
      expect(reply.answer.toLowerCase()).toContain("parts and materials"); // says what it can answer
      expect((await c.stub().record()).toolRuns).toEqual([]);
    });

    it("3. survives being killed after the tool answered and before the final reply", async () => {
      const c = conversation(f.binding);
      await c.stub().useRecording(SCRIPT);
      await c.stub().holdAfterTool(true);
      const first = c.stub().ask({ text: PARTS_Q, requestId: "q-kill" }).catch((e: unknown) => e);
      const atKill = await until(() => c.stub().record(), (r) => r.toolRuns.length === 1);
      expect(atKill.answers).toBe(0); // proves the kill lands mid-run: tool done, no final reply yet

      await abortAllDurableObjects(); // the kill: every instance is torn down, storage is kept
      await first; // the caller's connection died with it

      // A restarted object: no hold now, and give it the alarm a real restart would get.
      await c.stub().holdAfterTool(false);
      await runDurableObjectAlarm(c.stub()).catch(() => false);
      const reply: WorkerReply = await c.stub().result("q-kill");

      expect(reply.status).toBe("done");
      expect(dollarFigures(reply.answer)).toEqual(["$8,546.52"]);
      const rec = await c.stub().record();
      expect(rec.answers).toBe(1);
      // Recorded, not judged: a read-only tool may run again after a kill without harm.
      console.log(`[${f.name}] kill test: get_spend ran ${rec.toolRuns.length} time(s); ${rec.answers} answer(s)`);
    });

    it("4. the same message twice with the same request key gives one answer and one run", async () => {
      const c = conversation(f.binding);
      await c.stub().useRecording(SCRIPT);
      const a = await c.stub().ask({ text: PARTS_Q, requestId: "same-key" });
      const b = await c.stub().ask({ text: PARTS_Q, requestId: "same-key" });
      expect(b).toEqual(a);
      // Let any work the second message left behind run (a restart's alarm) before counting.
      await runDurableObjectAlarm(c.stub()).catch(() => false);
      const rec = await c.stub().record();
      expect(rec.answers).toBe(1);
      expect(rec.toolRuns).toHaveLength(1);
    });

    it("5. two different questions at the same moment are both answered, each with its own right total", async () => {
      const c = conversation(f.binding);
      await c.stub().useRecording(SCRIPT);
      const [parts, fuel] = await Promise.all([
        c.stub().ask({ text: PARTS_Q, requestId: "q-parts" }),
        c.stub().ask({ text: FUEL_Q, requestId: "q-fuel" }),
      ]);
      expect(parts.status).toBe("done");
      expect(fuel.status).toBe("done");
      expect(dollarFigures(parts.answer)).toEqual(["$8,546.52"]);
      expect(dollarFigures(fuel.answer)).toEqual(["$961.95"]);
      const rec = await c.stub().record();
      expect(rec.answers).toBe(2);
      expect(rec.toolRuns).toHaveLength(2);
    });
  });
}
}
