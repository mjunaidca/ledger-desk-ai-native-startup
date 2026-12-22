/** The same text with words in capitals written as Names are, letter for letter, so positions stay the same. Null when nothing changes. */
export function calm(text: string): string | null {
  const out = text.replace(/\p{Lu}{2,}/gu, (w) => {
    const low = w.slice(1).toLowerCase();
    return low.length === w.length - 1 ? w[0]! + low : w;
  });
  return out === text ? null : out;
}
