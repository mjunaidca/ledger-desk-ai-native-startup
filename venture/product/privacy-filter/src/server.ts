// The filter as a small web service: POST /detect, GET /health. It keeps nothing and never logs a text.
import { createServer } from "node:http";
import { z } from "zod";
import { MAX_CHARS } from "./contract.ts";
import type { Detect } from "./detect.ts";

const MAX_BYTES = MAX_CHARS * 6 + 1_000;

export function serve(filter: Promise<Detect>) {
  let ready = false;
  filter.then(() => { ready = true; }, () => undefined);
  let line: Promise<unknown> = Promise.resolve();
  return createServer(async (req, res) => {
    const say = (status: number, body: unknown) => { res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" }).end(JSON.stringify(body)); };
    if (req.method === "GET" && req.url === "/health") return say(ready ? 200 : 503, { ready });
    if (req.method !== "POST" || req.url !== "/detect") return say(404, { error: "not found" });
    try {
      const parts: Buffer[] = [];
      let size = 0;
      for await (const part of req) {
        size += (part as Buffer).length;
        if (size > MAX_BYTES) { say(413, { error: "too large" }); return; }
        parts.push(part as Buffer);
      }
      let input: unknown;
      try { input = JSON.parse(Buffer.concat(parts).toString("utf8")); } catch { return say(400, { error: "not JSON" }); }
      const detect = await filter;
      // One text at a time: two at once would need twice the memory.
      const mine = line.then(() => detect(input));
      line = mine.catch(() => undefined);
      say(200, await mine);
    } catch (e) {
      if (e instanceof z.ZodError) return say(400, { error: "the request is not in the expected shape" });
      // The error's name only: its message could hold a customer's words.
      console.error(JSON.stringify({ event: "detect_failed", error: e instanceof Error ? e.name : "unknown" }));
      say(500, { error: "the filter could not answer" });
    }
  });
}

if (import.meta.main) {
  const started = Date.now();
  const { loadFilter } = await import("./detect.ts");
  const filter = loadFilter();
  serve(filter).listen(Number(process.env.PORT ?? 8080), process.env.HOST ?? "127.0.0.1");
  await filter;
  console.log(JSON.stringify({ event: "ready", ms: Date.now() - started, mb: Math.round(process.memoryUsage().rss / 1048576) }));
}

// Assumed by Claude:
// - 20,000 characters is enough for one message or one tool's answer; a longer text is refused, never cut.
