import { type FormEvent, useEffect, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, auth } from "@/lib/auth-client";

/** Links the WhatsApp number or Telegram account that was sent a code to the person signed in here. */
export function Link() {
  const session = auth.useSession();
  const firms = auth.useListOrganizations();
  const [channel, setChannel] = useState<"whatsapp" | "telegram">("whatsapp");
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session.isPending && !session.data) location.replace(`/sign-in?next=${encodeURIComponent("/link")}`);
  }, [session.isPending, session.data]);

  // The link is kept in one firm, so the session must be in one. With several, the person picks on the first page.
  const active = (session.data?.session as { activeOrganizationId?: string | null } | undefined)?.activeOrganizationId;
  useEffect(() => {
    if (!session.data || active || !firms.data) return;
    const only = firms.data.length === 1 ? firms.data[0] : undefined;
    if (only) void auth.organization.setActive({ organizationId: only.id });
    else setNote({ text: "Choose your firm on the first page, then come back here.", tone: "error" });
  }, [session.data, active, firms.data]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code") ?? "").trim();
    setBusy(true);
    setNote(null);
    const r = await api<{ linked: true }>("/api/v1/channels/confirm", { method: "POST", body: { channel, code } });
    setBusy(false);
    setNote(r.ok ? { text: "Linked. Messages from that number now act as you, in your firm and role.", tone: "info" } : { text: r.error, tone: "error" });
  }

  return (
    <Shell title="Link WhatsApp or Telegram" description="Write to Ledger Desk on WhatsApp or Telegram first. It replies with a code. Enter it here within 10 minutes.">
      <form className="space-y-4" onSubmit={submit}>
        <fieldset className="flex gap-2">
          <legend className="sr-only">Channel</legend>
          {(["whatsapp", "telegram"] as const).map((c) => (
            <Button key={c} type="button" variant={channel === c ? "default" : "outline"} aria-pressed={channel === c} onClick={() => setChannel(c)}>
              {c === "whatsapp" ? "WhatsApp" : "Telegram"}
            </Button>
          ))}
        </fieldset>
        <div className="space-y-2">
          <Label htmlFor="code">Code</Label>
          <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={20} required />
        </div>
        <Note text={note?.text ?? null} tone={note?.tone} />
        <Button type="submit" className="w-full" disabled={busy}>Link</Button>
      </form>
      <Button variant="link" className="w-full" asChild><a href="/">Back</a></Button>
    </Shell>
  );
}
