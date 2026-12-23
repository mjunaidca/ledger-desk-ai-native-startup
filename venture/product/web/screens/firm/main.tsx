// Step 22: the firm's front page, shown by my_clients and try_sample_client. It answers one question:
// where do I start? An owner or admin with no sample client sees "Try Ledger Desk with a sample client".
// Every button is a call to our server (checked again there as the signed-in person) or a message to the
// chat; the screen decides nothing. Data from a tool result is shown as text nodes only, never as HTML.
import { useApp, useHostStyles } from "@modelcontextprotocol/ext-apps/react";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../shared/in-chat.css";
import { monthName, oneMessageEach, openLabel, sentSays } from "./open";

interface Client { clientId: string; month: string; sample: boolean }
interface Shown {
  signed_in_as?: string;
  your_role?: string;
  status: "ok" | "refused";
  returned: string;
  next: string | null;
  firm?: { view: "clients"; clients: Client[]; offerSample: boolean };
}
const isShown = (x: unknown): x is Shown => typeof x === "object" && x !== null && typeof (x as Shown).returned === "string";

const card = "rounded-xl border border-[var(--color-border-primary,var(--border))] bg-[var(--color-background-primary,transparent)]";
const strong = "inline-flex min-h-11 items-center rounded-lg bg-[var(--color-text-primary,var(--foreground))] px-4 text-sm font-semibold text-[var(--color-background-primary,var(--background))] disabled:opacity-50";
const quiet = "inline-flex min-h-11 items-center rounded-lg border border-[var(--color-border-primary,var(--border))] px-4 text-sm font-medium disabled:opacity-50";
const muted = "text-[var(--color-text-secondary,var(--quiet-text))]";

function Firm() {
  const [shown, setShown] = useState<Shown | null>(null);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  /** The clients whose Open message waits for the chat's answer (founder, 19 December 2026: one press, one message). */
  const [waiting, setWaiting] = useState<ReadonlySet<string>>(() => new Set());
  const [send] = useState(() => oneMessageEach(setWaiting));
  const { app, error } = useApp({
    appInfo: { name: "ledger-desk-firm", version: "0.22.0" },
    capabilities: {},
    onAppCreated: (a) => {
      a.ontoolresult = (p) => setShown(isShown(p.structuredContent) ? p.structuredContent : null);
    },
  });
  useHostStyles(app, app?.getHostContext());

  const trySample = async () => {
    if (!app || busy) return;
    setBusy(true);
    try {
      const r = await app.callServerTool({ name: "try_sample_client", arguments: {} });
      const s = isShown(r.structuredContent) ? r.structuredContent : null;
      setSaid(s?.returned ?? "Ledger Desk's answer could not be read. Ask for your clients again to see whether the sample was added.");
      if (s?.firm) setShown(s);
    } catch {
      // No answer came back, so we cannot say nothing changed (Codex review, 15 December 2026). Trying again is safe:
      // the sample is added once per firm.
      setSaid("Ledger Desk did not answer, so it is not known whether the sample was added. Trying again is safe: it is added only once.");
    } finally {
      setBusy(false);
    }
  };
  const open = async (c: Client) => {
    if (!app) return;
    const r = await send(c, () => app.sendMessage({ role: "user", content: [{ type: "text", text: `Show what needs me in ${c.clientId} for ${c.month}.` }] }));
    if (r !== "already waiting") setSaid(sentSays(c, r));
  };

  if (error) return <p className="p-4 text-sm">The screen could not connect to Ledger Desk: {error.message}</p>;
  const firm = shown?.firm;
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-3 p-4 font-sans text-sm" style={{ color: "var(--color-text-primary, inherit)" }}>
      <header className="flex flex-col gap-1">
        <span className={`text-xs tracking-wide ${muted}`}>LEDGER DESK</span>
        {shown?.signed_in_as ? <span className={`text-xs ${muted}`}>{shown.signed_in_as}{shown.your_role ? ` ${shown.your_role}` : ""}</span> : null}
        <h1 className="m-0 text-lg font-semibold">{firm?.clients.length ? "Your clients" : "Where to start"}</h1>
      </header>
      {!shown ? <p className={muted}>Asking Ledger Desk…</p> : null}
      {shown?.status === "refused" ? <p role="alert">{shown.returned}</p> : null}

      {firm?.offerSample ? (
        <section className={`${card} flex flex-col gap-3 p-4`} aria-labelledby="try">
          <h2 id="try" className="m-0 text-base font-semibold">Try Ledger Desk with a sample client</h2>
          <p className={`m-0 leading-relaxed ${muted}`}>One made-up HVAC business, with made-up books for last month: a payment entered twice and a card statement that does not agree, so every part of the month has something to do. Nothing real is touched.</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={strong} onClick={trySample} disabled={busy}>{busy ? "Adding…" : "Add the sample client"}</button>
            <span className={`text-xs ${muted}`}>Only an owner or admin can add it. Pressing it twice adds one.</span>
          </div>
        </section>
      ) : null}
      {said ? <p role="status" className="m-0">{said}</p> : null}

      {firm?.clients.length ? (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {firm.clients.map((c) => (
            <li key={c.clientId} className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-semibold">{c.clientId}</span>
                <span className={`text-xs ${muted}`}>{monthName(c.month)}{c.sample ? " · made-up sample" : ""}</span>
              </div>
              <button type="button" className={c.sample ? strong : quiet} aria-busy={waiting.has(c.clientId)} disabled={waiting.has(c.clientId)} onClick={() => open(c)}>{openLabel(c, waiting.has(c.clientId))}</button>
            </li>
          ))}
        </ul>
      ) : firm && !firm.offerSample ? (
        <p className={`m-0 ${muted}`}>You have no client yet. Ask the firm's owner or an admin to assign you, or to add the sample client.</p>
      ) : null}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Firm /></StrictMode>);

// Assumed by Claude:
// - "Open" asks the chat to call what_needs_me (sendMessage), so the month opens in its own screen and the model sees it too.
// - The Open button names the client by its ID, the only name the firm view carries today.
// - The host's style variables are used where it gives them; the fallbacks are our own colours for its light or dark theme.
