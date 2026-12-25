// Step 46: a made-up operation, so the shared rules are tested before the founder chooses the two real ones. It is none
// of the options he is choosing from. "Recorded answers" are the exact text a model would send back.
import { z } from "zod";
import { type Act, NotDone, type Operation, type Registered } from "../../src/operations/contract";

export const PLANTS: Operation = {
  worker: "sample_plants",
  version: 1,
  job: "the made-up office plants",
  contextTokens: 4_000,
  alone: ["water_plant"],
  asks: { buy_plant: { to: "founder", minutes: 60, then: "helper" } },
  cases: { sick_plant: { to: "helper", minutes: 30, then: "founder" } },
  otherwise: { to: "helper", minutes: 240, then: "founder" },
};
export const OUTCOMES: { done: string[]; next: "ok" | "not_done" | "unknown"; wait?: Promise<void> } = { done: [], next: "ok" };
const act = (name: string, details: z.ZodType<Record<string, string | number | boolean>>): Act => ({
  details,
  async run(given, key) {
    await OUTCOMES.wait;
    if (OUTCOMES.next === "not_done") throw new NotDone("the shop is closed");
    OUTCOMES.done.push(`${name} ${JSON.stringify(given)} ${key}`);
    if (OUTCOMES.next === "unknown") throw new Error("the line was lost");
  },
});
export const plants = (over: Partial<Operation> = {}): Registered => ({
  operation: { ...PLANTS, ...over },
  acts: { water_plant: act("water_plant", z.strictObject({ plant: z.string().min(1) })), buy_plant: act("buy_plant", z.strictObject({ plant: z.string().min(1), dollars: z.number().positive().max(50) })) },
});
export const WATER = JSON.stringify({ next: "act", action: "water_plant", details: { plant: "fern" } });
export const BUY = JSON.stringify({ next: "act", action: "buy_plant", details: { plant: "cactus", dollars: 12 } });
export const SICK = JSON.stringify({ next: "hand_over", case: "sick_plant" });
