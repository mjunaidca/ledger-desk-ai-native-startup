// The two names of one client's month.
import type { MonthKey } from "./contract";

const PART = /^[A-Za-z0-9_-]{1,64}$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

function checked(key: MonthKey): MonthKey {
  if (!PART.test(key.firmId) || !PART.test(key.clientId)) throw new Error("A firm or client ID may hold only letters, digits, - and _, up to 64 characters.");
  if (!MONTH.test(key.month)) throw new Error("A month is written YYYY-MM.");
  return key;
}

/** The case file's name for the month. No part can hold a colon, so no two months share one. */
export function matterIdFor(key: MonthKey): string {
  const k = checked(key);
  return `close:${k.firmId}:${k.clientId}:${k.month}`;
}

/**
 * The Workflow's name for the same month. Cloudflare refuses colons, so the parts are joined with
 * dashes, which the IDs may hold too: "a-b" + "c" and "a" + "b-c" would read the same. The length
 * of the firm's ID at the end says where the firm stops, so two months never share a name.
 */
/**
 * Step 30: whether a conversation's object name is this firm's. A chat is `chat:<firm>:...` (an ID holds no colon); a
 * month's is `month:<its Workflow ID>`, which ends with the firm ID's length, so firm-a never owns firm-a-x's months.
 */
export function conversationOfFirm(name: string, firmId: string): boolean {
  if (name.startsWith(`chat:${firmId}:`)) return true;
  const m = /^month:close-(.+)-(\d{4}-\d{2})-(\d+)$/.exec(name);
  return Boolean(m && m[1]!.startsWith(`${firmId}-`) && Number(m[3]) === firmId.length);
}

export function workflowIdFor(key: MonthKey): string {
  const k = checked(key);
  const id = `close-${k.firmId}-${k.clientId}-${k.month}-${k.firmId.length}`;
  if (id.length > 100) throw new Error("This firm and client ID together are too long for a Workflow's ID (100 characters).");
  return id;
}

/**
 * Step 23: the month a Workflow's ID names, or null when it names none. The firm's length at the end says
 * where the firm stops; the ID is accepted only if writing the month back gives the very same ID.
 * A task handle is this ID, so a handle someone made up or changed names no month.
 */
export function monthOfWorkflowId(id: string): MonthKey | null {
  const m = /^close-(.+)-(\d{4}-\d{2})-(\d{1,2})$/.exec(id);
  if (!m) return null;
  const n = Number(m[3]);
  const rest = m[1]!;
  if (rest.length < n + 2 || rest[n] !== "-") return null;
  const key = { firmId: rest.slice(0, n), clientId: rest.slice(n + 1), month: m[2]! };
  try {
    return workflowIdFor(key) === id ? key : null;
  } catch {
    return null;
  }
}

// Assumed by Claude:
// - Step 30 (22 December 2026): a month conversation's name ends with the firm ID's length, as its Workflow ID does, so the length tells firm-a's months from firm-a-x's.
