// Step 24, F-18: nobody guesses a password without end. Two limits: one for each address, one for each account,
// because guesses can come from many addresses. Made-up people; Better Auth's real HTTP routes.
import { describe, expect, it } from "vitest";
import { ACCOUNT_TRIES } from "../../src/auth/sign-in-limit";
import { authWorld, type AuthWorld, BASE, PASSWORD } from "./auth-kit";

let n = 0;
const address = () => `2001:db8:${(++n).toString(16)}::1`;
const signIn = async (w: AuthWorld, email: string, password: string, ip = address(), extra: Record<string, string> = {}) =>
  w.auth.handler(new Request(`${BASE}/api/auth/sign-in/email`, { method: "POST", headers: { origin: BASE, "content-type": "application/json", "cf-connecting-ip": ip, ...extra }, body: JSON.stringify({ email, password }) }));

describe("F-18: password guesses are limited", () => {
  it("from one address, the fourth quick try is refused, whatever other address header it sends", async () => {
    const w = await authWorld();
    const ana = await w.person("Ana");
    const ip = address();
    const got: number[] = [];
    for (let i = 0; i < 4; i++) got.push((await signIn(w, ana.email, `wrong-password-${i}`, ip, { "x-forwarded-for": `203.0.113.${i}` })).status);
    expect(got).toEqual([401, 401, 401, 429]);
  });

  it("from many addresses, one account's tries run out; then even the right password waits; another account is not held", async () => {
    const w = await authWorld();
    const ana = await w.person("Ana");
    const bo = await w.person("Bo");
    for (let i = 0; i < ACCOUNT_TRIES; i++) expect((await signIn(w, ana.email, `wrong-password-${i}`)).status).toBe(401);
    expect((await signIn(w, ana.email.toUpperCase(), "wrong-password-x")).status).toBe(429);
    expect((await signIn(w, ana.email, PASSWORD)).status).toBe(429);
    expect((await signIn(w, bo.email, PASSWORD)).status).toBe(200);
  });

  it("many tries at the same moment get no more than the limit", async () => {
    const w = await authWorld();
    const ana = await w.person("Ana");
    const got = await Promise.all(Array.from({ length: ACCOUNT_TRIES + 8 }, (_, i) => signIn(w, ana.email, `wrong-password-${i}`)));
    expect(got.filter((r) => r.status === 401).length).toBeLessThanOrEqual(ACCOUNT_TRIES);
    expect(got.filter((r) => r.status === 429).length).toBeGreaterThanOrEqual(8);
  });

  it("signing in clears the count, so a person who mistypes now and then is never held", async () => {
    const w = await authWorld();
    const ana = await w.person("Ana");
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < ACCOUNT_TRIES - 1; i++) expect((await signIn(w, ana.email, "wrong-password")).status).toBe(401);
      expect((await signIn(w, ana.email, PASSWORD)).status).toBe(200);
    }
  }, 20_000); // Thirty real password hashes: slow on a busy computer.

  it("an address with no account is limited the same way, so the answer does not say who has one", async () => {
    const w = await authWorld();
    for (let i = 0; i < ACCOUNT_TRIES; i++) expect((await signIn(w, "nobody@example.test", `wrong-password-${i}`)).status).toBe(401);
    expect((await signIn(w, "nobody@example.test", "wrong-password")).status).toBe(429);
  });
});
