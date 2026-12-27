// Step 43: what a person sees of a lesson. A line in a holding account is asked about anyway; when a lesson fits, the question
// also says where the reviewer put such lines before, and in which months. Nothing is filed from it, and a failure here only
// means no suggestion: it never stops a month or a page.
import type { LedgerSql } from "../dsor/adapters/native-postgres";
import type { BooksRef } from "../dsor/types";
import { type Clean, errorKind } from "../privacy/clean";
import type { Embedder } from "../search/embed";
import { findLessons, standing, suggest, type Suggestion } from "./memory";
import { readToday, type Today } from "./read-today";
import { matches } from "./words";
import type { ToolsInUse } from "./tools-in-use";
import { lessonsForJob, sharedManifest } from "./releases";

export interface LineWords { lineId: string; words: string }
/** What was found, by line. `notReady`: lines that a lesson names and that could not be looked up this time, so nobody may say that they have no suggestion. */
export type Suggestions = ReadonlyMap<string, string> & { readonly notReady?: ReadonlySet<string> };
/** The month says which job this is, and so which release of the lessons it got (step 44). */
export type Suggester = (books: BooksRef, month: string, lines: readonly LineWords[]) => Promise<Suggestions>;

/** At most this many lines are looked up at once. The rest are asked about without a suggestion. */
const LINES = 20;
/** A page or a month waits this long for suggestions at most. What was found by then is shown. */
const WAIT_MS = 5_000;

export const suggestionSays = (s: Suggestion) =>
  `Suggestion from past months: the reviewer filed lines like this to ${s.account} in ${s.months.join(", ")}. It is only a suggestion, and nothing is filed until a reviewer approves it.`;

/** Said beside the question about such a line. */
export const NOT_READY_SAYS = "Past months may say where this line goes, but that could not be looked up this time. Ask again in a minute.";

export function suggesterOver(deps: { sql: LedgerSql; embedder(books: BooksRef): Embedder; clean: Clean; /** Today's privacy filter, on the lesson itself (read-today.ts); its answers may be shared between calls. */ today?: Today; /** What a release says is in use here. */ tools?: ToolsInUse; waitMs?: number }): Suggester {
  const today = deps.today ?? readToday(deps.clean);
  const lookUp = async (books: BooksRef, month: string, lines: readonly LineWords[], out: Map<string, string>, notReady: Set<string>, late: () => boolean) => {
    try {
      if (!lines.length) return;
      const shared = await sharedManifest(deps.tools);
      const all = await deps.sql.tx(books, async (q) => {
        // The job gets its release even where the client has no lessons, so a comparison counts it.
        const released = await lessonsForJob(q, books, month, shared);
        return released.length ? (await standing(q, books)).filter((l) => released.includes(l.memoryId)) : [];
      });
      // Most clients have no lessons: then nothing is checked, sent or paid for.
      if (!all.length) return;
      // The filter reads one text at a time, over a second each, for every firm. So only a line that a lesson names is sent to it, and
      // one after the other: sent together they would wait in the same line, and none would be ready first (27 December 2026).
      const named = lines.filter((l) => all.some((x) => matches(l.words, x.matchWords))).slice(0, LINES);
      if (!named.length || late()) return;
      for (const l of named) notReady.add(l.lineId);
      const real = deps.embedder(books);
      // After the wait is over the connection may be closed, so nothing more is asked of it.
      const embedder: Embedder = { model: real.model, threshold: real.threshold, embed: async (texts) => { const v = await real.embed(texts); if (late()) throw new Error("Too late for a suggestion."); return v; } };
      for (const l of named) {
        const c = await deps.clean("names_too", l.words);
        // The filter is down or slow: the other lines would only wait for it too.
        if (!c.ok || late()) return;
        // The search brings back the closest few. The gate tried a lesson beside all of them, so all of them must agree here.
        const fits = suggest(all, c.text);
        if (!fits) { notReady.delete(l.lineId); continue; }
        // Its pass may be from an older filter. One that today's filter would hide something in is not used, nor sent to the embeddings model.
        const hidden = await today.hidden(all.find((x) => x.memoryId === fits.memoryId)!.lesson);
        if (late()) return;
        if (hidden.length) {
          notReady.delete(l.lineId);
          console.warn(JSON.stringify({ event: "lesson_not_clean_today", firm: books.firmId }));
          continue;
        }
        const said = suggest(await findLessons({ sql: deps.sql, embedder }, books, c.text, all.map((l) => l.memoryId)), c.text);
        if (late()) return;
        notReady.delete(l.lineId);
        if (said && fits.memoryId === said.memoryId) out.set(l.lineId, suggestionSays(said));
      }
    } catch (e) {
      console.warn(JSON.stringify({ event: "lessons_not_read", firm: books.firmId, error: errorKind(e) }));
    }
  };
  return async (books, month, lines) => {
    const notReady = new Set<string>();
    const out = Object.assign(new Map<string, string>(), { notReady });
    let over = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([lookUp(books, month, lines, out, notReady, () => over), new Promise<void>((done) => { timer = setTimeout(done, deps.waitMs ?? WAIT_MS); })]);
    over = true;
    clearTimeout(timer);
    if (notReady.size) console.warn(JSON.stringify({ event: "suggestions_not_ready", firm: books.firmId, lines: notReady.size }));
    return out;
  };
}

// Assumed by Claude:
// - Five seconds: long enough for a line or two when the privacy filter is awake. The lesson's own check is kept for ten minutes, so the next look needs a text less. A sleeping filter means no suggestion that time, and the question says so.
// - Hiding personal details only takes words out of a line, so a line that no lesson names before that is named by none after it.
