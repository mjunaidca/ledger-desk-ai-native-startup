// Step 44: the reviewer's page for the lessons the worker proposed and the releases that carry them. The firm and the person come
// from the session, as in src/api/skills.ts. What gives the worker something new needs a fresh touch of a passkey the firm's owner
// confirmed, for exactly that act; what only takes something away does not. For each act sign-in then writes a sign-off, and the
// database reads the person from that and checks them again (src/learning/signoff.ts): nothing here passes a name on.
//
//   GET  /api/v1/lessons             the lessons of the clients this reviewer works on, and the firm's releases
//   POST /api/v1/lessons/touch       { firmId, act, ... }: the passkey request for exactly that act (approve, try or promote)
//   POST /api/v1/lessons/approve     { firmId, clientId, candidateId, touch }
//   POST /api/v1/lessons/revoke      { firmId, clientId, memoryId }: stops a lesson at once, in every release
//   POST /api/v1/lessons/case        { firmId, clientId, about, words, expected }: one more test case, kept as the filter leaves it
//   POST /api/v1/lessons/release     { firmId }: puts the approved lessons in a numbered release and checks it
//   POST /api/v1/lessons/try         { firmId, no, over, touch }: gives it to a share of the firm's jobs
//   POST /api/v1/lessons/promote     { firmId, no, touch }: gives it to every job
//   POST /api/v1/lessons/back        { firmId, no }: leaves it for the release before it
//   POST /api/v1/lessons/critical    { firmId, clientId, month }: a month had a critical error, so its release stops now; a month that had more than one stops none
import { may } from "../auth/roles";
import type { StepUp } from "../auth/step-up";
import type { Resolved } from "../auth/tenant";
import type { BooksRef } from "../dsor/types";
import type { FirmReleases, LessonLine } from "../learning/page";
import type { Act, NewCase } from "../learning/signoff";

export interface LessonsApiDeps {
  origin: string;
  caller(headers: Headers): Promise<Resolved>;
  /** The clients this person works on. */
  clientsOf(firmId: string, userId: string): Promise<string[]>;
  /** The passkeys the firm's owner confirmed for this reviewer; none when not confirmed. */
  confirmedKeys(firmId: string, userId: string): Promise<string[]>;
  stepUp: Pick<StepUp, "begin" | "finish">;
  /** Sign-in's own note of what the person of this session asked for. Its ID is their yes, once. */
  signOff(headers: Headers, o: { firmId: string; act: Act; credential?: string }): Promise<string>;
  /** `until`: when to stop waiting for the privacy filter, for all the clients together. */
  lessons(books: BooksRef, until: number): Promise<LessonLine[]>;
  releases(firmId: string): Promise<FirmReleases>;
  approve(books: BooksRef, o: { candidateId: string; yes: string }): Promise<unknown>;
  revoke(books: BooksRef, o: { memoryId: string; yes: string }): Promise<string>;
  /** The words with personal details hidden, or null when they can't be checked. */
  mask(text: string): Promise<string | null>;
  addCase(books: BooksRef, o: { case: NewCase; yes: string }): Promise<string>;
  release(firmId: string, yes: string): Promise<{ no: number; passed: boolean; hidden: string[] }>;
  start(firmId: string, o: { no: number; over: number; yes: string }): Promise<string>;
  promote(firmId: string, o: { no: number; yes: string }): Promise<string>;
  back(firmId: string, o: { no: number; yes: string }): Promise<string>;
  critical(books: BooksRef, o: { month: string; yes: string }): Promise<string>;
}

type Touched = Extract<Act, { act: "approve" | "try" | "promote" }>;
/** What one touch is for. A touch asked for one lesson or one release never approves another. */
export const lessonPurpose = (firmId: string, a: Touched) => `lessons:${JSON.stringify(a.act === "approve" ? [firmId, a.act, a.clientId, a.candidateId] : a.act === "try" ? [firmId, a.act, a.no, a.over] : [firmId, a.act, a.no])}`;

const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: number, error: string) => json(status, { error });
const HERE = "/api/v1/lessons";
const POSTS = ["touch", "approve", "revoke", "case", "release", "try", "promote", "back", "critical"] as const;
/** How long the page waits for the privacy filter to read its lessons again. */
const PAGE_WAIT_MS = 20_000;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const ACCOUNT = /^[A-Za-z0-9][A-Za-z0-9 .-]{0,39}$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** The database's refusals, in a reviewer's words. Anything else is a fault, and is not explained away. */
const SAYS: Record<string, string> = {
  LESSON_NOT_ALLOWED: "Only a reviewer who works on this client can do this. Nothing was changed.",
  LESSON_NOT_PASSED: "This lesson has not passed its test. Nothing was approved.",
  LESSON_UNCLEAN: "Our privacy check now finds something in this lesson that it would hide. Nothing was approved.",
  LESSON_NOT_CHECKED: "We could not check this lesson for personal details just now. Nothing was approved. Try again later.",
  LESSON_BEING_APPROVED: "Another yes to this lesson was given a moment ago and is not finished. Reload the page, and if the lesson is still waiting, try again in two minutes.",
  LESSON_REVOKED: "This lesson was taken back, so it can't be approved again.",
  LESSON_EVIDENCE: "A reviewer's newer answer shows the opposite. Nothing was approved.",
  LESSON_OFF: "Learning is switched off for your firm, so nothing new can be approved or put in a release. Nothing was changed.",
  LESSON_STALE: "The test cases or the lessons in use changed while you approved. Nothing was approved. Try again.",
  CASE_ACCOUNT: "This client's finished months never used that account, so check the number. No test case was added.",
  CASE_CONFLICT: "Another test case says something else about the same line. No test case was added.",
  SIGNOFF_NOBODY: "You are no longer signed in to this firm. Sign in again. Nothing was changed.",
  SIGNOFF_MISSING: "This took too long, so your yes no longer counts. Do it again. Nothing was changed.",
  SIGNOFF_USED: "This was done already. Reload the page to see it.",
  RELEASE_NOT_ALLOWED: "Only a reviewer of the firm can do this. Nothing was changed.",
  RELEASE_EMPTY: "There is no approved lesson to put in a release.",
  RELEASE_BUSY: "Another release is being tried. Promote it or take it back first.",
  RELEASE_CHANGED: "The release in use changed since you opened this page. Reload it and look again. Nothing was changed.",
  RELEASE_IN_USE: "This release is in use already.",
  RELEASE_NO_SETTINGS: "Ledger Desk has not set your firm's share of jobs and stop rules, or has switched its learning off, so no release can be tried.",
  RELEASE_ROLLED_BACK: "This release, or a lesson in it, was taken back before. It can't be tried again.",
  RELEASE_NOT_CHECKED: "We could not check this release for personal details just now. Nothing was changed. Try again later.",
  RELEASE_NOT_CLEAN: "This release has not passed its check on today's test cases. It is checked again every night. Nothing was changed.",
  RELEASE_NOT_TRIED: "Only the release being tried can be given to every job. Nothing was changed.",
};

/** `trial`: the one that was going on just before the promotion was asked for. The one reason that holds, from the same measures the page shows. The database refused release `asked` already; this only says why. */
export function whyNotProven(r: Pick<FirmReleases, "canary" | "trial" | "compared" | "needs" | "off">, asked: number, worse: boolean, trial: number | null): string {
  const end = "Nothing was changed.";
  if (r.off) return `Learning is switched off for your firm, so no release can be given to every month. ${end}`;
  // Someone took it back or began another trial between the refusal and this reading, so these are not its numbers.
  if (r.canary !== asked) return `Release ${asked} is not the one being tried any more. Load the page again. ${end}`;
  // The same release, taken back and tried again since the press began: its new trial's numbers are not the refused one's either.
  if (r.trial !== trial) return `The trial of release ${asked} changed while you asked. Load the page again. ${end}`;
  if (!r.compared || r.needs === null) return `The trial has not shown yet that this release does no worse. ${end}`;
  const { canary: a, current: b } = r.compared;
  if (worse) return a.critical > 0 ? `A critical error was reported in a month of release ${r.canary}. ${end}` : `Release ${r.canary} did worse than the others: more corrected months, longer reviews or a higher cost. The numbers are below. ${end}`;
  const short = (side: string, have: number, what: string) => `Too early: ${side} ${have} ended month${have === 1 ? "" : "s"}${what}, and ${r.needs} ${r.needs === 1 ? "is" : "are"} needed. ${end}`;
  if (a.jobs < r.needs) return short(`release ${r.canary} has`, a.jobs, "");
  if (b.jobs < r.needs) return short("the others have", b.jobs, " to compare with");
  if (a.withMinutes < r.needs) return short(`release ${r.canary} has`, a.withMinutes, " whose review minutes are known");
  if (b.withMinutes < r.needs) return short("the others have", b.withMinutes, " whose review minutes are known");
  // The numbers changed between the refusal and this reading.
  return `The trial has not shown yet that this release does no worse. Load the page again. ${end}`;
}

export function lessonsApi(d: LessonsApiDeps): { handle(request: Request): Promise<Response | null> } {
  return {
    async handle(request) {
      const { pathname } = new URL(request.url);
      const act = POSTS.find((p) => pathname === `${HERE}/${p}`);
      if (!(request.method === "GET" && pathname === HERE) && !(request.method === "POST" && act)) return null;
      if (request.method === "POST" && request.headers.get("origin") !== d.origin) return refuse(403, "This press did not come from our page.");
      const who = await d.caller(request.headers);
      if (!who.ok) return refuse(who.status, who.reason);
      const { firmId, userId, roles } = who.caller;
      if (who.caller.kind !== "human" || !may(roles, "review_lessons")) return refuse(403, "Only a reviewer of the firm can see this.");
      const mine = await d.clientsOf(firmId, userId);

      if (!act) {
        const clients = [];
        const until = Date.now() + PAGE_WAIT_MS;
        for (const clientId of mine) clients.push({ clientId, lessons: await d.lessons({ firmId, clientId }, until) });
        return json(200, { firmId, clients, releases: await d.releases(firmId) });
      }

      const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
      // Another tab may have moved the session to another firm.
      if (body?.firmId !== firmId) return refuse(409, "You are now working in another firm. Open this page again. Nothing was changed.");
      const { no, over, month, touch } = body;
      const yes = (a: Act, credential?: string) => d.signOff(request.headers, { firmId, act: a, ...(credential ? { credential } : {}) });
      const id = (v: unknown) => (typeof v === "string" && UUID.test(v) ? v : null);
      const count = (v: unknown, from: number) => (Number.isSafeInteger(v) && (v as number) >= from ? (v as number) : null);
      // One answer for a client that is not theirs and one that does not exist.
      const clientId = typeof body.clientId === "string" && mine.includes(body.clientId) ? body.clientId : null;
      const asked = act === "touch" ? body.act : act;
      const a: Touched | null =
        asked === "approve" && clientId && id(body.candidateId) ? { act: "approve", clientId, candidateId: id(body.candidateId)! }
        : asked === "try" && count(no, 1) && count(over, 0) !== null ? { act: "try", no: no as number, over: over as number }
        : asked === "promote" && count(no, 1) ? { act: "promote", no: no as number }
        : null;

      let trial: number | null = null;
      try {
        if (act === "touch" || act === "approve" || act === "try" || act === "promote") {
          if (!a) return refuse(404, "There is no such lesson or release for you. Nothing was changed.");
          const keys = await d.confirmedKeys(firmId, userId);
          if (!keys.length) return refuse(403, "Your firm's owner has not confirmed you as a reviewer with your passkey yet. Nothing was changed.");
          const purpose = lessonPurpose(firmId, a);
          if (act === "touch") {
            const t = await d.stepUp.begin(userId, purpose, keys);
            return t.ok ? json(200, { touch: t.options }) : refuse(409, "Add a passkey to your account first, on the home page. Nothing was changed.");
          }
          if (!(await d.stepUp.finish(userId, purpose, touch, keys)).ok) return refuse(403, "Touch your passkey to do this. Nothing was changed.");
          const said = { yes: await yes(a, String((touch as { id?: unknown } | null)?.id)) };
          if (a.act === "approve") await d.approve({ firmId, clientId: a.clientId }, { candidateId: a.candidateId, ...said });
          else if (a.act === "try") await d.start(firmId, { no: a.no, over: a.over, ...said });
          else {
            trial = (await d.releases(firmId)).trial;
            await d.promote(firmId, { no: a.no, ...said });
          }
          return json(200, { done: true });
        }
        if (act === "release") return json(200, await d.release(firmId, await yes({ act: "make" })));
        if (act === "back") return count(no, 1) ? json(200, { said: await d.back(firmId, { no: no as number, yes: await yes({ act: "back", no: no as number }) }) }) : refuse(400, "Say which release. Nothing was changed.");
        if (!clientId) return refuse(404, "That is not a client you work on. Nothing was changed.");
        if (act === "revoke") {
          const memoryId = id(body.memoryId);
          if (!memoryId) return refuse(400, "Say which lesson. Nothing was changed.");
          return json(200, { said: await d.revoke({ firmId, clientId }, { memoryId, yes: await yes({ act: "revoke", clientId, memoryId }) }) });
        }
        if (act === "case") {
          const said = (v: unknown, most: number) => (typeof v === "string" && v.trim() && v.trim().length <= most ? v.trim() : null);
          const [about, words] = [said(body.about, 80), said(body.words, 300)];
          const expected = body.expected === null ? null : typeof body.expected === "string" && ACCOUNT.test(body.expected) ? body.expected : undefined;
          if (!about || !words || expected === undefined) return refuse(400, "Give the supplier, the bank line, and an account number or nothing. No test case was added.");
          const [cleanAbout, cleanWords] = [await d.mask(about), await d.mask(words)];
          if (cleanAbout === null || cleanWords === null) return refuse(503, "We could not check the line for personal details just now. No test case was added.");
          const kept = { about: cleanAbout, words: cleanWords, expected };
          return json(200, { said: await d.addCase({ firmId, clientId }, { case: kept, yes: await yes({ act: "case", clientId, case: kept }) }), kept: cleanWords });
        }
        if (typeof month !== "string" || !MONTH.test(month)) return refuse(400, "Say which month. Nothing was changed.");
        const said = await d.critical({ firmId, clientId }, { month, yes: await yes({ act: "critical", clientId, month }) });
        return said === "unknown job" ? refuse(404, "No lesson could reach that month. Nothing was changed.") : json(200, { said });
      } catch (e) {
        const code = /\b((?:LESSON|RELEASE|CASE|SIGNOFF)_[A-Z_]+)\b/.exec((e as Error).message)?.[1] ?? "";
        const say = code === "RELEASE_NOT_PROVEN" ? whyNotProven(await d.releases(firmId), no as number, /"worse"/.test((e as Error).message), trial) : SAYS[code];
        if (!say) throw e;
        return refuse(409, say);
      }
    },
  };
}

// Assumed by Claude:
// - Making a release needs no touch: it changes no job until someone tries it.
// - Adding a test case needs no touch either: it gives the worker nothing, and can only make a lesson or a release fail.
// - Taking a lesson or a release back needs no touch, as withdrawing a skill doesn't: it only takes something away.
