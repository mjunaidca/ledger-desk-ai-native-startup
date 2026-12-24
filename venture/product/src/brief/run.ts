// Step 42: sends the founder's weekly brief on Telegram (the founder's choice, 24 December 2026). Called once a day by
// the 03:00 UTC run: the first run after a week ends sends that week's brief, and the other days find it already sent.
// Off unless both settings are there; taking BRIEF_TELEGRAM_CHAT away is the switch that turns it off.
import type { RecordsConnection } from "../db/records-connection";
import { recordsOver } from "../db/records-connection";
import { telegramSend } from "../dsor/adapters/channels/messaging";
import { type Brief, type BriefRun, briefStore, lastWeek, NotDelivered, runBrief } from "./brief";

export interface BriefEnv {
  RECORDS_DB?: { connectionString: string };
  TELEGRAM_BOT_TOKEN?: string;
  /** The founder's own chat with the bot. A setting, so that nothing in the data can choose who gets the brief. */
  BRIEF_TELEGRAM_CHAT?: string;
  /** "production" only there. */
  BRIEF_FROM?: string;
  /** Where the fault line is claimed, because the database is what failed. */
  EVIDENCE?: Pick<R2Bucket, "put">;
}

/** One fault line a week, though Monday's run comes twice. With nowhere to claim it, nothing is sent. */
async function mayTellFault(env: BriefEnv, week: string): Promise<boolean> {
  try {
    return !!(await env.EVIDENCE?.put(`weekly-brief/fault-${week}`, "told", { onlyIf: new Headers({ "if-none-match": "*" }) }));
  } catch {
    return false;
  }
}

/** Telegram's "no" (a 4xx) means nothing was delivered. Its 5xx, a timeout or a lost line means nobody knows. */
export function toFounder(token: string, chat: string, f: typeof fetch): (text: string) => Promise<void> {
  const send = telegramSend({ token, fetch: f });
  return async (text) => {
    try {
      await send(chat, text);
    } catch (e) {
      if (e instanceof Error && /failed with status 4\d\d\b/.test(e.message)) throw new NotDelivered(e.message);
      throw e;
    }
  };
}

export async function runWeeklyBrief(env: BriefEnv, now: Date, f: typeof fetch = fetch, open: (url: string) => RecordsConnection = recordsOver): Promise<BriefRun | "off" | "not_made"> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.BRIEF_TELEGRAM_CHAT) {
    console.log(JSON.stringify({ event: "weekly_brief_off", missing: [!env.TELEGRAM_BOT_TOKEN && "TELEGRAM_BOT_TOKEN", !env.BRIEF_TELEGRAM_CHAT && "BRIEF_TELEGRAM_CHAT"].filter(Boolean) }));
    return "off";
  }
  const toChat = toFounder(env.TELEGRAM_BOT_TOKEN, env.BRIEF_TELEGRAM_CHAT, f);
  // Staging's firms are made up and not all are marked as rehearsals: its numbers must never pass for the company's.
  const send = env.BRIEF_FROM === "production" ? toChat : (text: string) => toChat(`TEST COPY. Every firm in it is made up.\n\n${text}`);
  if (!env.RECORDS_DB) throw new Error("The weekly brief is on without RECORDS_DB, so it cannot be made.");
  const records = open(env.RECORDS_DB.connectionString);
  try {
    const store = briefStore(records);
    let brief: Brief;
    try {
      brief = await store.make(lastWeek(now));
    } catch (e) {
      console.error(JSON.stringify({ event: "weekly_brief_not_made", error: e instanceof Error ? e.name : "unknown" }));
      // On Mondays only, the day the brief is due: on another day it has most likely gone already, and we can't look.
      if (now.getUTCDay() === 1 && (await mayTellFault(env, lastWeek(now)))) await send(`Ledger Desk: the numbers for the week of ${lastWeek(now)} could not be read just now. If this week's brief has not reached you, this is a fault, not a quiet week. It is tried again tomorrow.`);
      return "not_made";
    }
    const how = await runBrief(store, send, now, brief);
    // Kept in the Worker's logs; the next brief names a week that may not have arrived.
    if (how === "refused" || how === "unknown") console.error(JSON.stringify({ event: "weekly_brief_not_sent", how }));
    return how;
  } finally {
    await records.close();
  }
}

// Assumed by Claude:
// - The fault line is claimed before it is sent, so a run that stops in between says nothing. The Worker's log still does.
