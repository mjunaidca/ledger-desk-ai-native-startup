// The signing page in its parts (the founder, 19 December 2026, on staging: "Signing page is a wall of text"): a table
// of the balances signed, a separate box for what is handed over and not signed, the AI preparer's note folded away and
// whole, then (in main.tsx) the button. The facts are src/approval/describe.ts's; this file only places them.
// Words from the month are shown as text only.
import type { BalanceRow, Signing } from "../../../src/approval/signing";
import { OUTCOME_MAX } from "../../../src/approval/outcomes";
import { NO_SAID, SAID_HEADING } from "../../../src/approval/signing";

const cell = "px-1 py-1.5 text-left align-top sm:px-2";
const num = "px-1 py-1.5 text-right sm:px-2 align-top tabular-nums whitespace-nowrap";

function Balances({ rows, why, label }: { rows: BalanceRow[]; why: boolean; label: string }) {
  return (
    <div className="overflow-x-auto">
      <table aria-label={label} className="w-full border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="border-b text-xs text-muted-foreground">
            <th scope="col" className={cell}>Code</th>
            <th scope="col" className={cell}>Account</th>
            <th scope="col" className={num}>Books</th>
            <th scope="col" className={num}>Document</th>
            <th scope="col" className={num}>Difference</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.recon}>
              <td className={cell}>{r.recon}</td>
              <td className={cell}>
                {[r.account, r.name].filter(Boolean).join(" ")}
                {r.items.length ? <div className="text-xs text-muted-foreground">Reconciling items: {r.items.join(", ")}</div> : null}
                {why && r.why ? <div className="text-xs font-medium text-warn">Why not signed: {r.why}</div> : null}
              </td>
              <td className={num}>{r.books}</td>
              <td className={num}>{r.document ?? "no document"}</td>
              <td className={num}>{r.difference}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The AI preparer's note, folded and whole, on the signing page and the batch page (19 December 2026). */
export function SaidNote({ said }: { said: string | null }) {
  return said ? (
    <details className="rounded-xl border bg-card px-4">
      <summary className="cursor-pointer py-3 font-semibold">{SAID_HEADING}</summary>
      <p className="m-0 max-w-prose pb-4 text-sm whitespace-pre-wrap">{said}</p>
    </details>
  ) : <p className="m-0 text-sm text-muted-foreground">{NO_SAID}</p>;
}

/** Step 26: one box for each open item. The button stays off until every box is filled; the month checks it again. */
function Outcomes({ s, written, onWrite }: { s: Signing; written: Record<string, string>; onWrite: (key: string, text: string) => void }) {
  if (!s.openItems.length) return null;
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-sm font-semibold">Write what happens to each open item. You can sign once every box is filled.</p>
      {s.openItems.map((i) => (
        <div key={i.key} className="flex flex-col gap-1">
          <label htmlFor={`outcome-${i.key}`} className="text-sm">{i.what}</label>
          <textarea id={`outcome-${i.key}`} rows={2} maxLength={OUTCOME_MAX} required value={written[i.key] ?? ""} onChange={(e) => onWrite(i.key, e.target.value)} className="w-full rounded-lg border border-input bg-card p-2 text-base text-foreground" />
        </div>
      ))}
    </div>
  );
}

export function SigningParts({ s, written = {}, onWrite = () => {} }: { s: Signing; written?: Record<string, string>; onWrite?: (key: string, text: string) => void }) {
  const n = s.toSign.length;
  const over = s.handedOver;
  const nothingOver = !over.balances.length && !over.questions.length && !over.notes.length;
  return (
    <>
      <section aria-labelledby="to-sign" className="flex flex-col gap-2 rounded-xl border bg-card p-4">
        <h2 id="to-sign" className="m-0 text-base font-semibold">{n === 1 ? "You sign 1 balance that agrees with its document" : `You sign ${n} balances that agree with their documents`}</h2>
        {n ? <Balances rows={s.toSign} why={false} label="Balances you sign" /> : <p className="m-0">No balance is ready to sign.</p>}
        {s.alreadySigned.length ? <p className="m-0 text-sm text-muted-foreground">Already signed: {s.alreadySigned.join(", ")}.</p> : null}
      </section>
      <section aria-labelledby="handed-over" className="flex flex-col gap-2 rounded-xl border border-l-4 border-l-warn bg-card p-4">
        <h2 id="handed-over" className="m-0 text-base font-semibold text-warn">Handed over, not signed</h2>
        {nothingOver ? <p className="m-0">Nothing is handed over with this month.</p> : null}
        {over.balances.length ? <Balances rows={over.balances} why label="Balances handed over, not signed" /> : null}
        {over.questions.length ? (
          <div className="flex flex-col gap-1">
            <h3 className="m-0 text-sm font-semibold">Open questions, handed over as open items</h3>
            <ul className="m-0 flex flex-col gap-1 pl-5 text-sm">{over.questions.map((q) => <li key={q}>{q}</li>)}</ul>
          </div>
        ) : null}
        {over.notes.length ? <ul className="m-0 flex flex-col gap-1 pl-5 text-sm">{over.notes.map((t) => <li key={t}>{t}</li>)}</ul> : null}
        <Outcomes s={s} written={written} onWrite={onWrite} />
      </section>
      <SaidNote said={s.said} />
      <p className="m-0 text-sm text-muted-foreground">{s.drafted}</p>
    </>
  );
}

// Assumed by Claude:
// - The note is folded by the browser's own <details>, so it needs no script and stays whole in the page.
// - The amber edge marks "not signed"; the heading says it in words too.
// - Why a balance is not signed stands under its account, so the table fits a phone with every figure in view.
