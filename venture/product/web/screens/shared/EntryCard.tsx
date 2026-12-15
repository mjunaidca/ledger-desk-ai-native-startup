// One entry, as the month screen in the chat and the approval page both show it (step 22: one screen, two faces).
// Every value is shown as text. The amount was added in code on the server.
import type { ReactNode } from "react";
import type { EntryItem } from "../../../src/needs/view";

const chip = (tone: "warn" | "plain") => `inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${tone === "warn" ? "bg-amber-100 text-amber-900" : "border border-[var(--color-border-primary,#d4d4d8)] bg-transparent"}`;

export function EntryCard({ e, tone, children }: { e: EntryItem; tone?: "ok" | "q"; children?: ReactNode }) {
  return (
    <article className={`flex flex-col gap-2 rounded-xl border border-[var(--color-border-primary,#e4e4e7)] p-4 ${tone === "ok" ? "bg-emerald-50" : tone === "q" ? "bg-amber-50" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <h2 className="m-0 text-base font-semibold leading-snug">{e.vendor ?? e.memo} <span className="text-xs font-normal text-[var(--color-text-secondary,#52525b)]">· {e.date}</span></h2>
        <span className="font-semibold tabular-nums">{e.amount} {e.currency}</span>
      </div>
      <div className="flex flex-wrap gap-1">
        <span className={chip(e.lane === "exception" ? "warn" : "plain")}>{e.lane === "exception" ? "Its own approval" : "In the batch"}</span>
        {e.reasons.map((r) => <span key={r} className={chip("warn")}>{r}</span>)}
        <span className={chip("plain")}>Rule {e.rule}</span>
        <span className={chip("plain")}>{e.id}</span>
      </div>
      {e.vendor && e.memo !== e.vendor ? <p className="m-0 text-sm text-[var(--color-text-secondary,#52525b)]">{e.memo}</p> : null}
      {/* Every account line the reviewer approves (Codex review, 15 December 2026): the total alone hides which accounts move. */}
      <table className="w-full border-collapse text-sm tabular-nums">
        <thead><tr className="text-left text-xs text-[var(--color-text-secondary,#52525b)]"><th className="font-normal">Account</th><th className="text-right font-normal">Debit</th><th className="text-right font-normal">Credit</th></tr></thead>
        <tbody>
          {e.lines.map((l, i) => (
            <tr key={`${l.account}-${i}`}>
              <td>{l.account}</td>
              <td className="text-right">{l.amount.startsWith("-") ? "" : l.amount}</td>
              <td className="text-right">{l.amount.startsWith("-") ? l.amount.slice(1) : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {e.duplicateOf ? <p className="m-0 text-amber-900">This may already be recorded ({e.duplicateOf}). Approve it only if it is another cost.</p> : null}
      {children}
    </article>
  );
}
