// Fetches the public document an AI app names itself with (a Client ID Metadata Document), step 21.
// The address comes from a stranger, so it is checked before anything is sent: plain https, a public
// host name, no user or password in it. Redirects are handed back and never followed, and no header of
// the caller's goes along. The plugin's own Node transport also pins the DNS answer; the Workers runtime
// offers no way to do that.
import { isPublicRoutableHost } from "@better-auth/core/utils/host";

const no = (why: string) => new TypeError(`The app's document was not fetched: ${why}.`);

export function clientDocumentFetch(fetcher: typeof fetch): (input: RequestInfo | URL, init?: RequestInit) => Promise<Response> {
  return async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (url.protocol !== "https:") throw no("it is not on https");
    if (url.username || url.password) throw no("its address holds a sign-in");
    if (/\.(internal|local|localhost|lan|home|corp)$/i.test(url.hostname) || !url.hostname.includes(".") || !isPublicRoutableHost(url.hostname)) throw no("its host is not a public one");
    const request = new Request(input, init);
    if (request.method !== "GET" && request.method !== "HEAD") throw no("only reading is allowed");
    return fetcher(url.href, { method: request.method, headers: { accept: request.headers.get("accept") ?? "application/json" }, redirect: "manual", signal: init?.signal ?? AbortSignal.timeout(5000) });
  };
}

// Assumed by Claude:
// - A Worker's fetch leaves from Cloudflare's network and cannot reach a private address of ours, because this Worker has no private network bound. If one is ever bound, this needs DNS pinning first.
