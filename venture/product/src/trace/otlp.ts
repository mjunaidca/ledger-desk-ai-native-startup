// Step 35: one job's span lines as an OpenTelemetry file (OTLP, JSON), which any tracing tool can open. No package: the
// format is plain JSON (opentelemetry.io/docs/specs/otlp). The job itself is added as the root, from its first span's
// start to its last one's end, because a month runs for days and no single part sees all of it.
import { traceIdOf } from "./span";

interface Line { event: string; correlation: string; span_id: string; part: string; name: string; start_ms: number; end_ms: number; status: "ok" | "error"; attributes: Record<string, string | number | boolean> }
type Value = { stringValue?: string; intValue?: string; doubleValue?: number; boolValue?: boolean };
interface Span { traceId: string; spanId: string; parentSpanId?: string; name: string; kind: 1; startTimeUnixNano: string; endTimeUnixNano: string; attributes: Array<{ key: string; value: Value }>; status: { code: 1 | 2 } }
export interface Otlp { resourceSpans: Array<{ resource: { attributes: Array<{ key: string; value: Value }> }; scopeSpans: Array<{ scope: { name: string }; spans: Span[] }> }> }

const nano = (ms: number) => (BigInt(Math.round(ms)) * 1_000_000n).toString();
const value = (v: string | number | boolean): Value => (typeof v === "string" ? { stringValue: v } : typeof v === "boolean" ? { boolValue: v } : Number.isInteger(v) ? { intValue: String(v) } : { doubleValue: v });

/** The spans of one job among many log lines, oldest first; a line read twice counts once. */
export function spansOf(lines: readonly string[], correlation: string): Line[] {
  const found = new Map<string, Line>();
  for (const text of lines) {
    let l: Line;
    try { l = JSON.parse(text) as Line; } catch { continue; }
    if (l?.event === "span" && l.correlation === correlation) found.set(l.span_id, l);
  }
  return [...found.values()].sort((a, b) => a.start_ms - b.start_ms);
}

export function toOtlp(lines: readonly string[], correlation: string): Otlp | null {
  const spans = spansOf(lines, correlation);
  const traceId = traceIdOf(correlation);
  if (!spans.length || !traceId) return null;
  const root = traceId.slice(0, 16).replace(/^0{16}$/, "0000000000000001");
  const of = (s: Line): Span => ({
    traceId, spanId: s.span_id, parentSpanId: root, name: s.name, kind: 1, startTimeUnixNano: nano(s.start_ms), endTimeUnixNano: nano(s.end_ms),
    attributes: Object.entries(s.attributes).map(([k, v]) => ({ key: `ledger_desk.${k}`, value: value(v) })), status: { code: s.status === "ok" ? 1 : 2 },
  });
  const job: Span = { traceId, spanId: root, name: "job", kind: 1, startTimeUnixNano: nano(spans[0]!.start_ms), endTimeUnixNano: nano(Math.max(...spans.map((s) => s.end_ms))), attributes: [{ key: "ledger_desk.correlation", value: { stringValue: correlation } }], status: { code: spans.some((s) => s.status === "error") ? 2 : 1 } };
  const group = (part: string, list: Span[]) => ({ resource: { attributes: [{ key: "service.name", value: { stringValue: `ledger-desk.${part}` } }] }, scopeSpans: [{ scope: { name: "ledger-desk" }, spans: list }] });
  const parts = [...new Set(spans.map((s) => s.part))];
  return { resourceSpans: [group("job", [job]), ...parts.map((p) => group(p, spans.filter((s) => s.part === p).map(of)))] };
}

/** The log lines in one page of Cloudflare's stored logs (`cf o11y telemetry query`), with the ID to ask the next page from. */
export function storedLines(answer: unknown): { lines: string[]; last: string | null } {
  const events = ((answer as { events?: { events?: unknown } })?.events?.events ?? []) as Array<{ source?: unknown; $metadata?: { id?: unknown } }>;
  const lines = events.flatMap((e) => (typeof e.source === "string" ? [e.source] : e.source && typeof e.source === "object" ? [JSON.stringify(e.source)] : []));
  const last = events.at(-1)?.$metadata?.id;
  return { lines, last: typeof last === "string" ? last : null };
}

/** The job as a person reads it: when each step started, after the first, how long it took, and how it ended. */
export function timeline(lines: readonly string[], correlation: string): string[] {
  const spans = spansOf(lines, correlation);
  return spans.map((s) => {
    const about = Object.entries(s.attributes).map(([k, v]) => `${k}=${v}`).join(" ");
    return `+${((s.start_ms - spans[0]!.start_ms) / 1000).toFixed(1).padStart(8)}s ${`${s.end_ms - s.start_ms} ms`.padStart(10)}  ${s.status === "ok" ? "ok   " : "ERROR"}  ${s.part.padEnd(11)} ${s.name}${about ? `  ${about}` : ""}`;
  });
}

// Assumed by Claude:
// - A job with a failed step is shown as an error even when a retry then worked: the failed step is what one looks for.
