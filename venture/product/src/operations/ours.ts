// Step 46: is the firm in the setting COMPANY_FIRM really our own? The setting alone never opens the desk, because one
// wrong ID there would show a customer our cases. Three things that the setting can't change must agree with it:
//   1. the founder marked the firm as a rehearsal, as the database's owner (scripts/founder-marks.sh). The Worker can't;
//   2. the firm has no clients, which every firm that uses Ledger Desk has;
//   3. a person named it as our own by hand (scripts/name-our-firm.mjs). This code only reads that name and never writes it,
//      so no setting makes a firm ours, and a changed setting stops our workers and never moves them.
// Anything else is a no, and the founder hears it once a day (tellIfOff).
import { NotDelivered } from "../brief/brief";
import type { RecordsConnection } from "../db/records-connection";

export type WhyNot = "no_setting" | "no_such_firm" | "not_marked" | "has_clients" | "not_named" | "another_firm" | "nowhere_to_keep" | "not_checked";
export type Ours = { ok: true } | { ok: false; why: WhyNot };
/** What the firm's own records say about it. Null: there is no such firm, or it is leaving. */
export type Facts = { marked: boolean; clients: number } | null;

/** Holds the ID of our own firm, written by a person. Moving our workers means that a person deletes it by hand. */
export const STARTED_IN = "operations/our-firm";
type Bucket = Pick<R2Bucket, "get">;
type Kept = Pick<R2Bucket, "get" | "put" | "delete">;

export const factsFrom = (records: Pick<RecordsConnection, "tx">, firmId: string): Promise<Facts> =>
  records.tx(firmId, async (q) => {
    const r = (await q("SELECT rehearsal, (SELECT count(*) FROM door_clients WHERE firm_id = $1) AS clients FROM door_firms WHERE firm_id = $1", [firmId]))[0];
    return r ? { marked: r.rehearsal === true, clients: Number(r.clients) } : null;
  });

/** Throws when it can't be found out. */
export async function checkOurs(firmId: string, facts: Facts, bucket: Bucket | undefined): Promise<Ours> {
  const no = (why: WhyNot): Ours => ({ ok: false, why });
  if (!facts) return no("no_such_firm");
  if (!facts.marked) return no("not_marked");
  if (facts.clients > 0) return no("has_clients");
  if (!bucket) return no("nowhere_to_keep");
  const named = (await (await bucket.get(STARTED_IN))?.text())?.trim();
  if (!named) return no("not_named");
  return named === firmId ? { ok: true } : no("another_firm");
}

const SAY: Record<WhyNot, string> = {
  no_setting: "The setting COMPANY_FIRM is gone, and they had started.",
  no_such_firm: "COMPANY_FIRM names a firm that does not exist.",
  not_marked: "COMPANY_FIRM names a firm that you have not marked as a rehearsal. It could be a customer.",
  has_clients: "COMPANY_FIRM names a firm that has clients. It could be a customer.",
  not_named: "Nobody has named our own firm yet (scripts/name-our-firm.mjs).",
  another_firm: "COMPANY_FIRM names another firm than the one you named as ours. The open cases are still in that one.",
  nowhere_to_keep: "There is no file store to keep their firm in.",
  not_checked: "For more than a day nobody could check whose firm COMPANY_FIRM names.",
};

/** The check, at every scheduled run, that the desk is on where it should be. Silence is right only where our workers were never started. */
export async function tellIfOff(env: { COMPANY_FIRM?: string; EVIDENCE?: Kept }, d: { now: Date; ask(firmId: string): Promise<Ours>; send?: (text: string) => Promise<void> }): Promise<"never_started" | "on" | WhyNot> {
  const firmId = env.COMPANY_FIRM;
  if (!firmId && !(await env.EVIDENCE?.get(STARTED_IN))) return "never_started";
  const r: Ours = firmId ? await d.ask(firmId) : { ok: false, why: "no_setting" };
  if (r.ok) return "on";
  console.error(JSON.stringify({ event: "company_workers_off", why: r.why }));
  const day = d.now.toISOString().slice(0, 10);
  // Claimed before it is sent, so once a day at most, though the check runs several times. With nowhere to keep that, it is sent.
  const told = `operations/off-${day}`;
  if (env.EVIDENCE && !(await env.EVIDENCE.put(told, r.why, { onlyIf: new Headers({ "if-none-match": "*" }) }))) return r.why;
  try {
    await d.send?.(`Ledger Desk: OUR OWN WORKERS ARE OFF. ${SAY[r.why]} Nobody sorts support messages or watches for late months until this is put right.`);
  } catch (e) {
    // Telegram surely did not take it, so the day is free again and the next run says it. When nobody knows, it is not sent
    // again today: tomorrow's comes, and the daily line that is missing says the same.
    if (e instanceof NotDelivered) await env.EVIDENCE?.delete(told);
    throw e;
  }
  return r.why;
}

// Assumed by Claude:
// - The rehearsal mark stands for "not a customer", because no customer's firm ever gets it. A mark of its own would need a change to the database.
