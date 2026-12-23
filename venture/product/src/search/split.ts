// Step 32: a document's text cut into passages, the unit that is embedded, searched and cited. One non-empty line is one
// passage, so a citation points at the very line. A heading is not a passage: it answers nothing by itself.

export interface Piece { line: number; part: number; content: string }

const LONGEST = 1200;

export function split(text: string): Piece[] {
  return text.replace(/\r\n?/g, "\n").split("\n").flatMap((raw, i) => {
    const content = raw.trim();
    if (!/[\p{L}\p{N}]/u.test(content) || /^#{1,6}\s/.test(content)) return [];
    return parts(content).map((c, k) => ({ line: i + 1, part: k + 1, content: c }));
  });
}

/** A very long line, cut at the ends of sentences where it can be. */
function parts(s: string): string[] {
  if (s.length <= LONGEST) return [s];
  const out: string[] = [];
  let now = "";
  for (const bit of s.split(/(?<=[.!?;])\s+/).flatMap((x) => x.match(new RegExp(`[\\s\\S]{1,${LONGEST}}`, "gu")) ?? [])) {
    if (now && now.length + bit.length + 1 > LONGEST) { out.push(now); now = bit; } else now = now ? `${now} ${bit}` : bit;
  }
  return now ? [...out, now] : out;
}

// Assumed by Claude:
// - A document arrives as text with its own line breaks. Reading a PDF into lines is not part of this file.
