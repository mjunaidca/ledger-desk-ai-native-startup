import { type FormEvent, useEffect, useState } from "react";
import { Note } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/auth-client";
import { answerWithPasskey } from "@/lib/touch";
import type { ChallengeOptions } from "../../screens/approve/passkey";
import { type FirmRole, hasRole, may } from "../../../src/auth/roles";

/** What /api/v1/keys and /api/v1/webhooks show (src/api/company.ts). Never a key or a secret again. */
type Key = { id: string; name: string; scope: "viewer" | "preparer"; clientIds: string[]; cancelled: boolean };
type Keys = { keys: Key[]; clients: string[]; touch?: ChallengeOptions };
type Hook = { id: string; url: string; event: string; clientIds?: string[]; madeAt: string };
const SCOPES = { viewer: "read only", preparer: "read, draft entries and start a month" } as const;

/** A key or secret, shown this one time. It is kept in no list and leaves the page when it is closed or reloaded. */
function Once({ what, value, done }: { what: string; value: string; done: () => void }) {
  return (
    <div className="space-y-1 rounded-md border p-2" role="status">
      <p className="text-sm">Copy {what} now. We cannot show it again.</p>
      <Input readOnly value={value} aria-label={what} onFocus={(e) => e.currentTarget.select()} />
      <Button size="sm" variant="outline" onClick={done}>I have copied it</Button>
    </div>
  );
}

/** Step 29: the firm's own software. Only the owner sees this, and making a key needs a touch of their passkey. */
export function CompanyApi() {
  const [seen, setSeen] = useState<Keys | null>(null);
  const [hooks, setHooks] = useState<Hook[]>([]);
  /** Step 45: false while Ledger Desk's webhooks are off: no address can be added and none is told. */
  const [sending, setSending] = useState(false);
  const [scope, setScope] = useState<Key["scope"]>("viewer");
  const [picked, setPicked] = useState<string[]>([]);
  /** Step 45: the one client whose accountant this address belongs to, or none for the firm's own program. */
  const [toSign, setToSign] = useState("");
  const [once, setOnce] = useState<{ what: string; value: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const [k, h] = await Promise.all([api<Keys>("/api/v1/keys"), api<{ sending: boolean; webhooks: Hook[] }>("/api/v1/webhooks")]);
    if (!k.ok || !h.ok) return setError("Your keys could not be loaded. Reload the page.");
    setSeen(k.data);
    setHooks(h.data.webhooks);
    setSending(h.data.sending);
  }
  useEffect(() => void load(), []);

  async function run(act: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await act();
    } catch (e) {
      setError((e as Error).message);
    }
    // The list is read again after a refusal too: a passkey request is good for one try only.
    await load();
    setBusy(false);
  }
  async function send<T>(path: string, body: unknown): Promise<T> {
    const r = await api<T>(path, { method: "POST", body });
    if (!r.ok) throw new Error(r.error);
    return r.data;
  }

  function makeKey(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = String(new FormData(form).get("key-name") ?? "").trim();
    void run(async () => {
      if (!picked.length) throw new Error("Choose at least one client for this key.");
      if (!seen?.touch) throw new Error("Add a passkey to your account first. No key was made.");
      const made = await send<{ key: string }>("/api/v1/keys", { name, scope, clientIds: picked, touch: await answerWithPasskey(seen.touch) });
      setOnce({ what: "the new key", value: made.key });
      form.reset();
      setPicked([]);
    });
  }
  function addHook(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const url = String(new FormData(form).get("hook-url") ?? "").trim();
    void run(async () => {
      const made = await send<{ secret: string }>("/api/v1/webhooks", toSign ? { url, event: "month.ready_to_sign", clientIds: [toSign] } : { url });
      setOnce({ what: "the signing secret of this address", value: made.secret });
      form.reset();
    });
  }

  if (!seen) return error ? <Note text={error} tone="error" /> : null;
  return (
    <div className="space-y-3 rounded-md border p-3">
      <p className="text-sm font-medium">Your firm's own software</p>
      <p className="text-sm text-muted-foreground">
        A key lets a program of yours read a client's month without anyone signing in. No key can approve, sign or invite. Anyone who has the key can use
        it, so give it only to the program, and cancel it here if it leaks. <a className="underline" href="/api/v1/openapi.json">What a program can call</a>
      </p>
      <Note text={error} tone="error" />
      {once ? <Once {...once} done={() => setOnce(null)} /> : null}

      {seen.keys.map((k) => (
        <div key={k.id} className="space-y-1">
          <p className="text-sm">{k.name}: {k.cancelled ? "cancelled" : SCOPES[k.scope]}, for {k.clientIds.join(", ")}</p>
          {k.cancelled ? null : <Button size="sm" variant="outline" disabled={busy} onClick={() => void run(async () => void (await send(`/api/v1/keys/${k.id}/cancel`, {})))}>Cancel {k.name}</Button>}
        </div>
      ))}
      {seen.clients.length ? (
        <form className="space-y-2" onSubmit={makeKey}>
          <Label htmlFor="key-name">Make a key for a program</Label>
          <Input id="key-name" name="key-name" placeholder="its name, such as month-end script" maxLength={80} required />
          <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="What the key may do">
            {(Object.keys(SCOPES) as Key["scope"][]).map((s) => (
              <Button key={s} type="button" size="sm" variant={scope === s ? "default" : "outline"} role="radio" aria-checked={scope === s} onClick={() => setScope(s)}>{SCOPES[s]}</Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Clients the key is for">
            {seen.clients.map((c) => (
              <Button key={c} type="button" size="sm" variant={picked.includes(c) ? "default" : "outline"} aria-pressed={picked.includes(c)} onClick={() => setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]))}>{c}</Button>
            ))}
          </div>
          <Button type="submit" className="w-full" disabled={busy}>Make the key (touch your passkey)</Button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">Your firm has no client yet, so there is nothing for a key to read.</p>
      )}

      {hooks.map((h) => (
        <div key={h.id} className="space-y-1">
          <p className="break-all text-sm">{sending ? "We tell" : "Off for now: once messages are on we tell"} {h.url} when {h.clientIds ? `a month of ${h.clientIds.join(", ")} is ready to sign` : "a client's month is signed"}.</p>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => void run(async () => void (await send(`/api/v1/webhooks/${h.id}/remove`, {})))}>Stop telling this address</Button>
        </div>
      ))}
      {sending ? <form className="space-y-2" onSubmit={addHook}>
        <Label htmlFor="hook-url">Tell a program about your clients' months</Label>
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="What the address is told">
          {["", ...seen.clients].map((c) => (
            <Button key={c || "all"} type="button" size="sm" variant={toSign === c ? "default" : "outline"} role="radio" aria-checked={toSign === c} onClick={() => setToSign(c)}>{c ? `${c} is ready to sign` : "any month is signed"}</Button>
          ))}
        </div>
        <Input id="hook-url" name="hook-url" type="url" placeholder="https://your-program.example/ledger" required />
        <Button type="submit" variant="outline" className="w-full" disabled={busy}>Add this address</Button>
      </form> : <p className="text-sm text-muted-foreground">Telling a program about a month is not switched on yet, so no address can be added. A program with a key can ask how a month stands.</p>}
    </div>
  );
}

type States = Record<"worker" | "chat" | "month", "draft" | "active" | "suspended" | "retired">;

/** Step 29: the AI worker's month work can wait while chats go on. Anyone who may press Stop may pause it; a reviewer lets it go on. */
export function WorkerSwitch({ roles }: { roles: readonly FirmRole[] }) {
  const [states, setStates] = useState<States | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // A read that fails is said, as the stop switch beside it does: an empty space reads as "nothing is paused" (Codex, 25 December 2026).
  const [unread, setUnread] = useState(false);
  useEffect(() => void api<States>("/api/v1/worker").then((r) => (r.ok ? setStates(r.data) : setUnread(true)), () => setUnread(true)), []);
  if (unread) return <div className="space-y-2 rounded-md border p-3"><p className="text-sm font-medium">The AI's month work</p><Note text="We could not check whether month work is paused. Reload the page." tone="error" /></div>;
  if (!states) return null;
  const paused = states.month === "suspended";
  const mayPress = paused ? hasRole(roles, "reviewer") : may(roles, "stop_switch_on");
  async function press() {
    setBusy(true);
    setError(null);
    const r = await api<States>("/api/v1/worker", { method: "POST", body: { place: "month", state: paused ? "active" : "suspended" } });
    setBusy(false);
    if (r.ok) setStates(r.data);
    else setError(r.error);
  }
  return (
    <div className="space-y-2 rounded-md border p-3">
      <p className="text-sm font-medium">The AI's month work: {paused ? "paused" : "on"}</p>
      <p className="text-sm text-muted-foreground">
        {paused ? "No month moves and none can be started. Chats still work." : "Pausing holds every client's month where it is. Chats still work."}
        {paused && !mayPress ? " A reviewer can let it go on." : ""}
      </p>
      <Note text={error} tone="error" />
      {mayPress ? <Button size="sm" variant="outline" disabled={busy} onClick={() => void press()}>{paused ? "Let month work go on" : "Pause month work"}</Button> : null}
    </div>
  );
}

/**
 * Step 35: the firm's stop switch. It holds back all of the AI's new work in the firm, chats included; a post whose
 * outcome is not known is still settled. Until step 35 it had no button, so a runbook could not send anyone to it.
 */
export function StopSwitch({ roles }: { roles: readonly FirmRole[] }) {
  const [stopped, setStopped] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => void api<{ stopped: boolean }>("/api/v1/stop").then((r) => (r.ok ? setStopped(r.data.stopped) : setError("We could not check the stop switch. Reload the page."))), []);
  const mayPress = stopped ? hasRole(roles, "reviewer") : may(roles, "stop_switch_on");
  async function press() {
    setBusy(true);
    setError(null);
    const r = await api<{ stopped: boolean }>(stopped ? "/api/v1/stop/release" : "/api/v1/stop", { method: "POST", body: {} });
    setBusy(false);
    if (r.ok) setStopped(r.data.stopped);
    else setError(r.error);
  }
  return (
    <div className="space-y-2 rounded-md border p-3">
      <p className="text-sm font-medium">{stopped === null ? "Stop switch" : stopped ? "Ledger Desk is stopped for your firm" : "Stop switch: off"}</p>
      <p className="text-sm text-muted-foreground">
        {stopped
          ? `The AI starts no new work, in months or chats. ${mayPress ? "Letting it go on does not restart a month that stopped: carry each one on from your clients' table." : "A reviewer can let it go on."}`
          : "Stopping holds back all of the AI's new work in your firm, months and chats. Nothing in the books is undone."}
      </p>
      <Note text={error} tone="error" />
      {stopped !== null && mayPress ? <Button size="sm" variant={stopped ? "outline" : "destructive"} disabled={busy} onClick={() => void press()}>{stopped ? "Let the work go on" : "Stop all AI work"}</Button> : null}
    </div>
  );
}

// Assumed by Claude: the stop switch asks for no passkey touch, so that stopping is quick; only a reviewer lets it go on.
// Assumed by Claude: one passkey touch for each key is little to ask, because a key works until it is cancelled.
