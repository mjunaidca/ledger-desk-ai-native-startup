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
import { may } from "../auth/roles";
import type { StepUp } from "../auth/step-up";
import type { Resolved } from "../auth/tenant";
import type { Caller } from "../dsor/types";
import type { MonthKey } from "../month/contract";
import { type LinkClaims, verifyLink } from "./link";

export type PageDecision = "approve" | "reject" | "sign";

export interface ApprovalPageDeps {
  /** This Worker's own origin, e.g. https://ledger.example. Presses from anywhere else are refused. */
  origin: string;
  caller(headers: Headers): Promise<Resolved>;
  stepUp: StepUp;
  linkSecret: string;
  now(): number;
  assigned(firmId: string, userId: string, clientId: string): Promise<boolean>;
  /** The month's coordinator follows the link (coordinator.followLink). */
  follow(firmId: string, token: string, decision: PageDecision): Promise<{ ok: boolean; reason?: string }>;
  /** The month's coordinator carries the month on (coordinator.resumeMonth). */
  resume(firmId: string, month: Pick<MonthKey, "clientId" | "month">, by: string): Promise<{ ok: boolean; reason?: string }>;
  /** False when the month no longer has this link open: used, expired or the month moved on (stage 8k). Left out: not checked. */
  stillOpen?(firmId: string, month: Pick<MonthKey, "clientId" | "month">, token: string): Promise<boolean>;
  /** What the link decides, in words: the entries, the breaks left out and the reconciling items. */
  describe(firmId: string, claims: LinkClaims): Promise<{ title: string; lines: string[] }>;
}

const MONTH = /^\d{4}-\d{2}$/;
/** The month's refusals a reviewer meets on the page, in plain words (stage 8k). Others are shown with their code. */
const MONTH_SAYS: Record<string, string> = {
  already_signed: "This month is already signed. Nothing more is needed here.",
  unknown_link: "The month does not know this link. Nothing was decided; the home page shows the month's state.",
};
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: 400 | 401 | 403 | 409, error: string) => json(status, { error });

async function sha256hex(text: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const fits = (decision: PageDecision, target: LinkClaims["target"]) => (target.kind === "workpapers" ? decision === "sign" : decision === "approve" || decision === "reject");

type Gate = { ok: true; caller: Caller; purpose: string; run(): Promise<{ ok: boolean; reason?: string }>; what(): Promise<{ title: string; lines: string[] }> } | { ok: false; res: Response };

export function approvalPage(deps: ApprovalPageDeps): { handle(request: Request): Promise<Response | null> } {
  async function linkGate(caller: Caller, body: Record<string, unknown>): Promise<Gate> {
    const { link, decision } = body;
    if (typeof link !== "string" || (decision !== "approve" && decision !== "reject" && decision !== "sign")) return { ok: false, res: refuse(400, "The page needs a link and a decision.") };
    const checked = await verifyLink(link, deps.linkSecret, deps.now());
    if (!checked.ok) return { ok: false, res: refuse(403, checked.reason === "expired" ? "This link has run out. The month will say what happens next." : "This link is not one we made.") };
    const c = checked.claims;
    if (!fits(decision, c.target)) return { ok: false, res: refuse(400, c.target.kind === "workpapers" ? "This link is for signing the workpapers." : "This link is for approving or rejecting entries.") };
    if (c.firmId !== caller.firmId) return { ok: false, res: refuse(403, "This link is for another firm.") };
    if (c.reviewerId !== caller.userId) return { ok: false, res: refuse(403, "This link was made for another reviewer.") };
    if (!may(caller.role, decision === "sign" ? "sign" : "approve")) return { ok: false, res: refuse(403, "Only a reviewer can do this.") };
    if (!(await deps.assigned(caller.firmId, caller.userId, c.clientId))) return { ok: false, res: refuse(403, "You are not assigned to this client.") };
    if (deps.stillOpen && !(await deps.stillOpen(caller.firmId, { clientId: c.clientId, month: c.month }, link))) {
      return { ok: false, res: refuse(409, "This link was already used, or the month has moved on. There is nothing more to do here; the home page shows the month's state.") };
    }
    return {
      ok: true, caller,
      // Bound to the decision and to this very link: a touch for one is no use for another.
      purpose: `${decision}:${await sha256hex(link)}`,
      run: () => deps.follow(caller.firmId, link, decision),
      what: () => deps.describe(caller.firmId, c),
    };
  }

  async function resumeGate(caller: Caller, body: Record<string, unknown>): Promise<Gate> {
    const { clientId, month } = body;
    if (typeof clientId !== "string" || typeof month !== "string" || !MONTH.test(month)) return { ok: false, res: refuse(400, "The page needs a client and a month (YYYY-MM).") };
    if (!may(caller.role, "resume_month")) return { ok: false, res: refuse(403, "Only a reviewer can carry a month on.") };
    if (!(await deps.assigned(caller.firmId, caller.userId, clientId))) return { ok: false, res: refuse(403, "You are not assigned to this client.") };
    return {
      ok: true, caller,
      purpose: `resume:${clientId}:${month}`,
      run: () => deps.resume(caller.firmId, { clientId, month }, caller.userId),
      what: async () => ({ title: `Carry on ${month} for ${clientId}`, lines: ["The month runs again from where it stopped. Nothing it did before is done twice."] }),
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
      const began = await deps.stepUp.begin(gate.caller.userId, gate.purpose);
      if (!began.ok) return refuse(403, "Add a passkey to your account first: approving needs your fingerprint or PIN.");
      return json(200, { options: began.options, what: await gate.what() });
    }
    const touched = await deps.stepUp.finish(gate.caller.userId, gate.purpose, body.touch);
    if (!touched.ok) return refuse(403, touched.reason === "no_challenge" ? "The touch came too late or was used already. Press again." : "That touch was not your passkey with a fingerprint or PIN, for this act.");
    const done = await gate.run();
    return done.ok ? json(200, { done: true }) : refuse(409, MONTH_SAYS[done.reason ?? ""] ?? `The month did not take it: ${done.reason ?? "no reason given"}.`);
  }

  return {
    async handle(request) {
      const { pathname } = new URL(request.url);
      if (request.method === "GET" && (pathname === "/approve" || pathname === "/resume")) return pageFor(pathname === "/approve" ? "approve" : "resume");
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

// ----- the page: plain HTML, one small script, every text shown as text -----

function pageFor(mode: "approve" | "resume"): Response {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ledger Desk: ${mode === "approve" ? "approve or sign" : "carry a month on"}</title>
<style nonce="${nonce}">body{font:16px/1.5 system-ui,sans-serif;max-width:40rem;margin:2rem auto;padding:0 1rem}button{font:inherit;padding:.6rem 1.2rem}button[disabled]{opacity:.5}#progress{min-height:1.5em;color:#444}li{margin:.2rem 0}</style>
</head><body>
<h1 id="title">Loading what you are asked to decide…</h1>
<ul id="lines"></ul>
<p id="progress" role="status" aria-live="polite"></p>
<button id="go" disabled>Confirm with your passkey</button>
<script nonce="${nonce}">
(() => {
  const mode = ${JSON.stringify(mode)};
  const q = new URLSearchParams(location.search);
  const body = mode === "approve" ? { link: q.get("link"), decision: q.get("decision") } : { clientId: q.get("client"), month: q.get("month") };
  const title = document.getElementById("title"), lines = document.getElementById("lines"), progress = document.getElementById("progress"), button = document.getElementById("go");
  const say = (t) => { progress.textContent = t; };
  const toBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
  const toText = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");
  const send = async (step, extra) => {
    const res = await fetch("/" + mode + "/" + step, { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ ...body, ...extra }) });
    const out = await res.json().catch(() => ({ error: "The answer could not be read." }));
    if (!res.ok) throw Object.assign(new Error(out.error || "Refused."), { status: res.status });
    return out;
  };
  let options = null;
  const ask = async () => {
    button.disabled = true;
    try {
      const out = await send("begin", {});
      options = out.options;
      title.textContent = out.what.title;
      lines.replaceChildren(...out.what.lines.map((l) => { const li = document.createElement("li"); li.textContent = l; return li; }));
      // A reason shown before is kept until the next press (stage 8k).
      button.disabled = false;
    } catch (e) { say(e.message); }
  };
  button.addEventListener("click", async () => {
    if (!options) return;
    button.disabled = true;
    say("Waiting for your fingerprint or PIN…");
    try {
      const cred = await navigator.credentials.get({ publicKey: { challenge: toBytes(options.challenge), rpId: options.rpId, timeout: options.timeout, userVerification: "required", allowCredentials: (options.allowCredentials || []).map((c) => ({ type: "public-key", id: toBytes(c.id), transports: c.transports })) } });
      say("Sending your decision… This can take up to half a minute.");
      const r = cred.response;
      await send("finish", { touch: { id: cred.id, rawId: toText(cred.rawId), type: cred.type, clientExtensionResults: cred.getClientExtensionResults(), response: { clientDataJSON: toText(r.clientDataJSON), authenticatorData: toText(r.authenticatorData), signature: toText(r.signature), userHandle: r.userHandle ? toText(r.userHandle) : undefined } } });
      options = null;
      say("Done. The month has your decision; you can close this page.");
    } catch (e) {
      options = null;
      // The month refused it (already signed, used, moved on): final, so the passkey is not offered again.
      if (e.status === 409) { say(e.message); return; }
      say((e && e.message ? e.message : "It did not work.") + " Asking again…");
      await ask();
    }
  });
  ask();
})();
</script></body></html>`;
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      // The link is in the address: it must not leak to another site.
      "referrer-policy": "no-referrer",
      "content-security-policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      "x-content-type-options": "nosniff",
    },
  });
}

// Assumed by Claude:
// - The page is served from the Worker's own origin, so the passkey's website is that host name, and Origin is sent on every POST by today's browsers.
// - A refused press always says why in plain words; the reasons name nothing about another firm beyond "another firm".
// - Wiring this into src/index.ts waits for stage 6, when the Worker has Better Auth's database bound (Hyperdrive in stage 8).
