// Step 45: QuickBooks Online where the product opens a client's books. Off until every setting is there: then a client
// whose settings name it is refused as not connected, and no other books are opened in its place.
import type { RecordsConnection } from "../../../db/records-connection";
import { connectionKey } from "../../connections";
import { AdapterError, type AdapterName, type BooksRef, type LedgerPort } from "../../types";
import { quickbooksOnlineAdapter } from "../quickbooks-online";
import { PRODUCTION, SANDBOX } from "./api";
import { postgresTurns } from "./connection";

type Opens = (books: BooksRef, adapter: AdapterName) => LedgerPort;
/** One pace for every request this Worker serves: a company's number and a time, nothing else. */
const nextCall = new Map<string, number>();

export function withQuickbooks(env: LedgerDeskEnv, records: RecordsConnection | undefined, others: Opens): Opens {
  return (books, adapter) => {
    if (adapter !== "quickbooks-online") return others(books, adapter);
    const { QUICKBOOKS_CLIENT_ID: clientId, QUICKBOOKS_CLIENT_SECRET: clientSecret, CONNECTIONS_KEY: key, QUICKBOOKS_ENVIRONMENT: at, APP_ORIGIN: origin } = env;
    const baseUrl = at === "production" ? PRODUCTION : at === "sandbox" ? SANDBOX : undefined;
    if (!records || !clientId || !clientSecret || !key || !origin || !baseUrl) throw new AdapterError("NOT_CONNECTED", "This client's books are not connected here. Nothing was read or posted.");
    const opens = connectionKey(key);
    // A key that is wrong is said by the first call that needs it, and by nothing before that.
    opens.catch(() => undefined);
    return quickbooksOnlineAdapter({
      turns: postgresTurns(records.tx), key: opens, app: { clientId, clientSecret, redirectUri: `${origin}/connect/quickbooks/back` },
      baseUrl, nextCall, now: () => Date.now(), fetch: (input, init) => fetch(input, init), sleep: (ms) => new Promise((done) => setTimeout(done, ms)),
    });
  };
}

// Assumed by Claude:
// - The page at /connect/quickbooks/back is not built. Nothing can connect a real company until it is, and until the founder has an app at Intuit.
