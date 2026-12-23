import { useEffect, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { api, auth } from "@/lib/auth-client";

/**
 * Starts one client's month, for a person an AI app sent here because it has no form to ask with (step 24, F-13).
 * The address only says what to show. The press goes to the same API as the home page's button, which takes the
 * firm from the sign-in and checks the role and the assignment again.
 */
export function Start() {
  const session = auth.useSession();
  const firms = auth.useListOrganizations();
  const q = new URLSearchParams(location.search);
  const client = q.get("client") ?? "";
  const month = q.get("month") ?? "";
  const good = /^[A-Za-z0-9_-]{1,64}$/.test(client) && /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
  const active = (session.data?.session as { activeOrganizationId?: string | null } | undefined)?.activeOrganizationId ?? null;
  const here = Boolean(active) && active === q.get("firm");
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!session.isPending && !session.data) location.replace(`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`);
  }, [session.isPending, session.data]);

  async function start() {
    setBusy(true);
    setNote(null);
    const r = await api(`/api/v1/months/${encodeURIComponent(client)}/${month}/start`, { method: "POST" }).catch(() => null);
    setBusy(false);
    if (!r) return setNote({ text: "We could not tell whether the month started. Check it on the home page.", tone: "error" });
    if (!r.ok) return setNote({ text: r.status === 409 ? "This month did not start. It may have started already; the home page shows how it stands." : r.error, tone: "error" });
    setDone(true);
    setNote({ text: "Started. You can go back to your chat and ask how the month stands.", tone: "info" });
  }

  if (session.isPending || !session.data || firms.isPending) return <Shell title="Loading…"><p className="text-sm text-muted-foreground">Checking your sign-in.</p></Shell>;
  if (!good) return <Shell title="Start a month"><Note text="This address names no client and month. Open the link from your chat again." tone="error" /></Shell>;
  // Step 34: an AI app left the firm out of the link, and the page wrongly said the month was another firm's.
  if (!q.get("firm")) return <Shell title="Start a month"><Note text="This link is incomplete: it does not say which firm it is for. Ask for the Start link again in your chat, or start the month from the home page." tone="error" /><Button variant="outline" asChild><a href="/">Home</a></Button></Shell>;
  if (!here) return <Shell title="Start a month"><Note text="This month belongs to another firm than the one you are working in. Switch firm on the home page, then open the link again." tone="error" /><Button variant="outline" asChild><a href="/">Home</a></Button></Shell>;
  return (
    <Shell title={`Start ${month} for ${client}?`} description={`Firm: ${firms.data?.find((f) => f.id === active)?.name ?? active}.`}>
      <p className="text-sm">Ledger Desk will read the books, draft entries and use the AI model, within your firm's budget. Nothing is posted until a reviewer approves.</p>
      {note ? <Note text={note.text} tone={note.tone} /> : null}
      {done ? null : <Button className="w-full" disabled={busy} onClick={() => void start()}>Start {month}</Button>}
      <Button variant="outline" className="w-full" asChild><a href="/">{done ? "Home" : "Do not start"}</a></Button>
    </Shell>
  );
}
