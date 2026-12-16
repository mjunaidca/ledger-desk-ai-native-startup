// Step 23: a confirmation is bound to the firm, the person, the tool, its arguments and an expiry.
// The sealing is checked the way the server checks it: the SDK's verify, then a match against this very call.
import { describe, expect, it } from "vitest";
import { confirmations } from "../../src/mcp/confirm";
import { CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, LINK_SECRET, MONTH, REVIEWER, REVIEWER_2 } from "../kit";

const B = { firm: FIRM_A, userId: REVIEWER.userId, tool: "approve_month", args: { clientId: CLIENT_1, month: MONTH } };
const T = Date.parse("2026-12-05T09:00:00.000Z");

describe("sealed requestState", () => {
  it("opens only for the same firm, person, tool and arguments", async () => {
    const c = confirmations(LINK_SECRET, () => T);
    const opened = await c.verify(await c.seal(B), {} as never);
    expect(await c.matches(opened, B)).toBe(true);
    expect(await c.matches(opened, { ...B, args: { month: MONTH, clientId: CLIENT_1 } })).toBe(true);
    expect(await c.matches(opened, { ...B, userId: REVIEWER_2.userId })).toBe(false);
    expect(await c.matches(opened, { ...B, firm: FIRM_B })).toBe(false);
    expect(await c.matches(opened, { ...B, args: { clientId: CLIENT_2, month: MONTH } })).toBe(false);
    expect(await c.matches(opened, { ...B, tool: "sign_month" })).toBe(false);
  });
  it("a changed state is refused, and so is one sealed with another secret", async () => {
    const c = confirmations(LINK_SECRET, () => T);
    const s = await c.seal(B);
    await expect(c.verify(`${s.slice(0, -2)}AA`, {} as never)).rejects.toThrow();
    const other = confirmations("another-test-only-secret-not-real-0000", () => T);
    await expect(other.verify(s, {} as never)).rejects.toThrow();
  });
});

describe("two-call fallback code", () => {
  it("is good for this call for up to ten minutes, never for another person, firm or arguments, and not after", async () => {
    const c = confirmations(LINK_SECRET, () => T);
    const { code } = await c.code(B, T);
    expect(await c.codeMatches(code, B, T + 4 * 60_000)).toBe(true);
    expect(await c.codeMatches(code.toLowerCase(), B, T)).toBe(true);
    expect(await c.codeMatches(code, { ...B, userId: REVIEWER_2.userId }, T)).toBe(false);
    expect(await c.codeMatches(code, { ...B, firm: FIRM_B }, T)).toBe(false);
    expect(await c.codeMatches(code, { ...B, args: { clientId: CLIENT_2, month: MONTH } }, T)).toBe(false);
    expect(await c.codeMatches(code, B, T + 11 * 60_000)).toBe(false);
    expect(await c.codeMatches("ZZZZZZZZ", B, T)).toBe(false);
  });
});

// Assumed by Claude:
// - Five minutes is long enough for a person to read and answer; the code's window accepts the previous five minutes too.
