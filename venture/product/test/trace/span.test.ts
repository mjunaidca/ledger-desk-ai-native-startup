// Step 35, tests first: one job's spans carry one trace ID worked out from its correlation ID, and never any words.
import { afterEach, describe, expect, it, vi } from "vitest";
import { inSpan, spanLine, traceIdOf } from "../../src/trace/span";
import { storedLines, timeline, toOtlp } from "../../src/trace/otlp";
import { monthJobId } from "../../src/usage/usage";
import { gatewayFetch } from "../../src/platform/gateway";

const UUID = "3f2b8c1e-5d4a-4e6f-8a7b-9c0d1e2f3a4b";
const HEX = "3f2b8c1e5d4a4e6f8a7b9c0d1e2f3a4b";
const PLANTED = "Rosa Delgado, 555-0142, 12 Elm Street";
afterEach(() => void vi.restoreAllMocks());

function heard() {
  const lines: string[] = [];
  for (const l of ["log", "warn", "error"] as const) vi.spyOn(console, l).mockImplementation((...a: unknown[]) => void lines.push(a.map(String).join(" ")));
  return lines;
}

describe("the trace ID", () => {
  it("is the correlation ID's own 32 hex digits, for a call, a document and a month", async () => {
    expect(traceIdOf(UUID)).toBe(HEX);
    expect(traceIdOf(`doc-${UUID}`)).toBe(HEX);
    const month = await monthJobId({ firmId: "f", clientId: "c", month: "2026-11" });
    expect(traceIdOf(month)).toBe(month.slice("month-".length));
  });
  it("is nothing for an ID that holds none, and never all zeros", () => {
    expect(traceIdOf("job-1")).toBeNull();
    expect(traceIdOf("unknown")).toBeNull();
    expect(traceIdOf("00000000-0000-0000-0000-000000000000")).toBeNull();
  });
});

describe("a span", () => {
  it("is one line with the job's correlation ID, trace ID, times and outcome", async () => {
    const lines = heard();
    const out = await inSpan({ correlation: UUID, part: "coordinator", name: "month_step", attributes: { step: "read-books" } }, async (s) => { s.set({ outcome: "ok" }); return 7; });
    expect(out).toBe(7);
    expect(lines).toHaveLength(1);
    const l = JSON.parse(lines[0]!);
    expect(l).toMatchObject({ event: "span", correlation: UUID, trace_id: HEX, part: "coordinator", name: "month_step", status: "ok", attributes: { step: "read-books", outcome: "ok" } });
    expect(l.span_id).toMatch(/^[0-9a-f]{16}$/);
    expect(l.end_ms).toBeGreaterThanOrEqual(l.start_ms);
  });
  it("says error and rethrows, without the error's message", async () => {
    const lines = heard();
    await expect(inSpan({ correlation: UUID, part: "gateway", name: "model_call" }, async () => { throw new TypeError(PLANTED); })).rejects.toThrow(PLANTED);
    expect(JSON.parse(lines[0]!)).toMatchObject({ status: "error", attributes: { error: "TypeError" } });
    expect(lines.join()).not.toContain("Rosa");
  });
  it("drops words, whichever attribute they are put in, and an attribute nobody listed", () => {
    for (const key of ["firm", "step", "tool", "outcome", "model", "worker", "gateway_log", "month_job", "error"]) {
      const text = spanLine({ correlation: UUID, part: "mcp", name: "mcp_call", start: 1, end: 2, status: "ok", attributes: { [key]: PLANTED } as never })!;
      expect(text, key).not.toContain("Rosa");
      expect(JSON.parse(text).dropped).toBe(1);
    }
    const other = spanLine({ correlation: UUID, part: "mcp", name: "mcp_call", start: 1, end: 2, status: "ok", attributes: { question: "fuel" } as never })!;
    expect(other).not.toContain("fuel");
  });
  it("is not written for work that belongs to no job, and the work still runs", async () => {
    const lines = heard();
    expect(await inSpan({ correlation: "unknown", part: "gateway", name: "model_call" }, async () => 1)).toBe(1);
    expect(lines).toHaveLength(0);
  });
});

describe("the gateway", () => {
  it("is sent the job's trace ID, and the call is a span with no address and no body", async () => {
    const lines = heard();
    const sent: Headers[] = [];
    const ai = { fetch: async (_i: unknown, init?: RequestInit) => { sent.push(new Headers(init?.headers)); return new Response("{}", { headers: { "cf-aig-log-id": "01JFX0000000000000000000" } }); } };
    await gatewayFetch(ai as never, () => ({ job: UUID, worker: "close" }))("https://workers-binding.ai/ai-gateway/gateways/g/anthropic/v1/messages", { method: "POST", body: PLANTED });
    expect(sent[0]!.get("cf-aig-otel-trace-id")).toBe(HEX);
    const span = JSON.parse(lines.find((l) => l.includes('"span"'))!);
    expect(sent[0]!.get("cf-aig-otel-parent-span-id")).toBe(span.span_id);
    expect(span).toMatchObject({ part: "gateway", name: "model_call", attributes: { status_code: 200, worker: "close", gateway_log: "01JFX0000000000000000000" } });
    expect(lines.join()).not.toContain("Rosa");
    expect(lines.join()).not.toContain("https://");
  });
});

describe("the OpenTelemetry file", () => {
  it("holds every span of one job under one root, by part, and leaves other jobs out", () => {
    const line = (correlation: string, part: string, start: number) => spanLine({ correlation, part: part as never, name: "month_step", start, end: start + 5, status: "ok", attributes: { step: "read-books", status_code: 200 } })!;
    const other = crypto.randomUUID();
    const file = toOtlp([line(UUID, "workflow", 10), line(UUID, "coordinator", 11), line(other, "mcp", 12), "not json", '{"event":"mcp-client"}'], UUID)!;
    const spans = file.resourceSpans.flatMap((r) => r.scopeSpans[0]!.spans);
    expect(spans).toHaveLength(3);
    expect(new Set(spans.map((s) => s.traceId))).toEqual(new Set([HEX]));
    const root = spans.find((s) => !s.parentSpanId)!;
    expect(root).toMatchObject({ startTimeUnixNano: "10000000", endTimeUnixNano: "16000000" });
    expect(spans.filter((s) => s.parentSpanId === root.spanId)).toHaveLength(2);
    expect(file.resourceSpans.map((r) => r.resource.attributes[0]!.value.stringValue).sort()).toEqual(["ledger-desk.coordinator", "ledger-desk.job", "ledger-desk.workflow"]);
    expect(spans[1]!.attributes).toContainEqual({ key: "ledger_desk.status_code", value: { intValue: "200" } });
  });
  it("counts a line read twice once, and is nothing when the job has no span", () => {
    const l = spanLine({ correlation: UUID, part: "mcp", name: "mcp_call", start: 1, end: 2, status: "ok" })!;
    expect(toOtlp([l, l], UUID)!.resourceSpans.flatMap((r) => r.scopeSpans[0]!.spans)).toHaveLength(2);
    expect(toOtlp([], UUID)).toBeNull();
  });
});

describe("reading a job back from the stored logs", () => {
  const span = (start: number, status: "ok" | "error") => JSON.parse(spanLine({ correlation: UUID, part: "coordinator", name: "month_step", start, end: start + 250, status, attributes: { step: "read-books" } })!);
  it("finds the lines whether Cloudflare kept them as text or as fields, and the ID of the next page", () => {
    const page = storedLines({ events: { events: [{ source: span(1000, "ok"), $metadata: { id: "a" } }, { source: JSON.stringify(span(3000, "error")), $metadata: { id: "b" } }, { $metadata: { id: "c" } }] } });
    expect(page.lines).toHaveLength(2);
    expect(page.last).toBe("c");
    expect(storedLines({})).toEqual({ lines: [], last: null });
  });
  it("tells the job in order, with the failed step marked", () => {
    const told = timeline([JSON.stringify(span(3000, "error")), JSON.stringify(span(1000, "ok"))], UUID);
    expect(told).toHaveLength(2);
    expect(told[0]).toMatch(/^\+ +0\.0s +250 ms +ok +coordinator +month_step +step=read-books$/);
    expect(told[1]).toMatch(/^\+ +2\.0s .*ERROR/);
  });
});
