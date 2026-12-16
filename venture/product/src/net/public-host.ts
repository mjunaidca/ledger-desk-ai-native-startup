// Whether a host name a stranger gave us is a public one (steps 21 and 23, one rule since step 24, F-12). It reads
// the name only: the Workers runtime has no way to look the address up first and then hold fetch() to it.
import { isPublicRoutableHost } from "@better-auth/core/utils/host";

/** Lowercase, and without the dot that may end a full name: "localhost." is localhost. */
export const plainHost = (hostname: string) => hostname.toLowerCase().replace(/\.+$/, "");

const NOT_PUBLIC = /\.(localhost|local|internal|intranet|private|lan|home|corp|arpa)$/;
export function publicHost(hostname: string): boolean {
  const host = plainHost(hostname);
  return host.includes(".") && !NOT_PUBLIC.test(host) && isPublicRoutableHost(host);
}

/** True for our own host, the name it sits under, and every name beside it there (app.ours.dev: ours.dev and *.ours.dev). */
export function besideUs(hostname: string, ownOrigin: string): boolean {
  const host = plainHost(hostname);
  const own = plainHost(new URL(ownOrigin).hostname);
  const parent = own.split(".").slice(1).join(".");
  const ours = parent.includes(".") ? parent : own;
  return host === own || host === ours || host.endsWith(`.${ours}`);
}

// Assumed by Claude:
// - Served from a bare name under a two-part ending (ours.co.uk), besideUs refuses every .co.uk name: too strict, never too loose. Serve from app.ours.co.uk.
