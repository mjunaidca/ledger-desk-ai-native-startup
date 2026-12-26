// The entries a link decides: a list to see them all at a glance, and each one's card in full, with keys to move between
// them. Nothing here decides anything. Words from the month are shown as text only.
import { type KeyboardEvent, type ReactNode, useEffect, useRef } from "react";
import type { EntryItem } from "../../../src/needs/view";
import { CATEGORY, DOCUMENT_LINK, grouped, lastTimeSays, unusual } from "./facts";

const boxId = (e: EntryItem) => `entry-${e.id}`;

/** Brings an entry to the same place on the screen each time, so the pointer can stay where it is. */
function goTo(id: string) {
  const box = document.getElementById(id);
  box?.focus({ preventScroll: true });
  box?.scrollIntoView({ block: "start" });
}

export function Entries({ entries, reported, draw }: {
  entries: EntryItem[];
  /** Who reported an entry, by its ID. */
  reported: Record<string, string[]>;
  draw: (e: EntryItem) => ReactNode;
}) {
  const many = entries.length > 1;
  const started = useRef(false);
  // The first entry has the keyboard from the start. The page does not move, so its heading is still read first.
  useEffect(() => {
    if (started.current || !many) return;
    started.current = true;
    document.getElementById(boxId(entries[0]!))?.focus({ preventScroll: true });
  }, [many, entries]);

  const key = (ev: KeyboardEvent<HTMLElement>, i: number) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const k = ev.key.toLowerCase();
    const to = k === "j" ? entries[i + 1] : k === "k" ? entries[i - 1] : undefined;
    if (to) goTo(boxId(to));
    else if (k === "o" && !ev.repeat) ev.currentTarget.querySelector<HTMLAnchorElement>(DOCUMENT_LINK)?.click();
    else return;
    ev.preventDefault();
  };

  return (
    <div className={many ? "grid items-start gap-5 lg:grid-cols-[19rem_minmax(0,1fr)]" : ""}>
      {many ? (
        <nav aria-label="All entries" className="hidden max-h-[calc(100vh-9rem)] overflow-y-auto rounded-xl border bg-card lg:sticky lg:top-4 lg:block">
          <ol className="m-0 list-none p-0">
            {entries.map((e) => {
              const odd = unusual(e);
              return (
                <li key={e.id} className="border-b last:border-b-0">
                  <button type="button" onClick={() => goTo(boxId(e))} className="grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-2 px-3 py-2 text-left text-sm hover:bg-accent focus-visible:-outline-offset-2">
                    <span className="truncate font-medium">{e.vendor ?? e.memo}</span>
                    <span className="tabular-nums">{grouped(e.amount)}</span>
                    <span className="col-span-2 truncate text-xs text-muted-foreground">{e.lines[0] ? `${e.lines[0].account} ${e.lines[0].name ?? ""}` : ""}</span>
                    {odd.length ? <span className="col-span-2 text-xs font-medium text-warn">{odd.join(", ")}</span> : null}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}
      <section aria-label="Entries" className="flex min-w-0 flex-col gap-4">
        {many ? <p className="m-0 hidden text-xs text-muted-foreground lg:block">Keys: J and K move to the next and the previous entry, O opens the document.</p> : null}
        {entries.map((e, i) => {
          // The card shows the server's own reasons beside the vendor; what it shows lower down is said here first.
          const odd = unusual(e).filter((t) => !e.reasons.includes(t) && t !== CATEGORY);
          const say = [odd.length ? `${odd.join(", ")}.` : "", lastTimeSays(e)].filter(Boolean).join(" ");
          const label = `Entry ${i + 1} of ${entries.length}`;
          return (
            <div key={e.id} id={boxId(e)} role="group" tabIndex={many ? -1 : undefined} aria-label={`${label}: ${e.vendor ?? e.memo}, ${e.amount} ${e.currency}`} onKeyDown={many ? (ev) => key(ev, i) : undefined} className="scroll-mt-4 rounded-xl bg-card shadow-xs focus:outline-2 focus:outline-offset-2 focus:outline-ring">
              {many ? <p className="m-0 px-4 pt-3 text-xs text-muted-foreground">{label}</p> : null}
              {say ? <p className="mx-4 mt-3 mb-0 rounded-lg bg-warn-bg px-3 py-2 text-sm text-warn"><strong>Look closely:</strong> {say}</p> : null}
              {(reported[e.id] ?? []).map((l) => <p key={l} className="mx-4 mt-3 mb-0 text-sm text-muted-foreground">{l}</p>)}
              <div className="[&>article]:border-0">{draw(e)}</div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

// Assumed by Claude:
// - On a phone the list is left out: every card is on the page.
// - The document is not shown beside the entry by itself, because opening one is kept in the firm's log as a look.
