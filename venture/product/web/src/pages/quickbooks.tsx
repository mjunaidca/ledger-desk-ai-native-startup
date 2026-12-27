import { useEffect, useState } from "react";
import type { ChallengeOptions } from "../../screens/approve/passkey";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { api, auth } from "@/lib/auth-client";
import { answerWithPasskey } from "@/lib/touch";

type Client = { clientId: string; state: "none" | "connected" | "ended" | "does_not_open"; company: string | null; hold: { id: string; company: string; replaces: string | null } | null; unfinished: number };
type Got = { firmId: string; clients: Client[] };
const TITLE = "Your clients' QuickBooks";

/** What the way back from Intuit came to. The address carries one of these words, and a word that isn't here says nothing. */
const SAID: Record<string, { text: string; tone: "info" | "error" }> = {
  confirm: { text: "You are back from QuickBooks. Nothing has changed yet: what is connected now stands below. Check the new sign-in's company there too, then say yes or no.", tone: "info" },
  refused: { text: "You did not allow Ledger Desk in QuickBooks, so nothing was connected.", tone: "error" },
  intuit_error: { text: "QuickBooks sent you back without a sign-in. Nothing was connected. Try again.", tone: "error" },
  not_yours: { text: "This sign-in was begun in another firm, by another person, or more than ten minutes ago. Nothing was connected.", tone: "error" },
  used: { text: "This way back was used already. If a company waits below, it is from the first time. Nothing more was done.", tone: "error" },
  too_late: { text: "QuickBooks no longer accepts this sign-in. Nothing was connected. Try again.", tone: "error" },
  no_company: { text: "That sign-in does not open the company it named. Nothing was connected.", tone: "error" },
  busy: { text: "QuickBooks did not answer in time. Nothing was connected. Try again in a few minutes.", tone: "error" },
  not_kept: { text: "Something failed on our side after you signed in, so nothing was connected. Try again.", tone: "error" },
  signed_out: { text: "You were signed out of Ledger Desk while you were at QuickBooks. Nothing was connected. Try again.", tone: "error" },
  not_owner: { text: "Only the firm's owner can connect a client's QuickBooks. Nothing was connected.", tone: "error" },
};

/** Step 45: the owner connects each client to its own QuickBooks company, and sees the company's name before saying yes. */
export function QuickbooksPage() {
  const session = auth.useSession();
  const firms = auth.useListOrganizations();
  const query = new URLSearchParams(location.search);
  const [got, setGot] = useState<Got | null>(null);
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(SAID[query.get("said") ?? ""] ?? null);
  const [busy, setBusy] = useState(false);
  /** The client whose next press would leave entries behind, once the server has said so. */
  const [sure, setSure] = useState<{ clientId: string; act: "confirm" | "disconnect" } | null>(null);

  /** `said`, what the last press came to, is shown together with the list it changed, so the two never disagree. */
  async function load(said?: { text: string; tone: "info" | "error" }) {
    const r = await api<Got>("/api/v1/quickbooks").catch(() => null);
    if (!r?.ok) {
      const why = !r ? "We could not load this page again. Reload it to see what is saved." : r.status === 404 ? "QuickBooks is not switched on here." : r.error;
      if (r) setGot(null);
      return setNote({ text: said ? `${said.text} ${why}` : why, tone: "error" });
    }
    setGot(r.data);
    if (said) setNote(said);
  }
  useEffect(() => {
    if (session.isPending) return;
    if (!session.data) location.replace(`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`);
    else void load();
  }, [session.isPending, session.data?.user.id]);

  async function run(c: Client, act: "start" | "confirm" | "cancel" | "disconnect", firmId: string) {
    setBusy(true);
    setNote(null);
    const anyway = sure?.clientId === c.clientId && sure.act === act;
    setSure(null);
    let said: { text: string; tone: "info" | "error" };
    const send = <T,>(path: string, body: object) => api<T>(`/api/v1/quickbooks/${path}`, { method: "POST", body: { firmId, clientId: c.clientId, ...body } }).catch(() => null);
    try {
      if (act === "start") {
        const r = await send<{ url: string }>("start", {});
        if (!r?.ok) throw new Error(r?.error ?? "We could not reach Ledger Desk. Nothing was connected.");
        return location.assign(r.data.url);
      }
      if (act === "confirm") {
        const holdId = c.hold!.id;
        const t = await send<{ touch: ChallengeOptions }>("touch", { holdId });
        if (!t?.ok) throw new Error(t?.error ?? "We could not reach Ledger Desk. Nothing was changed.");
        const r = await send<{ company: string; oldEnded: boolean | null }>("confirm", { holdId, anyway, touch: await answerWithPasskey(t.data.touch) });
        if (!r) throw new Error("We could not tell whether that worked. This page shows how it stands now.");
        if (!r.ok) {
          if (c.hold!.replaces && c.unfinished) setSure({ clientId: c.clientId, act });
          throw new Error(r.error);
        }
        said = { text: `Connected to ${r.data.company}.${r.data.oldEnded === false ? ` QuickBooks did not confirm that our access to ${c.company} has ended. Remove Ledger Desk there too.` : ""}`, tone: "info" };
      } else if (act === "cancel") {
        const r = await send("cancel", {});
        if (!r?.ok) throw new Error(r?.error ?? "We could not tell whether that worked. This page shows how it stands now.");
        said = { text: `Nothing was changed. We deleted the sign-in you had just given.${c.hold?.company === c.company ? "" : " QuickBooks may still list Ledger Desk under that company's apps, and you can remove it there."}`, tone: "info" };
      } else {
        const r = await send<{ endedAtIntuit: boolean }>("disconnect", { anyway });
        if (!r) throw new Error("We could not tell whether that worked. This page shows how it stands now.");
        if (!r.ok) {
          if (c.unfinished) setSure({ clientId: c.clientId, act });
          throw new Error(r.error);
        }
        said = { text: r.data.endedAtIntuit ? "Disconnected, here and in QuickBooks." : "Disconnected here. QuickBooks did not confirm it, so remove Ledger Desk from that company's apps in QuickBooks too.", tone: "info" };
      }
    } catch (e) {
      said = { text: (e as Error).message, tone: "error" };
    }
    await load(said);
    setBusy(false);
  }

  const home = <Button variant="outline" className="w-full" asChild><a href="/?view=settings">Back to settings</a></Button>;
  if (!got) return <Shell title={TITLE}>{note ? <><Note text={note.text} tone={note.tone} />{home}</> : <p className="text-sm text-muted-foreground">Loading…</p>}</Shell>;
  return (
    <Shell title={TITLE} description={`Firm: ${firms.data?.find((f) => f.id === got.firmId)?.name ?? got.firmId}. While we try this out, only Intuit's practice companies can be connected, never a real one.`}>
      <Note text={note?.text ?? null} tone={note?.tone} />
      {got.clients.length === 0 ? <p className="text-sm">None of your clients keeps its books in QuickBooks. Ledger Desk sets that for a client; it can't be set here.</p> : null}
      {got.clients.map((c) => {
        const press = (act: "start" | "confirm" | "cancel" | "disconnect") => () => void run(c, act, got.firmId);
        const again = (act: "confirm" | "disconnect") => sure?.clientId === c.clientId && sure.act === act;
        return (
          <section key={c.clientId} aria-label={c.clientId} className="space-y-3 rounded-md border p-3 text-sm">
            <div>
              <h2 className="font-medium">{c.clientId}</h2>
              <p className="text-muted-foreground">
                {c.state === "connected" ? <>Connected to <strong>{c.company}</strong>.</> : c.state === "ended" ? `QuickBooks ended our access to ${c.company}. Connect it again.` : c.state === "does_not_open" ? "This connection can't be opened any more. Connect it again." : "Not connected."}
                {c.unfinished ? ` ${c.unfinished === 1 ? "1 entry is" : `${c.unfinished} entries are`} approved and not posted, or lost from sight.` : ""}
              </p>
            </div>
            {c.hold ? (
              <div className="space-y-2 rounded-md bg-muted p-3">
                <p>You signed in to <strong>{c.hold.company}</strong>. Is that this client's company?{c.hold.replaces ? ` It would take the place of ${c.hold.replaces}.` : ""}</p>
                <Button className="h-auto min-h-9 w-full whitespace-normal" variant={again("confirm") ? "destructive" : "default"} disabled={busy} onClick={press("confirm")}>{again("confirm") ? "Connect it anyway (touch your passkey)" : `Yes, connect ${c.hold.company} (touch your passkey)`}</Button>
                <Button className="w-full" variant="outline" disabled={busy} onClick={press("cancel")}>No, not this one</Button>
              </div>
            ) : (
              <Button className="h-auto min-h-9 w-full whitespace-normal" variant={c.state === "connected" ? "outline" : "default"} disabled={busy} onClick={press("start")}>{c.state === "none" ? "Connect to QuickBooks" : c.state === "connected" ? "Sign in again, or connect another company" : "Connect again"}</Button>
            )}
            {c.state !== "none" ? <Button className="w-full" variant={again("disconnect") ? "destructive" : "outline"} disabled={busy} onClick={press("disconnect")}>{again("disconnect") ? "Disconnect anyway" : "Disconnect"}</Button> : null}
          </section>
        );
      })}
      {home}
    </Shell>
  );
}

// Assumed by Claude: None.
