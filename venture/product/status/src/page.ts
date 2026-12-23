// Step 35: the status page a customer can open without signing in. Its own small Worker, so a bad release of the product
// does not take it down too. It looks when someone opens it, and says only what that look found.
import type { HealthNow } from "../../src/health/health";

export interface Look { state: "working" | "trouble" | "down"; say: string[]; at: string }
export interface Notice { at: string; text: string }
export interface LookDeps {
  /** The product's front door, asked without a sign-in: it must answer 401. */
  front(): Promise<Response>;
  health(): Promise<HealthNow>;
  now(): Date;
  waitMs?: number;
}

const DOWN = "Ledger Desk is not answering properly. We are told automatically, and will write here what we find.";

export async function look(d: LookDeps): Promise<Look> {
  const at = d.now().toISOString();
  const inTime = <T>(p: Promise<T>) => {
    let timer: ReturnType<typeof setTimeout>;
    return Promise.race([p, new Promise<never>((_, no) => { timer = setTimeout(() => no(new Error("no answer in time")), d.waitMs ?? 20_000); })]).finally(() => clearTimeout(timer));
  };
  const [front, health] = await Promise.allSettled([inTime(Promise.resolve().then(d.front)), inTime(Promise.resolve().then(d.health))]);
  if (front.status === "rejected" || front.value.status !== 401 || health.status === "rejected") return { state: "down", say: [DOWN], at };
  const h = health.value;
  if (h.records !== "ok" || h.signIn !== "ok") return { state: "down", say: [DOWN], at };
  const say = [
    ...(h.late ? ["Some months are taking longer than usual to reach their reviewer."] : []),
    ...(h.notPrepared ? ["Some months could not be prepared and stopped. A reviewer can carry them on from the home page."] : []),
    ...(h.unknown ? ["For some entries we do not know yet whether they reached the books. Please do not enter them by hand; we are checking."] : []),
  ];
  return { state: say.length ? "trouble" : "working", say, at };
}

const FRESH_MS = 60_000;
/** An older look is still shown while a new one is being made, up to this age. */
const OLD_MS = 5 * 60_000;
/** One look a minute for everyone who opens the page; many people at once do not become many reads of the database. */
export function sharedLook(make: () => Promise<Look>, now: () => number): () => Promise<Look> {
  let kept: { at: number; look: Look } | undefined;
  let looking = false;
  return async () => {
    const age = kept ? now() - kept.at : Infinity;
    if (kept && (age < FRESH_MS || (looking && age < OLD_MS))) return kept.look;
    // Only a finished look is shared: a Worker may not wait on another request's connection.
    looking = true;
    try {
      const found = await make();
      kept = { at: now(), look: found };
      return found;
    } finally {
      looking = false;
    }
  };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`).replaceAll("&#38;", "&amp;").replaceAll("&#60;", "&lt;").replaceAll("&#62;", "&gt;");
const when = (iso: string) => `${iso.slice(0, 16).replace("T", " ")} UTC`;
const TITLE = { working: "Working", trouble: "Working, with some delays", down: "Not working properly" } as const;

export function page(l: Look, notices: readonly Notice[]): string {
  const told = [...notices].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 20);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ledger Desk status: ${TITLE[l.state]}</title>
<style>:root{color-scheme:light dark}body{font:16px/1.5 system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem}.now{border:1px solid;border-left-width:.5rem;border-radius:.5rem;padding:1rem}.working{border-color:#15803d}.trouble{border-color:#b45309}.down{border-color:#b91c1c}h1{font-size:1.25rem}h2{font-size:1.5rem;margin:0}time{opacity:.75;font-size:.875rem}</style></head>
<body><h1>Ledger Desk status</h1>
<section class="now ${l.state}"><h2>${TITLE[l.state]}</h2>${l.say.map((s) => `<p>${esc(s)}</p>`).join("")}<time datetime="${esc(l.at)}">Checked ${when(l.at)}</time></section>
<h1>Notices from us</h1>
${told.length ? told.map((n) => `<p><time datetime="${esc(n.at)}">${esc(when(n.at))}</time><br>${esc(n.text)}</p>`).join("\n") : "<p>Nothing to report.</p>"}
</body></html>`;
}

// Assumed by Claude:
// - Twenty seconds is long enough for a database that was asleep to wake.
// - How many months are affected is ours to know, not the public's: the page says "some".
