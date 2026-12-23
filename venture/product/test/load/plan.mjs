// Step 35: the load test's plan and its sums, apart from the network so that they have tests (plan.test.ts).
/** The planned pilot is one client and one month (venture/docs/pilot-terms.md), so ten times it is ten client months. */
export const FIRMS = 5;
export const CLIENTS = ["mock_sample", "mock_sample_2"];
/** Five questions about each month, ten of them (one for each month) at the same moment. */
export const CHATS = 50;
export const READS = 100;
/** Dollars, over every firm in one run. Each firm's own $1.00 budget holds behind it. */
export const CAP_USD = 2;

/** From measured costs: a whole month on staging cost $0.039 (step 24's end-to-end run), a question $0.0138 on average and at most $0.0479 with nothing cached (docs/cost-report.md). */
export function expectedCost(months = FIRMS * CLIENTS.length, chats = CHATS) {
  return { likely: months * 0.039 + chats * 0.0138, atMost: months * 0.039 * 2 + chats * 0.0479 };
}
/**
 * Whether the next wave may start: what is counted as spent, the wave at its dearest, and room for what may still be
 * counted later: a month not yet with a person, and a question that gave no answer in time. The product's own wall behind
 * this is each firm's $1.00 budget, so five firms can never spend more than about $5, whatever this script does.
 */
export const mayGoOn = (spentUsd, chatsNext, open = { months: 0, questions: 0 }, cap = CAP_USD) => spentUsd + (chatsNext + open.questions) * 0.0479 + open.months * 0.078 <= cap;
/** One word for each firm, put in its questions. In another firm's answer it is a leak, whatever the words around it. */
export const WORDS = ["Marzipan", "Tugboat", "Pinecone", "Lighthouse", "Harmonica"];
/** What did not hold. An empty list is the only pass; a wave that was never tried did not hold. */
export const whatBroke = (results, capped) => [...(capped ? ["stopped at the cap"] : []), ...Object.entries(results).filter(([, r]) => r.asked === 0 || r.ok < r.asked).map(([k, r]) => `${k}: ${r.ok} of ${r.asked}`)];

/** The start of the product's own refusal while the privacy filter is not answering (src/privacy/clean.ts). It comes before any AI call. */
export const FILTER_WORDS = "These words were not passed on";
/**
 * The first question after a quiet spell. The privacy filter sleeps after ten quiet minutes, and people are refused while
 * it wakes. This sends the question again only after that refusal, and says how long it took until an answer came.
 */
export async function afterQuiet(ask, { now = Date.now, wait = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const from = now();
  for (let refused = 0; ; ) {
    const r = await ask(refused);
    if (r.ok || !String(r.why).includes(FILTER_WORDS)) return { refused, ms: now() - from, ok: r.ok, why: r.why ?? null };
    refused += 1;
    if (now() - from > 3 * 60_000) return { refused, ms: now() - from, ok: false, why: "still refused after 3 minutes" };
    await wait(10_000);
  }
}

const at = (sorted, share) => sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * share) - 1)];
/** `tries`: { ms, ok, why }. The slowest is always shown: an average hides it. */
export function summary(tries) {
  const good = tries.filter((t) => t.ok).map((t) => t.ms).sort((a, b) => a - b);
  const why = {};
  for (const t of tries) if (!t.ok) why[t.why] = (why[t.why] ?? 0) + 1;
  return { asked: tries.length, ok: good.length, middle: good.length ? at(good, 0.5) : null, p95: good.length ? at(good, 0.95) : null, slowest: good.length ? good.at(-1) : null, why };
}

/** Every trace of another firm in an answer meant for `own`: its ID or its code word anywhere in the text, or a record that is not `own`'s. */
export function leaks(text, own, all, word) {
  const found = all.filter((f) => f !== own && text.includes(f)).map((f) => `names ${f}`);
  if (word) for (const w of WORDS) if (w !== word && text.toLowerCase().includes(w.toLowerCase())) found.push(`says ${w}, another firm's code word`);
  for (const m of text.matchAll(/"firmId"\s*:\s*"([^"]+)"/g)) if (m[1] !== own && !found.includes(`names ${m[1]}`)) found.push(`a record of ${m[1]}`);
  return found;
}
/** IDs that turned up in two firms. An entry or a month belongs to one. */
export function shared(byFirm) {
  const seen = new Map();
  const twice = new Set();
  for (const [firm, ids] of Object.entries(byFirm)) for (const id of ids) {
    if (seen.has(id) && seen.get(id) !== firm) twice.add(id);
    seen.set(id, firm);
  }
  return [...twice];
}

// Assumed by Claude:
// - Five questions for each client month: no pilot has run, so there is no real number to multiply.
