import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** One part of a page, with a real heading and a hairline above it. */
export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="space-y-3 border-t pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={id} className="text-sm font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

const TONES = { ok: "bg-ok-bg text-ok", warn: "bg-warn-bg text-warn", danger: "bg-danger-bg text-danger", info: "bg-info-bg text-info", quiet: "bg-muted text-muted-foreground" } as const;
/** A state in one or two words. The words say it; the colour only repeats it. */
export function State({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return <span className={cn("inline-block rounded-md px-1.5 py-0.5 text-xs font-medium", TONES[tone])}>{children}</span>;
}

/** The way back, the same on every page. */
export const HomeLink = ({ children = "Home" }: { children?: string }) => <Button variant="outline" className="w-full" asChild><a href="/">{children}</a></Button>;
export const Loading = ({ children = "Loading…" }: { children?: string }) => <p className="text-sm text-muted-foreground" role="status">{children}</p>;

/** Something to take to another app: it can be selected by hand where the browser refuses to copy. */
export function CopyLine({ label, value }: { label: string; value: string }) {
  const id = useId();
  const [said, setSaid] = useState<"" | "Copied" | "Select it and copy it by hand">("");
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs text-muted-foreground">{label}</label>
      <div className="flex gap-2">
        <Input id={id} readOnly value={value} onFocus={(e) => e.currentTarget.select()} />
        <Button type="button" variant="outline" aria-label={`Copy: ${label}`} onClick={() => void navigator.clipboard.writeText(value).then(() => setSaid("Copied"), () => setSaid("Select it and copy it by hand"))}>{said === "Copied" ? "Copied" : "Copy"}</Button>
      </div>
      <p role="status" className={said.startsWith("Select") ? "text-xs" : "sr-only"}>{said}</p>
    </div>
  );
}

// Assumed by Claude: None.
