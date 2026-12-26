// Step 22: the month screen (his pick B, 15 December 2026). One screen, opened by what_needs_me, that lands on the
// view holding the person's next decision (src/needs/view.ts decides which). A strip on top counts every open item,
// and each count opens its view, so the screen decides where you land, never what you can reach.
// Every button is a call to our own server, checked again there as the signed-in person, or a link to our own page.
// Nothing approves, posts or signs here. Words from a document are shown as text nodes only, never as HTML.
import { useApp, useHostStyles } from "@modelcontextprotocol/ext-apps/react";
import { type KeyboardEvent, StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../shared/in-chat.css";
import { hasRole } from "../../../src/auth/roles";
import { answerWay, notesFor, type MonthView } from "../../../src/needs/view";
import { EntryCard } from "../shared/EntryCard";
import { leftOf } from "../../../src/dashboard/view";
import { ClientRows, ItemLines } from "../dashboard/Board";
import { stageWords } from "../shared/words";

type View = MonthView["land"];
type Question = MonthView["questions"][number];
type Month = MonthView;
interface Shown { signed_in_as?: string; your_role?: string; status: "ok" | "refused"; returned: string; links: Array<{ say: string; url: string }>; month?: Month }
const isShown = (x: unknown): x is Shown => typeof x === "object" && x !== null && typeof (x as Shown).returned === "string";

const card = "rounded-xl border border-[var(--color-border-primary,var(--border))] p-4";
const strong = "inline-flex min-h-11 items-center rounded-lg bg-[var(--color-text-primary,var(--foreground))] px-4 text-sm font-semibold text-[var(--color-background-primary,var(--background))] disabled:opacity-50";
const quiet = "inline-flex min-h-11 items-center rounded-lg border border-[var(--color-border-primary,var(--border))] px-4 text-sm font-medium disabled:opacity-50";
const muted = "text-[var(--color-text-secondary,var(--quiet-text))]";
/** A pressed mark: its own colour and a tick, so it does not look like the main press of the page. */
const MARKED = { ok: "border-current bg-ok-bg text-ok", q: "border-current bg-warn-bg text-warn" };
/** One press or one key on an entry. The keys work only while the focus is inside that entry, so none fires by accident. */
const KEYS: Record<string, "ok" | "q" | "next"> = { l: "ok", q: "q", n: "next" };
const Key = ({ k }: { k: string }) => <kbd aria-hidden="true" className="ml-2 hidden rounded border border-current px-1 font-sans text-xs font-normal [@media(hover:hover)]:inline">{k}</kbd>;
const monthName = (m: string) => { const [y, mo] = m.split("-").map(Number); return y && mo ? new Date(Date.UTC(y, mo - 1, 1)).toLocaleString("en", { month: "long", year: "numeric", timeZone: "UTC" }) : m; };

function MonthScreen() {
  const [shown, setShown] = useState<Shown | null>(null);
  const [view, setView] = useState<View | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [marks, setMarks] = useState<Record<string, "ok" | "q">>({});
  const [other, setOther] = useState<Record<string, string>>({});
  const { app, error } = useApp({
    appInfo: { name: "ledger-desk-month", version: "0.22.0" },
    capabilities: {},
    onAppCreated: (a) => { a.ontoolresult = (p) => { const s: Shown = isShown(p.structuredContent) ? p.structuredContent : { status: "refused", returned: "Ledger Desk's answer could not be read. Ask again in the chat.", links: [] }; setShown(s); setView(null); setMarks(s.month?.marks ?? {}); }; },
  });
  useHostStyles(app, app?.getHostContext());
  const m = shown?.month;
  const at = view ?? m?.land ?? "progress";

  const refresh = async () => {
    if (!app || !m) return;
    const r = await app.callServerTool({ name: "what_needs_me", arguments: { clientId: m.clientId, month: m.month } });
    if (isShown(r.structuredContent)) { setShown(r.structuredContent); if (r.structuredContent.month?.marks) setMarks(r.structuredContent.month.marks); }
  };
  /** The person's own answer, sent as they gave it. The server checks their role and assignment again. */
  const answer = async (q: Question, text: string) => {
    if (!app || !m || !text.trim()) return;
    setBusy(q.id);
    try {
      let r;
      try {
        r = await app.callServerTool({ name: "answer_question", arguments: { clientId: m.clientId, month: m.month, questionId: q.id, answer: text.trim(), moveTo: null, nothingToBook: false } });
      } catch {
        // No answer came back, so we cannot say it was not kept (Codex review, 15 December 2026).
        setSaid("Ledger Desk did not answer, so it is not known whether your answer was kept. Press Look again before answering again.");
        return;
      }
      setSaid(isShown(r.structuredContent) ? r.structuredContent.returned : "Ledger Desk's answer could not be read. Press Look again to see what was kept.");
      // The refresh is separate: if it fails, the answer above still stands.
      try { await refresh(); } catch { setSaid((s) => `${s ?? ""} What you see below is from before; press Look again.`); }
    } finally { setBusy(null); }
  };
  /** A mark is kept on our server for this person, so the review can be finished later; it approves nothing. */
  const mark = async (id: string, to: "ok" | "q") => {
    setMarks((was) => ({ ...was, [id]: to }));
    if (!app || !m || !hasRole(m.roles, "reviewer")) return;
    try {
      // Only this click's mark: the server merges it, so another screen's marks are never erased.
      const r = await app.callServerTool({ name: "save_review_marks", arguments: { clientId: m.clientId, month: m.month, marks: { [id]: to } } });
      if (r.isError) setSaid("Your mark shows here but was not kept. Nothing was approved.");
    } catch {
      setSaid("Your mark shows here; Ledger Desk did not answer, so it may not be kept. Nothing was approved.");
    }
  };
  const lookAt = (d: { name: string; sha256: string }) => app?.sendMessage({ role: "user", content: [{ type: "text", text: `Open the document ${d.name} (sha256 ${d.sha256}) for ${m?.clientId} in ${m?.month} and draft it.` }] });

  if (error) return <p className="p-4 text-sm" role="alert">The screen could not connect to Ledger Desk: {error.message}</p>;
  if (!shown) return <p className={`p-4 text-sm ${muted}`}>Asking Ledger Desk…</p>;
  if (!m) return <p className="m-4 rounded-lg bg-warn-bg p-3 text-sm text-warn" role="alert">{shown.returned}</p>;
  const tasks = m.counts.questions + m.counts.untouched;
  const strip: Array<{ to: View; label: string; n: number }> = [
    { to: "tasks", label: tasks === 1 ? "thing to answer" : "things to answer", n: tasks },
    { to: "review", label: m.counts.waiting === 1 ? "entry waits" : "entries wait", n: m.counts.waiting },
    { to: "progress", label: m.counts.breaks === 1 ? "balance apart" : "balances apart", n: m.counts.breaks },
  ];
  // What needs care on its own comes first; the order inside each group is the server's.
  const entries = [...m.entries].sort((a, b) => Number(b.lane === "exception") - Number(a.lane === "exception"));
  const marked = entries.filter((e) => marks[e.id]).length;
  /** The signing page is told from an approval page by the server's own sentence. Its address is pressed, never printed. */
  const signPage = shown.links.find((l) => l.say.startsWith("The proved"));
  const approvePages = shown.links.filter((l) => l !== signPage);
  const notes = notesFor(at, m);
  const seenAt = notes.at(-1);
  /** Left and right move between the three views, as well as Tab. */
  const alongStrip = (ev: KeyboardEvent<HTMLElement>) => {
    const step = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const all = [...ev.currentTarget.querySelectorAll("button")];
    all[(all.indexOf(document.activeElement as HTMLButtonElement) + step + all.length) % all.length]?.focus();
    ev.preventDefault();
  };
  const onEntry = (id: string) => (ev: KeyboardEvent<HTMLElement>) => {
    const does = KEYS[ev.key.toLowerCase()];
    if (!does || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    ev.preventDefault();
    if (does !== "next") return void mark(id, does);
    const next = ev.currentTarget.nextElementSibling;
    if (next instanceof HTMLElement) { next.focus(); next.scrollIntoView({ block: "nearest" }); }
  };

  return (
    <main className="[overflow-wrap:anywhere] mx-auto flex max-w-2xl flex-col gap-3 p-4 font-sans text-sm" style={{ color: "var(--color-text-primary, inherit)" }}>
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className={muted}><strong className="text-[var(--color-text-primary,var(--foreground))]">{m.clientId}</strong> · {monthName(m.month)}</span>
          <h1 className="m-0 text-lg font-semibold leading-snug">{at === "tasks" ? "What needs you" : at === "review" ? "Review before you approve" : `The month is ${stageWords(m.stage)}`}</h1>
        </div>
        <button type="button" className={`${quiet} shrink-0`} disabled={busy === "refresh"} onClick={async () => { setBusy("refresh"); try { await refresh(); } catch { setSaid("Ledger Desk could not be reached. What you see is from before."); } finally { setBusy(null); } }}>{busy === "refresh" ? "Looking again…" : "Look again"}</button>
      </header>
      <nav aria-label="Parts of the month" className="grid grid-cols-3 gap-2" onKeyDown={alongStrip}>
        {strip.map((s) => (
          <button key={s.to} type="button" aria-pressed={at === s.to} onClick={() => setView(s.to)} className={`${quiet} flex-col items-start justify-center px-3 py-2 text-left leading-tight ${at === s.to ? "border-[var(--color-text-primary,var(--foreground))] shadow-[inset_0_-3px_0_var(--color-text-primary,var(--foreground))]" : s.n ? "" : muted}`}>
            <span className="text-xl font-semibold tabular-nums">{s.n}</span> {s.label}
          </button>
        ))}
      </nav>
      {signPage || m.counts.toSign ? (
        // On every view (founder's look on staging, 26 December 2026): it was said only under the entries, so a reviewer
        // who landed on a question never learned that the month waited for their signature.
        <section aria-label="Waiting for a signature" className={`${card} flex flex-wrap items-center justify-between gap-3`}>
          <span className="min-w-0">
            <strong>{signPage ? "This month waits for your signature." : "This month waits for the reviewer's signature."}</strong>
            {m.counts.toSign ? ` ${m.counts.toSign} ${m.counts.toSign === 1 ? "balance agrees" : "balances agree"}.` : ""}
            {m.counts.breaks ? ` ${m.counts.breaks} ${m.counts.breaks === 1 ? "is" : "are"} still apart and ${m.counts.breaks === 1 ? "is" : "are"} not signed.` : ""}
          </span>
          {signPage ? <button type="button" className={quiet} onClick={() => app?.openLink({ url: signPage.url })}>Open the signing page ↗</button> : null}
        </section>
      ) : null}
      <p role="status" className="m-0 empty:hidden">{said}</p>
      {notes.length > 1 ? (
        <ul aria-label="What this view says" className="m-0 flex list-none flex-col gap-1 p-0">
          {notes.slice(0, -1).map((t) => (
            <li key={t} className={t.includes("not known yet") ? "rounded-lg bg-warn-bg p-3 text-warn" : `leading-relaxed ${muted}`} role={t.includes("not known yet") ? "alert" : undefined}>{t}</li>
          ))}
        </ul>
      ) : null}

      {at === "tasks" ? (
        <section className="flex flex-col gap-2" aria-label="What needs you">
          {m.questions.map((q, i) => (
            <article key={q.id} className={`${card} flex flex-col gap-2`}>
              <h2 className="m-0 text-base font-semibold leading-snug">{q.ask}</h2>
              <p className={`m-0 leading-relaxed ${muted}`}>Read from the document: {q.seen}</p>
              {q.suggestion ? <p className="m-0 rounded-lg bg-info-bg p-3 leading-relaxed text-info"><strong>Suggested:</strong> {q.suggestion}</p> : null}
              {answerWay(q, Boolean(app?.getHostCapabilities()?.message)) === "chat" ? (
                // One way to answer (step 24): in the chat. A line in a holding account always needs it: an account and its document.
                <div><button type="button" className={i === 0 ? strong : quiet} onClick={() => app?.sendMessage({ role: "user", content: [{ type: "text", text: q.id.startsWith("line:") ? `Help me answer ${q.id} for ${m.clientId} in ${m.month}: which account it belongs in, and its document.` : `Help me answer ${q.id} for ${m.clientId} in ${m.month}.` }] })}>Answer it in the chat</button></div>
              ) : (
              <div className="flex flex-wrap items-end gap-2">
                {q.suggestion ? <button type="button" className={quiet} disabled={busy === q.id} onClick={() => answer(q, `Yes: ${q.suggestion}`)}>Use the suggestion</button> : null}
                <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs">
                  <span className={muted}>Or answer in your words</span>
                  <input className="min-h-11 rounded-lg border border-[var(--color-border-primary,var(--border))] bg-transparent px-3 text-sm" value={other[q.id] ?? ""} onChange={(e) => setOther({ ...other, [q.id]: e.target.value })} maxLength={1000} />
                </label>
                <button type="button" className={(other[q.id] ?? "").trim() ? strong : quiet} disabled={busy === q.id || !(other[q.id] ?? "").trim()} onClick={() => answer(q, other[q.id] ?? "")}>Save my answer</button>
              </div>
              )}
            </article>
          ))}
          {m.untouched.length ? (
            <ul aria-label="Documents that arrived" className="m-0 flex list-none flex-col divide-y divide-[var(--color-border-primary,var(--border))] rounded-xl border border-[var(--color-border-primary,var(--border))] p-0">
              {m.untouched.map((d) => (
                <li key={d.sha256} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5">
                  <span className="min-w-0"><strong className="font-medium">{d.name}</strong> <span className={`block text-xs ${muted}`}>Arrived, not looked at</span></span>
                  {/* Neutral words (founder, 19 December 2026): the same screen runs in Claude, ChatGPT and others. */}
                  <button type="button" className={quiet} onClick={() => lookAt(d)}>Draft it in the chat</button>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {at === "review" ? (
        <section className="flex flex-col gap-2" aria-label="Review">
          {entries.length ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3"><strong className="tabular-nums">{marked} of {entries.length} checked</strong><span className={`text-xs ${muted}`}>{hasRole(m.roles, "reviewer") ? "Your marks are kept for you, so you can finish later" : "Marks stay on this screen"}</span></div>
              {/* The bar repeats the words above for the eye only. */}
              <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-[var(--color-border-primary,var(--border))]"><div className="h-full rounded-full bg-[var(--color-text-primary,var(--foreground))]" style={{ width: `${(100 * marked) / entries.length}%` }} /></div>
            </div>
          ) : null}
          {entries.map((e, i) => (
            <div key={e.id} role="group" aria-label={`Entry ${i + 1} of ${entries.length}: ${e.vendor ?? e.memo}, ${e.amount} ${e.currency}`} aria-keyshortcuts="L Q N" tabIndex={0} onKeyDown={onEntry(e.id)} className="rounded-xl">
              <EntryCard e={e} tone={marks[e.id]}>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" aria-pressed={marks[e.id] === "ok"} className={`${quiet} ${marks[e.id] === "ok" ? MARKED.ok : ""}`} onClick={() => mark(e.id, "ok")}>{marks[e.id] === "ok" ? "✓ " : ""}Looks right{<Key k="L" />}</button>
                  <button type="button" aria-pressed={marks[e.id] === "q"} className={`${quiet} ${marks[e.id] === "q" ? MARKED.q : ""}`} onClick={() => mark(e.id, "q")}>{marks[e.id] === "q" ? "✓ " : ""}Question it{<Key k="Q" />}</button>
                  {i < entries.length - 1 ? <span className={`ml-auto hidden text-xs ${muted} [@media(hover:hover)]:inline`}>Next entry<Key k="N" /></span> : null}
                </div>
              </EntryCard>
            </div>
          ))}
          {/* After every entry, on purpose: the way on comes when the list has been read. */}
          {approvePages.length ? (
            <footer className={`${card} flex flex-wrap items-center justify-between gap-3`}>
              <span className={muted}>{marked < entries.length ? `${entries.length - marked} not checked yet. ` : ""}You approve on Ledger Desk's own page.</span>
              {approvePages.map((l, i) => <button key={l.url} type="button" className={i === 0 ? strong : quiet} onClick={() => app?.openLink({ url: l.url })}>Open the approval page ↗</button>)}
            </footer>
          ) : null}
        </section>
      ) : null}

      {at === "progress" ? (
        <section className="flex flex-col gap-2" aria-label="Where the month stands">
          {/* Step 38: drawn with the dashboard's own parts, so one month looks the same here and on the board. */}
          <ClientRows rows={[{ clientId: m.clientId, stage: m.stage, next: null, counts: m.counts, left: leftOf(m.counts), job: null, problem: null }]} />
          <ItemLines items={m.breaks.map((b) => ({ clientId: m.clientId, kind: "apart" as const, text: `${b.recon}, account ${b.account}. ${b.note} Ledger Desk never posts a balancing amount.`, amount: b.difference ? `${b.difference} apart` : null }))} />
        </section>
      ) : null}
      <p className={`m-0 text-xs ${muted}`}>{seenAt} Nothing is approved, posted or signed on this screen.{shown.signed_in_as ? ` ${shown.signed_in_as}${shown.your_role ? ` ${shown.your_role}` : ""}` : ""}</p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><MonthScreen /></StrictMode>);

// Assumed by Claude:
// - Only a reviewer's marks are kept; anyone else's stay on the screen, because only a reviewer reviews.
// - "Use the suggestion" sends "Yes: <suggestion>" as the person's answer, the words of the button they pressed.
// - L, Q and N were chosen for "Looks right", "Question it" and "Next". They work only inside an entry, and there is no
//   key for the approval page. A mark is a note for the reviewer, never an approval.
// - The link to the approval page stays under the last entry; it was not moved up, though that would save scrolling.
// - 26 December 2026: the line about the signature shows on all three views. "Your signature" is said only when this
//   answer carries a signing link, which the server gives only to someone who may sign; otherwise "the reviewer's".
// - Its button is the quiet kind, so a view keeps one main press (the answer, or the approval page).
