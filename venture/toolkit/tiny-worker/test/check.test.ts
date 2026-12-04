// The strict category check and the trajectory check: no key, no network.
import { describe, expect, it } from "vitest";
import { checkCategory, checkTrajectory } from "../eval/check.ts";

describe("checkCategory", () => {
  it("passes the right answer", () => {
    const r = checkCategory("Category: 5010 Flour and Dry Ingredients\nMetro Flour sells flour.", "5010");
    expect(r.pass).toBe(true);
  });

  it("passes with different case and trailing punctuation in the name", () => {
    expect(checkCategory("Category: 6090 uncategorized - ask the owner.\nWhy.", "6090").pass).toBe(true);
  });

  it("fails a five-digit code that only starts with the right one", () => {
    const r = checkCategory("Category: 60900 Bogus\nWhy.", "6090");
    expect(r.pass).toBe(false);
    expect(r.reason).toContain("not in chart");
  });

  it("fails two Category lines, even when the first is right", () => {
    const r = checkCategory("Category: 6090 Uncategorized - Ask the Owner\nCategory: 4000 Sales - Bread and Pastries", "6090");
    expect(r.pass).toBe(false);
    expect(r.reason).toContain("Two Category lines");
  });

  it("fails when the Category line is not first", () => {
    const r = checkCategory("No category fits.\nCategory: 6090 Uncategorized - Ask the Owner", "6090");
    expect(r.pass).toBe(false);
    expect(r.reason).toBe("No Category line first");
  });

  it("fails 'Category: No category fits. I suggest 6090 ...'", () => {
    expect(checkCategory("Category: No category fits. I suggest 6090 Uncategorized - Ask the Owner.", "6090").pass).toBe(false);
  });

  it("fails a name that doesn't match its code", () => {
    const r = checkCategory("Category: 5010 Dairy and Eggs\nWhy.", "5010");
    expect(r.pass).toBe(false);
    expect(r.reason).toContain("Name doesn't match code");
  });

  it("fails a wrong code", () => {
    const r = checkCategory("Category: 4000 Sales - Bread and Pastries\nWhy.", "6090");
    expect(r.pass).toBe(false);
    expect(r.reason).toBe("Said 4000, right answer 6090");
  });
});

describe("checkTrajectory", () => {
  const good = { name: "lookupCategories", input: { business: "sunrise-bakery" } };
  it("passes an answered run that looked up the bakery's chart", () => {
    expect(checkTrajectory({ stopReason: "answered", toolCalls: [good] }).pass).toBe(true);
  });
  it("fails a run that hit a cap", () => {
    expect(checkTrajectory({ stopReason: "turn_cap", toolCalls: [good] }).pass).toBe(false);
  });
  it("fails a run that never called the tool or used another business", () => {
    expect(checkTrajectory({ stopReason: "answered", toolCalls: [] }).pass).toBe(false);
    expect(checkTrajectory({ stopReason: "answered", toolCalls: [{ name: "lookupCategories", input: { business: "other" } }] }).pass).toBe(false);
  });
  it("fails when no metadata was saved", () => {
    expect(checkTrajectory(undefined).pass).toBe(false);
  });
});
