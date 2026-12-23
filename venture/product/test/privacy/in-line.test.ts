// Step 35: the first load test (23 December 2026) refused 4 of 10 questions asked at one moment. The filter takes one text
// at a time, about 2.1 seconds each, and we gave up after 15. This stands a filter like that in, and counts who is refused.
import { afterEach, expect, it, vi } from "vitest";
import { cleaner } from "../../src/privacy/clean";
import { filterFrom } from "../../src/privacy/filter";
import appSource from "../../src/app.ts?raw";

const EACH_MS = 2_100;
afterEach(() => vi.restoreAllMocks());

/** Answers in turn. A text whose turn ends after its own waiting time gets no answer. `asleep`: what waking takes first. */
function oneAtATime(asleep = 0) {
  let last = 0;
  let waits = 0;
  vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => { last = ms; return new AbortController().signal; });
  return { fetch: async () => { waits += 1; if (asleep + waits * EACH_MS > last) throw new Error("timed out"); return Response.json({ spans: [] }); } };
}
const refused = async (n: number, o: { asleep?: number; phone?: boolean } = {}) => {
  const clean = cleaner(filterFrom({ PRIVACY_FILTER: oneAtATime(o.asleep) }, o.phone ? { phone: true } : {}));
  let no = 0;
  for (let i = 0; i < n; i += 1) if (!(await clean("typed", "What is left to do this month?")).ok) no += 1;
  return no;
};

it("ten questions at one moment all get their turn", async () => expect(await refused(10)).toBe(0));
it("the first message after a quiet spell waits for the filter to wake", async () => expect(await refused(1, { asleep: 35_000 })).toBe(0));
it("a wait has an end: a filter that is far behind is a refusal, not silence", async () => expect(await refused(30)).toBeGreaterThan(0));
it("a phone message waits less, because Cloudflare cuts its work off after 30 seconds and the person would hear nothing", async () => {
  expect(await refused(1, { asleep: 16_000, phone: true })).toBe(1);
  expect(await refused(6, { phone: true })).toBe(0);
  expect(appSource).toContain("clean: cleanForPhone,");
});

// Assumed by Claude:
// - Every text takes the filter 2.1 seconds, the middle of 20 timed on staging in step 32. A longer text takes longer.
