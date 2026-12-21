import { useEffect, useState } from "react";
import { Note } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/auth-client";
import type { StoppedMonth } from "../../../src/month/stopped-month";
import { type FirmRole, may } from "../../../src/auth/roles";

/** Step 29: the months that stopped and need a person, so nobody has to open a month to find out. Nothing is shown when none did. */
export function StoppedMonths({ roles }: { roles: readonly FirmRole[] }) {
  const [months, setMonths] = useState<StoppedMonth[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    void api<{ months: StoppedMonth[] }>("/api/v1/stopped")
      .then((r) => (r.ok ? setMonths(r.data.months) : setFailed(true)))
      .catch(() => setFailed(true));
  }, []);
  if (failed) return <Note text="We could not check whether a month has stopped. Reload the page." tone="error" />;
  if (months.length === 0) return null;
  return (
    <div className="space-y-3 rounded-md border border-destructive p-3" role="alert">
      <p className="text-sm font-medium">Needs a person</p>
      {months.map((m) => (
        <div key={`${m.clientId} ${m.month}`} className="space-y-1">
          <p className="text-sm">{m.clientId}, {m.month}: {m.state === "stopped" ? "the work stopped." : "an entry was sent, and we do not know yet whether it reached the books."}</p>
          {m.reason ? <p className="text-sm text-muted-foreground break-words">{m.reason}</p> : null}
          <p className="text-xs text-muted-foreground">Since {new Date(m.since).toLocaleString()}</p>
          {/* A month with an unknown outcome waits for its entry to be settled first: the resume page refuses it (coordinator.resumeMonth). */}
          {m.state === "outcome_unknown" ? <p className="text-sm text-muted-foreground">Look in the books for the entry before anything else is done. It is not sent again.</p>
          : may(roles, "resume_month") ? (
            <Button size="sm" variant="outline" asChild><a href={`/resume?client=${encodeURIComponent(m.clientId)}&month=${m.month}`}>Carry on {m.month} for {m.clientId}</a></Button>
          ) : <p className="text-sm text-muted-foreground">A reviewer can carry it on.</p>}
        </div>
      ))}
    </div>
  );
}
