// Step 45: gives every active account of the practice company in Intuit's sandbox a number, once. Our adapter works by account
// number, and Intuit's sample books have none. It writes to accounts only, and to the sandbox only. By hand:
//   QUICKBOOKS_SANDBOX_STEP=setup QUICKBOOKS_VARS=<the real .dev.vars> npx vitest run --config vitest.sandbox.config.ts
// "Enable account numbers" must be on in the company first (Settings, Account and settings, Advanced, Chart of accounts).
import { describe, expect, it } from "vitest";
import { accountsIn, sandbox, type SandboxAccount, THERE } from "./sandbox-kit";

const FIRST: Record<string, number> = { Asset: 10001, Liability: 20001, Equity: 30001, Revenue: 40001, Expense: 60001 };

describe.skipIf(!THERE)("the practice company's account numbers", () => {
  it("are given to every account that has none, and no other is changed", async () => {
    const { api, name } = await sandbox();
    const before = await accountsIn();
    const taken = new Set(before.flatMap((a) => (a.AcctNum ? [a.AcctNum] : [])));
    const next = { ...FIRST };
    const refused: string[] = [];
    let given = 0;
    for (const a of before.filter((x) => !x.AcctNum && x.Active !== false)) {
      const kind = a.Classification ?? "";
      if (!(kind in next)) { refused.push(`${a.Name} (kind "${kind}")`); continue; }
      while (taken.has(String(next[kind]))) next[kind]!++;
      const number = String(next[kind]);
      taken.add(number);
      let kept: SandboxAccount | undefined;
      try {
        // Intuit's update of an account takes the whole account as it was read, so nothing else on it changes.
        kept = (await api.create("account", { ...a, AcctNum: number }, `ld-number-${crypto.randomUUID()}`.slice(0, 50), Date.now() + 90_000)).Account as SandboxAccount | undefined;
      } catch (e) {
        if ((e as { code?: string }).code !== "REFUSED") throw e;
        refused.push(`${a.Name} (${(e as Error).message})`);
        if (!given && refused.length === 3) throw new Error(`The first three accounts were refused, so nothing more was tried. Is "Enable account numbers" on? ${refused[0]}`);
        continue;
      }
      if (kept?.AcctNum !== number) throw new Error(`QuickBooks took the change and did not keep the number. Turn on "Enable account numbers" in the practice company, then run this again.`);
      given++;
    }
    const after = await accountsIn();
    console.log(`SANDBOXSETUP ${JSON.stringify({ company: name, accounts: after.length, given, withoutNumber: after.filter((a) => !a.AcctNum && a.Active !== false).map((a) => a.Name), refused })}`);
    expect(after.filter((a) => !a.AcctNum && a.Active !== false).map((a) => a.Name), "number these by hand in QuickBooks: Chart of accounts, Batch edit").toEqual([]);
    const numbers = after.flatMap((a) => (a.AcctNum ? [a.AcctNum] : []));
    expect(new Set(numbers).size).toBe(numbers.length);
  }, 300_000);
});

// Assumed by Claude: Intuit takes back an account as it was read, with a number added. If it refuses some of its own accounts, they are listed and numbered by hand.
