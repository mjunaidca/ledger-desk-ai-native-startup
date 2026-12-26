// Step 45: a new refresh token from Intuit is saved where the old one was, and never shown. All values here are made up.
import { chmodSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { keepRefresh, readSecond, readSettings, savingRefresh } from "../quickbooks/sandbox-settings";

const TEXT = "OTHER=stays\n# a note\nQUICKBOOKS_CLIENT_ID=\"made-up-app\"\nQUICKBOOKS_CLIENT_SECRET=made-up-word\nQUICKBOOKS_SANDBOX_REALM=9000001\nQUICKBOOKS_SANDBOX_REFRESH=old-one\nLAST=stays too";
const fileOf = (text = TEXT) => { const f = join(mkdtempSync(join(tmpdir(), "qb-settings-")), ".dev.vars"); writeFileSync(f, text); chmodSync(f, 0o600); return f; };
const signIn = (body: object, status = 200): typeof fetch => async () => Response.json(body, { status });
const OLD = { QUICKBOOKS_SANDBOX_REFRESH: "old-one" };
const sending = (token: string) => ({ method: "POST", body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: token }).toString() });
const TOKENS = "https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer";
afterEach(() => vi.restoreAllMocks());

describe("the practice company's settings file", () => {
  it("gives our four settings and nothing else, and names one that is missing or there twice", () => {
    expect(readSettings(fileOf())).toEqual({ settings: { QUICKBOOKS_CLIENT_ID: "made-up-app", QUICKBOOKS_CLIENT_SECRET: "made-up-word", QUICKBOOKS_SANDBOX_REALM: "9000001", QUICKBOOKS_SANDBOX_REFRESH: "old-one" } });
    expect(readSettings(fileOf(`${TEXT}\nQUICKBOOKS_SANDBOX_REFRESH=another`))).toEqual({ missing: ["QUICKBOOKS_SANDBOX_REFRESH"] });
    expect(readSettings("/no/such/file")).toMatchObject({ missing: expect.arrayContaining(["QUICKBOOKS_CLIENT_SECRET"]) });
  });
  it("saves a new refresh token before the answer is used, changes no other line, and prints no value", async () => {
    const file = fileOf();
    const said = vi.spyOn(console, "log").mockImplementation(() => undefined);
    await savingRefresh(signIn({ access_token: "made-up-access", refresh_token: "new-one" }), file, OLD)(TOKENS, sending("old-one"));
    expect(readFileSync(file, "utf8")).toBe(TEXT.replace("old-one", "new-one"));
    expect(statSync(file).mode & 0o777).toBe(0o600);
    expect(readdirSync(join(file, ".."))).toEqual([".dev.vars"]);
    expect(said).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(said.mock.calls)).not.toMatch(/new-one|old-one|made-up/);
  });
  it("leaves the file alone when the token is the same, the sign-in failed, or the answer is not the sign-in's", async () => {
    const file = fileOf();
    await savingRefresh(signIn({ refresh_token: "old-one" }), file, OLD)(TOKENS, sending("old-one"));
    await savingRefresh(signIn({ refresh_token: "new-one" }, 400), file, OLD)(TOKENS, sending("old-one"));
    await savingRefresh(signIn({ refresh_token: "new-one" }), file, OLD)("https://sandbox-quickbooks.api.intuit.com/v3/x");
    expect(readFileSync(file, "utf8")).toBe(TEXT);
  });
  it("refuses a token that could write another line, and does not repeat it", () => {
    const file = fileOf();
    let why = "";
    try { keepRefresh(file, "bad\nOTHER=changed"); } catch (e) { why = (e as Error).message; }
    expect(why).toContain("not saved");
    expect(why).not.toContain("changed");
    expect(readFileSync(file, "utf8")).toBe(TEXT);
  });
  it("a second company: its two settings, none, or one that is forgotten", () => {
    const two = `${TEXT}\nQUICKBOOKS_SANDBOX_REALM_2=9000002\nQUICKBOOKS_SANDBOX_REFRESH_2=its-old-one`;
    expect(readSecond(fileOf(two))).toEqual({ realm: "9000002", refresh: "its-old-one" });
    expect(readSecond(fileOf())).toBeNull();
    expect(readSecond(fileOf(`${TEXT}\nQUICKBOOKS_SANDBOX_REALM_2=9000002`))).toEqual({ missing: ["QUICKBOOKS_SANDBOX_REFRESH_2"] });
  });
  it("saves each company's new token over its own old one, and refuses an answer for a token that is not ours", async () => {
    const two = `${TEXT}\nQUICKBOOKS_SANDBOX_REALM_2=9000002\nQUICKBOOKS_SANDBOX_REFRESH_2=its-old-one`;
    const file = fileOf(two);
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    let n = 0;
    const asked = savingRefresh(async () => Response.json({ refresh_token: `new-${++n}` }), file, { ...OLD, QUICKBOOKS_SANDBOX_REFRESH_2: "its-old-one" });
    await asked(TOKENS, sending("its-old-one"));
    await asked(TOKENS, sending("old-one"));
    await asked(TOKENS, sending("new-1"));
    expect(readFileSync(file, "utf8")).toBe(two.replace("=old-one", "=new-2").replace("its-old-one", "new-3"));
    await expect(asked(TOKENS, sending("someone-else"))).rejects.toThrow("not one of ours");
  });
});

// Assumed by Claude: None.
