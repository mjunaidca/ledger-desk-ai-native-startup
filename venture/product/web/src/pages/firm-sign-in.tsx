import { type FormEvent, useEffect, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth } from "@/lib/auth-client";
import { type FirmSignInChange, touchForFirmSignIn } from "@/lib/touch";

type Provider = { providerId: string; issuer: string; domain: string; domainVerified?: boolean };
const TITLE = "Your firm's own sign-in";
const field = (f: FormData, name: string) => String(f.get(name) ?? "").trim();

/** Step 47: the firm's owner connects the firm's identity provider. The server takes the firm from the session, never from this page. */
export function FirmSignIn() {
  const session = auth.useSession();
  const firmId = (session.data?.session as { activeOrganizationId?: string | null } | undefined)?.activeOrganizationId ?? null;
  const [provider, setProvider] = useState<Provider | null | undefined>(undefined);
  const [passwords, setPasswords] = useState<{ off: boolean; tried: boolean; keep: string[] } | null>(null);
  const [proof, setProof] = useState<string | null>(null);
  const [kind, setKind] = useState<"oidc" | "saml">("oidc");
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);
  const id = `sso-${firmId}`;

  async function ask<T>(path: string, body?: unknown, touch?: FirmSignInChange): Promise<T> {
    const headers: Record<string, string> = body === undefined ? {} : { "content-type": "application/json", ...(touch ? await touchForFirmSignIn(touch, firmId ?? "") : {}) };
    const res = await fetch(`/api/auth/sso/${path}`, { method: body === undefined ? "GET" : "POST", credentials: "same-origin", headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const out = (await res.json().catch(() => ({}))) as T & { message?: string };
    if (!res.ok) throw new Error(out.message ?? "That did not work. Nothing was changed.");
    return out;
  }
  async function load() {
    const all = await ask<{ providers: Provider[] }>("providers");
    const mine = all.providers.find((p) => p.providerId === id) ?? null;
    setProvider(mine);
    setPasswords(mine?.domainVerified ? await ask<{ off: boolean; tried: boolean; keep: string[] }>("passwords", {}) : null);
    if (mine && !mine.domainVerified) setProof((await ask<{ domainVerificationToken: string }>("request-domain-verification", {})).domainVerificationToken);
  }
  useEffect(() => {
    if (session.isPending) return;
    if (!session.data) return location.replace("/sign-in?next=/firm-sign-in");
    if (firmId) void load().catch((e: Error) => setNote({ text: e.message, tone: "error" }));
  }, [session.isPending, session.data?.user.id, firmId]);

  async function change(path: FirmSignInChange, body: unknown, done: string) {
    setBusy(true);
    setNote(null);
    try {
      await ask(path, body, path);
      setNote({ text: done, tone: "info" });
    } catch (e) {
      setNote({ text: (e as Error).message, tone: "error" });
    }
    await load().catch(() => undefined);
    setBusy(false);
  }
  function setUp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const domain = field(f, "domain").toLowerCase();
    void change("register", kind === "oidc"
      ? { domain, issuer: field(f, "issuer"), oidcConfig: { clientId: field(f, "clientId"), clientSecret: field(f, "clientSecret"), authorizationEndpoint: field(f, "authorizationEndpoint"), tokenEndpoint: field(f, "tokenEndpoint"), jwksEndpoint: field(f, "jwksEndpoint") } }
      : { domain, samlConfig: { entryPoint: field(f, "entryPoint"), cert: field(f, "cert"), idpMetadata: { entityID: field(f, "entityID") } } }, "Saved. It signs nobody in until you prove the domain is your firm's.");
  }

  const home = <Button variant="outline" className="w-full" asChild><a href="/">Home</a></Button>;
  if (provider === undefined) return <Shell title={TITLE}>{note ? <Note text={note.text} tone={note.tone} /> : <p className="text-sm text-muted-foreground">Loading…</p>}{home}</Shell>;
  const ours = `${location.origin}/api/auth/sso`;
  return (
    <Shell title={TITLE} description="People you have invited can sign in with the account your firm gave them. It never adds anyone, and never approves or signs: that still takes a reviewer's passkey.">
      <Note text={note?.text ?? null} tone={note?.tone} />
      {provider ? (
        <div className="space-y-2 rounded-md border p-3 text-sm">
          <p className="font-medium">{provider.domain}: {provider.domainVerified ? "working" : "waiting for proof of the domain"}</p>
          {provider.domainVerified ? null : (
            <>
              <p>Add this TXT record where your domain's DNS is kept. It can take a few hours to be seen.</p>
              <Copy label="Name" value={`_ledger-desk-${id}.${provider.domain}`} />
              <Copy label="Value" value={proof ? `_ledger-desk-${id}=${proof}` : "Loading…"} />
              <Button className="w-full" disabled={busy} onClick={() => void change("verify-domain", {}, "Proved. Your people can sign in with your firm now.")}>I added it: check now (touch your passkey)</Button>
            </>
          )}
          {passwords ? (
            <div className="space-y-2 border-t pt-2">
              <p className="font-medium">Passwords: {passwords.off ? "off for people who come in through your firm" : "still work"}</p>
              <p>{passwords.off ? "Everyone who has come in through your firm signs in that way or with a passkey." : passwords.tried ? "You can switch them off for everyone who has come in through your firm." : "You can switch them off once one person has signed in with your firm."} Owners keep their password as the way back. Letting passwords work again needs your passkey too.</p>
              {passwords.keep.length ? (
                <details>
                  <summary className="cursor-pointer">{passwords.keep.length === 1 ? "1 person keeps a password" : `${passwords.keep.length} people keep a password`}, because they have not come in through your firm</summary>
                  <p className="text-muted-foreground">Clients, people who also belong to another firm, and members who haven't tried it yet. Remove anyone who has left.</p>
                  <ul className="list-disc pl-5">{passwords.keep.map((e) => <li key={e} className="break-all">{e}</li>)}</ul>
                </details>
              ) : null}
              {passwords.off ? <Button className="w-full" variant="outline" disabled={busy} onClick={() => void change("passwords-on", {}, "Passwords work again.")}>Let passwords work again (touch your passkey)</Button> : <Button className="w-full" variant="outline" disabled={busy || !passwords.tried} onClick={() => void change("passwords-off", {}, "Passwords are off for everyone who has come in through your firm. Anyone signed in now stays signed in, for up to seven days.")}>Switch passwords off (touch your passkey)</Button>}
            </div>
          ) : null}
          <Button className="w-full" variant="outline" disabled={busy} onClick={() => void change("delete-provider", {}, "Removed. Everyone it signed in is signed out now, you too if it signed you in. A passkey or password they have here still works until you remove them from the firm. After you set up another provider, each person signs in here with one of those first; whoever has neither needs removing and a new invitation.")}>Remove it (touch your passkey)</Button>
        </div>
      ) : (
        <form className="space-y-3 rounded-md border p-3" onSubmit={setUp}>
          <div className="flex gap-1" role="radiogroup" aria-label="Kind of sign-in">
            {(["oidc", "saml"] as const).map((k) => <Button key={k} type="button" size="sm" variant={kind === k ? "default" : "outline"} role="radio" aria-checked={kind === k} onClick={() => setKind(k)}>{k === "oidc" ? "OpenID Connect" : "SAML"}</Button>)}
          </div>
          <p className="text-sm">Give these to whoever runs your firm's sign-in:</p>
          {kind === "oidc" ? <Copy label="Redirect address" value={`${ours}/callback/${id}`} /> : <><Copy label="Answer address (ACS)" value={`${ours}/saml2/sp/acs/${id}`} /><Copy label="Our name (entity ID)" value={`${ours}/saml2/sp/metadata?providerId=${id}`} /></>}
          <p className="text-sm">Then type what they give you:</p>
          <Field name="domain" label="Your firm's email domain" placeholder="firm.example" />
          {kind === "oidc" ? (
            <>
              <Field name="issuer" label="Issuer" placeholder="https://" />
              <Field name="clientId" label="Client ID" />
              <Field name="clientSecret" label="Client secret" type="password" />
              <Field name="authorizationEndpoint" label="Authorization endpoint" placeholder="https://" />
              <Field name="tokenEndpoint" label="Token endpoint" placeholder="https://" />
              <Field name="jwksEndpoint" label="Keys endpoint (JWKS)" placeholder="https://" />
            </>
          ) : (
            <>
              <Field name="entryPoint" label="Sign-in address" placeholder="https://" />
              <Field name="entityID" label="Their entity ID" />
              <Label htmlFor="cert">Their signing certificate</Label>
              <textarea id="cert" name="cert" rows={5} required maxLength={10_000} className="w-full rounded-md border bg-transparent p-2 font-mono text-xs" />
            </>
          )}
          <Button type="submit" className="w-full" disabled={busy}>Save (touch your passkey)</Button>
        </form>
      )}
      {home}
    </Shell>
  );
}

const Field = ({ name, label, type = "text", placeholder }: { name: string; label: string; type?: string; placeholder?: string }) => (
  <div className="space-y-1"><Label htmlFor={name}>{label}</Label><Input id={name} name={name} type={type} placeholder={placeholder} autoComplete="off" required /></div>
);
const Copy = ({ label, value }: { label: string; value: string }) => (
  <div className="space-y-1"><p className="text-xs text-muted-foreground">{label}</p><Input readOnly value={value} aria-label={label} onFocus={(e) => e.currentTarget.select()} /></div>
);

// Assumed by Claude:
// - The owner has a passkey. Without one, the touch says so and nothing changes.
