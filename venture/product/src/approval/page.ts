// The approval page (step 20, stage 5). The only place a reviewer approves, rejects or signs, and the only
// place a stopped month is carried on. Every act needs all of these, checked on the request itself:
// 1. Signed in (Better Auth), in the firm the session is in; the role read again on this request.
// 2. For a link: a link we signed, not run out, made for this reviewer in this firm, and the decision fits it.
//    For a month: a reviewer assigned to the client. A firm named in the body is never read.
// 3. The person's own passkey, touched with a fingerprint or PIN, for this very act (src/auth/step-up.ts).
//    An AI driving a signed-in browser cannot do that.
// 4. The press comes from our own page (its Origin), not from another website carrying the cookie.
// Checks 1 and 2 run when the challenge is asked for and again when the touch arrives, because a role or
// an assignment can change in between. Only then is the month's coordinator told.
import { type Action, may } from "../auth/roles";
import type { StepUp } from "../auth/step-up";
import type { Resolved } from "../auth/tenant";
import type { DoorStore } from "../dsor/store";
import type { Caller } from "../dsor/types";
import type { MonthKey, PressMarks } from "../month/contract";
import { SCREENS } from "../mcp/screens.generated";
import { kindOf } from "../draft/open";
import type { EntryItem } from "../needs/view";
import type { Signing } from "./signing";
import { type LinkClaims, verifyLink } from "./link";
import { oneEntry } from "./describe";
import { isWritten, readOutcomes } from "./outcomes";

export type PageDecision = "approve" | "reject" | "sign";

export interface ApprovalPageDeps {
  /** This Worker's own origin, e.g. https://ledger.example. Presses from anywhere else are refused. */
  origin: string;
  caller(headers: Headers): Promise<Resolved>;
  stepUp: StepUp;
  linkSecret: string;
  now(): number;
  /** The person's role, given only when this client is theirs: one look at our records (DoorStore.memberFor). */
  memberFor: DoorStore["memberFor"];
  /** The passkeys (credential IDs) the firm's owner has confirmed for this reviewer; none when not confirmed (step 24, F-17 and F-24; src/auth/reviewer-check.ts). */
  confirmed(firmId: string, userId: string): Promise<string[]>;
  /**
   * The passkeys and whether the reviewer confirmed themselves, from one read (step 24, founder's decision of
   * 18 December 2026; Codex's review of the solo change, 18 December 2026, finding 2). Left out: `confirmed` is asked, and nobody is self-confirmed.
   */
  confirmation?(firmId: string, userId: string): Promise<{ keys: string[]; self: boolean }>;
  /** The month's coordinator follows the link (coordinator.followLink). A self-confirmed reviewer's press carries the mark. */
  follow(firmId: string, token: string, decision: PageDecision, marks?: PressMarks): Promise<{ ok: boolean; reason?: string }>;
  /** The month's coordinator rejects one entry of the link's batch, with why (coordinator.rejectEntry). `next` is the link for the entries left. */
  rejectEntry(firmId: string, token: string, entry: string, why: string, marks?: PressMarks): Promise<{ ok: boolean; reason?: string; next?: string }>;
  /** The month's coordinator carries the month on (coordinator.resumeMonth). */
  resume(firmId: string, month: Pick<MonthKey, "clientId" | "month">, by: string): Promise<{ ok: boolean; reason?: string }>;
  /** The entries approved earlier that never reached the books: carrying the month on sends them (Codex, 25 December 2026, finding 6). */
  unsent?(firmId: string, clientId: string, month: string): Promise<EntryItem[]>;
  /** False when the month no longer has this link open: used, expired or the month moved on (stage 8k). Left out: not checked. */
  stillOpen?(firmId: string, month: Pick<MonthKey, "clientId" | "month">, token: string): Promise<boolean>;
  /** A kept document's bytes, or null when this client of this firm never received it (step 24, F-20). */
  document(firmId: string, clientId: string, sha256: string): Promise<Uint8Array | null>;
  /** Step 33: keeps who opened which document in the firm's log, before it is shown. When it throws, nothing is shown. */
  looked(firmId: string, userId: string, clientId: string, sha256: string): Promise<void>;
  /** What the link decides, in words: the entries, the breaks left out and the reconciling items; for signing, also in the page's parts. */
  describe(firmId: string, claims: LinkClaims, token: string): Promise<{ title: string; lines: string[]; entries?: EntryItem[]; clientId?: string; signing?: Signing }>;
}

const MONTH = /^\d{4}-\d{2}$/;
/** The month's refusals a reviewer meets on the page, in plain words (stage 8k). Others are shown with their code. */
const MONTH_SAYS: Record<string, string> = {
  already_signed: "This month is already signed. Nothing more is needed here.",
  books_changed: "The books changed after a balance was checked, so it was not signed. The month checks it again and then asks you with a new link, on your home page.",
  part_missing: "This document needs other entries that belong with this one, and not all of them are here, so nothing was approved. Have the rest drafted first, or reject this one.",
  new_entry: "A new entry arrived that nobody has decided on, so nothing was signed. The month asks about it first.",
  holding_question_open: "A holding account in this signature is not settled now, so nothing was signed. The month asks you again with a new link, without that balance, on your home page.",
  open_item_unanswered: "An open item has no written outcome, so nothing was signed. Open the signing page again from your home page and write what happens to each one.",
  open_item_changed: "An open item changed after you opened this page, so nothing was signed. Open the signing page again from your home page and write what happens to it as it is now.",
  batch_changed: "An entry of this batch was rejected after you opened this page, so nothing was approved. The entries left have a new approval page, on your home page.",
  partly_approved: "Part of this batch was approved already, so it cannot be rejected as a whole. Nothing was rejected. Open the entries that still wait from your home page, and reject the wrong ones one by one.",
  nothing_waiting: "None of these entries waits any more, so nothing was approved. Your home page shows the month's state.",
  already_closed: "This link counts no more: the batch has changed since. Nothing was done now. The entries that still wait are on your home page.",
  unknown_link: "The month does not know this link. Nothing was decided; the home page shows the month's state.",
};
const UNCONFIRMED = "Your firm's owner has not confirmed you as a reviewer yet. Ask them to check with you and confirm you on their home page.";
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: 400 | 401 | 403 | 409 | 503, error: string) => json(status, { error });

async function sha256hex(text: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
/** What the reviewer read, in short: the entries, or the balances to sign, with everything the page says about each. Notes beside them do not count. */
const shownMark = (what: Shown) => sha256hex(JSON.stringify([what.entries ?? [], what.signing?.toSign ?? []]));
const fits = (decision: PageDecision, target: LinkClaims["target"]) => (target.kind === "workpapers" ? decision === "sign" : decision === "approve" || decision === "reject");

type Shown = { title: string; lines: string[]; entries?: EntryItem[]; signing?: Signing };
type Gate = { ok: true; caller: Caller; purpose: string; keys: string[]; /** Asked for before the passkey's touch is used: what the press itself still lacks, in words. */ lacks?: string; run(): Promise<{ ok: boolean; reason?: string; next?: string }>; what(): Promise<Shown | null> } | { ok: false; res: Response };

export function approvalPage(deps: ApprovalPageDeps): { handle(request: Request): Promise<Response | null> } {
  /** Why not, or null. The role counts as it is read together with the client; the session's was read earlier (Codex, 26 December 2026). */
  async function notForThem({ firmId, userId }: Caller, clientId: string, action: Action, theirRole: string): Promise<Response | null> {
    const member = await deps.memberFor(firmId, userId, clientId);
    if (!member) return refuse(403, "You are not assigned to this client.");
    return may(member.roles, action) ? null : refuse(403, theirRole);
  }

  async function linkGate(caller: Caller, body: Record<string, unknown>): Promise<Gate> {
    const { link, decision } = body;
    if (typeof link !== "string" || (decision !== "approve" && decision !== "reject" && decision !== "sign")) return { ok: false, res: refuse(400, "The page needs a link and a decision.") };
    // Step 26: what happens to each open item, with a signature only. The month checks that none is missing.
    const outcomes = decision === "sign" ? readOutcomes(body.outcomes) : {};
    // Each item's mark as the page showed it: the month refuses words for an item that has changed since.
    const seen = decision === "sign" ? readOutcomes(body.seen) : {};
    if (!outcomes || !seen) return { ok: false, res: refuse(400, "What happens to each open item must be sent as words, at most 500 characters for each.") };
    // 25 December 2026: one entry of a batch, rejected by itself. Its own act, with its own touch and its reason.
    const { entry, why } = body;
    if (entry !== undefined && (typeof entry !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(entry) || decision !== "reject")) return { ok: false, res: refuse(400, "One entry can only be rejected, and it must be named.") };
    const checked = await verifyLink(link, deps.linkSecret, deps.now());
    if (!checked.ok) return { ok: false, res: refuse(403, checked.reason === "expired" ? "This link has run out. The month will say what happens next." : "This link is not one we made.") };
    const c = checked.claims;
    if (!fits(decision, c.target)) return { ok: false, res: refuse(400, c.target.kind === "workpapers" ? "This link is for signing the workpapers." : "This link is for approving or rejecting entries.") };
    if (entry !== undefined && c.target.kind !== "batch") return { ok: false, res: refuse(400, "This link is for one entry already.") };
    if (c.firmId !== caller.firmId) return { ok: false, res: refuse(403, "This link is for another firm.") };
    if (c.reviewerId !== caller.userId) return { ok: false, res: refuse(403, "This link was made for another reviewer.") };
    const act = decision === "sign" ? "sign" : "approve";
    if (!may(caller.roles, act)) return { ok: false, res: refuse(403, "Only a reviewer can do this.") };
    const no = await notForThem(caller, c.clientId, act, "Only a reviewer can do this.");
    if (no) return { ok: false, res: no };
    const { keys, self } = deps.confirmation ? await deps.confirmation(caller.firmId, caller.userId) : { keys: await deps.confirmed(caller.firmId, caller.userId), self: false };
    if (keys.length === 0) return { ok: false, res: refuse(403, UNCONFIRMED) };
    if (deps.stillOpen && !(await deps.stillOpen(caller.firmId, { clientId: c.clientId, month: c.month }, link))) {
      return { ok: false, res: refuse(409, "This link was already used, or the month has moved on. There is nothing more to do here; the home page shows the month's state.") };
    }
    if (typeof entry === "string") {
      return {
        ok: true, caller, keys,
        // Bound to this entry too: a touch for one entry rejects no other, and never the whole batch.
        purpose: `reject_one:${entry}:${await sha256hex(link)}`,
        ...(isWritten(why) ? {} : { lacks: "Say why this entry is rejected, in at most 500 characters. Nothing was rejected." }),
        run: () => deps.rejectEntry(caller.firmId, link, entry, String(why).trim(), ...(self ? [{ selfConfirmed: true }] : [])),
        what: async () => oneEntry(await deps.describe(caller.firmId, c, link), entry),
      };
    }
    return {
      ok: true, caller, keys,
      // Bound to the decision and to this very link: a touch for one is no use for another.
      purpose: `${decision}:${await sha256hex(link)}`,
      // Step 24 (founder's decision, 18 December 2026): everything a self-confirmed reviewer approves or signs says so.
      run: () => {
        const marks: PressMarks = { ...(self ? { selfConfirmed: true } : {}), ...(Object.keys(outcomes).length ? { outcomes, seen } : {}) };
        return Object.keys(marks).length ? deps.follow(caller.firmId, link, decision, marks) : deps.follow(caller.firmId, link, decision);
      },
      what: () => deps.describe(caller.firmId, c, link),
    };
  }

  async function resumeGate(caller: Caller, body: Record<string, unknown>): Promise<Gate> {
    const { clientId, month } = body;
    if (typeof clientId !== "string" || typeof month !== "string" || !MONTH.test(month)) return { ok: false, res: refuse(400, "The page needs a client and a month (YYYY-MM).") };
    if (!may(caller.roles, "resume_month")) return { ok: false, res: refuse(403, "Only a reviewer can carry a month on.") };
    const no = await notForThem(caller, clientId, "resume_month", "Only a reviewer can carry a month on.");
    if (no) return { ok: false, res: no };
    const keys = await deps.confirmed(caller.firmId, caller.userId);
    if (keys.length === 0) return { ok: false, res: refuse(403, UNCONFIRMED) };
    return {
      ok: true, caller, keys,
      purpose: `resume:${caller.firmId}:${clientId}:${month}`,
      run: () => deps.resume(caller.firmId, { clientId, month }, caller.userId),
      what: async () => {
        const entries = (await deps.unsent?.(caller.firmId, clientId, month)) ?? [];
        const sends = entries.length === 1 ? "It also sends to the books the entry below, which was approved earlier and is not there yet." : `It also sends to the books the ${entries.length} entries below, which were approved earlier and are not there yet.`;
        return { title: `Carry on ${month} for ${clientId}`, lines: ["The month runs again from where it stopped. Nothing it did before is done twice.", ...(entries.length ? [`${sends} An approval cannot be taken back here: if one is wrong now, do not carry the month on, and tell us.`] : [])], entries };
      },
    };
  }

  async function press(request: Request, gateFor: typeof linkGate, step: "begin" | "finish"): Promise<Response> {
    if (request.headers.get("origin") !== deps.origin) return refuse(403, "This press did not come from our page.");
    if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return refuse(400, "The page sends JSON.");
    const text = await request.text();
    if (text.length > 64_000) return refuse(400, "Too much was sent.");
    let body: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
      body = parsed as Record<string, unknown>;
    } catch {
      return refuse(400, "The page sent something that is not JSON.");
    }
    const who = await deps.caller(request.headers);
    if (!who.ok) return refuse(who.status, who.reason);
    const gate = await gateFor(who.caller, body);
    if (!gate.ok) return gate.res;
    if (step === "begin") {
      const what = await gate.what();
      if (!what) return refuse(409, "This entry no longer waits in this batch. Nothing was done; the home page shows what still waits.");
      const began = await deps.stepUp.begin(gate.caller.userId, `${gate.purpose}:${await shownMark(what)}`, gate.keys);
      if (!began.ok) return refuse(403, "Add a passkey to your account first: approving needs your fingerprint or PIN.");
      return json(200, { options: began.options, what, shown: await shownMark(what) });
    }
    if (gate.lacks) return refuse(400, gate.lacks);
    // Codex, 25 December 2026, finding 2: the touch counts only for what the page showed. The page is worked out again
    // now, and the challenge was made for the one that was read, so a page that claims otherwise gets nowhere.
    const now = await gate.what();
    const mark = now ? await shownMark(now) : "";
    if (!now || (typeof body.shown === "string" && body.shown !== mark)) return refuse(409, "What this page shows changed after you opened it, so nothing was decided. Load the page again and read it as it is now.");
    const touched = await deps.stepUp.finish(gate.caller.userId, `${gate.purpose}:${mark}`, body.touch, gate.keys);
    if (!touched.ok) return refuse(403, touched.reason === "no_challenge" ? "The touch came too late or was used already. Press again." : "That touch was not a passkey of yours that the firm's owner confirmed, with a fingerprint or PIN, for this act.");
    const done = await gate.run();
    return done.ok ? json(200, { done: true, ...(done.next ? { next: done.next } : {}) }) : refuse(409, MONTH_SAYS[done.reason ?? ""] ?? `The month did not take it: ${done.reason ?? "no reason given"}.`);
  }

  /** The receipt itself, for the reviewer to compare with the entry. Read only: no passkey, but the same sign-in, role and assignment. */
  async function showDocument(request: Request): Promise<Response> {
    const q = new URL(request.url).searchParams;
    const clientId = q.get("client") ?? "";
    const sha256 = q.get("sha256") ?? "";
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(clientId) || !/^[0-9a-f]{64}$/.test(sha256)) return refuse(400, "Name a client and a document.");
    const who = await deps.caller(request.headers);
    if (!who.ok) return refuse(who.status, who.reason);
    const { firmId, userId, roles } = who.caller;
    if (!may(roles, "open_document")) return refuse(403, "Your role cannot open documents.");
    const no = await notForThem(who.caller, clientId, "open_document", "Your role cannot open documents.");
    if (no) return no;
    const bytes = await deps.document(firmId, clientId, sha256);
    // A voice note is kept as Ogg; anything that is not a picture, a PDF or a voice note is not shown at all.
    const ogg = bytes?.[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53;
    const kind = bytes ? (ogg ? "audio/ogg" : kindOf(bytes)) : null;
    if (!bytes || !kind) return json(404, { error: "That document is not on record for this client, or cannot be shown." });
    try {
      await deps.looked(firmId, userId, clientId, sha256);
    } catch {
      return refuse(503, "Opening this document could not be recorded just now, so it was not shown. Try again in a minute.");
    }
    return new Response(bytes as Uint8Array<ArrayBuffer>, {
      headers: {
        "content-type": kind,
        "content-disposition": "inline",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
        "referrer-policy": "no-referrer",
        "cross-origin-resource-policy": "same-origin",
        "content-security-policy": "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      },
    });
  }

  return {
    async handle(request) {
      const { pathname } = new URL(request.url);
      if (request.method === "GET" && (pathname === "/approve" || pathname === "/resume")) return pageFor(pathname === "/approve" ? "approve" : "resume");
      if (request.method === "GET" && pathname === "/approve/document") return showDocument(request);
      if (request.method !== "POST") return null;
      switch (pathname) {
        case "/approve/begin": return press(request, linkGate, "begin");
        case "/approve/finish": return press(request, linkGate, "finish");
        case "/resume/begin": return press(request, resumeGate, "begin");
        case "/resume/finish": return press(request, resumeGate, "finish");
        default: return null;
      }
    },
  };
}

// ----- the page: the React screen web/screens/approve (step 22), the same entry card as the month screen in the chat -----

function pageFor(mode: "approve" | "resume"): Response {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  // The built page has its script and style inline; each gets this response's nonce, and nothing else may run.
  const html = (SCREENS.approve ?? "")
    .replace(/<script\b/g, `<script nonce="${nonce}"`)
    .replace(/<style\b/g, `<style nonce="${nonce}"`)
    .replace("<title>Ledger Desk: approve or sign</title>", `<title>Ledger Desk: ${mode === "approve" ? "approve or sign" : "carry a month on"}</title>`);
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      // The link is in the address, after the #, where no server sees it; one sent before step 35 is before it, and must not leak to another site.
      "referrer-policy": "no-referrer",
      "content-security-policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      "x-content-type-options": "nosniff",
    },
  });
}

// Assumed by Claude:
// - The page is served from the Worker's own origin, so the passkey's website is that host name, and Origin is sent on every POST by today's browsers.
// - A refused press always says why in plain words; the reasons name nothing about another firm beyond "another firm".
// - Wiring this into src/index.ts waits for stage 6, when the Worker has Better Auth's database bound (Hyperdrive in stage 8).
// - Rejecting one entry (25 December 2026) needs a reason of 1 to 500 characters with a letter or a digit in it. The passkey touch is bound to that entry and that link; the reason itself is not part of what the passkey signs.
// - What the reviewer read is every entry with all the page says about it, or the balances to sign. If the account names cannot be read at the moment of the touch, the press is refused and the page must be loaded again.
