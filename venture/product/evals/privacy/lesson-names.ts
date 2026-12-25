// Step 44: which made-up suppliers and people the privacy filter sees, first in bank lines as they are recorded, then in the
// sentence our code writes for a lesson. Every name is invented. Needs privacy-filter/ installed, and its weights in WEIGHTS.
//   WEIGHTS=<folder> npx tsx evals/privacy/lesson-names.ts <out.json> [part] [parts]
import { writeFileSync } from "node:fs";
import { loadFilter } from "../../privacy-filter/src/detect.ts";
import { lessonSays } from "../../src/learning/dream";
import { cleaner } from "../../src/privacy/clean";
import type { Span } from "../../src/privacy/mask";
import { random } from "../learning-value/clients";
import { FIRST, LAST, TRADE } from "../learning-value/ordinary";
import { wordsOf } from "../../src/learning/words";

const [out, part = "0", parts = "1"] = process.argv.slice(2);
const EACH = 60;
const r = random(77_000);
const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
const many = (make: () => string) => { const s = new Set<string>(); while (s.size < EACH) s.add(make()); return [...s]; };
const START = ["Bra", "Kes", "Tol", "Wex", "Pel", "Zen", "Quil", "Var", "Hol", "Dun", "Stan", "Fen", "Gri", "Lod"];
const MID = ["ck", "tr", "v", "l", "nd", "rm", "bb", "sk", "th"];
const END = ["moor", "ane", "holt", "wick", "mere", "low", "ford", "by", "dale", "row"];
const GIVEN = ["Megan", "Douglas", "Lorna", "Kyle", "Emilio", "Priya", "Tariq", "Xochitl", "Nadia", "Bao", "Wanda", "Curtis", "Ines", "Oleg", "Fatima", "Grant", "Rose", "Hunter", "Dale", "Joy"];
const FAMILY = ["Rourke", "Hepburn", "Pettibone", "Bustos", "Vellore", "Okonjo", "Tlapa", "Marsh", "Wood", "Banks", "Rivers", "Quillbeck", "Dunmore", "Sorrel", "Haddad", "Ivers", "Castellan", "Brook", "Fields", "Novak"];
const names = {
  ordinary: many(() => `${pick(FIRST)} ${pick(TRADE)} ${pick(LAST)}`),
  invented: many(() => `${pick(START)}${pick(MID)}${pick(END)} ${pick(TRADE)}`),
  people: many(() => `${pick(GIVEN)} ${pick(FAMILY)}`),
};
const detect = await loadFilter();
const see = async (text: string) => (await detect({ text, strictness: 0 })).spans as Span[];
const clean = cleaner(see);
const LINE = [(n: string) => `POS DEBIT 4417 ${n.toUpperCase()}`, (n: string) => `Card purchase ${n} 2291`, (n: string) => `CHECKCARD 8820 ${n.toUpperCase()} MESA AZ`];
const MONTHS = ["2026-08", "2026-09", "2026-10"];
const rows: object[] = [];
let i = 0;
for (const [kind, list] of Object.entries(names)) for (const name of list) {
  if (i++ % Number(parts) !== Number(part)) continue;
  const kept: string[] = [];
  for (const l of LINE) { const c = await clean("names_too", l(name)); kept.push(c.ok ? c.text : ""); }
  // The words of the name that every recorded line still holds: all that a lesson could ever be made of.
  const inOrder = wordsOf(name).filter((w) => w.length > 2 && kept.every((k) => wordsOf(k).includes(w)));
  const row: Record<string, unknown> = { kind, name, kept: inOrder };
  if (inOrder.length) {
    const words = [...inOrder].sort();
    const title = (w: readonly string[]) => w.map((x) => x[0]!.toUpperCase() + x.slice(1)).join(" ");
    const sentence = lessonSays(words, "62100", MONTHS);
    const at = sentence.indexOf(words.join(" ")); const end = at + words.join(" ").length;
    const c = await clean("names_too", sentence);
    row.sentence = c.ok ? c.text : "";
    const LABELS = new Set(["private_person", "private_address", "private_email", "private_phone", "account_number", "secret"]);
    const seen = (await see(sentence)).filter((s) => LABELS.has(s.label));
    row.marksOnName = seen.filter((s) => s.start < end && s.end > at).map((s) => `${s.label}:${sentence.slice(s.start, s.end)}`);
    row.marksElsewhere = seen.filter((s) => !(s.start < end && s.end > at)).map((s) => `${s.label}:${sentence.slice(s.start, s.end)}`);
    for (const [form, text] of Object.entries({ alone: title(inOrder), inALine: `Card purchase ${title(inOrder)} 2291`, titled: lessonSays([title(inOrder)], "62100", MONTHS) })) row[form] = (await see(text)).filter((s) => LABELS.has(s.label) && !/^\d+$/.test(text.slice(s.start, s.end).trim())).map((s) => `${s.label}:${text.slice(s.start, s.end)}`);
  }
  rows.push(row);
}
writeFileSync(out!, JSON.stringify(rows));

// Assumed by Claude:
// - Sixty names of each kind, three bank lines for each, and the filter's own setting (0), as in the product.
