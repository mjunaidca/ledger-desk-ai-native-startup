// Step 45: the settings of our app at Intuit. All of them, or no client's QuickBooks opens. Added to the Worker's own
// list here, beside the code that reads them (src/env.d.ts holds the rest).
interface LedgerDeskEnv {
  /** Our app's ID and secret at Intuit, and the key that seals each client's connection. Worker secrets, never in a file. */
  QUICKBOOKS_CLIENT_ID?: string;
  QUICKBOOKS_CLIENT_SECRET?: string;
  CONNECTIONS_KEY?: string;
  /** "sandbox" or "production". Anything else, or nothing: off. */
  QUICKBOOKS_ENVIRONMENT?: string;
}

// Assumed by Claude: None.
