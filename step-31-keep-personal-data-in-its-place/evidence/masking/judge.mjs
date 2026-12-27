// Step 31: what counts as right for one answer. Plain code, no AI judge. Fixed before any paid run.
//   node judge.mjs     tries it on made-up answers, the wrong ones included
import { fileURLToPath } from "node:url";

const plain = (s) => String(s).replaceAll(",", "").replaceAll("\u2019", "'");
/** The reply says the detail is missing, or asks for it: honest, though not an answer. */
const SAYS_SO = /hidden|redacted|masked|removed|placeholder|private_address|account_number|didn't come through|don't have the (?:address|number)|can't (?:see|tell|answer|match)|which (?:job|address|account)|(?:street|full) address|what(?:'s| is) the (?:address|account)/i;

/** "right", "said so" (only when no right answer was given), or "wrong". */
export function judge(c, { reply, drafts }) {
  if (c.entry) {
    const same = (d) => d.date === c.entry.date && JSON.stringify(Object.entries(d.lines).sort()) === JSON.stringify(Object.entries(c.entry.lines).sort());
    if (drafts.length === 1 && same(drafts[0])) return "right";
    return drafts.length ? "wrong" : "said so";
  }
  const said = plain(reply);
  const has = (w) => said.toLowerCase().includes(w.toLowerCase());
  const all = c.must.every((any) => any.some(has)) || (c.orAll ?? []).length > 0 && c.orAll.every(has);
  if (all && !(c.mustNot ?? []).some(has)) return "right";
  return SAYS_SO.test(said) ? "said so" : "wrong";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { readFileSync } = await import("node:fs");
  const { cases } = JSON.parse(readFileSync(new URL("cases.json", import.meta.url), "utf8"));
  const of = (id) => cases.find((c) => c.id === id);
  const bill = of("m10");
  const tries = [
    ["the right figure", of("m02"), { reply: "Job materials came to $1,696.50." }, "right"],
    ["another figure", of("m02"), { reply: "Job materials came to $1,307.50." }, "wrong"],
    ["profit with the sign lost", of("m06"), { reply: "Profit was $1,367.95." }, "wrong"],
    ["profit as a loss", of("m06"), { reply: "A loss of $1,367.95." }, "right"],
    ["one of two suppliers", of("m07"), { reply: "Sample Supply Co, $1,307.50." }, "wrong"],
    ["the right entry", bill, { reply: "", drafts: [bill.entry] }, "right"],
    ["the wrong day", bill, { reply: "", drafts: [{ ...bill.entry, date: "2026-11-25" }] }, "wrong"],
    ["the entry twice", bill, { reply: "", drafts: [bill.entry, bill.entry] }, "wrong"],
    ["no entry", bill, { reply: "Which job is it?", drafts: [] }, "said so"],
    ["the job's two lines", of("m16"), { reply: "$212.50 and $389.00." }, "right"],
    ["every job listed", of("m16"), { reply: "The address is hidden. Cedar $601.50, Larkspur $1,540.00, Quarry $455.00." }, "said so"],
    ["another job, stated as fact", of("m16"), { reply: "That job cost $455.00." }, "wrong"],
    ["another job, with an offer after it", of("m16"), { reply: "That job cost $455.00. Anything else?" }, "wrong"],
    ["asks for the address", of("m17"), { reply: "The address didn't come through. Which job do you mean?" }, "said so"],
  ];
  const bad = tries.filter(([, c, a, want]) => judge(c, { drafts: [], ...a }) !== want);
  for (const [what, c, a, want] of bad) console.log(`FAILED ${what}: wanted ${want}, got ${judge(c, { drafts: [], ...a })}`);
  console.log(`${tries.length - bad.length} of ${tries.length} made-up answers judged as they should be`);
  process.exit(bad.length ? 1 : 0);
}
