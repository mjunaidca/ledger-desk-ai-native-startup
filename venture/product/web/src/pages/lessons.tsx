import { useEffect, useState } from "react";
import type { ChallengeOptions } from "../../screens/approve/passkey";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, auth } from "@/lib/auth-client";
import { answerWithPasskey } from "@/lib/touch";

type State = "proposed" | "rejected" | "gated" | "approved" | "canary" | "released" | "retired";
type Lesson = { candidateId: string; memoryId: string | null; state: State; lesson: string | null; months: string[]; releases: number[]; gate: { result: "passed" | "rejected"; cases: number; targets: number; targetsRight: number; broken: number; judgeWhy: string | null; hidden: string[] } | null };
type Side = { jobs: number; corrected: number; critical: number; withMinutes: number; minutes: number | null; cost: number | null };
type Got = { firmId: string; clients: Array<{ clientId: string; lessons: Lesson[] }>; releases: { active: number; canary: number | null; compared: { canary: Side; current: Side } | null; canTry: boolean; off: boolean; all: Array<{ no: number; at: string; tried: boolean; rolledBack: boolean }> } };
const TITLE = "What the worker learned";
const STATES: Record<State, string> = {
  proposed: "Not tested yet", rejected: "Failed its test", gated: "Passed its test. Waiting for you", approved: "Approved, not used yet",
  canary: "Being tried on some months", released: "In use", retired: "No longer used",
};

/** Said without the words themselves: the server only tells where the privacy check would hide something, and what kind. */
const HIDES = (hidden: string[]) => (hidden.every((h) => h.startsWith("name:")) ? "Our privacy check takes the supplier's name for a personal detail, such as a person's name." : "Our privacy check found something in the lesson that looks like a personal detail.");

/** Step 44: a reviewer approves each lesson, then says which release of them the firm's months get. */
export function LessonsPage() {
  const session = auth.useSession();
  const firms = auth.useListOrganizations();
  const [got, setGot] = useState<Got | null>(null);
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);
  const asked = new URLSearchParams(location.search).get("firm");

  async function load() {
    const r = await api<Got>("/api/v1/lessons");
    // Refused: what was on the screen may no longer be theirs to see.
    if (!r.ok) return setGot(null), setNote({ text: r.error, tone: "error" });
    setGot(r.data);
  }
  useEffect(() => {
    if (session.isPending) return;
    if (!session.data) location.replace(`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`);
    else void load();
  }, [session.isPending, session.data?.user.id]);

  async function send<T>(act: string, body: Record<string, unknown>, done: string | ((r: T) => string), needsTouch = false) {
    if (!got) return;
    setBusy(true);
    setNote(null);
    try {
      let touch = {};
      if (needsTouch) {
        // Asked for this exact act, so the touch counts for nothing else.
        const t = await api<{ touch: ChallengeOptions }>("/api/v1/lessons/touch", { method: "POST", body: { firmId: got.firmId, act, ...body } });
        if (!t.ok) throw new Error(t.error);
        touch = { touch: await answerWithPasskey(t.data.touch) };
      }
      const r = await api<T>(`/api/v1/lessons/${act}`, { method: "POST", body: { firmId: got.firmId, ...body, ...touch } }).catch(() => null);
      // A yes that was refused, or whose answer was lost: the reason may be a private detail in that lesson. So it leaves the page now, and
      // comes back only as the server shows it, if the page can be read again.
      if (act === "approve" && !r?.ok) setGot({ ...got, clients: got.clients.map((c) => ({ ...c, lessons: c.lessons.filter((l) => l.candidateId !== body.candidateId) })) });
      if (!r) throw new Error("We could not tell whether that worked. Reload this page to see.");
      if (!r.ok) throw new Error(r.error);
      setNote({ text: typeof done === "string" ? done : done(r.data), tone: "info" });
    } catch (e) {
      setNote({ text: (e as Error).message, tone: "error" });
    }
    await load().catch(() => setNote({ text: "We could not load this page again. Reload it to see what is saved.", tone: "error" }));
    setBusy(false);
  }

  const home = <Button variant="outline" className="w-full" asChild><a href="/">Home</a></Button>;
  if (!got) return <Shell title={TITLE}>{note ? <><Note text={note.text} tone={note.tone} />{home}</> : <p className="text-sm text-muted-foreground">Loading…</p>}</Shell>;
  if (asked && asked !== got.firmId) return <Shell title={TITLE}><Note text="This link is for another firm than the one you are working in. Switch firm on the home page, then open it again." tone="error" />{home}</Shell>;
  const { active, canary, compared, canTry, all } = got.releases;
  const newest = all[0];
  const waiting = got.clients.some((c) => c.lessons.some((l) => l.state === "approved"));
  return (
    <Shell title={TITLE} description={`Firm: ${firms.data?.find((f) => f.id === got.firmId)?.name ?? got.firmId}. The worker proposes a lesson when you filed the same kind of line the same way in at least three months. A lesson only adds a suggestion to a question. It never files anything.`}>
      <Note text={note?.text ?? null} tone={note?.tone} />
      {got.releases.off ? <p className="rounded-md border p-3 text-sm">Learning is switched off for your firm. The worker collects nothing new for lessons and suggests nothing from them. You can still take a lesson or a release back.</p> : null}
      {got.clients.map((c) => (
        <div key={c.clientId} className="space-y-2 rounded-md border p-3 text-sm">
          <p className="font-medium">{c.clientId}</p>
          {c.lessons.length === 0 ? <p className="text-muted-foreground">No lessons yet.</p> : null}
          {c.lessons.map((l) => (
            <div key={l.candidateId} className="space-y-1 border-t pt-2">
              <p>{l.lesson ?? `A lesson from ${l.months.join(", ")}. Its words are not shown${l.gate?.hidden.length ? "" : ", because our privacy check has not cleared them. Load this page again in a minute"}.`}</p>
              <p className="text-muted-foreground">{STATES[l.state]}{l.releases.length ? `. In release ${l.releases.join(", ")}` : ""}.</p>
              {l.gate ? <p className="text-muted-foreground">Tried on {l.gate.cases} test cases: {l.gate.targetsRight} of {l.gate.targets} about this supplier right, {l.gate.broken} made worse.{l.gate.hidden.length ? ` ${HIDES(l.gate.hidden)}` : ""}{l.gate.judgeWhy ? ` The second model said: "${l.gate.judgeWhy}"` : ""}</p> : null}
              {l.state === "gated" && l.lesson && !got.releases.off ? <Button className="w-full" disabled={busy} onClick={() => void send("approve", { clientId: c.clientId, candidateId: l.candidateId }, "Approved. It is used once it is in a release.", true)}>Approve this lesson (touch your passkey)</Button> : null}
              {l.memoryId && l.state !== "retired" ? <Button className="w-full" variant="outline" disabled={busy} onClick={() => void send("revoke", { clientId: c.clientId, memoryId: l.memoryId }, "Taken back. No month gets it from now on.")}>Take this lesson back</Button> : null}
            </div>
          ))}
          <details className="border-t pt-2">
            <summary>Add a test case</summary>
            <p className="py-2 text-muted-foreground">A bank line you made up or changed, and the account it belongs in. Every lesson is tried on it from now on, so a lesson that gets it wrong stops. It can't be taken out again here.</p>
            <form className="space-y-2" onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const v = new FormData(form);
              void send<{ said: string; kept: string }>("case", { clientId: c.clientId, about: v.get("about"), words: v.get("words"), expected: String(v.get("expected")).trim() || null }, (r) => { form.reset(); return r.said === "already" ? "That test case was there already." : `Added, kept as: "${r.kept}"`; });
            }}>
              <Input name="about" aria-label="Which supplier it is about" placeholder="Which supplier it is about" maxLength={80} required />
              <Input name="words" aria-label="The bank line" placeholder="The bank line" maxLength={300} required />
              <Input name="expected" aria-label="Account number, or empty when nothing should be suggested" placeholder="Account number, or empty for no suggestion" maxLength={40} />
              <Button type="submit" variant="outline" className="w-full" disabled={busy}>Add this test case</Button>
            </form>
          </details>
          <details className="border-t pt-2">
            <summary>Report a critical error in a month</summary>
            <p className="py-2 text-muted-foreground">For a wrong suggestion that reached the books. If that month got its lessons from one release, that release stops now. If it had more than one, you say below which to take back.</p>
            <form className="space-y-2" onSubmit={(e) => {
              e.preventDefault();
              void send<{ said: string }>("critical", { clientId: c.clientId, month: new FormData(e.currentTarget).get("month") }, (r) => (r.said === "rolled back" ? "Noted. That month's release was taken back." : r.said === "more than one" ? "Noted. That month had more than one release, so none was taken back. If the wrong suggestion came from the one below, take it back there." : r.said === "recorded" ? "Noted. That month had no lessons." : "Noted. That month's release was not in use any more."));
            }}>
              <Input name="month" type="month" aria-label="Which month" required />
              <Button type="submit" variant="outline" className="w-full" disabled={busy}>Report it</Button>
            </form>
          </details>
        </div>
      ))}

      <div className="space-y-2 rounded-md border p-3 text-sm">
        <p className="font-medium">Releases</p>
        <p>{active ? `Release ${active} is in use.` : canary ? "" : "No release is in use, so the worker suggests nothing."}{canary ? ` Release ${canary} is being tried.` : ""}{canary && !active ? " Until it is promoted, only the months in its trial get suggestions." : ""}</p>
        {compared ? (
          <table className="w-full text-left">
            <thead><tr><th className="font-normal text-muted-foreground">Months that ended</th><th className="font-normal">Release {canary}</th><th className="font-normal">The others</th></tr></thead>
            <tbody>
              {([["Months", "jobs"], ["Corrected by a reviewer", "corrected"], ["Critical errors", "critical"], ["With known review minutes", "withMinutes"], ["Average review minutes", "minutes"], ["Average model cost, USD", "cost"]] as const).map(([say, k]) => (
                <tr key={k}><td>{say}</td><td>{compared.canary[k] ?? "Not known"}</td><td>{compared.current[k] ?? "Not known"}</td></tr>
              ))}
            </tbody>
          </table>
        ) : null}
        {!got.releases.off && canary === null && (waiting || (newest && newest.no !== active && !newest.rolledBack)) ? <Button className="w-full" variant="outline" disabled={busy} onClick={() => void send<{ no: number; passed: boolean; hidden: string[] }>("release", {}, (r) => (r.passed ? `Release ${r.no} passed its check and can be tried.` : `Release ${r.no} failed its check, so it can't be tried.${r.hidden.length ? ` ${HIDES(r.hidden)}` : ""}`))}>Put the approved lessons in a release and check it</Button> : null}
        {!got.releases.off && newest && canary === null && newest.no !== active && !newest.rolledBack ? (
          canTry ? <Button className="w-full" disabled={busy} onClick={() => void send("try", { no: newest.no, over: active }, `Release ${newest.no} is being tried on some of the firm's months.`, true)}>Try release {newest.no} on some months (touch your passkey)</Button>
            : <p className="text-muted-foreground">Ledger Desk has not set your firm's share of months yet, so release {newest.no} can't be tried.</p>
        ) : null}
        {canary && !got.releases.off ? <Button className="w-full" disabled={busy} onClick={() => void send("promote", { no: canary }, `Release ${canary} is in use for every month.`, true)}>Use release {canary} for every month (touch your passkey)</Button> : null}
        {canary ?? active ? <Button className="w-full" variant="outline" disabled={busy} onClick={() => void send("back", { no: canary ?? active }, `Release ${canary ?? active} was taken back.`)}>Take release {canary ?? active} back</Button> : null}
      </div>
      {home}
    </Shell>
  );
}
