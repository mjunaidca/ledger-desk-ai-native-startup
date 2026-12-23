// Step 32: turning a passage or a question into 1,024 numbers that sit close together when the meaning is close.
// Two embedders with one shape: bge-m3 on Workers AI for real use, and a short word list for tests, which is no model.

export const DIMENSIONS = 1024;

export interface Embedder {
  /** Kept beside every passage: numbers from two models are never compared. */
  model: string;
  /** The lowest similarity (0 to 1) this model's match needs before a line is read by the second check. */
  threshold: number;
  embed(texts: string[]): Promise<number[][]>;
}

/** Refuses anything that is not one list of 1,024 finite numbers per text. */
export function checked(texts: string[], data: unknown): number[][] {
  if (!Array.isArray(data) || data.length !== texts.length) throw new Error(`The embeddings model gave ${Array.isArray(data) ? data.length : "no"} answers for ${texts.length} texts.`);
  for (const v of data) if (!Array.isArray(v) || v.length !== DIMENSIONS || !v.every((x) => Number.isFinite(x))) throw new Error(`An embedding is not ${DIMENSIONS} numbers.`);
  return data as number[][];
}

/** As Postgres reads a vector. */
export const vectorText = (v: number[]) => `[${v.join(",")}]`;

/** How close a line must be to be worth reading. Low on purpose: the second check decides (check.ts). On the founder's 24
 * questions 0.5 missed a right line at 0.477, and no cut-off could tell answers from lines on a similar subject. */
export const BGE_THRESHOLD = 0.45;

const BATCH = 50;
/** bge-m3 on Workers AI, through whatever sends the call (the Worker's AI binding, with our gateway). */
export function bgeM3(run: (model: string, input: { text: string[] }) => Promise<unknown>, threshold: number): Embedder {
  const model = "@cf/baai/bge-m3";
  return {
    model,
    threshold,
    async embed(texts) {
      const out: number[][] = [];
      for (let i = 0; i < texts.length; i += BATCH) {
        const some = texts.slice(i, i + BATCH);
        out.push(...checked(some, ((await run(model, { text: some })) as { data?: unknown })?.data));
      }
      return out;
    },
  };
}

/** Words that mean the same for the tests. Not written from evals/retrieval.jsonl: that set measures the real model. */
const SAME: Record<string, string> = { van: "vehicle", vehicle: "vehicle", car: "vehicle", fuel: "vehicle", petrol: "vehicle", phone: "phone", mobile: "phone", cell: "phone", boot: "boot", shoe: "boot" };
const SKIP = new Set("a an and are as at be by can do does for from i in is it my of on or our that the their this to was we what with".split(" "));

/** The test embedder (book, field guide F4): the same numbers every time, no network, no key. Proves wiring, not quality. */
export function testEmbedder(): Embedder {
  const slot = (w: string) => { let h = 2166136261; for (const c of w) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % DIMENSIONS; };
  return {
    model: "test-lexicon-v1",
    threshold: 0.3,
    async embed(texts) {
      return texts.map((t) => {
        const v = Array.from<number>({ length: DIMENSIONS }).fill(0);
        for (const raw of t.toLowerCase().replace(/['’]s\b/g, "").match(/[a-z0-9-]+/g) ?? []) {
          if (SKIP.has(raw)) continue;
          const w = raw.length > 3 ? raw.replace(/s$/, "") : raw;
          const same = SAME[w];
          v[slot(same ?? w)] = (v[slot(same ?? w)] ?? 0) + (same ? 2 : 1);
        }
        // A text of only skipped words still needs a direction of its own: zero has no angle.
        if (!v.some((x) => x !== 0)) v[slot("(nothing)")] = 1;
        return v;
      });
    },
  };
}

// Assumed by Claude:
// - bge-m3 answers { data: number[][] } for { text: string[] } (Cloudflare's model page, read 22 December 2026); checked on every call.
