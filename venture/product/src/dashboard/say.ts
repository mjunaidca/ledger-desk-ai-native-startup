// Step 38: the same dashboard in words, for an app that shows no screens. Made from the object the screen draws.
import { countWords, type DashboardPart, type DashboardView, KIND_WORDS, totalWords } from "./view";

const money = (amount: string | null, currency: string | null, problem: string | null) => (amount === null ? (problem ?? "No figure.") : `${amount} ${currency ?? ""}`.trim());
function say(p: DashboardPart): string {
  const lines = [p.heading];
  if (p.part === "status_board") {
    for (const r of p.rows) {
      if (r.problem) { lines.push(`- ${r.clientId}: ${r.problem}`); continue; }
      const left = r.counts ? countWords(r.counts) : [];
      lines.push(`- ${r.clientId}: ${r.stage}. ${left.length ? `Left: ${left.join(", ")}.` : "Nothing waits for a person."}${r.next ? ` ${r.next}` : ""}${r.job ? ` Job ${r.job.taskId}: ${r.job.message}` : ""}`);
    }
  } else if (p.part === "action_list") {
    lines.push(totalWords(p), ...p.items.map((i) => `- ${i.clientId}: ${KIND_WORDS[i.kind]}: ${i.text}${i.amount ? ` (${i.amount})` : ""}`));
  } else if (p.part === "comparison") {
    for (const r of p.rows) lines.push(`- ${r.label}: ${money(r.amount, r.currency, r.problem)}`, ...r.notes.map((n) => `  ${n}`));
    if (p.change) lines.push(`Change: ${p.change} in the first period than in the second.`.replace("No change in the first period than in the second.", "No change."));
  } else if (p.part === "trend" || p.part === "ranking") {
    for (const r of p.rows) lines.push(`- ${r.label}: ${money(r.amount, r.currency, r.problem)}`, ...r.notes.map((n) => `  ${n}`));
    if (p.part === "ranking") lines.push(p.problem ?? `In all: ${money(p.total, p.currency, null)}`);
  } else lines.push(money(p.amount, p.currency, p.problem));
  return [...lines, ...p.notes].join("\n");
}
export const dashboardText = (d: DashboardView) => d.parts.map(say).join("\n\n");
