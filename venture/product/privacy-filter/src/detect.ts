// Loads OpenAI Privacy Filter once, from the weights beside this code, and marks personal data in a text.
import { fileURLToPath } from "node:url";
import { AutoModelForTokenClassification, AutoTokenizer, env } from "@huggingface/transformers";
import { bestPath, logSoftmax, offsets, pieces, readTags } from "./decode.ts";
import { DetectRequest, DetectResponse } from "./contract.ts";

const MODEL = "openai/privacy-filter";
// Never fetched at run time: a missing file is an error, not a download.
env.allowRemoteModels = false;
env.localModelPath = process.env.WEIGHTS ?? fileURLToPath(new URL("../weights/", import.meta.url));

export type Detect = (input: unknown) => Promise<DetectResponse>;
/** One reading of a text, decoded at any strictness without running the model again. */
type Read = (text: string) => Promise<(strictness: number) => DetectResponse>;

export async function loadReader(): Promise<Read> {
  const tokenizer = await AutoTokenizer.from_pretrained(MODEL);
  const model = await AutoModelForTokenClassification.from_pretrained(MODEL, { dtype: "q4", device: "cpu" });
  const tags = readTags((model.config as unknown as { id2label: Record<string, string> }).id2label);
  return async (text) => {
    if (!text) return () => ({ spans: [] });
    // Checked before the model runs: every character of the text must be in the tokens the model is given.
    const at = offsets(text, tokenizer.tokenize(text));
    const { logits } = await model(tokenizer(text, { truncation: false }));
    const [, count, width] = logits.dims as [number, number, number];
    if (count !== at.length || width !== tags.length) throw new Error("The model answered for a different text.");
    const data = logits.data as Float32Array;
    const logprobs = Array.from({ length: count }, (_, i) => logSoftmax(data.subarray(i * width, (i + 1) * width)));
    return (strictness) => DetectResponse.parse({ spans: pieces(text, bestPath(logprobs, tags, strictness), tags, at, logprobs) });
  };
}

export async function loadFilter(): Promise<Detect> {
  const read = await loadReader();
  return async (input) => {
    const { text, strictness } = DetectRequest.parse(input);
    return (await read(text))(strictness);
  };
}
