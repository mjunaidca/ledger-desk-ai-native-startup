// Step 33: the owner's log in words must not say more than the row shows (the founder's fear e).
import { describe, expect, it } from "vitest";
import doorSource from "../src/dsor/door.ts?raw";
// @ts-expect-error: a raw text import; the test runner reads it
import schema from "../src/controls/schema.sql?raw";
// @ts-expect-error: a raw text import; the test runner reads it
import releases from "../src/learning/releases.sql?raw";
import type { ActivityRow } from "../src/controls/records";
import { inWords } from "../src/controls/words";

const row = (over: Partial<ActivityRow>): ActivityRow => ({ id: "log:1", source: "log", at: "2026-12-23T08:00:00.000000Z", who: "u-1", what: "entered", clientId: null, about: null, detail: null, ...over });
const NAMES = { "u-1": "Olu", "u-2": "Ana" };

describe("the activity log in words", () => {
  it("a refused approval is said to be refused", () => {
    expect(inWords(row({ source: "door", what: "approve_batch", detail: "refused: AUTHORIZATION_DENIED", clientId: "client-1" }), NAMES)).toEqual({ who: "Olu", did: "tried, was refused, and nothing happened (AUTHORIZATION_DENIED): approved the month's entries, client client-1" });
  });
  it("where the record does not say who pressed, no name is given", () => {
    expect(inWords(row({ who: null, what: "roles_changed", about: "u-2", detail: "admin -> preparer" }), NAMES)).toEqual({ who: null, did: "Ana: roles changed (admin -> preparer)" });
  });
  it("every kind that lessons add has words, and a release that went out of use says why", () => {
    const kinds = [...new Set([...(releases as string).matchAll(/'(lesson_(?:approve|revoke|case|make|try|promote|back|critical|stopped))'/g)].map((m) => m[1]!))];
    expect(kinds).toHaveLength(9);
    for (const what of kinds) expect(inWords(row({ what, about: "3" }), NAMES).did, what).not.toBe(what);
    expect(inWords(row({ who: "system:releases", what: "lesson_stopped", about: "3", detail: "worse" }), NAMES).did).toBe("took release 3 of the lessons out of use (it did worse than the one before)");
    for (const [detail, why] of [["critical", "a critical error was reported"], ["cases", "it failed a newer test case"], ["asked", "Ledger Desk's founder did it"]]) expect(inWords(row({ who: "system:releases", what: "lesson_stopped", about: "3", detail }), NAMES).did).toContain(`(${why})`);
  });
  it("every kind the database can keep, and every operation of the door, has words", () => {
    const kinds = [...schema.slice(schema.indexOf("CHECK (what IN ("), schema.indexOf("client_id text,")).matchAll(/'([a-z_]+)'/g)].map((m) => m[1]!);
    expect(kinds.length).toBeGreaterThan(15);
    for (const what of [...kinds, "key_made", "key_cancelled", "conversation_deleted"]) expect(inWords(row({ what }), NAMES).did, what).not.toBe(what);
    const ops = [...new Set([...doorSource.matchAll(/\brun\("([a-z_]+)"/g)].map((m) => m[1]!))];
    expect(ops.length).toBeGreaterThan(10);
    for (const what of ops) expect(inWords(row({ source: "door", what }), NAMES).did, what).not.toBe(what);
  });
});
