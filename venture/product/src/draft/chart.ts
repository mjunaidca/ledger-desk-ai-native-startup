// One reading of an account the AI names, for every tool that takes one. Found on 27 December 2026: "13100 Prepaid
// insurance" was refused as "not on this client's chart", which was untrue, because only the bare code was looked for.
import type { AccountBalance } from "../dsor/types";

type OnChart = Pick<AccountBalance, "account" | "name">;
export type NamedAccount = { ok: true; account: string } | { ok: false; /** Is its code on the chart, with another name? */ known: boolean; say: string };

const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const oneLine = (s: string) => s.replace(/[\s\p{Cc}\p{Cf}]+/gu, " ").trim();

/**
 * The account as the chart writes it. A code may come with its own name after it. A code with another account's name is
 * not guessed at: either half could be the mistake.
 */
export function accountOn(chart: readonly OnChart[], written: string): NamedAccount {
  const given = written.trim();
  const exact = chart.find((a) => a.account === given);
  if (exact) return { ok: true, account: exact.account };
  const [, code = "", name = ""] = /^(\S+?)[\s:,·–-]+(.*)$/su.exec(given) ?? [];
  const row = chart.find((a) => a.account === code);
  if (!row) return { ok: false, known: false, say: `Account ${oneLine(given)} is not on this client's chart.` };
  if (plain(name) === plain(row.name)) return { ok: true, account: row.account };
  return { ok: false, known: true, say: `"${oneLine(given)}" gives the code ${row.account} with another name: on this client's chart ${row.account} is ${oneLine(row.name) || "an account without a name"}. Check which account is meant and give its code alone.` };
}

/** The lines with each account as the chart writes it, or why the first one that can't be read can't be. */
export function linesOn<L extends { account: string }>(chart: readonly OnChart[], lines: readonly L[]): { ok: true; lines: L[] } | Extract<NamedAccount, { ok: false }> {
  const out: L[] = [];
  for (const l of lines) {
    const a = accountOn(chart, l.account);
    if (!a.ok) return a;
    out.push({ ...l, account: a.account });
  }
  return { ok: true, lines: out };
}

// Assumed by Claude:
// - Capitals, spaces and punctuation in the name don't matter. Any other difference does, and the AI is told what the chart says.
