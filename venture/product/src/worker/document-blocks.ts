// Pi carries a picture to the model, and has no block of its own for a PDF. Claude takes a PDF as a "document"
// block, so each PDF that Pi wrapped as a picture is renamed just before the request is sent.
export function documentBlocks(payload: unknown): unknown {
  if (Array.isArray(payload)) return payload.map(documentBlocks);
  if (!payload || typeof payload !== "object") return payload;
  const o = payload as Record<string, unknown>;
  if (o.type === "image" && (o.source as { media_type?: unknown } | undefined)?.media_type === "application/pdf") return { ...o, type: "document" };
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v !== null && typeof v === "object" ? documentBlocks(v) : v]));
}

// Assumed by Claude:
// - Every model used here is Claude through Anthropic's own API; another provider would need its own form.
