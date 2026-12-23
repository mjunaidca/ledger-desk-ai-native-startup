// Step 35: one job, followed everywhere. Each part of the product writes a span: one log line with the job's correlation
// ID, times and outcome, in OpenTelemetry's shape (src/trace/otlp.ts turns a job's lines into a file any tracing tool reads).
//
// Cloudflare's own automatic traces are off on purpose. They keep each request's full address, and ours hold secrets:
// an approval link's token, and the messaging bot's token. No setting leaves an address out (Cloudflare's documentation,
// read 23 December 2026). For the same reason the AI Gateway's own trace export stays off: it sends the whole question
// and answer. So a span holds only the attributes listed here, each in a shape that has no room for words.
import { errorKind } from "../privacy/clean";

/** Which part of the product did the work. */
export type Part = "worker" | "coordinator" | "workflow" | "mcp" | "search" | "gateway" | "ingest";
export type SpanName = "chat_turn" | "month_ask" | "month_step" | "workflow_step" | "month_link" | "mcp_call" | "search" | "model_call" | "document_ingest";

const ID = /^[A-Za-z0-9_-]{1,100}$/;
const CODE = /^[a-z][a-z0-9_:./-]{0,63}$/;
/** Every attribute a span may hold, and what its value must look like. A number or true/false is always allowed. */
const SHAPE = {
  firm: ID,
  step: CODE,
  tool: CODE,
  outcome: CODE,
  worker: CODE,
  model: /^[@a-z][a-z0-9@/._-]{0,63}$/,
  error: /^[A-Za-z0-9_]{1,40}( [A-Za-z0-9_]{1,40})?$/,
  /** The gateway's own number for this call, to find its cost and time there. */
  gateway_log: ID,
  /** The trace of a month this job started or told: another job, so a link and not a parent. */
  month_job: /^month-[0-9a-f]{32}$/,
  status_code: null,
  shown: null,
} as const;
export type Attributes = { [K in keyof typeof SHAPE]?: string | number | boolean };

/** The job's trace ID: the 32 hex digits its correlation ID already holds, so every part works it out alone. */
export function traceIdOf(correlation: string): string | null {
  const id = /[0-9a-f]{32}$/.exec(correlation.replaceAll("-", ""))?.[0];
  return id && !/^0+$/.test(id) ? id : null;
}
export const newSpanId = () => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("");

export interface SpanIn {
  correlation: string;
  part: Part;
  name: SpanName;
  start: number;
  end: number;
  status: "ok" | "error";
  attributes?: Attributes;
  spanId?: string;
}
/** The line, or null when the ID belongs to no job. A value that is not in its listed shape is left out and counted. */
export function spanLine(s: SpanIn): string | null {
  const trace_id = traceIdOf(s.correlation);
  if (!trace_id) return null;
  const attributes: Record<string, string | number | boolean> = {};
  let dropped = 0;
  for (const [k, v] of Object.entries(s.attributes ?? {})) {
    if (v === undefined) continue;
    const shape = Object.hasOwn(SHAPE, k) ? SHAPE[k as keyof typeof SHAPE] : undefined;
    if (shape !== undefined && (typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v)) || (typeof v === "string" && shape?.test(v)))) attributes[k] = v;
    else dropped += 1;
  }
  return JSON.stringify({ event: "span", correlation: s.correlation, trace_id, span_id: s.spanId ?? newSpanId(), part: s.part, name: s.name, start_ms: s.start, end_ms: s.end, status: s.status, attributes, ...(dropped ? { dropped } : {}) });
}
export function recordSpan(s: SpanIn): void {
  const line = spanLine(s);
  if (line) console.log(line);
}

/** Runs the work and writes its span, whatever happens. An error is named by its kind, never by its message. */
export async function inSpan<T>(o: Pick<SpanIn, "correlation" | "part" | "name" | "attributes" | "spanId">, work: (span: { set(a: Attributes): void }) => Promise<T>): Promise<T> {
  const start = Date.now();
  const attributes: Attributes = { ...o.attributes };
  try {
    const out = await work({ set: (a) => void Object.assign(attributes, a) });
    recordSpan({ ...o, attributes, start, end: Date.now(), status: "ok" });
    return out;
  } catch (e) {
    recordSpan({ ...o, attributes: { ...attributes, error: errorKind(e) }, start, end: Date.now(), status: "error" });
    throw e;
  }
}

// Assumed by Claude:
// - A firm's ID is opaque (made by sign-in), so it may stand on a line, as it has since step 21.
// - Cloudflare moves a Worker's clock only when it waits for something, so a span of pure computing can read 0 ms.
