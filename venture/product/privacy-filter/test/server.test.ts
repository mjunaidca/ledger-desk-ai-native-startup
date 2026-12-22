import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { DetectRequest } from "../src/contract.ts";
import type { Detect } from "../src/detect.ts";
import { serve } from "../src/server.ts";

async function withServer(filter: Promise<Detect>, run: (url: string) => Promise<void>) {
  const s = serve(filter).listen(0, "127.0.0.1");
  await new Promise((r) => s.once("listening", r));
  try { await run(`http://127.0.0.1:${(s.address() as AddressInfo).port}`); } finally { s.close(); s.closeAllConnections(); }
}
const post = (url: string, body: string) => fetch(`${url}/detect`, { method: "POST", body });

test("a wrong shape is refused, and so is a text that is too long", async () => {
  await withServer(Promise.resolve(async (i) => { DetectRequest.parse(i); return { spans: [] }; }), async (url) => {
    assert.equal((await post(url, "{}")).status, 400);
    assert.equal((await post(url, "not json")).status, 400);
    assert.equal((await post(url, JSON.stringify({ text: "a".repeat(20_001) }))).status, 400);
    assert.equal((await post(url, JSON.stringify({ text: "a" }))).status, 200);
  });
});
test("a failure says nothing about the text, in the answer or the log", async (t) => {
  const log = t.mock.method(console, "error", () => undefined);
  await withServer(Promise.resolve(async () => { throw new Error("Zorblatt Quimby"); }), async (url) => {
    const r = await post(url, JSON.stringify({ text: "Zorblatt Quimby" }));
    assert.equal(r.status, 500);
    assert.doesNotMatch(await r.text() + JSON.stringify(log.mock.calls.map((c) => c.arguments)), /Zorblatt/);
  });
});
test("a filter that never loaded is not healthy and answers with an error", async (t) => {
  t.mock.method(console, "error", () => undefined);
  const broken = Promise.reject(new Error("no weights"));
  await withServer(broken as Promise<Detect>, async (url) => {
    assert.equal((await fetch(`${url}/health`)).status, 503);
    assert.equal((await post(url, JSON.stringify({ text: "a" }))).status, 500);
  });
});
