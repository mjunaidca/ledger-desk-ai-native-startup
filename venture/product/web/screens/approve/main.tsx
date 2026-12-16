// Step 22: the page behind the signed approval links (step 20), drawn with the same entry card as the month screen in
// the chat, so a reviewer who opens a link sees the entries they saw there. The only place anyone approves, rejects or
// signs: each press needs the person's passkey, and the server checks everything again (src/approval/page.ts).
// Words from the month are shown as text only.
import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import { afterRefusal, bodyFrom, decisionWords, SAYS } from "../../../src/approval/press-flow";
import type { EntryItem } from "../../../src/needs/view";
import { EntryCard } from "../shared/EntryCard";
import { type ChallengeOptions, passkeyRequest, touchOf } from "./passkey";

const mode: "approve" | "resume" = location.pathname.startsWith("/resume") ? "resume" : "approve";
const body = bodyFrom(mode, new URLSearchParams(location.search));
/** On a link page, the decision this passkey confirms, said in the heading and on the button. */
const words = mode === "approve" ? decisionWords(body.decision ?? null) : { heading: "", button: "Confirm with your passkey" };
const strong = "inline-flex min-h-11 items-center rounded-lg bg-zinc-900 px-4 text-sm font-semibold text-white disabled:opacity-50";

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
  const [client, setClient] = useState("");
  const [progress, setProgress] = useState("");
  const [busy, setBusy] = useState(true);
  const options = useRef<ChallengeOptions | null>(null);

  const ask = async () => {
    setBusy(true);
    try {
      const out = await send("begin", {});
      options.current = out.options;
      // The decision leads the heading, in place of the link's own verb: a reject link reads "Reject the month's entries…".
      const t = String(out.what.title);
      setTitle(!words?.heading ? t : /^(Approve|Sign) /.test(t) ? t.replace(/^(Approve|Sign) /, `${words.heading} `) : `${words.heading}: ${t}`);
      setLines(out.what.lines);
      setEntries(out.what.entries ?? []);
      setClient(String(out.what.clientId ?? ""));
      setBusy(false);
    } catch (e) {
      // Nothing to decide here: the title says so rather than "Loading" (seen live on staging, 15 December 2026).
      setTitle("Nothing to decide on this page");
      setProgress((e as Error).message);
    }
  };
  useEffect(() => {
    if (!words) { setTitle("Nothing to decide on this page"); setProgress("This link does not say what to decide. Nothing was changed."); return; }
    void ask();
  }, []);

  const press = async () => {
    if (!options.current) return;
    setBusy(true);
    setProgress(SAYS.waiting);
    try {
      const cred = (await navigator.credentials.get(passkeyRequest(options.current))) as PublicKeyCredential;
      setProgress(SAYS.sending);
      await send("finish", { touch: touchOf(cred) });
      options.current = null;
      setProgress(SAYS.done);
    } catch (e) {
      options.current = null;
      const err = e as Partial<Refused>;
      if (afterRefusal(err.status) === "stop") { setProgress(err.message ?? "Refused."); return; }
      setProgress(`${err.message ?? "It did not work."}${SAYS.again}`);
      await ask();
    }
  };

  // With entries as cards, their text lines are not repeated; what is not an entry is kept.
  const shown = entries.length ? lines.filter((l) => !entries.some((e) => l.startsWith(`${e.id}, `))) : lines;
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-3 p-4 font-sans text-base text-zinc-900">
      <span className="text-xs tracking-wide text-zinc-600">LEDGER DESK</span>
      <h1 className="m-0 text-xl font-semibold">{title}</h1>
      <ul className="m-0 flex flex-col gap-1 pl-5">{shown.map((l) => <li key={l}>{l}</li>)}</ul>
      <section aria-label="Entries" className="flex flex-col gap-2">{entries.map((e) => <EntryCard key={e.id} e={e} documentHref={(sha256) => `/approve/document?${new URLSearchParams({ client, sha256 })}`} />)}</section>
      <p id="progress" role="status" aria-live="polite" className="m-0 min-h-6 text-zinc-700">{progress}</p>
      <div><button id="go" type="button" className={strong} disabled={busy} onClick={press}>{words?.button ?? "Confirm with your passkey"}</button></div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><ApprovePage /></StrictMode>);

// Assumed by Claude:
// - The page follows a light theme of its own: it is our website, not inside an AI app, so there is no host theme to follow.
