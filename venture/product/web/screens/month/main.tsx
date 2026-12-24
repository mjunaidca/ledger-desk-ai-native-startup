// Step 22: the month screen (his pick B, 15 December 2026). One screen, opened by what_needs_me, that lands on the
// view holding the person's next decision (src/needs/view.ts decides which). A strip on top counts every open item,
// and each count opens its view, so the screen decides where you land, never what you can reach.
// Every button is a call to our own server, checked again there as the signed-in person, or a link to our own page.
// Nothing approves, posts or signs here. Words from a document are shown as text nodes only, never as HTML.
import { useApp, useHostStyles } from "@modelcontextprotocol/ext-apps/react";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../shared/in-chat.css";
import { hasRole } from "../../../src/auth/roles";
import { answerWay, notesFor, type MonthView } from "../../../src/needs/view";
import { EntryCard } from "../shared/EntryCard";
import { leftOf } from "../../../src/dashboard/view";
import { ItemRows, StatusRows } from "../shared/Parts";

type View = MonthView["land"];
type Question = MonthView["questions"][number];
type Month = MonthView;
interface Shown { signed_in_as?: string; your_role?: string; status: "ok" | "refused"; returned: string; links: Array<{ say: string; url: string }>; month?: Month }
const isShown = (x: unknown): x is Shown => typeof x === "object" && x !== null && typeof (x as Shown).returned === "string";

const card = "rounded-xl border border-[var(--color-border-primary,var(--border))] p-4";
const strong = "inline-flex min-h-11 items-center rounded-lg bg-[var(--color-text-primary,var(--foreground))] px-4 text-sm font-semibold text-[var(--color-background-primary,var(--background))] disabled:opacity-50";
const quiet = "inline-flex min-h-11 items-center rounded-lg border border-[var(--color-border-primary,var(--border))] px-4 text-sm font-medium disabled:opacity-50";
const muted = "text-[var(--color-text-secondary,var(--quiet-text))]";
const chip = (tone: "warn") => `inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${tone === "warn" ? "bg-amber-100 text-amber-900" : ""}`;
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
    onAppCreated: (a) => { a.ontoolresult = (p) => { const s = isShown(p.structuredContent) ? p.structuredContent : null; setShown(s); setView(null); setMarks(s?.month?.marks ?? {}); }; },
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

  if (error) return <p className="p-4 text-sm">The screen could not connect to Ledger Desk: {error.message}</p>;
  if (!shown) return <p className={`p-4 text-sm ${muted}`}>Asking Ledger Desk…</p>;
  if (!m) return <p className="p-4 text-sm" role="alert">{shown.returned}</p>;
  const tasks = m.counts.questions + m.counts.untouched;
  const strip: Array<{ to: View; label: string; n: number }> = [
    { to: "tasks", label: tasks === 1 ? "thing to answer" : "things to answer", n: tasks },
    { to: "review", label: m.counts.waiting === 1 ? "entry waits" : "entries wait", n: m.counts.waiting },
    { to: "progress", label: m.counts.breaks === 1 ? "balance apart" : "balances apart", n: m.counts.breaks },
  ];
  const marked = m.entries.filter((e) => marks[e.id]).length;

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-3 p-4 font-sans text-sm" style={{ color: "var(--color-text-primary, inherit)" }}>
      <header className="flex flex-col gap-1">
        <span className={`text-xs tracking-wide ${muted}`}>{m.clientId.toUpperCase()} · {monthName(m.month).toUpperCase()}</span>
        {shown.signed_in_as ? <span className={`text-xs ${muted}`}>{shown.signed_in_as}{shown.your_role ? ` ${shown.your_role}` : ""}</span> : null}
        <h1 className="m-0 text-lg font-semibold">{at === "tasks" ? "What needs you" : at === "review" ? "Review before you approve" : `The month is ${m.stage}`}</h1>
      </header>
      <nav aria-label="Parts of the month" className="flex flex-wrap gap-2">
        {strip.map((s) => (
          <button key={s.to} type="button" aria-pressed={at === s.to} onClick={() => setView(s.to)} className={`${quiet} ${at === s.to ? "border-[var(--color-text-primary,var(--foreground))]" : ""}`}>
            <span className="mr-1 font-semibold">{s.n}</span> {s.label}
          </button>
        ))}
      </nav>
      {said ? <p role="status" className="m-0">{said}</p> : null}
      <ul aria-label="What this view says" className="m-0 flex list-none flex-col gap-1 p-0">
        {notesFor(at, m).map((t, i, all) => (
          <li key={t} className={i === all.length - 1 ? `text-xs ${muted}` : t.includes("not known yet") ? `${card} bg-amber-50 text-amber-900` : "m-0"} role={t.includes("not known yet") ? "alert" : undefined}>{t}</li>
        ))}
      </ul>
      <div><button type="button" className={quiet} disabled={busy === "refresh"} onClick={async () => { setBusy("refresh"); try { await refresh(); } catch { setSaid("Ledger Desk could not be reached. What you see is from before."); } finally { setBusy(null); } }}>Look again</button></div>

      {at === "tasks" ? (
        <section className="flex flex-col gap-2" aria-label="What needs you">
          {m.questions.map((q) => (
            <article key={q.id} className={`${card} flex flex-col gap-2`}>
              <div className="flex items-start justify-between gap-3"><h2 className="m-0 text-base font-semibold leading-snug">{q.ask}</h2><span className={chip("warn")}>Needs you</span></div>
              <p className={`m-0 leading-relaxed ${muted}`}>Read from the document: {q.seen}</p>
              {q.suggestion ? <p className="m-0 rounded-lg bg-zinc-100 p-3 leading-relaxed text-zinc-900"><strong>Suggested:</strong> {q.suggestion}</p> : null}
              {answerWay(q, Boolean(app?.getHostCapabilities()?.message)) === "chat" ? (
                // One way to answer (step 24): in the chat. A line in a holding account always needs it: an account and its document.
                <div><button type="button" className={quiet} onClick={() => app?.sendMessage({ role: "user", content: [{ type: "text", text: q.id.startsWith("line:") ? `Help me answer ${q.id} for ${m.clientId} in ${m.month}: which account it belongs in, and its document.` : `Help me answer ${q.id} for ${m.clientId} in ${m.month}.` }] })}>Answer it in the chat</button></div>
              ) : (
              <div className="flex flex-wrap items-end gap-2">
                {q.suggestion ? <button type="button" className={strong} disabled={busy === q.id} onClick={() => answer(q, `Yes: ${q.suggestion}`)}>Use the suggestion</button> : null}
                <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs">
                  <span className={muted}>Or answer in your words</span>
                  <input className="min-h-11 rounded-lg border border-[var(--color-border-primary,var(--border))] bg-transparent px-3 text-sm" value={other[q.id] ?? ""} onChange={(e) => setOther({ ...other, [q.id]: e.target.value })} maxLength={1000} />
                </label>
                <button type="button" className={quiet} disabled={busy === q.id || !(other[q.id] ?? "").trim()} onClick={() => answer(q, other[q.id] ?? "")}>Save my answer</button>
              </div>
              )}
            </article>
          ))}
          {m.untouched.map((d) => (
            <article key={d.sha256} className={`${card} flex flex-wrap items-center justify-between gap-3`}>
              <span>{d.name} <span className={muted}>· arrived, not looked at</span></span>
              {/* Neutral words (founder, 19 December 2026): the same screen runs in Claude, ChatGPT and others. */}
              <button type="button" className={quiet} onClick={() => lookAt(d)}>Draft it in the chat</button>
            </article>
          ))}
        </section>
      ) : null}

      {at === "review" ? (
        <section className="flex flex-col gap-2" aria-label="Review">
          <div className="flex justify-between text-xs"><span className={muted}>{marked} of {m.entries.length} checked{hasRole(m.roles, "reviewer") ? " · your marks are kept for you, so you can finish later" : " · marks stay on this screen"}</span></div>
          {[...m.entries].sort((a, b) => Number(b.lane === "exception") - Number(a.lane === "exception")).map((e) => (
            <EntryCard key={e.id} e={e} tone={marks[e.id]}>
              <div className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={marks[e.id] === "ok"} className={marks[e.id] === "ok" ? strong : quiet} onClick={() => mark(e.id, "ok")}>Looks right</button>
                <button type="button" aria-pressed={marks[e.id] === "q"} className={quiet} onClick={() => mark(e.id, "q")}>Question it</button>
              </div>
            </EntryCard>
          ))}
          {m.counts.toSign ? <p className={`${card} m-0`}><strong>{m.counts.toSign} balances</strong> agree and wait for the reviewer's signature.</p> : null}
          <footer className="flex flex-wrap items-center gap-3 pt-2">
            {shown.links.length ? shown.links.map((l) => <button key={l.url} type="button" className={strong} onClick={() => app?.openLink({ url: l.url })}>{l.say.startsWith("The proved") ? "Open the signing page ↗" : "Open the approval page ↗"}</button>)
              : null}
          </footer>
        </section>
      ) : null}

      {at === "progress" ? (
        <section className="flex flex-col gap-2" aria-label="Where the month stands">
          {/* Step 38: drawn with the dashboard's own parts, so one month looks the same here and on the board. */}
          <StatusRows rows={[{ clientId: m.clientId, stage: m.stage, next: null, counts: m.counts, left: leftOf(m.counts), job: null, problem: null }]} />
          <ItemRows showClient={false} items={m.breaks.map((b) => ({ clientId: m.clientId, kind: "apart" as const, text: `${b.recon}, account ${b.account}. ${b.note} Ledger Desk never posts a balancing amount.`, amount: b.difference ? `${b.difference} apart` : null }))} />
        </section>
      ) : null}
      <p className={`m-0 text-xs ${muted}`}>Nothing is approved, posted or signed on this screen.</p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><MonthScreen /></StrictMode>);

// Assumed by Claude:
// - Only a reviewer's marks are kept; anyone else's stay on the screen, because only a reviewer reviews.
// - "Use the suggestion" sends "Yes: <suggestion>" as the person's answer, the words of the button they pressed.
