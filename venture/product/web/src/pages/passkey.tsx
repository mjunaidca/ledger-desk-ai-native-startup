import { KeyRoundIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth-client";
import { addPasskey } from "./setup/add-passkey";
import { HomeLink } from "./setup/parts";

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
    try {
      await addPasskey(list.length > 0);
      setNote({ text: "Passkey added. You can now approve and sign from this device.", tone: "info" });
      passkeys.refetch?.();
    } catch (e) {
      setNote({ text: (e as Error).message, tone: "error" });
    }
    setBusy(false);
  }

  return (
    <Shell title="Your passkeys" description="A passkey is your fingerprint, face or device PIN. Approving entries and signing a month need it, so nobody else, and no AI in your browser, can do it for you.">
      {list.length ? (
        <ul className="divide-y rounded-md border text-sm">
          {list.map((p) => (
            <li key={p.id} className="flex items-center gap-3 px-3 py-2">
              <KeyRoundIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 break-words">{p.name ?? "Passkey"}</span>
              <span className="shrink-0 text-muted-foreground">added <time dateTime={new Date(p.createdAt).toISOString()}>{new Date(p.createdAt).toLocaleDateString()}</time></span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{passkeys.isPending ? "Loading…" : "No passkey yet."}</p>
      )}
      {list.length ? <p className="text-sm text-muted-foreground">To add another, you first touch a passkey you already have, then make the new one.</p> : null}
      <Note text={note?.text ?? null} tone={note?.tone} />
      <Button className="w-full" variant={list.length ? "outline" : "default"} disabled={busy || passkeys.isPending} onClick={add}>Add a passkey on this device</Button>
      <HomeLink>Back</HomeLink>
    </Shell>
  );
}
