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
export function workflowIdFor(key: MonthKey): string {
  const k = checked(key);
  const id = `close-${k.firmId}-${k.clientId}-${k.month}-${k.firmId.length}`;
  if (id.length > 100) throw new Error("This firm and client ID together are too long for a Workflow's ID (100 characters).");
  return id;
}
