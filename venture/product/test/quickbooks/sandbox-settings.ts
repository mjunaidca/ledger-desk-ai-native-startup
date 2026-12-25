// Step 45: the practice company's four settings, in one git-ignored file. Intuit changes the refresh token about once a day
// and the old one then stops working, so a new one is saved the moment it arrives. No value is ever printed.
import { chmodSync, existsSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const NAMES = ["QUICKBOOKS_CLIENT_ID", "QUICKBOOKS_CLIENT_SECRET", "QUICKBOOKS_SANDBOX_REALM", "QUICKBOOKS_SANDBOX_REFRESH"] as const;
export type Settings = Record<(typeof NAMES)[number], string>;
export const REFRESH = "QUICKBOOKS_SANDBOX_REFRESH";
const lineOf = (name: string) => new RegExp(`^[ \\t]*(?:export[ \\t]+)?${name}[ \\t]*=[ \\t]*(.*?)[ \\t]*$`, "gm");

/** Our four settings and no other line of the file, or the names that are missing or there twice. */
export function readSettings(file: string): { settings: Settings } | { missing: string[] } {
  const text = existsSync(file) ? readFileSync(file, "utf8").replace(/\r/g, "") : "";
  const found = NAMES.map((name) => {
    const all = [...text.matchAll(lineOf(name))].map((m) => m[1]!.replace(/^(["'])(.*)\1$/, "$2"));
    return [name, all.length === 1 ? all[0]! : ""] as const;
  });
  const missing = found.filter(([, v]) => !v).map(([name]) => name);
  return missing.length ? { missing } : { settings: Object.fromEntries(found) as Settings };
}

/**
 * Puts Intuit's new refresh token where the old one was, and changes no other line. The file is written whole beside the
 * old one and then takes its place, so it is never half written. Its value is in no message.
 */
export function keepRefresh(file: string, token: string): void {
  if (!/^[\w.-]+$/.test(token)) throw new Error("Intuit's new refresh token has a shape we did not expect, so it was not saved. Get a fresh one before the next run.");
  const at = realpathSync(file);
  const text = readFileSync(at, "utf8");
  if ([...text.replace(/\r/g, "").matchAll(lineOf(REFRESH))].length !== 1) throw new Error(`${REFRESH} is not in the settings file exactly once, so the new one was not saved.`);
  // Beside the old one, under a name Git ignores too (.env.* in the repo's .gitignore).
  const beside = join(dirname(at), ".env.quickbooks-new");
  writeFileSync(beside, text.replace(lineOf(REFRESH), `${REFRESH}=${token}`), { mode: 0o600 });
  chmodSync(beside, statSync(at).mode & 0o600);
  renameSync(beside, at);
}

/** Sees every answer of Intuit's sign-in, and saves a new refresh token before anything uses it. */
export function savingRefresh(real: typeof fetch, file: string, now: string): typeof fetch {
  let kept = now;
  return async (input, init) => {
    const res = await real(input, init);
    if (new URL(String(input instanceof Request ? input.url : input)).host !== "oauth.platform.intuit.com" || !res.ok) return res;
    const said = (await res.clone().json().catch(() => ({}))) as { refresh_token?: string };
    if (said.refresh_token && said.refresh_token !== kept) {
      keepRefresh(file, said.refresh_token);
      kept = said.refresh_token;
      console.log(`Intuit gave a new refresh token. It is saved as ${REFRESH} in the settings file.`);
    }
    return res;
  };
}

// Assumed by Claude: a refresh token holds letters, digits, dots, dashes and underscores only. Any other is refused, not saved.
