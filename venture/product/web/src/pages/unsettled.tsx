import { type FormEvent, useEffect, useState } from "react";
import type { ChallengeOptions } from "../../screens/approve/passkey";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, auth } from "@/lib/auth-client";
import { answerWithPasskey } from "@/lib/touch";

type Entry = { proposalId: string; clientId: string; month: string; date: string; memo: string; vendor: string | null; lines: Array<{ account: string; amount: string }> };
type Got = { firmId: string; entries: Entry[] };
type Answer = { is: "posted"; entryId: string } | { is: "not_posted"; notOurs: string[] };
const TITLE = "Entries we could not find in QuickBooks";

/** Step 45: we sent an approved entry, got no answer, and can't find it. The reviewer looks in QuickBooks and says what became of it. */
export function UnsettledPage() {
  const session = auth.useSession();
  const [got, setGot] = useState<Got | null>(null);
  const [note, setNote] = useState<{ text: string; tone: "info" | "error"; resume?: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const r = await api<Got>("/api/v1/unsettled");
    if (!r.ok) return setGot(null), setNote({ text: r.status === 404 ? "QuickBooks is not switched on here." : r.error, tone: "error" });
    setGot(r.data);
  }
  useEffect(() => {
    if (session.isPending) return;
    if (!session.data) location.replace(`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`);
    else void load();
  }, [session.isPending, session.data?.user.id]);

  async function say(e: Entry, answer: Answer | null) {
    setBusy(true);
    setNote(null);
    const send = <T,>(path: string, body: object) => api<T>(`/api/v1/unsettled/${path}`, { method: "POST", body: { firmId: got!.firmId, proposalId: e.proposalId, ...body } }).catch(() => null);
    try {
      let r: Awaited<ReturnType<typeof send<{ state: string }>>>;
      if (answer) {
        const t = await send<{ touch: ChallengeOptions }>("touch", { answer });
        if (!t?.ok) throw new Error(t?.error ?? "We could not reach Ledger Desk. Nothing was changed.");
        r = await send<{ state: string }>("settle", { answer, touch: await answerWithPasskey(t.data.touch) });
      } else r = await send<{ state: string }>("look", {});
      if (!r) throw new Error("We could not tell whether that worked. This page shows what still waits.");
      if (!r.ok) throw new Error(r.error);
      setNote({
        text: `${r.data.state === "COMMITTED" ? "Recorded as posted." : "Recorded as not posted. We will not send it by itself again; it must be proposed and approved again."} If the month stopped for this, carry it on now.`,
        tone: "info", resume: `/resume?client=${encodeURIComponent(e.clientId)}&month=${e.month}`,
      });
    } catch (err) {
      setNote({ text: (err as Error).message, tone: "error" });
    }
    await load().catch(() => setNote({ text: "We could not load this page again. Reload it to see what still waits.", tone: "error" }));
    setBusy(false);
  }

  const home = <Button variant="outline" className="w-full" asChild><a href="/?view=settings">Back to settings</a></Button>;
  if (!got) return <Shell title={TITLE}>{note ? <><Note text={note.text} tone={note.tone} />{home}</> : <p className="text-sm text-muted-foreground">Loading…</p>}</Shell>;
  return (
    <Shell title={TITLE} description="We sent these approved entries once and got no answer. We never send one twice by ourselves, so a person has to look.">
      <Note text={note?.text ?? null} tone={note?.tone} />
      {note?.resume ? <Button className="w-full" asChild><a href={note.resume}>Carry on with the month</a></Button> : null}
      {got.entries.length === 0 ? <p className="text-sm">No entry waits for you.</p> : null}
      {got.entries.map((e) => <Waiting key={e.proposalId} e={e} busy={busy} onSay={(a) => void say(e, a)} />)}
      {home}
    </Shell>
  );
}

function Waiting({ e, busy, onSay }: { e: Entry; busy: boolean; onSay: (a: Answer | null) => void }) {
  const field = (f: FormEvent<HTMLFormElement>, name: string) => { f.preventDefault(); return String(new FormData(f.currentTarget).get(name) ?? "").trim(); };
  return (
    <section aria-label={`${e.clientId}, ${e.date}`} className="space-y-3 rounded-md border p-3 text-sm">
      <div>
        <h2 className="font-medium">{e.clientId}, {e.date}{e.vendor ? `, ${e.vendor}` : ""}</h2>
        <p className="text-muted-foreground">{e.memo}</p>
      </div>
      <table className="w-full text-left">
        <thead><tr><th className="font-normal text-muted-foreground">Account</th><th className="text-right font-normal text-muted-foreground">Debit (credit is minus)</th></tr></thead>
        <tbody>{e.lines.map((l, i) => <tr key={i}><td>{l.account}</td><td className="text-right tabular-nums">{l.amount}</td></tr>)}</tbody>
      </table>
      <Button className="w-full" variant="outline" disabled={busy} onClick={() => onSay(null)}>Look in QuickBooks again for me</Button>
      <form className="space-y-2 border-t pt-3" onSubmit={(f) => onSay({ is: "posted", entryId: field(f, "id") })}>
        <Label htmlFor={`id-${e.proposalId}`}>It is there. Its number:</Label>
        <Input id={`id-${e.proposalId}`} name="id" required maxLength={40} pattern="[A-Za-z0-9\-]+" />
        <p className="text-muted-foreground">Open the entry in QuickBooks. The number is in the page's address, after "txnId=". It is not the journal number.</p>
        <Button type="submit" className="w-full" disabled={busy}>It is this one (touch your passkey)</Button>
      </form>
      <form className="space-y-2 border-t pt-3" onSubmit={(f) => onSay({ is: "not_posted", notOurs: field(f, "others").split(/[\s,]+/).filter(Boolean) })}>
        <p>It is not there. I looked at {e.date} in QuickBooks.</p>
        <Label htmlFor={`others-${e.proposalId}`}>Numbers of entries that look the same but are something else, if we ask</Label>
        <Input id={`others-${e.proposalId}`} name="others" maxLength={400} />
        <Button type="submit" variant="outline" className="h-auto min-h-9 w-full whitespace-normal" disabled={busy}>It was never posted (touch your passkey)</Button>
      </form>
    </section>
  );
}

// Assumed by Claude:
// - QuickBooks shows an entry's own number in its page's address after "txnId=". Seen on staging first, with a practice company, before anyone relies on it.
