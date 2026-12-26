// Step 38: the approved screen parts. The dashboard draws the ones the AI picked; the month screen draws its own status
// with the same ones. Each takes the values the server fetched and shows them as text; none fetches, adds or decides.
import type { ReactNode } from "react";
import { type AmountRow, type BoardRow, countWords, type DashboardPart, type Item, KIND_WORDS, totalWords } from "../../../src/dashboard/view";
import { jobWords, noLinks, noTokens, stageWords } from "./words";

const card = "rounded-xl border border-[var(--color-border-primary,var(--border))] p-4";
const muted = "text-[var(--color-text-secondary,var(--quiet-text))]";
const chip = "inline-flex rounded-full border border-[var(--color-border-primary,var(--border))] px-2 py-0.5 text-xs font-semibold";
const list = "m-0 flex list-none flex-col gap-2 p-0";
/** What stands beside a client's row, such as its Open button. */
export type Beside = (clientId: string) => ReactNode;

const Problem = ({ say }: { say: string }) => <p className="m-0 rounded-lg bg-warn-bg p-2 text-warn">{noLinks(say)}</p>;
export const Notes = ({ of }: { of: string[] }) => (of.length ? <ul aria-label="What to know about these figures" className={`${list} gap-1 text-xs ${muted}`}>{of.map((n, i) => <li key={i} className="break-words">{noTokens(n)}</li>)}</ul> : null);

export function StatusRows({ rows, beside }: { rows: BoardRow[]; beside?: Beside }) {
  return (
    <ul className={list}>
      {rows.map((r) => (
        <li key={r.clientId} className={`${card} flex flex-col gap-2`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="m-0 min-w-0 break-words text-base font-semibold">{r.clientId}</h3>
            {r.stage ? <span className={chip}>{stageWords(r.stage)}</span> : null}
          </div>
          {r.problem ? <Problem say={r.problem} /> : null}
          {r.counts ? <p className="m-0">{r.left ? `Left: ${countWords(r.counts).join(", ")}.` : "Nothing waits for a person."}</p> : null}
          {r.next ? <p className={`m-0 ${muted}`}>{noLinks(r.next)}</p> : null}
          {r.job && r.job.message !== r.next && jobWords(r.job.message) ? <p className={`m-0 text-xs ${muted}`}>{jobWords(r.job.message)}</p> : null}
          {beside?.(r.clientId)}
        </li>
      ))}
    </ul>
  );
}

export function ItemRows({ items, showClient = true }: { items: Item[]; showClient?: boolean }) {
  return (
    <ul className={list}>
      {items.map((i, n) => (
        <li key={n} className={`${card} flex flex-col gap-1`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={chip}>{KIND_WORDS[i.kind]}</span>
            {i.amount ? <span className="font-semibold tabular-nums">{i.amount}</span> : null}
          </div>
          <p className="m-0 break-words">{showClient ? <strong>{i.clientId}: </strong> : null}{noTokens(i.text)}</p>
        </li>
      ))}
    </ul>
  );
}

function AmountRows({ rows, beside }: { rows: AmountRow[]; beside?: Beside }) {
  return (
    <ul className={list}>
      {rows.map((r) => (
        <li key={r.label} className={`${card} flex flex-col gap-2`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="m-0 min-w-0 break-words text-base font-semibold">{r.label}</h3>
            {r.amount !== null ? <span className="text-base font-semibold tabular-nums">{r.amount} {r.currency}</span> : null}
          </div>
          {/* The bar repeats the amount for the eye only; a screen reader hears the amount above. */}
          {r.share !== null ? <div aria-hidden="true" className="h-2 rounded-full bg-[var(--color-text-primary,var(--foreground))]" style={{ width: `${Math.max(r.share, 1)}%` }} /> : null}
          {r.problem ? <Problem say={r.problem} /> : null}
          <Notes of={r.notes} />
          {beside?.(r.clientId)}
        </li>
      ))}
    </ul>
  );
}

/** One line a month: name, bar, amount. A list, so a screen reader hears the month and then its amount. */
function MonthRows({ rows }: { rows: AmountRow[] }) {
  return (
    <ol className={`${card} ${list}`}>
      {rows.map((r) => (
        <li key={r.label} className="flex flex-col gap-1">
          <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-2">
            <span>{r.label}</span>
            {r.amount !== null ? <span className="font-semibold tabular-nums">{r.amount} {r.currency}</span> : null}
          </div>
          {r.share !== null ? <div aria-hidden="true" className="h-2 rounded-full bg-[var(--color-text-primary,var(--foreground))]" style={{ width: `${Math.max(r.share, 1)}%` }} /> : null}
          {r.problem ? <Problem say={r.problem} /> : null}
          <Notes of={r.notes} />
        </li>
      ))}
    </ol>
  );
}

export function PartView({ part: p, beside, id }: { part: DashboardPart; beside: (clientId: string, month: string) => ReactNode; id: string }) {
  const at: Beside = (c) => beside(c, p.month);
  const clients = p.part === "action_list" ? [...new Set(p.items.map((i) => i.clientId))] : [];
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h2 id={id} className="m-0 break-words text-lg font-semibold">{p.heading}</h2>
      {p.part === "status_board" ? <StatusRows rows={p.rows} beside={at} /> : null}
      {p.part === "action_list" ? (
        <>
          <p className="m-0 font-semibold">{totalWords(p)}</p>
          {clients.map((c) => <div key={c} role="group" aria-label={`Open items of ${c}`} className="flex flex-col gap-2"><ItemRows items={p.items.filter((i) => i.clientId === c)} /><div>{at(c)}</div></div>)}
        </>
      ) : null}
      {p.part === "comparison" ? (
        <>
          <AmountRows rows={p.rows} {...(p.by === "clients" ? { beside: at } : {})} />
          {p.change ? <p className="m-0">Change: <strong>{p.change}</strong>{p.change === "No change" ? "." : " in the first period than in the second."}</p> : null}
        </>
      ) : null}
      {p.part === "trend" ? <MonthRows rows={p.rows} /> : null}
      {p.part === "ranking" ? (p.problem ? <Problem say={p.problem} /> : <><AmountRows rows={p.rows} /><p className="m-0">In all: <strong className="tabular-nums">{p.total} {p.currency}</strong></p></>) : null}
      {p.part === "figure" ? (p.amount !== null ? <p className="m-0 text-2xl font-semibold tabular-nums">{p.amount} {p.currency}</p> : <Problem say={p.problem ?? "No figure."} />) : null}
      <Notes of={p.notes} />
    </section>
  );
}

// Assumed by Claude:
// - Cards in a column, not a table: a table of five columns does not fit a phone inside a chat.
// - The board's Open button opens the month (step 22). The chat makes that call, and the server checks it again.
