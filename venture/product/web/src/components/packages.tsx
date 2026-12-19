import { useEffect, useState } from "react";
import { Note } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/auth-client";
import { answerWithPasskey } from "@/lib/touch";
import type { ChallengeOptions } from "../../screens/approve/passkey";

/** What /api/v1/imports/:clientId shows (src/import/touched.ts). */
type Shown = {
  clientId: string;
  month: string;
  fingerprint: string;
  by: string;
  at: string;
  confirmed: boolean;
  files?: Array<{ name: string; sha256: string; bytes: number }>;
  flags?: string[];
  totals?: { trialBalanceDebits: string; ledgerLines: number; entries: number };
  touch?: ChallengeOptions;
  cannotConfirm?: string;
};

/**
 * Step 26 (the founder's yes of 20 December 2026): a client's month brought in as a package waits for its reviewer to
 * confirm it as the client's books. Until then every figure in it is reported, its month cannot start, and nothing
 * built on it can be signed. The reviewer sees what was brought in, by whom and when, and confirms with a passkey.
 */
export function Packages() {
  const [waiting, setWaiting] = useState<Shown[]>([]);
  const [said, setSaid] = useState<{ text: string; tone: "error" | "ok" } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    const mine = await api<{ clients: string[] }>("/api/v1/clients");
    if (!mine.ok) return;
    const shown = await Promise.all(mine.data.clients.map((c) => api<Shown>(`/api/v1/imports/${encodeURIComponent(c)}`)));
    setWaiting(shown.flatMap((r) => (r.ok && !r.data.confirmed && r.data.touch ? [r.data] : [])));
  }
  useEffect(() => void load(), []);

  async function confirm(p: Shown) {
    setBusy(p.clientId);
    setSaid(null);
    try {
      const touch = await answerWithPasskey(p.touch!);
      const r = await api<{ confirmed: boolean }>(`/api/v1/imports/${encodeURIComponent(p.clientId)}/confirm`, { method: "POST", body: { month: p.month, fingerprint: p.fingerprint, touch } });
      setSaid(r.ok ? { text: `Confirmed: ${p.clientId}'s ${p.month} is the package you saw. Its month can start now.`, tone: "ok" } : { text: r.error, tone: "error" });
    } catch (e) {
      setSaid({ text: (e as Error).message, tone: "error" });
    }
    setBusy(null);
    await load();
  }

  if (waiting.length === 0 && !said) return null;
  return (
    <section className="space-y-3 rounded-md border p-3">
      <p className="text-sm font-medium">Packages waiting for you to confirm</p>
      <Note text={said?.text ?? null} tone={said?.tone === "ok" ? "info" : "error"} />
      {waiting.map((p) => (
        <div key={p.clientId} className="space-y-2 text-sm">
          <p>
            <strong>{p.clientId}</strong>, {p.month}: brought in by {p.by} at {new Date(p.at).toLocaleString()}. {p.files?.length ?? 0} files; {p.totals?.entries ?? "?"} entries and {p.totals?.ledgerLines ?? "?"} ledger lines; trial balance debits {p.totals?.trialBalanceDebits ?? "?"}.
          </p>
          {p.flags && p.flags.length > 0 ? (
            <ul className="list-disc pl-5 text-muted-foreground">
              {p.flags.map((f) => <li key={f}>{f}</li>)}
            </ul>
          ) : null}
          <p className="text-xs text-muted-foreground break-all">Package {p.fingerprint}</p>
          <p className="text-xs text-muted-foreground">Confirm only if these are the client's books as the client keeps them. Until you do, every figure in this month is reported, the month cannot start, and nothing built on it can be signed.</p>
          <Button className="w-full" disabled={busy !== null} onClick={() => void confirm(p)}>
            {busy === p.clientId ? "Waiting for your passkey…" : `Confirm this package is ${p.clientId}'s books for ${p.month}`}
          </Button>
        </div>
      ))}
    </section>
  );
}
