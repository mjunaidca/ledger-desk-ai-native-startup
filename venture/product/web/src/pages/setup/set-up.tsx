import { CheckIcon } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, auth } from "@/lib/auth-client";
import { touchFor } from "@/lib/touch";
import { cn } from "@/lib/utils";
import { type FirmRole, hasRole, may, roleWords, rolesOf, whoMay } from "../../../../src/auth/roles";
import { monthName } from "../../../screens/firm/open";
import { addPasskey } from "./add-passkey";
import { CopyLine, HomeLink, Loading } from "./parts";

/** The made-up clients' IDs, as src/sample/template.ts names them (test/native/setup-sample-ids.node.ts holds the two together). */
const SAMPLE_CLIENTS: ReadonlySet<string> = new Set(["mock_sample", "mock_sample_2"]);

type Me = { firmId: string; roles: FirmRole[] };
/** `state` null: the month has not started. */
type ClientMonth = { id: string; month: string; state: string | null };

const TITLE = "Set up Ledger Desk";
const failed = (e: unknown) => (e as Error).message;

/** The clients the person may see, each on the month its page opens on, and whether that month has started. */
async function readClients(): Promise<ClientMonth[]> {
  const list = await api<{ clients: string[] }>("/api/v1/clients");
  if (!list.ok) throw new Error(list.error);
  return Promise.all(list.data.clients.map(async (id) => {
    const on = await api<{ month: string }>(`/api/v1/clients/${encodeURIComponent(id)}/month`);
    if (!on.ok) throw new Error(on.error);
    const brief = await api<{ matter?: { state?: string } | null }>(`/api/v1/months/${encodeURIComponent(id)}/${on.data.month}`);
    // 404 is the API's "This month has not started."; anything else is a refusal worth showing.
    if (!brief.ok && brief.status !== 404) throw new Error(brief.error);
    return { id, month: on.data.month, state: brief.ok ? (brief.data.matter?.state ?? null) : null };
  }));
}

/**
 * From a new account to the first made-up month, on one page. Every press goes to the same address as the home page's
 * own button, and the server checks the person, the firm, the role and the passkey again each time. Nothing is done
 * for the person: each step waits for its own press, and a passkey is touched for each act that needs one.
 */
export function SetUp() {
  const session = auth.useSession();
  const firms = auth.useListOrganizations();
  const passkeys = auth.useListPasskeys();
  const [me, setMe] = useState<Me | null>(null);
  const [clients, setClients] = useState<ClientMonth[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [keyMade, setKeyMade] = useState(false);
  const [otherReviews, setOtherReviews] = useState(false);
  const [started, setStarted] = useState<ClientMonth | null>(null);
  const active = (session.data?.session as { activeOrganizationId?: string | null } | undefined)?.activeOrganizationId ?? null;
  const list = firms.data ?? [];

  async function readMe() {
    const r = await api<{ firmId: string; roles: unknown }>("/api/v1/me");
    if (!r.ok) throw new Error(r.error);
    setMe({ firmId: r.data.firmId, roles: rolesOf(r.data.roles) });
  }
  const lookAgain = () => readClients().then(setClients, (e) => setError(failed(e)));

  useEffect(() => {
    if (!session.isPending && !session.data) location.replace("/sign-in?next=/start");
  }, [session.isPending, session.data]);
  // A new session starts in no firm. With exactly one firm, work in it, as the home page does.
  useEffect(() => {
    const only = firms.data?.length === 1 ? firms.data[0] : undefined;
    if (session.data && !active && only) void choose(only.id);
  }, [session.data, active, firms.data]);
  useEffect(() => {
    if (!active) return;
    void readMe().catch((e) => setError(failed(e)));
    void lookAgain();
  }, [active]);
  // The client is added in the AI app, in another tab or window. Coming back here is the moment to look.
  useEffect(() => {
    if (!active) return;
    const back = () => { if (document.visibilityState === "visible") void lookAgain(); };
    document.addEventListener("visibilitychange", back);
    window.addEventListener("focus", back);
    return () => { document.removeEventListener("visibilitychange", back); window.removeEventListener("focus", back); };
  }, [active]);

  async function run(act: () => Promise<void>) {
    setBusy(true);
    setError(null);
    await act().catch((e) => setError(failed(e)));
    setBusy(false);
  }
  async function choose(organizationId: string) {
    const r = await auth.organization.setActive({ organizationId });
    if (r.error) return setError(r.error.message ?? "That firm could not be chosen.");
    location.reload();
  }
  function openFirm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("firm") ?? "").trim();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "firm";
    void run(async () => {
      const r = await auth.organization.create({ name, slug: `${slug}-${crypto.randomUUID().slice(0, 6)}` });
      if (r.error) throw new Error(r.error.message ?? "The firm was not created.");
      await choose(r.data.id);
    });
  }
  const makePasskey = () => run(async () => {
    await addPasskey(false);
    setKeyMade(true);
  });
  const reviewMyself = () => run(async () => {
    const headers = await touchFor("review-myself");
    const res = await fetch("/api/auth/reviewer-check/review-myself", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json", ...headers }, body: "{}" });
    if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { message?: string }).message ?? "Nothing was changed.");
    await readMe();
  });
  const start = (c: ClientMonth) => run(async () => {
    const r = await api(`/api/v1/months/${encodeURIComponent(c.id)}/${c.month}/start`, { method: "POST" }).catch(() => null);
    if (!r) throw new Error("We could not tell whether the month started. Check it on the home page.");
    if (!r.ok) throw new Error(r.status === 409 ? "This month did not start. It may have started already; the home page shows how it stands." : r.error);
    setStarted(c);
  });

  const ready = session.data && !firms.isPending && !passkeys.isPending && (!active || (me && clients));
  if (!ready) return <Shell title={TITLE}>{error ? <><Note text={error} tone="error" /><Button variant="outline" className="w-full" onClick={() => location.reload()}>Try again</Button><HomeLink /></> : <Loading />}</Shell>;
  const roles = me?.roles ?? [];
  if (hasRole(roles, "client")) return <Shell title={TITLE}><p className="text-sm">Your accounting firm has set everything up. There is nothing for you to do here.</p><HomeLink /></Shell>;

  // Someone in no firm yet is about to become an owner, so the list is the same length before and after.
  const owner = hasRole(roles, "owner") || !list.length;
  // Only the made-up clients count here and only their months can be started here: the page says "No real books are
  // touched" (Codex's review, 25 December 2026, finding 4). A real client's month is started from the home page.
  const samples = (clients ?? []).filter((c) => SAMPLE_CLIENTS.has(c.id));
  const realOnes = (clients ?? []).length - samples.length;
  const running = started ?? samples.find((c) => c.state) ?? null;
  const toStart = samples.filter((c) => !c.state && c.id !== started?.id);
  const toHome = realOnes ? <p>This page works on the made-up client only. Your {realOnes === 1 ? "real client is" : `${realOnes} real clients are`} on the home page, and nothing here touches {realOnes === 1 ? "it" : "them"}.</p> : null;
  const steps: Array<{ title: string; done: boolean; said?: string; body: ReactNode }> = [
    {
      title: list.length > 1 && !active ? "Choose your firm" : "Open your firm",
      done: Boolean(active),
      said: active ? `${list.find((f) => f.id === active)?.name ?? "Your firm"}, as ${roleWords(roles)}` : undefined,
      body: list.length ? (
        <div className="grid gap-2">{list.map((f) => <Button key={f.id} variant="outline" disabled={busy} onClick={() => void run(() => choose(f.id))}>{f.name}</Button>)}</div>
      ) : (
        <form className="space-y-2" onSubmit={openFirm}>
          <Label htmlFor="firm">Your firm's name</Label>
          <Input id="firm" name="firm" autoComplete="off" aria-describedby="firm-help" required />
          <p id="firm-help" className="text-xs text-muted-foreground">Use a made-up name while we test. You become its owner.</p>
          <Button type="submit" className="w-full" disabled={busy}>Open the firm</Button>
        </form>
      ),
    },
    {
      title: "Add a passkey",
      done: keyMade || Boolean(passkeys.data?.length),
      said: "Ready on your account",
      body: (
        <>
          <p>Your fingerprint, face or device PIN. Approving and signing need it, so nobody else, and no AI, can do it for you.</p>
          <Button className="w-full" disabled={busy} onClick={() => void makePasskey()}>Add a passkey on this device</Button>
        </>
      ),
    },
    ...(owner ? [{
      title: "Say who reviews",
      done: hasRole(roles, "reviewer") || otherReviews,
      said: hasRole(roles, "reviewer") ? "You, as a self-confirmed reviewer" : "Someone else. Invite them, and a preparer, from the home page",
      body: (
        <>
          <p>You can review and sign yourself. The AI still prepares every entry, and you approve it on the approval page. Because no second person confirmed you, Ledger Desk marks everything you approve or sign as "self-confirmed reviewer". Do this only on your own device.</p>
          <Button className="h-auto min-h-9 w-full whitespace-normal" disabled={busy} onClick={() => void reviewMyself()}>I also review and sign (touch your passkey)</Button>
          <Button variant="link" className="w-full" disabled={busy} onClick={() => setOtherReviews(true)}>Someone else reviews</Button>
        </>
      ),
    }] : []),
    {
      title: "Connect Claude or ChatGPT, and add the made-up client",
      done: samples.length > 0,
      said: samples.length ? `Here: ${samples.map((c) => c.id).join(", ")}` : undefined,
      body: may(roles, "try_sample_client") ? (
        <>
          <p>In Claude or ChatGPT, connect Ledger Desk, sign in, choose your firm and press Allow. In Claude you can add it as a custom connector with this address:</p>
          <CopyLine label="Address for the custom connector" value={`${location.origin}/mcp`} />
          <CopyLine label="Then say this in the chat" value="Add the second sample client." />
          <p className="text-muted-foreground">Come back to this page afterwards. It looks for the client by itself.</p>
          {toHome}
        </>
      ) : (toHome ?? <p>You are not assigned to any client yet. An owner or admin assigns you.</p>),
    },
    {
      title: "Start the first month",
      done: Boolean(running),
      said: running ? `${monthName(running.month)} for ${running.id} has started` : undefined,
      body: may(roles, "start_month") ? (
        <>
          <p>Ledger Desk will read the books, draft entries and use the AI model, within your firm's budget. Nothing is posted until a reviewer approves.</p>
          {toStart.map((c, i) => <Button key={c.id} className="h-auto min-h-9 w-full whitespace-normal" variant={i ? "outline" : "default"} disabled={busy} onClick={() => void start(c)}>Start {monthName(c.month)} for {c.id}</Button>)}
        </>
      ) : <p>Months are started by {whoMay("start_month")}. Invite one from the home page.</p>,
    },
  ];
  const now = steps.findIndex((s) => !s.done);
  return (
    <Shell title={now < 0 ? "Your first month is running" : TITLE} description={now < 0 ? undefined : `${owner ? "Five" : "Four"} short steps to a whole month on a made-up client. No real books are touched.`}>
      <Note text={error} tone="error" />
      <ol className="space-y-1">
        {steps.map((s, i) => <Step key={s.title} n={i + 1} title={s.title} said={s.done ? s.said : undefined} state={s.done ? "done" : i === now ? "now" : "later"}>{s.body}</Step>)}
      </ol>
      <section aria-labelledby="next" className="space-y-2 border-t pt-5 text-sm">
        <h2 id="next" className="font-semibold">What happens in a month</h2>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li>Ledger Desk compares the books with outside statements and drafts the entries that are missing.</li>
          <li>It asks about what it can't settle.</li>
          <li>A reviewer approves the entries on our own page, with a passkey. One touch can approve a whole list. Then the reviewer signs the month. The AI never does.</li>
        </ul>
      </section>
      {now < 0 ? <Button className="w-full" asChild><a href="/">See how it stands</a></Button> : <HomeLink>Go to the home page</HomeLink>}
    </Shell>
  );
}

const SAYS = { done: "Done", now: "Do this now", later: "Later" } as const;

/** One step. Only the step to do now is open, so there is one thing to press; the others say in a line how they stand. */
function Step({ n, title, said, state, children }: { n: number; title: string; said?: string; state: keyof typeof SAYS; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const was = useRef(state);
  // When the step before it is done, its button is gone; the keyboard and the screen reader go on here.
  useEffect(() => {
    if (state === "now" && was.current === "later") heading.current?.focus();
    was.current = state;
  }, [state]);
  return (
    <li className="flex gap-3 py-2 text-sm" aria-current={state === "now" ? "step" : undefined}>
      <span aria-hidden="true" className={cn("grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums", state === "done" ? "bg-ok-bg text-ok" : state === "now" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
        {state === "done" ? <CheckIcon className="size-4" /> : n}
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <h2 ref={heading} tabIndex={-1} className={cn("leading-6 font-medium", state === "later" && "text-muted-foreground")}>{title}<span className="sr-only">. {SAYS[state]}.</span></h2>
          {said ? <p className="break-words text-muted-foreground">{said}</p> : null}
        </div>
        {state === "now" ? children : null}
      </div>
    </li>
  );
}

// Assumed by Claude:
// - The words here are Claude's, taken from the How it works page and the home page where those say the same thing.
// - A made-up client can be added only from the AI app today, so this page sends the person there and looks again when they come back.
