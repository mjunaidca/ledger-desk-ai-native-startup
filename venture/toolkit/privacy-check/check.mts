// Looks for personal details in the lines a commit would add, before the founder commits.
//   node venture/toolkit/privacy-check/check.mts            checks what is staged (git add first)
//   node venture/toolkit/privacy-check/check.mts --test     proves that it still finds planted, made-up details
// It uses the product's own plain rules (emails, phone numbers, card, account and ID numbers). It does not look for
// names, addresses or keys: a clean answer means "none of these formats", never "no personal data".
import { execFileSync } from "node:child_process";
import { fixedFormats } from "../../product/src/privacy/rules.ts";

/** Made-up by design: example addresses, phone numbers kept for fiction, published test numbers and the like. */
const MADE_UP: RegExp[] = [
  /@(?:[\w-]+\.)*(?:example\.(?:com|org|net)|example|test|invalid|localhost)$/i,
  /^(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?(?:555[\s.-]?01\d{2})$/,
  /^1?555\d{7}$/,
  /^(?:4242 ?4242 ?4242 ?4242|4000 ?0000 ?0000 ?0002|4111 ?1111 ?1111 ?1111|5555 ?5555 ?5555 ?4444)$/,
  /^900-55-/,
  /^noreply@|@users\.noreply\.github\.com$/i,
];
export interface Hit { file: string; line: number; kind: string; hint: string }

export function scan(diff: string): Hit[] {
  const hits: Hit[] = [];
  let file = "";
  let line = 0;
  for (const l of diff.split("\n")) {
    if (l.startsWith("+++ ")) file = l.slice(4).replace(/^b\//, "");
    else if (l.startsWith("@@")) line = Number(/\+(\d+)/.exec(l)?.[1] ?? 1) - 1;
    else if (l.startsWith("+")) {
      line++;
      const text = l.slice(1);
      for (const s of fixedFormats(text)) {
        const piece = text.slice(s.start, s.end);
        // Shown by its first two characters only, so the check does not itself print the detail.
        if (!MADE_UP.some((r) => r.test(piece))) hits.push({ file, line, kind: s.label, hint: `${piece.slice(0, 2)}… (${piece.length} characters)` });
      }
    }
  }
  return hits;
}

if (process.argv.includes("--test")) {
  // Built here at run time, so no real-looking detail is ever written in this file.
  const planted = [["pat.moss", "mailbox-host.com"].join("@"), ["(480)", "867-" + "2210"].join(" "), "acct " + "88120045".repeat(2)];
  const found = scan(["+++ b/x.md", "@@ -0,0 +1,4 @@", ...planted.map((p) => `+${p}`), "+pat@example.com (480) 555-0142"].join("\n"));
  if (found.length !== 3) throw new Error(`Expected 3 planted details and no made-up one, found ${found.length}.`);
  console.log("The check finds all three planted details and leaves the made-up ones alone.");
} else {
  const diff = execFileSync("git", ["diff", "--cached", "-U0", "--no-color", "--no-ext-diff", "--diff-filter=ACMR"], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  if (!diff) {
    console.log("Nothing is staged, so nothing was checked.");
    process.exit(2);
  }
  const hits = scan(diff);
  // The first few of each file: one long results file must not bury the rest.
  for (const file of new Set(hits.map((h) => h.file))) {
    const here = hits.filter((h) => h.file === file);
    for (const h of here.slice(0, 5)) console.log(`${h.file}:${h.line}  ${h.kind}  ${h.hint}`);
    if (here.length > 5) console.log(`${file}: and ${here.length - 5} more`);
  }
  console.log(hits.length ? `${hits.length} to look at before you commit.` : "None of the formats this check knows. It does not look for names or addresses.");
  process.exit(hits.length ? 1 : 0);
}

// Assumed by Claude:
// - Only added lines are read, because older lines are in Git already.
// - A phone number with 555 in the middle is made up.
