// What was found, what was missed, and what was hidden by mistake. Pure code, tested in test/privacy/score.test.ts.
import type { Text } from "./texts";

interface Found { label: string; start: number; end: number }
interface Miss { line: number; shape: string; group: string; kind: string; piece: string; partly: boolean }
interface Wrong { line: number; shape: string; label: string; piece: string; on: string }

/**
 * A piece counts as found only when every letter and digit of it is hidden, under any label: half a name is a miss.
 * A mark counts as wrong when it touches nothing that had to be found.
 */
export function score(all: readonly Text[], marks: ReadonlyArray<readonly Found[]>) {
  const kinds: Record<string, { found: number; of: number }> = {};
  const labels: Record<string, { right: number; wrong: number }> = {};
  const missed: Miss[] = [];
  const wrong: Wrong[] = [];
  const kept: Record<string, { hidden: number; of: number }> = {};
  all.forEach((t, i) => {
    const hidden = new Set<number>();
    for (const m of marks[i]!) for (let c = m.start; c < m.end; c++) hidden.add(c);
    for (const f of t.find) {
      const chars = Array.from({ length: f.end - f.start }, (_, k) => f.start + k).filter((c) => /[\p{L}\p{N}]/u.test(t.text[c]!));
      const seen = chars.filter((c) => hidden.has(c)).length;
      const k = (kinds[f.kind] ??= { found: 0, of: 0 });
      k.of++;
      if (seen === chars.length) k.found++;
      else missed.push({ line: t.line, shape: t.shape, group: t.group, kind: f.kind, piece: t.text.slice(f.start, f.end), partly: seen > 0 });
    }
    for (const m of marks[i]!) {
      const l = (labels[m.label] ??= { right: 0, wrong: 0 });
      if (t.find.some((f) => m.start < f.end && f.start < m.end)) l.right++;
      else {
        l.wrong++;
        wrong.push({ line: t.line, shape: t.shape, label: m.label, piece: t.text.slice(m.start, m.end), on: t.keep.find((x) => m.start < x.end && x.start < m.end)?.kind ?? "other words" });
      }
    }
    for (const x of t.keep) {
      const k = (kept[x.kind] ??= { hidden: 0, of: 0 });
      k.of++;
      if (Array.from({ length: x.end - x.start }, (_, n) => x.start + n).some((c) => hidden.has(c))) k.hidden++;
    }
  });
  const sum = Object.values(kinds).reduce((a, k) => ({ found: a.found + k.found, of: a.of + k.of }), { found: 0, of: 0 });
  const total = Object.values(labels).reduce((a, l) => ({ right: a.right + l.right, wrong: a.wrong + l.wrong }), { right: 0, wrong: 0 });
  return { line: `found ${sum.found} of ${sum.of}; ${total.wrong} of ${total.right + total.wrong} marks wrong; businesses hidden ${kept.business?.hidden ?? 0} of ${kept.business?.of ?? 0}`, found: sum, kinds, labels, kept, missed, wrong };
}
