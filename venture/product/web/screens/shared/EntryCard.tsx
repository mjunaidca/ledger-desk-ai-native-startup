// One entry, as the month screen in the chat and the approval page both show it (step 22: one screen, two faces).
// Every value is shown as text. The amount was added in code on the server.
import type { ReactNode } from "react";
import type { EntryItem } from "../../../src/needs/view";

/** Commas between thousands, for reading only: the digits are the server's, and nothing is added or rounded here. */
export const grouped = (amount: string) => (amount.includes(",") ? amount : amount.replace(/^(-?\d+)/, (whole) => whole.replace(/\B(?=(\d{3})+$)/g, ",")));

const chip = (tone: "warn" | "plain") => `inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${tone === "warn" ? "bg-warn-bg text-warn" : "border border-[var(--color-border-primary,var(--border))] bg-transparent"}`;

export function EntryCard({ e, tone, children, documentHref }: { e: EntryItem; /** Where a document opens; the approval page gives it. */ documentHref?: (sha256: string) => string; tone?: "ok" | "q"; children?: ReactNode }) {
  return (
    <article className={`flex flex-col gap-2 rounded-xl border border-[var(--color-border-primary,var(--border))] p-4 ${tone === "ok" ? "bg-emerald-500/10" : tone === "q" ? "bg-amber-500/10" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <h2 className="m-0 text-base font-semibold leading-snug">{e.vendor ?? e.memo} <span className="whitespace-nowrap text-xs font-normal text-[var(--color-text-secondary,var(--quiet-text))]">· {e.date}</span></h2>
        <span className="whitespace-nowrap font-semibold tabular-nums">{grouped(e.amount)} {e.currency}</span>
      </div>
      <div className="flex flex-wrap gap-1">
        <span className={chip(e.lane === "exception" ? "warn" : "plain")}>{e.lane === "exception" ? "Its own approval" : "In the batch"}</span>
        {e.reasons.map((r) => <span key={r} className={chip("warn")}>{r}</span>)}
        <span className={chip("plain")}>Rule {e.rule}</span>
        <span className={chip("plain")}>{e.id}</span>
      </div>
      {e.vendor && e.memo !== e.vendor ? <p className="m-0 text-sm text-[var(--color-text-secondary,var(--quiet-text))]">{e.memo}</p> : null}
      {/* Every account line the reviewer approves (Codex review, 15 December 2026): the total alone hides which accounts move. */}
      <table className="w-full border-collapse text-sm tabular-nums">
        <thead><tr className="text-left text-xs text-[var(--color-text-secondary,var(--quiet-text))]"><th className="font-normal">Account</th><th className="w-28 text-right font-normal">Debit</th><th className="w-28 text-right font-normal">Credit</th></tr></thead>
        <tbody>
          {e.lines.map((l, i) => (
            <tr key={`${l.account}-${i}`}>
              <td>{l.account}{l.name ? ` ${l.name}` : ""}</td>
              <td className="text-right">{l.amount.startsWith("-") ? "" : grouped(l.amount)}</td>
              <td className="text-right">{l.amount.startsWith("-") ? grouped(l.amount.slice(1)) : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* The document itself, so the reviewer compares it with the entry (step 24, F-20): everything above is the AI's reading of it. */}
      {e.documents && documentHref ? (e.documents.length === 0 ? <p className="m-0 rounded-lg bg-warn-bg p-2 text-warn">No document is kept with this entry. Ask for one before you approve it.</p> : (
        <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
          {e.documents.map((d) => <li key={d.sha256}><a className="underline" href={documentHref(d.sha256)} target="_blank" rel="noopener noreferrer">Open the document: {d.name}</a>, {d.from ? `sent by ${d.from}` : "sender not recorded"}. Compare the vendor, date and amount.</li>)}
        </ul>
      )) : null}
      {e.duplicateOf ? <p className="m-0 rounded-lg bg-warn-bg p-2 text-warn">This may already be recorded ({e.duplicateOf}). Approve it only if it is another cost.</p> : null}
      {children}
    </article>
  );
}

// Assumed by Claude:
// - A comma between thousands and a point before cents, as US books are read; the currency is shown beside the amount.
