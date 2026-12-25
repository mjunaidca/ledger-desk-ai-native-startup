// A stand-in for the privacy filter: it marks the made-up details below and nothing else, so no test needs the real model.
import { type Clean, cleaner } from "../../src/privacy/clean";
import type { Label, Span } from "../../src/privacy/mask";

/** Made-up details planted by the tests. None belongs to a real person. The first is a name, which typed text keeps. */
export const PLANTED = {
  person: "Zorvane Quillbeck",
  address: "9182 Fennimarsh Loop, Mesa, AZ 85299",
  secret: "Osprey!Vault-5518",
  phone: "(480) 555-0191",
  email: "zq.fenn@example.org",
  account: "7719 0042 8836",
} as const;
const SEEN: Array<[Label, string]> = [["private_person", PLANTED.person], ["private_address", PLANTED.address], ["secret", PLANTED.secret]];

export const standInSpans = (text: string): Span[] =>
  SEEN.flatMap(([label, words]) => {
    const start = text.toLowerCase().indexOf(words.toLowerCase());
    return start < 0 ? [] : [{ label, start, end: start + words.length }];
  }).concat(
    // As the real filter does (evals/privacy/lesson-names.ts): in a lesson's sentence it takes our own account code for a bank account.
    [...text.matchAll(/(?<=\bfiled to account )\d{4,5}(?= by the reviewer)/g)].map((m) => ({ label: "account_number", start: m.index, end: m.index + m[0].length })),
  );
export const testClean: Clean = cleaner(async (text) => standInSpans(text));
/** The filter stopped: every call to it fails. */
export const stoppedClean: Clean = cleaner(async () => { throw new Error("stopped"); });
