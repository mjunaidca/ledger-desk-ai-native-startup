// Step 45: QuickBooks Online where the product opens a client's books. Off unless QUICKBOOKS is exactly "on" and every setting is there: else a client
// whose settings name it is refused as not connected, and no other books are opened in its place.
import type { RecordsConnection } from "../../../db/records-connection";
import { connectionKey } from "../../connections";
import { AdapterError, type AdapterName, type BooksRef, type LedgerPort } from "../../types";
import { quickbooksOnlineAdapter } from "../quickbooks-online";
import type { ChallengeStore } from "../../../auth/step-up";
import { PRODUCTION, type QuickbooksDeps, SANDBOX } from "./api";
import { connecting, type ConnectingPart } from "./connecting";
import { postgresTurns } from "./connection";

type Opens = (books: BooksRef, adapter: AdapterName) => LedgerPort;
/** One pace for every request this Worker serves: a company's number and a time, nothing else. */
const nextCall = new Map<string, number>();

/** The one switch for the adapter and its pages. Only the exact word "on". */
export const quickbooksOn = (env: { QUICKBOOKS?: string }) => env.QUICKBOOKS === "on";

function settings(env: LedgerDeskEnv, records: RecordsConnection | undefined): QuickbooksDeps | null {
  const { QUICKBOOKS_CLIENT_ID: clientId, QUICKBOOKS_CLIENT_SECRET: clientSecret, CONNECTIONS_KEY: key, QUICKBOOKS_ENVIRONMENT: at, APP_ORIGIN: origin } = env;
  const baseUrl = at === "production" ? PRODUCTION : at === "sandbox" ? SANDBOX : undefined;
  if (!quickbooksOn(env) || !records || !clientId || !clientSecret || !key || !origin || !baseUrl) return null;
  const opens = connectionKey(key);
  // A key that is wrong is said by the first call that needs it, and by nothing before that.
  opens.catch(() => undefined);
  return {
    turns: postgresTurns(records.tx), key: opens, app: { clientId, clientSecret, redirectUri: `${origin}/connect/quickbooks/back` },
    baseUrl, nextCall, now: () => Date.now(), fetch: (input, init) => fetch(input, init), sleep: (ms) => new Promise((done) => setTimeout(done, ms)),
  };
}

/** The connect page's part, or null where there is no such page. Intuit's practice companies only: a real company needs a decision and a change here. */
export function quickbooksPages(env: LedgerDeskEnv, records: RecordsConnection, once: Pick<ChallengeStore, "put" | "take">): ConnectingPart | null {
  const d = settings(env, records);
  return d && d.baseUrl === SANDBOX && env.LINK_SECRET ? connecting({ ...d, stateSecret: env.LINK_SECRET, once }) : null;
}

export function withQuickbooks(env: LedgerDeskEnv, records: RecordsConnection | undefined, others: Opens): Opens {
  return (books, adapter) => {
    if (adapter !== "quickbooks-online") return others(books, adapter);
    const d = settings(env, records);
    if (!d) throw new AdapterError("NOT_CONNECTED", "This client's books are not connected here. Nothing was read or posted.");
    return quickbooksOnlineAdapter(d);
  };
}

// Assumed by Claude:
// - The pages work with Intuit's practice companies only. A real company also needs the open list in step 45's NOTES ("Before QuickBooks is switched on") and the founder's sign-off.
