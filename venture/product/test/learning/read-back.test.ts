// Step 44: what the privacy filter would hide in a lesson. On staging it took our own account code for a bank account, so no lesson
// could be released. Every name here is made up.
import { describe, expect, it } from "vitest";
import { lessonSays } from "../../src/learning/dream";
import { hiddenIn } from "../../src/learning/read-back";
import { cleaner } from "../../src/privacy/clean";
import type { Label } from "../../src/privacy/mask";
import { stoppedClean, testClean } from "../privacy/kit";

const MONTHS = ["2026-08", "2026-09", "2026-10"];
const says = (match: string[], account = "62100") => lessonSays(match, account, MONTHS);
/** A filter that marks these words, each with its label, wherever they stand. */
const marking = (...marks: Array<[Label, string]>) => cleaner(async (text) => marks.flatMap(([label, words]) => { const start = text.indexOf(words); return start < 0 ? [] : [{ label, start, end: start + words.length }]; }));

describe("what the filter would hide in a lesson", () => {
  it("1: staging's own lesson: our account code taken for a bank account is no personal detail", async () => {
    const lesson = "Lines that name fuel sample stop were filed to account 62100 by the reviewer in 2026-08, 2026-09, 2026-10.";
    expect(says(["fuel", "sample", "stop"])).toBe(lesson);
    expect((await testClean("names_too", lesson))).toEqual({ ok: true, text: lesson.replace("62100", "[ACCOUNT_NUMBER]") });
    expect(await hiddenIn(testClean, lesson)).toEqual([]);
  });
  it("2: a name that reads like a person's is found, with and without the account code", async () => {
    expect(await hiddenIn(marking(["private_person", "megan rourke"]), says(["megan", "rourke"]))).toEqual(["name: private_person"]);
    expect(await hiddenIn(marking(["private_person", "rourke"], ["account_number", "62100"]), says(["megan", "rourke"]))).toEqual(["name: private_person"]);
  });
  it("3: only a chart code of four or five digits is ours: a longer number is not", async () => {
    expect(await hiddenIn(marking(["account_number", "5100"]), says(["tolvane"], "5100"))).toEqual([]);
    expect(await hiddenIn(marking(["account_number", "771900428836"]), says(["tolvane"], "771900428836"))).toEqual(["account: account_number"]);
    expect(await hiddenIn(marking(["private_person", "rourke-meg"]), says(["tolvane"], "rourke-meg"))).toEqual(["account: private_person"]);
  });
  it("3b: on our own code only the mark for an account number is ours: a code marked as a secret or a person is found", async () => {
    expect(await hiddenIn(marking(["secret", "62100"]), says(["tolvane"]))).toEqual(["account: secret"]);
    expect(await hiddenIn(marking(["private_person", "62100"]), says(["tolvane"]))).toEqual(["account: private_person"]);
  });
  it("3c: a chart code with a word before it, such as PIN:62100, is no door code in our own sentence", async () => {
    expect(await hiddenIn(testClean, says(["tolvane"], "PIN:62100"))).toEqual([]);
    expect(await hiddenIn(testClean, "The gate PIN:62100 opens the yard.")).not.toEqual([]);
  });
  it("4: a mark that begins in the name and runs on is found", async () => {
    expect(await hiddenIn(marking(["private_address", "stop were filed to account 62100"]), says(["fuel", "stop"]))).toEqual(["sentence: private_address"]);
  });
  it("5: a mark on the code that takes in more than the code is found", async () => {
    expect(await hiddenIn(marking(["private_address", "62100 by"]), says(["tolvane"]))).toEqual(["sentence: private_address"]);
  });
  it("6: a sentence that isn't ours is read whole, code and all", async () => {
    expect(await hiddenIn(marking(["account_number", "62100"]), "Pay account 62100 for Megan.")).toEqual(["sentence: account_number"]);
    // Words of the name that spell our own sentence hide nothing.
    expect(await hiddenIn(marking(["account_number", "99999"]), says("tolvane were filed to account 99999 by the reviewer in may".split(" ")))).toEqual(["name: account_number"]);
  });
  it("7: each kind is told once for each place, however often it is there", async () => {
    expect(await hiddenIn(marking(["private_person", "megan"], ["private_person", "rourke"], ["secret", "2026-09"]), says(["megan", "and", "rourke"]))).toEqual(["name: private_person", "sentence: secret"]);
  });
  it("8: with the filter down nothing is called clean", async () => {
    await expect(hiddenIn(stoppedClean, says(["tolvane"]))).rejects.toThrow(/not answering/);
  });
});

// Assumed by Claude:
// - None.
