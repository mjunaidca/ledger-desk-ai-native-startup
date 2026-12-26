// Reads texts.txt: the plain text, what must be found in it, and what must not be hidden.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const MUST = { person: "private_person", phone: "private_phone", email: "private_email", address: "private_address", account: "account_number", secret: "secret", birthdate: "private_date" } as const;
const KEEP = ["business", "place", "ref", "date", "amount"] as const;
export interface Mark { kind: string; start: number; end: number }
export interface Text { line: number; shape: string; group: string; text: string; find: Mark[]; keep: Mark[] }

export function parse(line: string, n: number): Text {
  const [shape, group, ...rest] = line.split(" | ");
  const raw = rest.join(" | ").replaceAll(" / ", "\n");
  const out: Text = { line: n, shape: shape!, group: group!, text: "", find: [], keep: [] };
  let at = 0;
  for (const m of raw.matchAll(/\{(!?)(\w+):([^{}]+)\}/g)) {
    out.text += raw.slice(at, m.index);
    const mark = { start: out.text.length, end: out.text.length + m[3]!.length };
    if (m[1]) {
      if (!(KEEP as readonly string[]).includes(m[2]!)) throw new Error(`Line ${n}: unknown mark ${m[2]}`);
      out.keep.push({ kind: m[2]!, ...mark });
    } else {
      const kind = MUST[m[2] as keyof typeof MUST];
      if (!kind) throw new Error(`Line ${n}: unknown mark ${m[2]}`);
      out.find.push({ kind, ...mark });
    }
    out.text += m[3]!;
    at = m.index + m[0].length;
  }
  out.text += raw.slice(at);
  if (!rest.length || /[{}]/.test(out.text)) throw new Error(`Line ${n}: cannot be read`);
  return out;
}
export const texts = (file: "texts.txt" | "texts-new.txt" | "texts-unseen.txt" | "texts-random.txt" | "texts-fresh.txt" | "texts-review.txt" = "texts.txt"): Text[] =>
  readFileSync(fileURLToPath(new URL(`./${file}`, import.meta.url).href), "utf8").split("\n").flatMap((l, i) => (l && !l.startsWith("#") ? [parse(l, i + 1)] : []));

// Assumed by Claude:
// - A date on a bill or a bank line is not personal; only a birth date is. The filter's own label does not make this difference.
// - A person's name on a bank line or a receipt is personal, even a cashier's first name. A sole trader's business name is not.
// - Phone numbers use the 555-01xx range kept for fiction, emails use example domains, and the card number is a test number.
