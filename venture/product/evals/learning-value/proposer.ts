// What one proposer's lessons do over the months, behind the product's own evidence check and test cases. Shared by the runs that ask a real AI.
import { type Item, sift, weigh } from "../../src/learning/dream";
import { codePasses, tryLesson } from "../../src/learning/gate";
import { type Lesson, suggest } from "../../src/learning/memory";
import type { Client } from "./clients";
import type { Way } from "./ways";

/** One proposer's lessons, month after month: an approved one stays until the evidence speaks against it, and a refused one is never tried again. */
export class Memory {
  constructor(private readonly whole = true) {}
  approved: Lesson[] = [];
  readonly done = new Set<string>();
  approvals = 0;
  forget(items: readonly Item[]) { this.approved = this.approved.filter((l) => { const w = weigh(items, l.matchWords, l.account); return !("why" in w) || w.why !== "opposite"; }); }
  async take(c: Client, items: readonly Item[], answer: string, judge: (l: Lesson) => Promise<boolean>): Promise<number> {
    const { good, refused } = await sift(items, answer, this.whole);
    for (const g of good) {
      if (this.done.has(g.fingerprint)) continue;
      this.done.add(g.fingerprint);
      const one: Lesson = { memoryId: g.fingerprint, version: 1, lesson: g.lesson, matchWords: g.match, account: g.account, months: [] };
      if (codePasses(tryLesson(this.approved, one, c.cases)) && (await judge(one))) { this.approved.push(one); this.approvals += 1; }
    }
    return refused;
  }
  readonly way: Way = (words) => suggest(this.approved, words)?.account ?? null;
}

// Assumed by Claude:
// - None.
