// Every page and API of ours answers over https only (27 December 2026). The one exception is /assets/, the public scripts and
// styles, which never come here (cloudflare.config.ts); web/public/_headers gives them the same word to stay on https. A page asked for over plain http is sent on to the same
// address with https. Anything that sends something, such as a sign-in, is refused and not sent on: a redirect would carry
// the same body again, and the sender would never learn that it travelled unprotected.

/** Half a year, for this one address only: not for its sub-addresses, and on no browser's built-in list. */
const REMEMBER = "max-age=15552000";
const SAY = "This address takes https only. Nothing was done with what you sent. It travelled unprotected, so if a password or a key was in it, change that one now, and send it again over https.\n";
const THIS_COMPUTER: ReadonlySet<string> = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** On where the product has an https address of its own. Local development has none, and is left alone. */
const isOn = (url: URL, origin: string | undefined) => Boolean(origin?.startsWith("https://")) && !THIS_COMPUTER.has(url.hostname);

/** Answers a request that came over plain http, before anything else looks at it. Null for every other request. */
export function notOverHttp(request: Request, origin: string | undefined): Response | null {
  const url = new URL(request.url);
  if (url.protocol !== "http:" || !isOn(url, origin)) return null;
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(SAY, { status: 403, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  url.protocol = "https:";
  return new Response(null, { status: 308, headers: { location: url.href } });
}

/** The same answer, which also tells the browser to use https here from now on. */
export function rememberHttps(request: Request, answer: Response, origin: string | undefined): Response {
  // An open line (101) is passed on as it is: a copy of it would be dead.
  if (answer.status === 101 || !isOn(new URL(request.url), origin)) return answer;
  const out = new Response(answer.body, answer);
  out.headers.set("strict-transport-security", REMEMBER);
  return out;
}

// Assumed by Claude:
// - Half a year is a modest time: long enough to matter between two visits of a monthly close, and it runs out by itself.
// - Cloudflare gives the Worker the address as the visitor used it, http or https. Staging shows it.
