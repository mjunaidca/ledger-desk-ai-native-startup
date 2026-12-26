import { type FormEvent, useEffect, useRef, useState } from "react";
import type { ChallengeOptions } from "../../screens/approve/passkey";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { api, auth } from "@/lib/auth-client";
import { answerWithPasskey } from "@/lib/touch";
import { cn } from "@/lib/utils";
import { HomeLink, Loading, Section, State } from "./setup/parts";
import { choose, connecting, type Drafts, readAgain, saved, typedFor, typing } from "@/lib/typed-rules";
import { FIRM_ROLES, type FirmRole } from "../../../src/auth/roles";

type Skill = { for: { scope: "firm" } | { scope: "client"; clientId: string }; name: string; version: number; files: Record<string, string>; fingerprint: string; approved: { at: string } | null; withdrawn: boolean };
type Got = { firmId: string; owner: boolean; clients: string[]; skills: Skill[]; connect?: FirmRole[] | null };
const TITLE = "Your firm's rules for AI apps";
const day = (iso: string) => new Date(iso).toLocaleDateString();
const about = (s: Skill) => (s.for.scope === "client" ? s.for.clientId : "The whole firm");

/** Step 39: the firm types its own rules, its owner approves the exact words, and says who may connect an AI app. */
export function SkillsPage() {
  const session = auth.useSession();
  const [got, setGot] = useState<Got | null>(null);
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState<Drafts>({});
  const asked = new URLSearchParams(location.search).get("firm");

  // Only the newest reading is shown: an older answer that comes late may be about another firm, or before a change.
  const reading = useRef(0);
  const sending = useRef(false);
  async function load() {
    const mine = ++reading.current;
    const r = await api<Got>("/api/v1/skills");
    if (mine !== reading.current) return;
    // Refused: what was on the screen may no longer be theirs to see.
    if (!r.ok) return setGot(null), setNote({ text: r.error, tone: "error" });
    setGot(r.data);
    const read = { userId: session.data?.user.id ?? "", firmId: r.data.firmId };
    setDrafts((d) => readAgain(d, read, r.data.connect ?? null));
  }
  const notLoaded = () => setNote({ text: "We could not load this page again. Reload it to see what is saved.", tone: "error" });
  useEffect(() => {
    if (session.isPending) return;
    if (!session.data) location.replace(`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`);
    else void load().catch(notLoaded);
  }, [session.isPending, session.data?.user.id]);
  // Another tab may have switched the firm, or the owner may have changed the rules, while this page was away.
  useEffect(() => {
    if (!session.data) return;
    const back = () => {
      if (document.visibilityState === "visible" && !sending.current) void load().catch(notLoaded);
    };
    window.addEventListener("focus", back);
    document.addEventListener("visibilitychange", back);
    return () => {
      window.removeEventListener("focus", back);
      document.removeEventListener("visibilitychange", back);
    };
  }, [session.data?.user.id]);

  async function send(path: string, body: Record<string, unknown>, done: string, needsTouch = false, onSaved?: () => void) {
    if (!got) return;
    setBusy(true);
    sending.current = true;
    setNote(null);
    try {
      let touch = {};
      if (needsTouch) {
        // Asked for this exact change, so the touch counts for nothing else.
        const asked = await api<{ touch: ChallengeOptions }>("/api/v1/skills/touch", { method: "POST", body: { firmId: got.firmId, ...body } });
        if (!asked.ok) throw new Error(asked.error);
        touch = { touch: await answerWithPasskey(asked.data.touch) };
      }
      const r = await api(`/api/v1/skills/${path}`, { method: "POST", body: { firmId: got.firmId, ...body, ...touch } }).catch(() => null);
      if (!r) throw new Error("We could not tell whether that worked. Reload this page to see.");
      if (!r.ok) throw new Error(r.error);
      setNote({ text: done, tone: "info" });
      onSaved?.();
    } catch (e) {
      setNote({ text: (e as Error).message, tone: "error" });
    }
    await load().catch(notLoaded);
    sending.current = false;
    setBusy(false);
  }

  const home = <HomeLink />;
  if (!got) return <Shell title={TITLE}>{note ? <><Note text={note.text} tone={note.tone} />{home}</> : <Loading />}</Shell>;
  if (asked && asked !== got.firmId) return <Shell title={TITLE}><Note text="This link is for another firm than the one you are working in. Switch firm on the home page, then open it again." tone="error" />{home}</Shell>;
  const names = [...new Set(got.skills.map((s) => s.name))];
  const waitsFor = (n: string) => { const newest = got.skills.find((s) => s.name === n)!; return !newest.approved && !newest.withdrawn; };
  const waiting = names.filter(waitsFor).length;
  // What waits for the owner comes first.
  const byNeed = [...names].sort((a, b) => Number(waitsFor(b)) - Number(waitsFor(a)));
  // What is typed belongs to this person in this firm: another firm's page starts with its own (web/src/lib/typed-rules.ts).
  const here = { userId: session.data?.user.id ?? "", firmId: got.firmId };
  const typed = typedFor(drafts, here);
  const { client, words } = typed;
  const rule = got.connect ?? null;
  const { roles, changed, overtaken } = connecting(typed, rule);
  function write(e: FormEvent) {
    e.preventDefault();
    void send("write", { clientId: client, words }, "Saved as a draft. No AI app gets it until the firm's owner approves it.", false, () => setDrafts((d) => saved(d, here, "words", words)));
  }
  return (
    <Shell title={TITLE} description="An AI app that supports skills can load the approved rules before it prepares a month. Not every app does yet.">
      <Note text={note?.text ?? null} tone={note?.tone} />
      <Section title="Rules you have" aside={waiting ? <State tone="warn">{waiting} waiting for the owner</State> : null}>
        {names.length === 0 ? <p className="text-sm text-muted-foreground">No rules yet.</p> : null}
        {byNeed.map((n) => {
          const all = got.skills.filter((s) => s.name === n);
          const used = all.find((s) => s.approved && !s.withdrawn);
          const newest = all[0]!;
          const waits = !newest.approved && !newest.withdrawn;
          return (
            <div key={n} className={cn("space-y-2 rounded-md border p-3 text-sm", waits && "border-warn/40")}>
              <h3 className="font-medium">{about(newest)}</h3>
              <p>{used ? `In use: version ${used.version}, approved ${day(used.approved!.at)}.` : "Nothing in use."}</p>
              {used ? <Words s={used} label={`Read version ${used.version}`} /> : null}
              {waits ? <p>Waiting for the owner: version {newest.version}.</p> : null}
              {waits ? <Words key={newest.fingerprint} s={newest} label={`Read version ${newest.version}`} open /> : null}
              {waits && got.owner ? <Button className="h-auto min-h-9 w-full whitespace-normal" disabled={busy} onClick={() => void send("approve", { name: n, version: newest.version, fingerprint: newest.fingerprint }, `Approved. AI apps get version ${newest.version} the next time they ask.`, true)}>Approve these exact words (touch your passkey)</Button> : null}
              {got.owner && (used || waits) ? <Button className="w-full" variant="outline" disabled={busy} onClick={() => void send("withdraw", { name: n }, "Taken back. AI apps no longer get these rules. A copy already loaded can't be deleted.")}>Take these rules back</Button> : null}
            </div>
          );
        })}
      </Section>

      <Section title="Write rules">
        <form className="space-y-3" onSubmit={write}>
          <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Who the rules are about">
            {[null, ...got.clients].map((c) => <Button key={c ?? ""} type="button" size="sm" variant={client === c ? "default" : "outline"} role="radio" aria-checked={client === c} onClick={() => setDrafts((d) => typing(d, here, { client: c }))}>{c ?? "The whole firm"}</Button>)}
          </div>
          <Label htmlFor="words">Your rules, one on each line</Label>
          <textarea id="words" name="words" value={words} onChange={(e) => { const words = e.target.value; setDrafts((d) => typing(d, here, { words })); }} rows={5} maxLength={8000} required className="w-full rounded-md border border-input bg-transparent p-2 text-sm" placeholder="Fuel is always the van, never the owner's car." />
          <p className="text-sm text-muted-foreground">{client === null ? "Any of your staff who may connect an AI app can load and copy these. Leave out anything about one client." : "Only staff who work on this client can load these, and they can copy them."} New rules replace the old ones, so write them all. Leave out passwords and private people's details.</p>
          <Button type="submit" variant={waiting && got.owner ? "outline" : "default"} className="w-full" disabled={busy}>Save as a draft</Button>
        </form>
      </Section>

      {got.owner ? (
        <Section title="Who may connect an AI app">
          <p className="text-sm text-muted-foreground">{got.connect ? "You chose this." : "You have not chosen, so everyone in the firm may."} A change counts at once, also for people already connected.</p>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Roles that may connect an AI app">
            {FIRM_ROLES.map((r) => <Button key={r} type="button" size="sm" variant={roles.includes(r) ? "default" : "outline"} aria-pressed={roles.includes(r)} onClick={() => setDrafts((d) => choose(d, here, r, rule))}>{r === "client" ? "client's contact" : r}</Button>)}
          </div>
          {overtaken ? <p className="text-sm">This was changed somewhere else after you began. These are the saved roles now: choose again.</p> : null}
          <Button className="h-auto min-h-9 w-full whitespace-normal" variant="outline" disabled={busy || !changed} onClick={() => void send("connect-rule", { roles, seen: rule }, roles.length ? "Saved." : "Saved. Nobody in the firm may connect an AI app now.", true, () => setDrafts((d) => saved(d, here, "roles")))}>Save who may connect (touch your passkey)</Button>
        </Section>
      ) : null}
      {home}
    </Shell>
  );
}

/** The whole file, as the AI gets it: what the owner approves is what they can read here. */
function Words({ s, label, open = false }: { s: Skill; label: string; open?: boolean }) {
  return (
    <details open={open}>
      <summary className="cursor-pointer">{label}</summary>
      <pre className="mt-1 max-h-72 overflow-auto whitespace-pre-wrap rounded-md bg-muted p-2 text-xs">{s.files["SKILL.md"]}</pre>
    </details>
  );
}
