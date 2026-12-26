// The rows a person scans to see which client needs them (25 December 2026): the status board, the open items, and the
// same rows on the month screen. One hairline list instead of a card for each line, so more clients fit in a chat, with
// the count and the amounts in one column on the right. Every value comes from the server and is shown as text; the
// order is the server's own, and nothing here is left out, folded away or decided.
import type { ReactNode } from "react";
import { type BoardRow, countWords, type DashboardPart, type Item, KIND_WORDS, totalWords } from "../../../src/dashboard/view";
import { Notes } from "../shared/Parts";
import { jobWords, noLinks, noTokens, stageWords } from "../shared/words";

const line = "border-[var(--color-border-primary,var(--border))]";
const muted = "text-[var(--color-text-secondary,var(--quiet-text))]";
const list = `m-0 flex list-none flex-col divide-y divide-[var(--color-border-primary,var(--border))] rounded-xl border ${line} p-0`;
const chip = "inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums";
const warn = "bg-warn-bg text-warn";
/** What a client's row can do: the press at its right, and what stands under it. `first` is the first row with something open. */
export interface Doing { press: ReactNode; below: ReactNode }
export type Act = (clientId: string, first: boolean) => Doing;

/** "3 entries to approve", with the number in bold so the eye finds it. */
const Counted = ({ words }: { words: string[] }) => (
  <p className="m-0 flex flex-wrap gap-x-3 gap-y-0.5">
    {words.map((w) => { const [n, ...rest] = w.split(" "); return <span key={w}><strong className="tabular-nums">{n}</strong> {rest.join(" ")}</span>; })}
  </p>
);

function ClientRow({ r, act }: { r: BoardRow; act?: Doing | undefined }) {
  const words = r.counts ? countWords(r.counts) : [];
  return (
    <li className="flex flex-col gap-2 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="m-0 min-w-0 break-words text-base font-semibold leading-snug">{r.clientId}</h3>
            {r.left ? <span className={`${chip} ${warn}`}>{r.left} open</span> : null}
            {r.stage ? <span className={`text-xs ${muted}`}>{stageWords(r.stage)}</span> : null}
          </div>
          {words.length ? <Counted words={words} /> : r.counts ? <p className={`m-0 ${muted}`}>Nothing waits for a person.</p> : null}
          {r.next ? <p className={`m-0 text-xs ${muted}`}>{noLinks(r.next)}</p> : null}
          {r.job && r.job.message !== r.next && jobWords(r.job.message) ? <p className={`m-0 text-xs ${muted}`}>{jobWords(r.job.message)}</p> : null}
        </div>
        {act?.press}
      </div>
      {r.problem ? <p className={`m-0 rounded-lg p-2 ${warn}`}>{noLinks(r.problem)}</p> : null}
      {act?.below}
    </li>
  );
}

export function ClientRows({ rows, act }: { rows: BoardRow[]; act?: Act }) {
  const first = rows.findIndex((r) => r.left);
  return <ul className={list}>{rows.map((r, i) => <ClientRow key={r.clientId} r={r} act={act?.(r.clientId, i === first)} />)}</ul>;
}

/** What is open, one line each: what kind, what it says, and its amount on the right. */
export function ItemLines({ items }: { items: Item[] }) {
  if (!items.length) return null;
  return (
    <ul className={list}>
      {items.map((i, n) => (
        <li key={n} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-0.5 px-4 py-2.5">
          <span className={`text-xs ${muted}`}>{KIND_WORDS[i.kind]}</span>
          <span className="row-span-2 self-center text-right font-semibold tabular-nums">{i.amount}</span>
          <p className="m-0 break-words">{noTokens(i.text)}</p>
        </li>
      ))}
    </ul>
  );
}

const has = (n: number, what: string) => `${n} ${n === 1 ? "has" : "have"} ${what}`;
/** The board in one line. A client that could not be read is said, never counted as clear. */
function boardSays(rows: BoardRow[]): string {
  const open = rows.filter((r) => r.left).length;
  const unread = rows.filter((r) => !r.counts).length;
  return `${rows.length} ${rows.length === 1 ? "client" : "clients"}: ${open ? has(open, "something open") : "none that was read has anything open"}${unread ? `, ${unread} could not be read` : ""}.`;
}

type Scanned = Extract<DashboardPart, { part: "status_board" | "action_list" }>;
/** The status board or the open items, as a named section, like the shared parts. */
export function ScanPart({ part: p, act, id }: { part: Scanned; act: (clientId: string, month: string, first: boolean) => Doing; id: string }) {
  const clients = p.part === "action_list" ? [...new Set(p.items.map((i) => i.clientId))] : [];
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <div>
        <h2 id={id} className="m-0 break-words text-lg font-semibold">{p.heading}</h2>
        <p className={`m-0 ${muted}`}>{p.part === "action_list" ? totalWords(p) : p.rows.length ? boardSays(p.rows) : "No client to show."}</p>
      </div>
      {p.part === "status_board" && p.rows.length ? <ClientRows rows={p.rows} act={(c, first) => act(c, p.month, first)} /> : null}
      {clients.map((c) => { const can = act(c, p.month, false); return (
        <div key={c} role="group" aria-label={`Open items of ${c}`} className="flex flex-col gap-2 pt-1">
          <div className="flex items-center justify-between gap-3"><h3 className="m-0 min-w-0 break-words text-base font-semibold">{c}</h3>{can.press}</div>
          <ItemLines items={p.part === "action_list" ? p.items.filter((i) => i.clientId === c) : []} />
          {can.below}
        </div>
      ); })}
      <Notes of={p.notes} />
    </section>
  );
}

// Assumed by Claude:
// - "Needs me" cannot be told apart from "needs somebody": the board's data does not say whose turn it is, so it says "open".
// - The server's order stays (furthest behind first), because the note under the board says so.
