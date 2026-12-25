// Step 44: what every typed tool must be, whichever repeated activity becomes the first. A typed tool is plain code that does one
// fixed job a model used to do. It is given its input and nothing else: no model, no network, no records. It answers in the
// shape its specification names (docs/typed-tools/), or says "not mine", and then the model does the work as before.
import type { z } from "zod";

export interface TypedTool<I = unknown, O = unknown> {
  /** Lower case with underscores, as in its specification's file name. */
  name: string;
  /** Raised with any change to what it answers. A release's manifest names it. */
  version: number;
  input: z.ZodType<I>;
  output: z.ZodType<O>;
  /** Null: an input it was not written for. It never guesses. */
  run(input: I): O | null;
}
export type TypedAnswer<O> = { ok: true; value: O } | { ok: false; why: "not mine" | "bad input" | "bad output" };

/** Runs one, and checks both ends. A tool that throws, waits for something or answers in another shape has not answered. */
export function runTyped<I, O>(tool: TypedTool<I, O>, input: unknown): TypedAnswer<O> {
  const given = tool.input.safeParse(input);
  if (!given.success) return { ok: false, why: "bad input" };
  let said: O | null;
  try { said = tool.run(given.data); } catch { return { ok: false, why: "bad output" }; }
  if (said === null) return { ok: false, why: "not mine" };
  const out = tool.output.safeParse(said);
  return out.success ? { ok: true, value: out.data } : { ok: false, why: "bad output" };
}

/** Every typed tool in use. count_filings is built and joins this list only after its comparison with the AI alone and the founder's yes. */
export const TYPED_TOOLS: ReadonlyArray<Pick<TypedTool, "name" | "version">> = [];

// Assumed by Claude:
// - A typed tool that needs a file or a record is given it by the code that calls it.
