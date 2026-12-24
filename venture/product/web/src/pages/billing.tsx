import { type FormEvent, useEffect, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, auth } from "@/lib/auth-client";
import type { Bill, Charge, Plan, Terms } from "../../../src/billing/types";

type Got = { on: false } | { on: true; firmId: string; offer: Terms; plan: Plan | null; bills: Bill[]; charges: Charge[]; daysToDispute: number };
const day = (iso: string) => new Date(iso).toLocaleDateString();
const STATUS: Record<Bill["status"], string> = { draft: "being made", open: "to pay", paid: "settled", void: "cancelled", uncollectible: "not paid" };
const terms = (t: Terms) => `$${t.price} for each client month your reviewer signs${t.bigger ? `, or $${t.bigger.price} for a bigger one, above ${t.bigger.from - 1} bank and card transactions` : ""}. That covers ${t.included} bank and card transactions; each one above that is $${t.extra}. A month your reviewer rejects costs nothing. Everyone in your firm uses Ledger Desk free.`;

/** Step 37: the firm's price, bills and disputes, for its owner. A bill is paid on Stripe's page, never here or in a chat. */
export function BillingPage() {
  const session = auth.useSession();
  const [got, setGot] = useState<Got | null>(null);
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);
  const asked = new URLSearchParams(location.search).get("firm");

  async function load() {
    const r = await api<Got>("/api/v1/billing");
    if (r.ok) setGot(r.data);
    else setNote({ text: r.error, tone: "error" });
  }
  useEffect(() => {
    if (session.isPending) return;
    if (!session.data) location.replace(`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`);
    else void load();
  }, [session.isPending, session.data?.user.id]);

  async function send(path: string, body: Record<string, unknown>, done: string) {
    setBusy(true);
    setNote(null);
    const r = await api(path, { method: "POST", body }).catch(() => null);
    setBusy(false);
    if (!r) return setNote({ text: "We could not tell whether that worked. Reload this page to see.", tone: "error" });
    if (!r.ok) return setNote({ text: r.error, tone: "error" });
    setNote({ text: done, tone: "info" });
    await load();
  }

  const home = <Button variant="outline" className="w-full" asChild><a href="/">Home</a></Button>;
  if (!got) return <Shell title="Your price and bills">{note ? <><Note text={note.text} tone={note.tone} />{home}</> : <p className="text-sm text-muted-foreground">Loading…</p>}</Shell>;
  if (!got.on) return <Shell title="Your price and bills"><p className="text-sm">Billing is not switched on, so no bill is made now. If your firm has agreed to a price, months signed meanwhile go on a later bill.</p>{home}</Shell>;
  if (asked && asked !== got.firmId) return <Shell title="Your price and bills"><Note text="This link is for another firm than the one you are working in. Switch firm on the home page, then open it again." tone="error" />{home}</Shell>;
  const t = got.plan ?? got.offer;
  return (
    <Shell title="Your price and bills" description="Test mode: no real money moves.">
      {note ? <Note text={note.text} tone={note.tone} /> : null}
      <p className="text-sm">{terms(t)} Your first signed month is free.</p>
      <p className="text-sm text-muted-foreground">One bill a month appears here on the 1st, due 14 days later; we do not email it yet. New months stop 14 days after a bill's due date; you can still read everything and finish months already started. You have {got.daysToDispute} days to dispute a signed month.</p>
      {got.plan ? (
        <p className="text-sm text-muted-foreground">Agreed on {day(got.plan.acceptedAt)}.</p>
      ) : (
        <Button className="w-full" disabled={busy} onClick={() => void send("/api/v1/billing/accept", { firmId: got.firmId, offer: got.offer }, "Agreed. You can start your next client month.")}>Agree to this price</Button>
      )}
      <div className="space-y-2 rounded-md border p-3">
        <p className="text-sm font-medium">Bills</p>
        {got.bills.length === 0 ? <p className="text-sm text-muted-foreground">No bill yet. Each month's bill is made on the 1st of the next month.</p> : null}
        {got.bills.map((b) => (
          <div key={b.id} className="flex items-center justify-between gap-2 text-sm">
            <span>{b.billMonth}: ${b.total}, {STATUS[b.status]}{b.status === "open" && b.dueAt ? `, $${b.remaining} due ${day(b.dueAt)}` : ""}</span>
            {(b.status === "open" || b.status === "uncollectible") && b.payUrl ? <Button size="sm" asChild><a href={b.payUrl} rel="noreferrer">Pay on Stripe</a></Button> : null}
          </div>
        ))}
      </div>
      <div className="space-y-3 rounded-md border p-3">
        <p className="text-sm font-medium">Signed months</p>
        {got.charges.length === 0 ? <p className="text-sm text-muted-foreground">Nothing charged yet. A signed month shows here the next day.</p> : null}
        {got.charges.map((c) => <SignedMonth key={c.id} c={c} days={got.daysToDispute} busy={busy} onDispute={(reason) => void send("/api/v1/billing/dispute", { firmId: got.firmId, clientId: c.clientId, month: c.month, reason }, "Received. We read it and answer; if you are right, the month is credited in full.")} />)}
      </div>
      {home}
    </Shell>
  );
}

function SignedMonth({ c, days, busy, onDispute }: { c: Charge; days: number; busy: boolean; onDispute(reason: string): void }) {
  const [open, setOpen] = useState(false);
  const inTime = Date.now() <= Date.parse(c.signedAt) + days * 86_400_000;
  const state = c.credited ? "credited in full" : c.dispute === "open" ? "disputed, waiting for our answer" : c.dispute === "upheld" ? "you were right; the credit is on its way" : c.dispute === "refused" ? "disputed; the charge stands" : null;
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onDispute(String(new FormData(e.currentTarget).get("reason") ?? ""));
    setOpen(false);
  }
  return (
    <div className="space-y-2 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span>
          {c.clientId}, {c.month}: {c.free ? "free, your first" : `$${c.amount}`}{state ? ` (${state})` : ""}
          <span className="block text-muted-foreground">Signed {day(c.signedAt)}. {c.transactions === null ? "Transactions not counted: the books are kept elsewhere." : `${c.transactions} bank and card transactions.`} Reference {c.id.slice(0, 8)}</span>
          {c.answer ? <span className="block">Our answer: {c.answer}</span> : null}
        </span>
        {!c.free && !c.dispute && inTime ? <Button size="sm" variant="outline" disabled={busy} onClick={() => setOpen(!open)}>Dispute</Button> : null}
      </div>
      {open ? (
        <form className="flex gap-2" onSubmit={submit}>
          <Input name="reason" aria-label="What is wrong with this month?" placeholder="What is wrong with this month?" maxLength={1000} required />
          <Button type="submit" size="sm" disabled={busy}>Send</Button>
        </form>
      ) : null}
    </div>
  );
}
