// Step 44: when the AI gives one word of a supplier's name, our code reads the rest of the name off the supplier's own lines.
// Every name is made up. The staging showing of 25 December 2026 failed on the first case here.
import { describe, expect, it } from "vitest";
import { type Item, sift } from "../../src/learning/dream";
import { suggest } from "../../src/learning/memory";
import { wholeName } from "../../src/learning/whole-name";

const months = (lines: readonly string[], account: string, kind = "answer"): Item[] => lines.map((words, i) => ({ job: `j${i + 1}`, month: `2026-0${i + 1}`, words, account, kind }));
const proposes = (match: string[], account: string) => JSON.stringify({ lessons: [{ match, account }] });
const FUEL = ["Sample Fuel Stop Card charge pump 1", "Sample Fuel Stop Card charge pump 2", "Sample Fuel Stop Card charge pump 3"];

describe("the whole name", () => {
  it("1: the showing's own lines give the supplier's name, and not the payment words after it", () => {
    expect(wholeName(FUEL, "fuel")).toEqual(["sample", "fuel", "stop"]);
  });
  it("2: a payment code, a changing number and a town that isn't on every line stay out", () => {
    expect(wholeName(["POS DEBIT 7177 HARBOR HARDWARE DEPOT", "SQ 2210 HARBOR HARDWARE DEPOT MESA AZ", "CHECKCARD 8110 HARBOR HARDWARE DEPOT TAMPA FL"], "harbor")).toEqual(["harbor", "hardware", "depot"]);
    expect(wholeName(["CHECKCARD HARBOR TOOLS", "CHECKCARD HARBOR TOOLS", "CHECKCARD HARBOR TOOLS"], "harbor")).toEqual(["harbor", "tools"]);
  });
  it("3: a word the bank cut short is the same word, and the longest form is kept", () => {
    expect(wholeName(["SUNSET TOOL HOUS", "SUNSET TOOL HOUSE", "SUNSET TOOL HOUS"], "sunset")).toEqual(["sunset", "tool", "house"]);
    expect(wholeName(["CEDAR LUMB", "CEDAR LUMBER YARD", "CEDAR LUMBER YARD"], "lumber")).toEqual(["cedar", "lumber"]);
  });
  it("4: lines that go on differently leave the word alone", () => {
    expect(wholeName(["Lakeside boxes", "Lakeside refund", "Lakeside"], "lakeside")).toEqual(["lakeside"]);
    expect(wholeName(["Lakeside 4410", "Lakeside 4511"], "lakeside")).toEqual(["lakeside"]);
    expect(wholeName([], "lakeside")).toEqual(["lakeside"]);
  });
  it("5: three words at most, so a line's description doesn't become the name", () => {
    expect(wholeName(["Main Street Tool Outlet north gate", "Main Street Tool Outlet north gate"], "main")).toEqual(["main", "street", "tool"]);
  });
  it("6: a word of the lesson that is itself a payment word is not dressed up as a name", () => {
    expect(wholeName(["Card charge Harbor Tools", "Card charge Harbor Tools"], "charge")).toEqual(["charge"]);
  });
});

describe("in the dream's own check", () => {
  it("7: one word becomes the whole name, the sentence says so, and a stranger that shares the word gets no suggestion", async () => {
    const { good, refused } = await sift(months(FUEL, "62100"), proposes(["fuel"], "62100"));
    expect(refused).toBe(0);
    expect(good).toHaveLength(1);
    expect(good[0]!.match).toEqual(["fuel", "sample", "stop"]);
    expect(good[0]!.lesson).toContain("Lines that name fuel sample stop were filed to account 62100");
    const lesson = [{ memoryId: "m", version: 1, lesson: good[0]!.lesson, matchWords: good[0]!.match, account: "62100", months: [] }];
    expect(suggest(lesson, "Sample Fuel Stop Card charge, not sorted yet")?.account).toBe("62100");
    expect(suggest(lesson, "Marlock Freight fuel surcharge")).toBeNull();
  });
  it("8: two words or more are the AI's own choice and stay as they are", async () => {
    expect((await sift(months(FUEL, "62100"), proposes(["fuel", "stop"], "62100"))).good[0]!.match).toEqual(["fuel", "stop"]);
  });
  it("9: the name is read from the lines that went to that account, and a wider name can't hide a line that speaks against it", async () => {
    // The newest line of the same supplier went elsewhere, so one word is refused, and its wider name is refused as well.
    const items = [...months(FUEL, "62100"), { job: "j4", month: "2026-04", words: "Sample Fuel Stop Card charge pump 4", account: "51100", kind: "answer" }];
    expect(await sift(items, proposes(["fuel"], "62100"))).toEqual({ good: [], refused: 1 });
    // Another supplier's line with the same word speaks against the one word. It is refused, and not rescued by widening it.
    const two = [...months(FUEL, "62100"), { job: "j4", month: "2026-04", words: "Marlock Freight fuel", account: "51100", kind: "answer" }];
    expect(await sift(two, proposes(["fuel"], "62100"))).toEqual({ good: [], refused: 1 });
  });
  it("10: the same supplier proposed by two of its words is one lesson", async () => {
    const text = JSON.stringify({ lessons: [{ match: ["fuel"], account: "62100" }, { match: ["stop"], account: "62100" }] });
    expect((await sift(months(FUEL, "62100"), text)).good).toHaveLength(1);
  });
  it("11: two suppliers of one account that share the word are not one name, and the word is left for the judge", async () => {
    const both = months(["Harbor Paper House", "Cedar Paper Depot", "Harbor Paper House", "Cedar Paper Depot"], "61200");
    expect((await sift(both, proposes(["paper"], "61200"))).good[0]!.match).toEqual(["paper"]);
  });
});

describe("the price of the rule", () => {
  it("12: a description that stands beside the name on every line joins it, and a line with the name alone then gets no suggestion", async () => {
    const { good } = await sift(months(["Tolvane supply line", "Tolvane supply line", "Tolvane supply line"], "52000"), proposes(["tolvane"], "52000"));
    expect(good[0]!.match).toEqual(["line", "supply", "tolvane"]);
    expect(suggest([{ memoryId: "m", version: 1, lesson: "", matchWords: good[0]!.match, account: "52000", months: [] }], "TOLVANE 7781")).toBeNull();
  });
  it("13: the whole name can also fit a line the one word did not: one where the bank cut that word short", async () => {
    const fits = (match: string[]) => suggest([{ memoryId: "m", version: 1, lesson: "", matchWords: match, account: "52000", months: [] }], "LUMB SUPPLY 88")?.account ?? null;
    const { good } = await sift(months(["Lumber Supply 11", "Lumber Supply 12", "Lumber Supply 13"], "52000"), proposes(["lumber"], "52000"));
    expect(good[0]!.match).toEqual(["lumber", "supply"]);
    expect(fits(["lumber"])).toBeNull();
    expect(fits(good[0]!.match)).toBe("52000");
  });
});

// Assumed by Claude:
// - In 9 the refusal is the old rule's. It is kept strict on purpose: code that rescues a refused word would be guessing for the AI.
