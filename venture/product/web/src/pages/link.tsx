import { type FormEvent, useEffect, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, auth } from "@/lib/auth-client";
import { answerWithPasskey } from "@/lib/touch";
import { HomeLink } from "./setup/parts";
import type { ChallengeOptions } from "../../screens/approve/passkey";

/** Links the WhatsApp number or Telegram account that was sent a code to the person signed in here. */
export function Link() {
  const session = auth.useSession();
  const firms = auth.useListOrganizations();
  const [channel, setChannel] = useState<"whatsapp" | "telegram">("whatsapp");
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);
  // The code typed and the number the server says it is for, waiting for the person's yes (step 24, F-02).
  const [asked, setAsked] = useState<{ code: string; number: string; touch?: ChallengeOptions } | null>(null);
  const [mine, setMine] = useState<Array<{ id: string; channel: "whatsapp" | "telegram"; number: string }>>([]);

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

  async function refresh() {
    const r = await api<{ channels: typeof mine }>("/api/v1/channels");
    if (r.ok) setMine(r.data.channels);
    else setNote({ text: `Your linked numbers could not be read: ${r.error}`, tone: "error" });
  }
  useEffect(() => {
    if (session.data && active) void refresh();
  }, [session.data, active]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code") ?? "").trim();
    setBusy(true);
    setNote(null);
    const r = await api<{ linked: false; number: string; touch?: ChallengeOptions }>("/api/v1/channels/confirm", { method: "POST", body: { channel, code } });
    setBusy(false);
    if (r.ok) setAsked({ code, number: r.data.number, touch: r.data.touch });
    else setNote({ text: r.error, tone: "error" });
  }
  async function yes() {
    if (!asked) return;
    setBusy(true);
    let touch: unknown;
    try {
      // Step 24 (F-28): someone who has a passkey touches it for this very number.
      if (asked.touch) touch = await answerWithPasskey(asked.touch);
    } catch (e) {
      setBusy(false);
      setAsked(null);
      setNote({ text: (e as Error).message, tone: "error" });
      return;
    }
    const r = await api<{ linked: true }>("/api/v1/channels/confirm", { method: "POST", body: { channel, code: asked.code, number: asked.number, touch } });
    setBusy(false);
    setAsked(null);
    setNote(r.ok ? { text: "Linked. Messages from that number now act as you, in your firm and role.", tone: "info" } : { text: r.error, tone: "error" });
    await refresh();
  }
  async function remove(id: string) {
    setBusy(true);
    const r = await api<{ unlinked: true }>("/api/v1/channels/unlink", { method: "POST", body: { id } });
    setBusy(false);
    setNote(r.ok ? { text: "Removed. Messages from that number no longer act as you.", tone: "info" } : { text: r.error, tone: "error" });
    await refresh();
  }
  const nameOf = (c: "whatsapp" | "telegram") => (c === "whatsapp" ? "WhatsApp number" : "Telegram account");

  if (asked) {
    return (
      <Shell title={`Is this your ${nameOf(channel)}?`} description={`This code is for the ${nameOf(channel)} ending ${asked.number}. Once linked, whoever holds it can ask about the books and send documents as you.`}>
        <p className="text-sm">If someone else sent you this code, stop here: it is their phone, not yours.</p>
        <Button className="w-full" disabled={busy} onClick={yes}>Yes, it is mine. Link it</Button>
        <Button variant="outline" className="w-full" disabled={busy} onClick={() => setAsked(null)}>No, do not link it</Button>
      </Shell>
    );
  }

  return (
    <Shell title="Link WhatsApp or Telegram" description="Write to Ledger Desk on WhatsApp or Telegram first. It replies with a code. Enter it here within 10 minutes.">
      <form className="space-y-4" onSubmit={submit}>
        <fieldset className="grid grid-cols-2 gap-2">
          <legend className="sr-only">Channel</legend>
          {(["whatsapp", "telegram"] as const).map((c) => (
            <Button key={c} type="button" variant={channel === c ? "default" : "outline"} aria-pressed={channel === c} onClick={() => setChannel(c)}>
              {c === "whatsapp" ? "WhatsApp" : "Telegram"}
            </Button>
          ))}
        </fieldset>
        <div className="space-y-2">
          <Label htmlFor="code">Code</Label>
          <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={20} className="h-11 text-center text-lg tracking-widest md:text-lg" required />
        </div>
        <Note text={note?.text ?? null} tone={note?.tone} />
        <Button type="submit" className="w-full" disabled={busy}>Continue</Button>
      </form>
      {mine.length ? (
        <section className="space-y-2 border-t pt-5">
          <h2 className="text-sm font-medium">Linked to you</h2>
          <ul className="space-y-2 text-sm">
            {mine.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                <span>{nameOf(l.channel)} ending {l.number}</span>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => remove(l.id)} aria-label={`Remove ${nameOf(l.channel)} ending ${l.number}`}>Remove</Button>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">Lost a phone or changed your number? Remove it here.</p>
        </section>
      ) : null}
      <HomeLink>Back</HomeLink>
    </Shell>
  );
}
