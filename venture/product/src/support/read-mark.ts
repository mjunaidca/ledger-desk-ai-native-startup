// Step 46: which support messages the founder has said they have read. The mark is a small file in our private bucket with
// one line for each day, "2026-12-23/04": of that day, the messages up to number 4 were shown and read. It is by day, so
// that marking a newer message never covers an older one that was not shown. Only the founder's own script writes it
// (scripts/support-inbox.mjs, which uses this file too, so it imports nothing). Our code only reads it.
export const READ_UP_TO = "operations/read-up-to";

/** For each day, the last message that was read. */
export type Marks = ReadonlyMap<string, string>;
/** A line that can't be true, such as a day in the future, counts for nothing. */
export function marksIn(text: string, now: number): Marks {
  const today = new Date(now).toISOString().slice(0, 10), marks = new Map<string, string>();
  for (const line of text.split("\n").map((l) => l.trim())) {
    const day = line.slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}\/\d{2}$/.test(line) && day <= today && line > (marks.get(day) ?? "")) marks.set(day, line);
  }
  return marks;
}
export const isRead = (marks: Marks, item: string): boolean => item <= (marks.get(item.slice(0, 10)) ?? "");
/** The file to keep once these messages, by day and number, were shown and read. A day with none of them changes nothing. */
export function markShown(marks: Marks, shown: readonly string[]): string {
  const next = new Map(marks);
  for (const item of shown) if (!isRead(next, item)) next.set(item.slice(0, 10), item);
  return [...next.values()].sort().join("\n");
}

// Assumed by Claude: a day's places are filled in order and the script shows a day from its first message on, so the last one shown stands for those before it.
