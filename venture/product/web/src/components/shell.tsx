import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";

/** Three widths: a form is narrow, a page of lists is wide, and the daily table of clients takes the full column. A page can also say which it wants. */
const WIDE = new Set(["/billing", "/skills"]);
const COLUMN = { narrow: "max-w-md", wide: "max-w-3xl", full: "max-w-6xl" } as const;
function widthHere(): keyof typeof COLUMN {
  const path = location.pathname.replace(/\/$/, "") || "/";
  if (path === "/") return new URLSearchParams(location.search).get("view") === "settings" ? "wide" : "full";
  return WIDE.has(path) ? "wide" : "narrow";
}

export function Shell({ title, description, children, width }: { title: string; description?: string; children: ReactNode; width?: keyof typeof COLUMN }) {
  const column = COLUMN[width ?? widthHere()];
  return (
    <div className="min-h-svh bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-2 focus:z-10 focus:rounded-md focus:bg-card focus:px-3 focus:py-1 focus:text-sm">Skip to the page</a>
      <header className="border-b bg-card">
        <div className={`mx-auto flex h-11 items-center px-4 ${column}`}>
          <a href="/" className="rounded-sm text-sm font-semibold tracking-tight no-underline" aria-label="Ledger Desk, to your clients">Ledger Desk</a>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={`mx-auto px-4 py-6 outline-none ${column}`}>
        <Card className="w-full">
          <CardHeader>
            <h1 data-slot="card-title" className="m-0 text-lg font-semibold leading-snug">{title}</h1>
            {description ? <CardDescription>{description}</CardDescription> : null}
          </CardHeader>
          <CardContent className="space-y-4">{children}</CardContent>
        </Card>
      </main>
    </div>
  );
}

/** A message read out by screen readers when it changes. */
export function Note({ text, tone = "info" }: { text: string | null; tone?: "info" | "error" }) {
  if (!text) return null;
  return (
    <Alert variant={tone === "error" ? "destructive" : "default"} role={tone === "error" ? "alert" : "status"}>
      <AlertDescription>{text}</AlertDescription>
    </Alert>
  );
}

// Assumed by Claude:
// - The name in the top bar leads to the clients table from every page; a signed-out person lands on sign-in from there.
