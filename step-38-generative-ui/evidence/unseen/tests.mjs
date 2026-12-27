// The unseen questions as Promptfoo tests, with the same checks as step 34's set. The file must be the one that was frozen.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { readIntents, toTest } from "../../../venture/product/evals/connector/cases.mjs";

export const FROZEN = "9003c919383f621b7622e65b85998a49be8658994e5124dfb2c1cb3fe4913cff";
export function questions(text = readFileSync(new URL("questions.jsonl", import.meta.url), "utf8")) {
  if (createHash("sha256").update(text).digest("hex") !== FROZEN) throw new Error("questions.jsonl is not the file that was frozen before the run. Nothing was run.");
  return readIntents(text);
}
export default () => questions().map(toTest);

// Assumed by Claude: None
