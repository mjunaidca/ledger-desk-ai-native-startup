// Step 42: the founder's weekly brief. Every figure is computed in the database (src/brief/schema.sql); this file puts
// them in words and sends them once. No model is called.
import type { RecordsConnection } from "../db/records-connection";
import { FUNNEL } from "./funnel";

export interface Numbers {
  firmsActivated: number; monthsSigned: number; monthsStarted: number; onTime: number; brokenPromise: number;
  stoppedNow: number; unknownNow: number; lateNow: number;
  /** Null when no month was signed in the week. */
  aiUsdPerSignedMonth: string | null;
  monthsOverOneUsd: number; entriesDecided: number; entriesAccepted: number; rehearsalFirmsLeftOut: number;
}
export interface Brief { week: string; madeAt: string; numbers: Numbers; before: Numbers | null; notArrived: string[] }
type Funnel = { asOf: string; reached: number; replied: number; calls: number; pilots: number; paying: number };

const DAY = 86_400_000;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
/** The Monday of the last week that has ended, in UTC. */
export function lastWeek(now: Date): string {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return iso(today - (((now.getUTCDay() + 6) % 7) + 7) * DAY);
}

const WATCHED: Array<[keyof Numbers, string]> = [
  ["firmsActivated", "activated firms"], ["monthsSigned", "months signed"], ["monthsStarted", "months started"],
  ["brokenPromise", "months over 4 hours"], ["stoppedNow", "stopped months"], ["unknownNow", "entries with an unknown outcome"],
  ["lateNow", "months late now"], ["aiUsdPerSignedMonth", "AI cost per signed month"],
];
/** The number that moved most against the week before, by its share of that week's number. A move from 0 counts from 1. */
export function movedMost(now: Numbers, before: Numbers | null): string {
  if (!before) return "there is no brief for the week before to compare with";
  let best: { by: number; say: string } | undefined;
  for (const [key, name] of WATCHED) {
    const [a, b] = [before[key], now[key]];
    // A figure one week doesn't have is not a move from zero.
    if (a === null || b === null) continue;
    const by = Math.abs(Number(b) - Number(a)) / (Number(a) || 1);
    if (by > (best?.by ?? 0)) best = { by, say: `${name}, from ${a} to ${b}` };
  }
  return best?.say ?? "nothing moved";
}

export function overALimit(n: Numbers): string[] {
  const out: string[] = [];
  if (n.unknownNow) out.push(`${n.unknownNow} with an entry that may or may not be in the books (runbook, incident 4)`);
  if (n.lateNow) out.push(`${n.lateNow} late now: over 30 minutes without reaching a person (runbook, incident 1)`);
  if (n.stoppedNow) out.push(`${n.stoppedNow} stopped (runbook, incident 1)`);
  if (n.brokenPromise) out.push(`${n.brokenPromise} not with a person within the promised 4 hours`);
  if (n.monthsOverOneUsd) out.push(`${n.monthsOverOneUsd} signed with over $1.00 of AI cost`);
  return out;
}

export function briefText(b: Brief, funnel: Funnel = FUNNEL): string {
  const n = b.numbers;
  const over = overALimit(n);
  const age = Math.floor((Date.parse(b.madeAt) - Date.parse(funnel.asOf)) / DAY);
  const quiet = n.monthsStarted + n.monthsSigned + n.entriesDecided === 0;
  return [
    `Ledger Desk, week of ${b.week} to ${iso(Date.parse(b.week) + 6 * DAY)}`,
    ...(quiet ? ["", "No month was started or signed this week, and no entry was decided. The brief itself is working."] : []),
    ...(b.notArrived.length ? ["", `Earlier briefs that may not have reached you: the week of ${b.notArrived.join(", ")}`] : []),
    "",
    `Moved most: ${movedMost(n, b.before)}`,
    `Over a limit: ${over.length ? "" : "nothing"}`,
    ...over.map((x) => `- Months: ${x}`),
    "",
    `Activated firms so far: ${n.firmsActivated}`,
    `Client months signed: ${n.monthsSigned}`,
    `With a person within 4 hours: ${n.monthsStarted ? `${n.onTime} of ${n.monthsStarted} started` : "no month was started"}`,
    `AI cost per signed month: ${n.aiUsdPerSignedMonth === null ? "no month was signed" : `$${n.aiUsdPerSignedMonth}`}`,
    `Accepted without correction: ${n.entriesDecided ? `${n.entriesAccepted} of ${n.entriesDecided} entries` : "no entry was decided"}`,
    "Contribution per month: not measured, because nobody records support minutes yet",
    "",
    `Cold email, counted by hand on ${funnel.asOf}${age > 14 ? ` (${age} days old: count it again)` : ""}: ${funnel.reached} reached, ${funnel.replied} replied, ${funnel.calls} calls, ${funnel.pilots} pilots, ${funnel.paying} paying`,
    `Left out: ${n.rehearsalFirmsLeftOut} rehearsal firms, and our own sample clients`,
  ].join("\n");
}

/** The receiver said no, so nothing arrived. Any other error means nobody knows. */
export class NotDelivered extends Error {}
export type Claim = { may: "go"; try: number; words: string } | { may: "sent" | "unknown" };
export interface BriefStore {
  make(week: string): Promise<Brief>;
  claim(week: string, words: string): Promise<Claim>;
  ended(week: string, attempt: number, state: "sent" | "failed"): Promise<void>;
}
export function briefStore(sql: Pick<RecordsConnection, "noFirm">): BriefStore {
  const one = async (text: string, params: unknown[]) => (await sql.noFirm<Array<Record<string, unknown>>>((q) => q(text, params)))[0]?.r;
  return {
    make: async (week) => (await one("SELECT weekly_brief($1::date) AS r", [week])) as Brief,
    claim: async (week, words) => (await one("SELECT weekly_brief_claim($1::date, $2) AS r", [week, words])) as Claim,
    ended: async (week, attempt, state) => { await one("SELECT weekly_brief_ended($1::date, $2::int, $3) AS r", [week, attempt, state]); },
  };
}

export type BriefRun = "sent" | "already_sent" | "refused" | "unknown";
/**
 * Safe to run every day: a week's brief is sent once. A refused message is tried again at the next run. One whose
 * fate nobody knows is not sent again by itself: the next week's brief names it, and it is kept in weekly_briefs.
 */
export async function runBrief(store: BriefStore, send: (text: string) => Promise<void>, now: Date, made?: Brief): Promise<BriefRun> {
  const week = lastWeek(now);
  const brief = made ?? (await store.make(week));
  const claim = await store.claim(week, briefText(brief));
  if (claim.may !== "go") return claim.may === "sent" ? "already_sent" : "unknown";
  try {
    await send(claim.words);
  } catch (e) {
    if (!(e instanceof NotDelivered)) return "unknown";
    await store.ended(week, claim.try, "failed");
    return "refused";
  }
  await store.ended(week, claim.try, "sent");
  return "sent";
}

// Assumed by Claude:
// - "Moved most" is by share, so 1 to 2 firms outranks 40 to 50 months. The founder may want another rule.
// - The brief goes to the founder only. Its receiver will come from a setting, never from data.
