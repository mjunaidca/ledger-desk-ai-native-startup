// Step 45: the practice company's four settings, in one git-ignored file, and two more for a second company. Intuit changes the refresh token about once a day
// and the old one then stops working, so a new one is saved the moment it arrives. No value is ever printed.
import { chmodSync, existsSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const NAMES = ["QUICKBOOKS_CLIENT_ID", "QUICKBOOKS_CLIENT_SECRET", "QUICKBOOKS_SANDBOX_REALM", "QUICKBOOKS_SANDBOX_REFRESH"] as const;
export type Settings = Record<(typeof NAMES)[number], string>;
export const REFRESH = "QUICKBOOKS_SANDBOX_REFRESH";
/** A second practice company has its own number and its own sign-in. The app is the same. */
export const REALM_2 = "QUICKBOOKS_SANDBOX_REALM_2";
export const REFRESH_2 = "QUICKBOOKS_SANDBOX_REFRESH_2";
const lineOf = (name: string) => new RegExp(`^[ \\t]*(?:export[ \\t]+)?${name}[ \\t]*=[ \\t]*(.*?)[ \\t]*$`, "gm");

/** The named settings and no other line of the file, or the names that are missing or there twice. */
function readNames<N extends string>(file: string, names: readonly N[]): { settings: Record<N, string> } | { missing: N[] } {
  const text = existsSync(file) ? readFileSync(file, "utf8").replace(/\r/g, "") : "";
  const found = names.map((name) => {
    const all = [...text.matchAll(lineOf(name))].map((m) => m[1]!.replace(/^(["'])(.*)\1$/, "$2"));
    return [name, all.length === 1 ? all[0]! : ""] as const;
  });
  const missing = found.filter(([, v]) => !v).map(([name]) => name);
  return missing.length ? { missing } : { settings: Object.fromEntries(found) as Record<N, string> };
}
export const readSettings = (file: string): { settings: Settings } | { missing: string[] } => readNames(file, NAMES);
/** The second company's two settings, or null when neither is there. One without the other is a mistake, and is said. */
export function readSecond(file: string): { realm: string; refresh: string } | { missing: string[] } | null {
  const got = readNames(file, [REALM_2, REFRESH_2]);
  if ("settings" in got) return { realm: got.settings[REALM_2], refresh: got.settings[REFRESH_2] };
  return got.missing.length === 2 ? null : got;
}

/**
 * Puts Intuit's new refresh token where the old one was, and changes no other line. The file is written whole beside the
 * old one and then takes its place, so it is never half written. Its value is in no message.
 */
export function keepRefresh(file: string, token: string, name: string = REFRESH): void {
  if (!/^[\w.-]+$/.test(token)) throw new Error("Intuit's new refresh token has a shape we did not expect, so it was not saved. Get a fresh one before the next run.");
  const at = realpathSync(file);
  const text = readFileSync(at, "utf8");
  if ([...text.replace(/\r/g, "").matchAll(lineOf(name))].length !== 1) throw new Error(`${name} is not in the settings file exactly once, so the new one was not saved.`);
  // Beside the old one, under a name Git ignores too (.env.* in the repo's .gitignore).
  const beside = join(dirname(at), ".env.quickbooks-new");
  writeFileSync(beside, text.replace(lineOf(name), `${name}=${token}`), { mode: 0o600 });
  chmodSync(beside, statSync(at).mode & 0o600);
  renameSync(beside, at);
}

/**
 * Sees every answer of Intuit's sign-in, and saves a new refresh token before anything uses it. `now` holds each token under
 * its setting's name. The token that was sent says whose the new one is, so one company's is never saved over the other's.
 */
export function savingRefresh(real: typeof fetch, file: string, now: Record<string, string>): typeof fetch {
  const kept = { ...now };
  return async (input, init) => {
    const res = await real(input, init);
    if (new URL(String(input instanceof Request ? input.url : input)).host !== "oauth.platform.intuit.com" || !res.ok) return res;
    const said = (await res.clone().json().catch(() => ({}))) as { refresh_token?: string };
    const sent = new URLSearchParams(String(init?.body)).get("refresh_token");
    const name = Object.keys(kept).find((n) => kept[n] === sent);
    if (!name) throw new Error("Intuit answered for a refresh token that is not one of ours, so nothing was saved.");
    if (said.refresh_token && said.refresh_token !== sent) {
      keepRefresh(file, said.refresh_token, name);
      kept[name] = said.refresh_token;
      console.log(`Intuit gave a new refresh token. It is saved as ${name} in the settings file.`);
    }
    return res;
  };
}

// Assumed by Claude: a refresh token holds letters, digits, dots, dashes and underscores only. Any other is refused, not saved.
