// From the model's scores for each token to labelled pieces of text. Pure code, tested without the model.
// The rules and the six settings follow opf/_core/decoding.py in github.com/openai/privacy-filter (Apache 2.0), read
// 22 December 2026. Written again here because Transformers.js picks each token's best label alone, gives no
// positions, and has no setting to trade misses against false marks.

/** Label IDs from the model's config: "O", or B (begin), I (inside), E (end), S (single) and a label. */
export interface Tag { tag: "O" | "B" | "I" | "E" | "S"; label: string }
export const readTags = (id2label: Record<string, string>): Tag[] =>
  Object.keys(id2label).map(Number).sort((a, b) => a - b).map((i) => {
    const name = id2label[i]!;
    if (name === "O") return { tag: "O", label: "" };
    const m = /^([BIES])-(.+)$/.exec(name);
    if (!m) throw new Error("The model has a label this code does not know.");
    return { tag: m[1] as Tag["tag"], label: m[2]! };
  });

const allowed = (a: Tag, b: Tag): boolean =>
  a.tag === "B" || a.tag === "I" ? (b.tag === "I" || b.tag === "E") && a.label === b.label : b.tag === "O" || b.tag === "B" || b.tag === "S";

/**
 * One number moves the operating point: staying outside a piece costs `strictness`, and starting one gains it.
 * The other settings stay at the model's own zero.
 */
export function bestPath(logprobs: readonly Float32Array[], tags: readonly Tag[], strictness = 0): number[] {
  const n = logprobs.length;
  if (!n) return [];
  const k = tags.length;
  const step = (a: number, b: number): number => {
    if (!allowed(tags[a]!, tags[b]!)) return -Infinity;
    if (tags[a]!.tag !== "O") return 0;
    return tags[b]!.tag === "O" ? -strictness : strictness;
  };
  const moves = Array.from({ length: k }, (_, a) => Float64Array.from({ length: k }, (_, b) => step(a, b)));
  let scores = Float64Array.from({ length: k }, (_, i) => (tags[i]!.tag === "I" || tags[i]!.tag === "E" ? -Infinity : logprobs[0]![i]! + (tags[i]!.tag === "O" ? -strictness : strictness)));
  const back: Int32Array[] = [];
  for (let t = 1; t < n; t++) {
    const next = new Float64Array(k).fill(-Infinity);
    const from = new Int32Array(k);
    for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
      const s = scores[a]! + moves[a]![b]!;
      if (s > next[b]!) { next[b] = s; from[b] = a; }
    }
    for (let b = 0; b < k; b++) next[b]! += logprobs[t]![b]!;
    scores = next;
    back.push(from);
  }
  let last = -1;
  let best = -Infinity;
  for (let i = 0; i < k; i++) if (tags[i]!.tag !== "B" && tags[i]!.tag !== "I" && scores[i]! > best) { best = scores[i]!; last = i; }
  // A score that is not a number would otherwise read as "nothing found".
  if (last < 0) throw new Error("The model's scores could not be read.");
  const path = [last];
  for (let t = n - 2; t >= 0; t--) path.unshift((last = back[t]![last]!));
  return path;
}

export const logSoftmax = (row: ArrayLike<number>): Float32Array => {
  let max = -Infinity;
  for (let i = 0; i < row.length; i++) max = Math.max(max, row[i]!);
  let sum = 0;
  for (let i = 0; i < row.length; i++) sum += Math.exp(row[i]! - max);
  return Float32Array.from({ length: row.length }, (_, i) => row[i]! - max - Math.log(sum));
};

/** The byte each printable stand-in character means in a byte-level tokenizer's vocabulary. */
const BYTE_OF: ReadonlyMap<string, number> = (() => {
  const plain = [...range(33, 126), ...range(161, 172), ...range(174, 255)];
  const map = new Map(plain.map((b) => [String.fromCharCode(b), b]));
  let extra = 256;
  for (let b = 0; b < 256; b++) if (!plain.includes(b)) map.set(String.fromCharCode(extra++), b);
  return map;
})();
function range(a: number, b: number): number[] { return Array.from({ length: b - a + 1 }, (_, i) => a + i); }

/** Where each token starts and ends in the text. Refuses when the tokens do not spell the text exactly. */
export function offsets(text: string, tokens: readonly string[]): Array<[number, number]> {
  const bytes = new TextEncoder().encode(text);
  // For every byte, the JavaScript position where its character starts and where it ends.
  const startAt: number[] = [];
  const endAt: number[] = [];
  let at = 0;
  for (const ch of text) {
    const size = new TextEncoder().encode(ch).length;
    for (let i = 0; i < size; i++) { startAt.push(at); endAt.push(at + ch.length); }
    at += ch.length;
  }
  let b = 0;
  const out = tokens.map((token): [number, number] => {
    const from = b;
    for (const c of token) if (BYTE_OF.get(c) !== bytes[b++]) throw new Error("The tokens do not match the text.");
    if (b === from) throw new Error("The tokens do not match the text.");
    return [startAt[from]!, endAt[b - 1]!];
  });
  if (b !== bytes.length) throw new Error("The tokens do not match the text.");
  return out;
}

export interface Piece { label: string; start: number; end: number; score: number }
/** Pieces from a path, without the spaces at their edges. */
export function pieces(text: string, path: readonly number[], tags: readonly Tag[], at: ReadonlyArray<[number, number]>, logprobs: readonly Float32Array[]): Piece[] {
  const out: Piece[] = [];
  let open: { from: number; total: number } | undefined;
  path.forEach((id, t) => {
    const { tag, label } = tags[id]!;
    if (tag === "O") { open = undefined; return; }
    if (tag === "B" || tag === "S") open = { from: t, total: 0 };
    if (!open) throw new Error("A piece ended that never began.");
    open.total += Math.exp(logprobs[t]![id]!);
    if (tag === "E" || tag === "S") {
      let [start, end] = [at[open.from]![0], at[t]![1]];
      while (start < end && /\s/.test(text[start]!)) start++;
      while (end > start && /\s/.test(text[end - 1]!)) end--;
      if (end > start) out.push({ label, start, end, score: Math.min(1, open.total / (t - open.from + 1)) });
      open = undefined;
    }
  });
  return out;
}

// Assumed by Claude:
// - The first token's start is also moved by the strictness, so a name at the very beginning of a text is treated like one in the middle. OpenAI's code moves only the steps after it.
// - "Strictness" is our own word for moving two of OpenAI's six settings together.
