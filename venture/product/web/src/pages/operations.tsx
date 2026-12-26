import { useEffect, useState } from "react";
import type { ChallengeOptions } from "../../screens/approve/passkey";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { api, auth } from "@/lib/auth-client";
import { answerWithPasskey } from "@/lib/touch";
import type { Answer, Case, Filed } from "../../../src/operations/case";

const when = (iso: string) => new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
const words = (name: string) => name.replaceAll("_", " ");
const DONE: Record<Answer, string> = { approved: "You said yes.", refused: "You said no. Nothing is done.", handled: "Marked as handled." };

/** Step 46: our own company's cases. For every other firm the server says there is no such page. */
export function OperationsPage() {
  const session = auth.useSession();
  const [cases, setCases] = useState<Case[] | null>(null);
  const [filed, setFiled] = useState<Filed[]>([]);
  const [faults, setFaults] = useState<string[]>([]);
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const r = await api<{ cases: Case[]; filed: Filed[]; faults: string[] }>("/api/v1/operations");
    if (!r.ok) return setCases(null), setNote({ text: r.error, tone: "error" });
    setCases(r.data.cases);
    setFiled(r.data.filed);
    setFaults(r.data.faults);
  }
  useEffect(() => {
    if (session.isPending) return;
    if (!session.data) location.replace(`/sign-in?next=${encodeURIComponent(location.pathname)}`);
    else void load();
  }, [session.isPending, session.data?.user.id]);

  async function answer(n: number, what: Answer) {
    setBusy(true);
    setNote(null);
    try {
      let touch = {};
      if (what === "approved") {
        const asked = await api<{ touch: ChallengeOptions }>(`/api/v1/operations/${n}/touch`, { method: "POST", body: {} });
        if (!asked.ok) throw new Error(asked.error);
        touch = { touch: await answerWithPasskey(asked.data.touch) };
      }
      const r = await api<{ act: string | null }>(`/api/v1/operations/${n}`, { method: "POST", body: { answer: what, ...touch } }).catch(() => null);
      if (!r) throw new Error("We could not tell whether that worked. Reload this page to see.");
      if (!r.ok) throw new Error(r.error);
      const act = r.data.act;
      setNote({ text: `${DONE[what]}${what !== "approved" ? "" : act === "done" ? " It is done." : act === "ready" ? " It waits, because the worker is paused or stopped." : act === "started" ? " It is being done now." : " It did not go well: see the new case."}`, tone: "info" });
    } catch (e) {
      setNote({ text: (e as Error).message, tone: "error" });
    }
    await load().catch(() => setNote({ text: "We could not load this page again. Reload it to see how the cases stand.", tone: "error" }));
    setBusy(false);
  }

  return (
    <Shell title="Our workers' cases" description="What our own workers could not or may not do alone.">
      <Note text={note?.text ?? null} tone={note?.tone} />
      <Note text={faults.length ? `Our workers can't take any work: ${faults.join("; ")}. Nothing they find reaches you until this is put right.` : null} tone="error" />
      {cases?.length === 0 ? <p className="text-sm text-muted-foreground">No cases yet.</p> : null}
      {cases?.map((c) => (
        <div key={c.n} className="space-y-2 rounded-md border p-3 text-sm">
          <p className="font-medium">Case {c.n}: {words(c.reason)}</p>
          <p className="break-words">{words(c.worker)}, item {c.item}. {c.state === "open" ? (c.then === "assistant" ? `With the ${c.holder}. Next reminder ${when(c.due)}.` : `With the ${c.holder} until ${when(c.due)}.`) : `Answered ${when(c.answeredAt!)}: ${c.state}.`}</p>
          {c.details ? <dl className="rounded-md bg-muted p-2 text-xs">{Object.entries(c.details).map(([k, v]) => <div key={k}><dt className="inline font-medium">{words(k)}: </dt><dd className="inline break-words">{String(v)}</dd></div>)}</dl> : null}
          {c.state === "open" && c.action ? (
            <>
              <Button className="w-full" disabled={busy} onClick={() => void answer(c.n, "approved")}>Yes, do exactly this (touch your passkey)</Button>
              <Button className="w-full" variant="outline" disabled={busy} onClick={() => void answer(c.n, "refused")}>No</Button>
            </>
          ) : null}
          {c.state === "open" && !c.action ? <Button className="w-full" variant="outline" disabled={busy} onClick={() => void answer(c.n, "handled")}>I have dealt with it</Button> : null}
          <details>
            <summary className="cursor-pointer">What happened</summary>
            <ul className="mt-1 text-xs">{c.events.map((e, i) => <li key={i}>{when(e.at)}: {words(e.what)}{e.who ? ` (${e.who})` : ""}</li>)}</ul>
          </details>
        </div>
      ))}
      {filed.length ? (
        <details className="rounded-md border p-3 text-sm">
          <summary className="cursor-pointer font-medium">Done without asking you ({filed.length})</summary>
          <ul className="mt-1 space-y-1 text-xs">{filed.map((f) => <li key={`${f.worker}:${f.item}`} className="break-words">{when(f.at)}: {words(f.action)}, item {f.item}. {Object.entries(f.details).map(([k, v]) => `${words(k)}: ${typeof v === "string" ? words(v) : String(v)}`).join(", ")}</li>)}</ul>
        </details>
      ) : null}
      <Button variant="outline" className="w-full" asChild><a href="/">Home</a></Button>
    </Shell>
  );
}

// Assumed by Claude: nothing links here from the home page. The people who need it get the address in each message.
