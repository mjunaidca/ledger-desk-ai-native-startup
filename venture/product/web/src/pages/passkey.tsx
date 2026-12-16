import { useEffect, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth-client";
import { touchFor } from "@/lib/touch";

/** Adds a passkey on this device. The approval and signing pages ask for it again at the moment of the decision. */
export function Passkey() {
  const session = auth.useSession();
  const passkeys = auth.useListPasskeys();
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session.isPending && !session.data) location.replace("/sign-in?next=/passkey");
  }, [session.isPending, session.data]);

  const list = passkeys.data ?? [];

  async function add() {
    setBusy(true);
    setNote(null);
    let headers: Record<string, string> = {};
    try {
      if (list.length) headers = await touchFor("passkeys");
    } catch (e) {
      setBusy(false);
      return setNote({ text: (e as Error).message, tone: "error" });
    }
    const r = await auth.passkey.addPasskey({ name: `${navigator.platform || "This device"} (${new Date().toISOString().slice(0, 10)})`, fetchOptions: { headers } });
    setBusy(false);
    if (r?.error) return setNote({ text: r.error.message ?? "No passkey was added.", tone: "error" });
    setNote({ text: "Passkey added. You can now approve and sign from this device.", tone: "info" });
    passkeys.refetch?.();
  }

  return (
    <Shell title="Your passkeys" description="A passkey is your fingerprint, face or device PIN. Approving entries and signing a month need it, so nobody else, and no AI in your browser, can do it for you.">
      {list.length ? (
        <ul className="space-y-1 text-sm">
          {list.map((p) => <li key={p.id} className="rounded-md border px-3 py-2">{p.name ?? "Passkey"} <span className="text-muted-foreground">added {new Date(p.createdAt).toLocaleDateString()}</span></li>)}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{passkeys.isPending ? "Loading…" : "No passkey yet."}</p>
      )}
      {list.length ? <p className="text-sm text-muted-foreground">To add another, you first touch a passkey you already have, then make the new one.</p> : null}
      <Note text={note?.text ?? null} tone={note?.tone} />
      <Button className="w-full" disabled={busy || passkeys.isPending} onClick={add}>Add a passkey on this device</Button>
      <Button variant="link" className="w-full" asChild><a href="/">Back</a></Button>
    </Shell>
  );
}
