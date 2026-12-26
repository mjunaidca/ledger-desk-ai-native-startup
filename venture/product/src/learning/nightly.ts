// Step 43: the learning part of the 03:00 run. First each month that ended and has no experience row gets one; then each firm's
// dream for this week is started, once. Doing it at night keeps it away from the close: a failure here waits a day, and no
// month waits for it. Both parts can run twice with no harm.
import { errorKind } from "../privacy/clean";
import type { MonthKey } from "../month/contract";

export interface NightlyDeps {
  firmIds(): Promise<string[]>;
  /** The firm's months that ended and are not in its experience yet, the oldest first. */
  /** Whether the firm's learning is on. A firm where it is off is left alone the whole night. */
  isOn(firmId: string): Promise<boolean>;
  notKept(firmId: string): Promise<Array<{ clientId: string; month: string }>>;
  keep(key: MonthKey): Promise<unknown>;
  /** Absent while no model has passed the dream's test: experience is still kept, and nothing is paid for. */
  startDream?(firmId: string, week: string): Promise<void>;
  /** Step 44: compares a firm's canary with the release in use, and rolls it back when it is worse. */
  settle(firmId: string): Promise<unknown>;
}

/** A firm's first night may find many months. The rest wait for the next night. */
const MONTHS_A_NIGHT = 20;

/** One firm's dream for one week: the Workflow's ID, at most 81 of the 100 characters allowed. */
export interface DreamWeek { firmId: string; week: string }
export const dreamIdFor = (w: DreamWeek) => `dream-${w.firmId}-${w.week}`;

/** The Monday that starts this date's week, in UTC: one dream for a firm in a week. */
export function weekOf(at: Date): string {
  const d = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), at.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export async function learnTonight(d: NightlyDeps, at: Date): Promise<{ kept: number; started: number; failed: number }> {
  const n = { kept: 0, started: 0, failed: 0 };
  for (const firmId of await d.firmIds()) {
    try {
      if (!(await d.isOn(firmId))) continue;
      const waiting = await d.notKept(firmId);
      // More than a night's worth: each night starts further on, so months that always fail never hold up the others.
      const from = waiting.length > MONTHS_A_NIGHT ? (Math.floor(at.getTime() / 86_400_000) * MONTHS_A_NIGHT) % waiting.length : 0;
      for (const m of [...waiting.slice(from), ...waiting.slice(0, from)].slice(0, MONTHS_A_NIGHT)) {
        try {
          await d.keep({ firmId, ...m });
          n.kept += 1;
        } catch (e) {
          n.failed += 1;
          console.warn(JSON.stringify({ event: "experience_not_kept", firm: firmId, error: errorKind(e) }));
        }
      }
      // After the night's months are kept, so the comparison has them.
      await d.settle(firmId);
      if (d.startDream) {
        await d.startDream(firmId, weekOf(at));
        n.started += 1;
      }
    } catch (e) {
      n.failed += 1;
      console.warn(JSON.stringify({ event: "learning_skipped", firm: firmId, error: errorKind(e) }));
    }
  }
  console.log(JSON.stringify({ event: "learning", ...n }));
  return n;
}

// Assumed by Claude:
// - A week starts on Monday, UTC. A dream missed on Monday is started on the next night of the same week.
