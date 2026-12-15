// What the connect screens read from their own address (step 21). The address was signed by our sign-in, which
// checks it again when the person presses Allow, so a changed one is refused there. No React in here: tested in
// test/mcp/screens.test.ts.

/** How this screen tells our sign-in which firm it named. The same word as FIRM_SHOWN in src/auth/connector.ts (tested). */
export const FIRM_SHOWN = "x-ledger-firm-shown";

/** What our sign-in adds to the app's request when it sends the person to a screen. */
const OURS = ["exp", "sig", "ba_iat", "ba_pl", "ba_param"];

/** True when this address is an AI app's request to connect. */
export const isConnecting = (search: string) => { const q = new URLSearchParams(search); return q.has("client_id") && q.has("sig"); };

/** The app's own request again, once the person is signed in or has chosen a firm. */
export function requestAgain(search: string): string {
  const q = new URLSearchParams(search);
  for (const name of OURS) q.delete(name);
  // The app may ask for a fresh sign-in. It has just happened, and asking again would go round for ever.
  const prompt = (q.get("prompt") ?? "").split(" ").filter((p) => p && p !== "login").join(" ");
  if (prompt) q.set("prompt", prompt);
  else q.delete("prompt");
  return `/api/auth/oauth2/authorize?${q}`;
}

/** Who asks, by addresses that were checked. The name an app gives itself is only a name. */
export function whoAsks(search: string): { clientId: string; host: string; sendsTo: string } | null {
  const q = new URLSearchParams(search);
  try {
    const clientId = q.get("client_id") ?? "";
    return { clientId, host: new URL(clientId).host, sendsTo: new URL(q.get("redirect_uri") ?? "").host };
  } catch {
    return null;
  }
}

// Assumed by Claude:
// - The five names in OURS are the ones Better Auth 1.7.30 adds; test/mcp/screens.test.ts puts them through the real sign-in.
