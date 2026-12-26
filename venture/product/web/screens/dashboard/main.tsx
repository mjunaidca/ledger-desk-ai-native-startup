// Step 38: the dashboard the AI laid out from approved parts. Everything shown came from the server's answer to this
// person; the screen decides nothing. "Open" calls what_needs_me for that client's month, which the server checks again;
// "Look again" makes the same call again, checked again. Words from a record are text nodes only, never HTML.
import { useApp, useHostStyles } from "@modelcontextprotocol/ext-apps/react";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../shared/in-chat.css";
import { countWords, type DashboardView, itemsOf, monthWords } from "../../../src/dashboard/view";
import { oneMessageEach, openLabel, sentSays } from "../firm/open";
import type { MonthView } from "../../../src/needs/view";
import { PartView } from "../shared/Parts";
import { ItemLines, ScanPart } from "./Board";
import { stageWords } from "../shared/words";

interface Shown { signed_in_as?: string; status: "ok" | "refused"; returned: string; dashboard?: DashboardView; month?: MonthView }
const isShown = (x: unknown): x is Shown => typeof x === "object" && x !== null && typeof (x as Shown).returned === "string";
const quiet = "inline-flex min-h-11 max-w-full items-center rounded-lg border border-[var(--color-border-primary,var(--border))] px-4 text-left text-sm font-medium aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2";
const strong = "inline-flex min-h-11 max-w-full items-center rounded-lg bg-[var(--color-text-primary,var(--foreground))] px-4 text-left text-sm font-semibold text-[var(--color-background-primary,var(--background))] aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2";
const muted = "text-[var(--color-text-secondary,var(--quiet-text))]";
const clock = (iso: string) => `${iso.slice(11, 16)} UTC on ${iso.slice(0, 10)}`;

function Dashboard() {
  const [shown, setShown] = useState<Shown | null>(null);
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState<ReadonlySet<string>>(() => new Set());
  /** The months opened on this screen, by the row they were opened from. */
  const [opened, setOpened] = useState<Record<string, MonthView>>({});
  const [send] = useState(() => oneMessageEach(setWaiting));
  /** The AI's own choice of parts, so Look again asks for the same screen. Null: the app did not pass it on. */
  const [asked, setAsked] = useState<Record<string, unknown> | null>(null);
  const { app, error } = useApp({
    appInfo: { name: "ledger-desk-dashboard", version: "0.38.0" },
    capabilities: {},
    onAppCreated: (a) => {
      a.ontoolinput = (p) => { setAsked(p.arguments ?? null); };
      a.ontoolresult = (p) => {
        const s: Shown = isShown(p.structuredContent) ? p.structuredContent : { status: "refused", returned: "Ledger Desk's answer could not be read. Ask again in the chat." };
        setShown(s);
        // A screen reader hears that the wait is over, and what came. A refusal is an alert already.
        setSaid(s.dashboard ? `Ready: ${s.dashboard.parts.map((x) => x.heading).join("; ")}.` : "");
      };
    },
  });
  useHostStyles(app, app?.getHostContext());

  const again = async () => {
    if (!app || busy || !asked) return;
    setBusy(true);
    setSaid("Asking Ledger Desk again…");
    try {
      const r = await app.callServerTool({ name: "show_dashboard", arguments: asked });
      if (isShown(r.structuredContent) && r.structuredContent.dashboard) { setShown(r.structuredContent); setOpened({}); setSaid(`Read again at ${clock(r.structuredContent.dashboard.asOf)}.`); }
      // Refused: the person may have lost a client since, so what was on the screen goes too.
      else if (isShown(r.structuredContent) && r.structuredContent.status === "refused") { setShown(r.structuredContent); setOpened({}); setSaid(""); }
      else setSaid("Ledger Desk's answer could not be read. What you see is from before.");
    } catch {
      setSaid("Ledger Desk could not be reached. What you see is from before.");
    } finally { setBusy(false); }
  };
  /** Opens a row: the server is asked for that client's month, and checks the person and the client again. */
  const look = async (row: string, clientId: string, month: string) => {
    if (!app) return;
    if (opened[row]) { setOpened(({ [row]: _gone, ...rest }) => rest); setSaid(`Closed ${clientId}.`); return; }
    let answer: unknown;
    const r = await send({ clientId, month }, async () => { const x = await app.callServerTool({ name: "what_needs_me", arguments: { clientId, month } }); answer = x.structuredContent; return {}; });
    if (r === "already waiting") return;
    if (r !== "sent" || !isShown(answer)) return setSaid(`${clientId} could not be opened: Ledger Desk could not be reached.`);
    const m = answer.month;
    if (!m) return setSaid(`${clientId} was not opened. ${answer.returned}`);
    setOpened((o) => ({ ...o, [row]: m }));
    setSaid(`${clientId} is open below its button.`);
  };
  const open = async (clientId: string, month: string) => {
    if (!app) return;
    const c = { clientId, month };
    const r = await send(c, () => app.sendMessage({ role: "user", content: [{ type: "text", text: `Show what needs me in ${clientId} for ${month}.` }] }));
    if (r !== "already waiting") setSaid(sentSays(c, r) ?? `Asked the chat to open ${clientId} for ${monthWords(month)}.`);
  };
  const canSend = Boolean(app?.getHostCapabilities()?.message);
  const canAsk = Boolean(app?.getHostCapabilities()?.serverTools);
  // aria-disabled, not disabled: a button that is switched off drops the keyboard's place on the page.
  const words = (clientId: string, month: string) => <p className={`m-0 text-xs ${muted}`}>To work on it, ask the chat what needs you in {clientId} for {monthWords(month)}.</p>;
  const inChat = (clientId: string, month: string) => canSend
    ? <div><button type="button" className={strong} aria-disabled={waiting.has(clientId)} onClick={() => open(clientId, month)}>Work on {clientId} for {monthWords(month)} in the chat</button></div>
    : words(clientId, month);
  /** The first word is seen, since the client's name stands beside the button; a screen reader hears all of it. */
  const short = (label: string) => { const at = label.indexOf(" "); return <span>{label.slice(0, at)}<span className="sr-only">{label.slice(at)}</span></span>; };
  /** `first`: the first client with something open. Its button is the filled one, until its month is open. */
  const doing = (part: number) => (clientId: string, month: string, first = false) => {
    if (!canAsk) return { press: null, below: inChat(clientId, month) };
    const row = `${part} ${clientId} ${month}`;
    const m = opened[row];
    const label = m ? `Close ${clientId} for ${monthWords(month)}` : openLabel({ clientId, month }, waiting.has(clientId));
    return {
      press: <button type="button" className={`${first && !m ? strong : quiet} relative shrink-0`} aria-expanded={Boolean(m)} aria-disabled={waiting.has(clientId)} onClick={() => look(row, clientId, month)}>{short(label)}</button>,
      below: m ? (
        <div role="group" aria-label={`${clientId} for ${monthWords(month)}`} className="flex flex-col gap-2 border-l-2 border-[var(--color-border-primary,var(--border))] pl-3">
          <p className="m-0">{stageWords(m.stage)}. {countWords(m.counts).length ? `Left: ${countWords(m.counts).join(", ")}.` : "Nothing waits for a person."}{m.totalsOnly ? " You may see how many items are open, not what they say." : ""}</p>
          {m.totalsOnly ? null : <ItemLines items={itemsOf(m)} />}
          {inChat(clientId, month)}
        </div>
      ) : null,
    };
  };
  const beside = (part: number) => (clientId: string, month: string) => { const d = doing(part)(clientId, month); return <div className="flex flex-col gap-2"><div>{d.press}</div>{d.below}</div>; };

  if (error) return <p className="p-4 text-sm" role="alert">The screen could not connect to Ledger Desk: {error.message}</p>;
  const d = shown?.dashboard;
  return (
    <main className="[overflow-wrap:anywhere] mx-auto flex max-w-2xl flex-col gap-5 p-4 font-sans text-sm" style={{ color: "var(--color-text-primary, inherit)" }}>
      <h1 className="m-0 flex flex-col gap-1 text-xs font-normal"><span className={`tracking-wide ${muted}`}>LEDGER DESK</span>{shown?.signed_in_as ? <span className={muted}>{shown.signed_in_as}</span> : null}</h1>
      {!shown ? <p className={`m-0 ${muted}`}>Asking Ledger Desk…</p> : null}
      {shown && !d ? <p className="m-0 rounded-lg bg-warn-bg p-3 text-warn" role="alert">{shown.returned}</p> : null}
      {d?.parts.map((p, i) => p.part === "status_board" || p.part === "action_list"
        ? <ScanPart key={i} id={`part-${i}`} part={p} act={doing(i)} />
        : <PartView key={i} id={`part-${i}`} part={p} beside={beside(i)} />)}
      {d && !d.parts.length ? <p className={`m-0 ${muted}`}>There is nothing to show for this question. Ask the chat for a month or a client.</p> : null}
      <p role="status" className="m-0">{said}</p>
      {d ? (
        <footer className="flex flex-wrap items-center justify-between gap-2">
          <span className={`text-xs ${muted}`}>As Ledger Desk read it at {clock(d.asOf)}. Nothing is approved, posted or signed on this screen.</span>
          {asked ? <button type="button" className={quiet} aria-disabled={busy} onClick={again}>{busy ? "Looking again…" : "Look again"}</button> : null}
        </footer>
      ) : null}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Dashboard /></StrictMode>);

// Assumed by Claude:
// - Where an app does not tell the screen which parts were asked for, there is no "Look again" button.
// - An app that lets a screen call no tools gets the chat button instead of Open; one that takes no messages either gets the words to ask.
// - On the board the button shows "Open" alone, because the client's name is in the same row. The firm screen keeps the
//   client and the month on its button, as the founder asked on 19 December 2026.
