// Step 22: the page behind the signed approval links (step 20), drawn with the same entry card as the month screen in
// the chat, so a reviewer who opens a link sees the entries they saw there. The only place anyone approves, rejects or
// signs: each press needs the person's passkey, and the server checks everything again (src/approval/page.ts).
// Words from the month are shown as text only.
import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import { afterRefusal, approvalUrl, bodyFrom, decisionWords, SAYS } from "../../../src/approval/press-flow";
import { isWritten, OUTCOME_MAX, unanswered } from "../../../src/approval/outcomes";
import { isSaidLine, type Signing } from "../../../src/approval/signing";
import type { EntryItem } from "../../../src/needs/view";
import { EntryCard } from "../shared/EntryCard";
import { changedSince, DOCUMENT_PAGE, inOrder, inWords, oddOnes, rejecting, totals, whyFailed } from "./facts";
import { Entries } from "./Entries";
import { SaidNote, SigningParts } from "./Signing";
import { type ChallengeOptions, passkeyRequest, touchOf } from "./passkey";

const mode: "approve" | "resume" = location.pathname.startsWith("/resume") ? "resume" : "approve";
const body = bodyFrom(mode, location);
/** On a link page, the decision this passkey confirms, said in the heading and on the button. */
const words = mode === "approve" ? decisionWords(body.decision ?? null) : { heading: "", button: "Confirm with your passkey" };
const strong = "inline-flex min-h-11 items-center justify-center rounded-lg px-5 text-sm font-semibold disabled:opacity-50";
const quiet = "inline-flex min-h-11 items-center justify-center rounded-lg border border-input bg-card px-4 text-sm font-medium hover:bg-accent";
/** A rejection never looks like an approval. */
const tone = body.decision === "reject" ? "bg-destructive text-primary-foreground hover:bg-destructive/90" : "bg-primary text-primary-foreground hover:bg-primary/90";

/** The entry of the batch this page rejects by itself; undefined on every other page. */
const one = body.decision === "reject" ? (body.entry ?? undefined) : undefined;
/** The same link's other decision. It opens that page and decides nothing: the passkey there does, and the server checks it all again. */
const other = body.decision === "approve" ? { to: "reject" } : body.decision === "reject" ? { to: "approve" } : null;

class Refused extends Error { constructor(message: string, readonly status: number) { super(message); } }
async function send(step: "begin" | "finish", extra: object) {
  const res = await fetch(`/${mode}/${step}`, { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ ...body, ...extra }) });
  const out = await res.json().catch(() => ({ error: "The answer could not be read." }));
  if (!res.ok) throw new Refused(out.error || "Refused.", res.status);
  return out;
}

function ApprovePage() {
  const [title, setTitle] = useState<string>(SAYS.loading);
  const [lines, setLines] = useState<string[]>([]);
  const [entries, setEntries] = useState<EntryItem[]>([]);
  // A signing link's balances, handed-over items and the AI's note, in parts (the founder, 19 December 2026).
  const [signing, setSigning] = useState<Signing | null>(null);
  // What the reviewer writes for each open item (step 26). Kept when the passkey is asked for again.
  const [written, setWritten] = useState<Record<string, string>>({});
  // A batch link's AI note, folded like the signing page's; undefined on a page that has none.
  const [said, setSaid] = useState<string | null | undefined>(undefined);
  // One entry rejected by itself: why, how many others wait, and the link for them once it is done.
  const [why, setWhy] = useState("");
  const [others, setOthers] = useState(0);
  const [next, setNext] = useState("");
  const [client, setClient] = useState("");
  const [progress, setProgress] = useState("");
  const [busy, setBusy] = useState(true);
  // Where the page stands: still open, decided, refused for good, or not loaded (then it may be tried again).
  const [end, setEnd] = useState<"open" | "done" | "refused" | "not_loaded">("open");
  const [signedOut, setSignedOut] = useState(false);
  const options = useRef<ChallengeOptions | null>(null);
  /** The server's mark of what this page shows, sent back with the touch. */
  const mark = useRef("");
  const latest = useRef<EntryItem[]>([]);

  /** True when the page has something to decide. */
  const ask = async (): Promise<boolean> => {
    setBusy(true);
    setEnd("open");
    setSignedOut(false);
    try {
      const out = await send("begin", {});
      options.current = out.options;
      mark.current = String(out.shown ?? "");
      // The decision leads the heading, in place of the link's own verb: a reject link reads "Reject the month's entries…".
      const t = String(out.what.title);
      setTitle(!words?.heading || one ? t : /^(Approve|Sign) /.test(t) ? t.replace(/^(Approve|Sign) /, `${words.heading} `) : `${words.heading}: ${t}`);
      setLines(out.what.lines);
      latest.current = inOrder(out.what.entries ?? []);
      setEntries(latest.current);
      setSigning(out.what.signing ?? null);
      setSaid(out.what.said);
      setOthers(Number(out.what.others ?? 0));
      setClient(String(out.what.clientId ?? ""));
      setBusy(false);
      return true;
    } catch (e) {
      const err = e as Partial<Refused>;
      // Nothing to decide here: the title says so rather than "Loading" (seen live on staging, 15 December 2026).
      // A page that did not load is not a page with nothing on it: it says so, and it can be tried again.
      const again = err.status === undefined || err.status === 401 || err.status >= 500;
      setTitle(again ? "This page did not load" : "Nothing to decide on this page");
      setProgress(err.status === undefined ? "We could not reach Ledger Desk. Nothing was decided by opening this page." : (err.message ?? "Refused."));
      setEntries([]);
      setLines([]);
      setSigning(null);
      setSaid(undefined);
      setSignedOut(err.status === 401);
      setEnd(again ? "not_loaded" : "refused");
      return false;
    }
  };
  useEffect(() => {
    if (!words) { setEnd("refused"); setTitle("Nothing to decide on this page"); setProgress("This link does not say what to decide. Nothing was changed."); return; }
    void ask();
  }, []);

  const press = async () => {
    // Taken before anything is waited for, so a second press in the same moment finds nothing to send.
    const asked = options.current;
    if (!asked || !ready) return;
    options.current = null;
    setBusy(true);
    setProgress(SAYS.waiting);
    let sent = false;
    try {
      const cred = (await navigator.credentials.get(passkeyRequest(asked))) as PublicKeyCredential;
      setProgress(SAYS.sending);
      sent = true;
      const out = await send("finish", { touch: touchOf(cred), shown: mark.current, ...(one ? { why } : {}), ...(signing ? { outcomes: written, seen: Object.fromEntries(signing.openItems.map((i) => [i.key, i.mark])) } : {}) });
      setNext(String(out.next ?? ""));
      setProgress(!one ? (body.decision === "approve" ? SAYS.approved : SAYS.done) : `Done. This entry is rejected and will not be posted.${others ? ` ${others === 1 ? "1 other entry still waits" : `${others} other entries still wait`} for you.` : " You can close this page."}`);
      setEnd("done");
    } catch (e) {
      const err = e as Partial<Refused>;
      if (afterRefusal(err.status) === "stop") { setProgress(err.message ?? "Refused."); setEnd("refused"); return; }
      const why = whyFailed(err, sent);
      setProgress(`${why}${SAYS.again}`);
      // Read again: an entry that changed since is shown as it is now, and the page says so before the next press.
      const before = latest.current;
      if (await ask()) setProgress(changedSince(before, latest.current) ? `${why} The entries have changed since you read them. Read them again before you press.` : why);
    }
  };

  const missing = signing ? unanswered(signing.openItems, written).length : 0;
  // A link whose entries are gone, or not in the month's record, has nothing to press for.
  const nothing = mode === "approve" && !signing && !entries.length;
  const unsaid = one !== undefined && !isWritten(why);
  const ready = !nothing && missing === 0 && !unsaid;
  // With entries as cards, their text lines are not repeated; what is not an entry is kept.
  // The note is folded below the entries, so it is not listed here as well.
  const listed = said === undefined ? lines : lines.filter((l) => !isSaidLine(l));
  // Who reported an entry stands with that entry.
  const reported = Object.fromEntries(entries.map((e) => [e.id, listed.filter((l) => l.startsWith(`Entry ${e.id}. `))]));
  const shown = entries.length ? listed.filter((l) => !entries.some((e) => l.startsWith(`${e.id}, `) || reported[e.id]!.includes(l))) : listed;
  const total = totals(entries);
  const act = { approve: "approves", reject: "rejects" }[body.decision ?? ""];
  const covers = signing
    ? `One passkey touch signs ${signing.toSign.length === 1 ? "this 1 balance" : `these ${signing.toSign.length} balances`}, and nothing else.`
    : entries.length && act ? `One passkey touch ${act} ${entries.length === 1 ? "this entry" : `these ${entries.length} entries`}${total ? `, ${total}` : ""}, and nothing else.` : "";
  // Nothing loaded: the words and the way on stand right under the heading, not at the foot of an empty page.
  const bare = end !== "open" && !entries.length && !signing && !lines.length;
  const firstEmpty = () => document.getElementById(`outcome-${unanswered(signing?.openItems ?? [], written)[0]?.key}`)?.focus();
  return (
    <div className="flex min-h-screen flex-col font-sans text-base">
      <main className={`mx-auto flex w-full ${bare ? "" : "grow"} flex-col gap-4 p-4 sm:p-6 ${entries.length > 1 ? "max-w-6xl" : signing ? "max-w-4xl" : "max-w-2xl"}`}>
        <header className="flex flex-col gap-1">
          <span className="text-xs tracking-wide text-muted-foreground">LEDGER DESK</span>
          <h1 className="m-0 text-xl font-semibold">{title}</h1>
          {!signing && shown.length ? <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">{shown.map((l) => <li key={l}>{inWords(l)}</li>)}</ul> : null}
          {entries.length > 1 && total ? <p className="m-0 text-sm text-muted-foreground tabular-nums">Total of the debits: {total}</p> : null}
        </header>
        {body.decision === "reject" && entries.length ? (
          <section aria-label="What rejecting does" className="rounded-xl border border-destructive bg-card px-4 py-3 text-sm">
            <h2 className="m-0 text-sm font-semibold">What rejecting does</h2>
            <ul className="mt-1 mb-0 flex list-disc flex-col gap-1 pl-5">{rejecting(entries, one ? { others } : undefined).map((l) => <li key={l}>{l}</li>)}</ul>
          </section>
        ) : null}
        {busy && end === "open" && !entries.length && !signing && !lines.length ? <div aria-hidden="true" className="flex flex-col gap-3">{[0, 1].map((n) => <div key={n} className="h-36 rounded-xl border bg-muted" />)}</div> : null}
        {signing ? <SigningParts s={signing} written={written} onWrite={(key, text) => setWritten((w) => ({ ...w, [key]: text }))} /> : null}
        {entries.length ? (
          <Entries
            entries={entries} reported={reported}
            draw={(e) => (
              <EntryCard key={e.id} e={e} documentHref={(sha256) => `${DOCUMENT_PAGE}${new URLSearchParams({ client, sha256 })}`}>
                {body.decision === "approve" && e.lane === "batch" && end === "open" ? <div><a className={quiet} href={approvalUrl("", body.link ?? "", "reject", e.id)} aria-label={`Reject only this entry: ${e.vendor ?? e.memo}, ${e.amount} ${e.currency}`}>Reject only this entry</a></div> : null}
              </EntryCard>
            )}
          />
        ) : null}
        {one && entries.length && end === "open" ? (
          <div className="flex flex-col gap-1">
            <label htmlFor="why" className="text-sm font-semibold">Why is it wrong? This is kept with your decision.</label>
            <textarea id="why" rows={3} maxLength={OUTCOME_MAX} required value={why} onChange={(e) => setWhy(e.target.value)} className="w-full rounded-lg border border-input bg-card p-2 text-base text-foreground" />
          </div>
        ) : null}
        {!signing && said !== undefined ? <SaidNote said={said} /> : null}
      </main>
      <footer className={bare ? "" : "sticky bottom-0 border-t bg-card"}>
        <div className={`mx-auto flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6 ${entries.length > 1 ? "max-w-6xl" : signing ? "max-w-4xl" : "max-w-2xl"}`}>
          <div className="flex min-w-0 flex-1 basis-72 flex-col gap-1 text-sm">
            {end === "open" && missing && !busy ? <p id="missing" className="m-0">{missing === 1 ? "1 open item still needs" : `${missing} open items still need`} what happens to {missing === 1 ? "it" : "them"}, in words, before you can sign.</p> : null}
            {end === "open" && !busy && unsaid && !nothing ? <p id="missing" className="m-0">Write why this entry is wrong before you can reject it.</p> : null}
            {end === "open" && !busy && nothing ? <p id="missing" className="m-0">There is no entry here to decide on, so the button is off.</p> : null}
            {end === "open" && ready && covers ? <p className="m-0">{covers}{entries.length > 1 && oddOnes(entries) ? <strong className="block font-medium text-warn">{oddOnes(entries)}</strong> : null}</p> : null}
            <p id="progress" role="status" aria-live="polite" className={`m-0 empty:hidden ${end === "done" ? "rounded-lg bg-ok-bg px-3 py-2 font-medium text-ok" : end !== "open" ? "rounded-lg bg-warn-bg px-3 py-2 text-warn" : "text-muted-foreground"}`}>{progress}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:[&>*]:grow">
            {missing && !busy && end === "open" ? <button type="button" className={quiet} onClick={firstEmpty}>Go to the next empty box</button> : null}
            {signedOut ? <a className={quiet} href="/sign-in" target="_blank" rel="noopener noreferrer">Sign in, in a new tab</a> : null}
            {end === "not_loaded" ? <button type="button" className={quiet} onClick={() => { setTitle(SAYS.loading); setProgress(""); void ask(); }}>Try again</button> : null}
            {end === "done" || end === "refused" ? <a className={quiet} href="/">Go to the home page</a> : null}
            {next && end === "done" ? <a id="next" className={`${strong} bg-primary text-primary-foreground hover:bg-primary/90`} href={approvalUrl("", next, "approve")}>{others === 1 ? "Go on to the other entry" : `Go on to the other ${others} entries`}</a> : null}
            {other && !(body.decision === "approve" && entries.length === 1 && entries[0]!.lane === "batch") && end === "open" && entries.length && !busy ? <a id="other" className={quiet} href={approvalUrl("", body.link ?? "", other.to)}>{other.to === "approve" ? "Back to approving" : entries.length === 1 ? "Reject this entry" : `Reject all ${entries.length} entries`}</a> : null}
            <button id="go" type="button" className={`${strong} ${tone} ${end === "done" ? "!hidden" : ""}`} disabled={busy || !ready || end !== "open"} aria-describedby={ready ? undefined : "missing"} onClick={press}>{words?.button ?? "Confirm with your passkey"}</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><ApprovePage /></StrictMode>);

// Assumed by Claude:
// - The page follows the device's light or dark setting (web/screens/approve/index.html), as the firm's other pages do.
// - A batch takes one passkey press, with every entry and what is unusual shown above it (the founder's choice, 25 December 2026).
// - A wrong entry is rejected through the link the reviewer already has: the server has always taken either decision for it.
// - Rejecting one entry needs a reason, up to 500 characters; rejecting a whole batch still asks for none.
