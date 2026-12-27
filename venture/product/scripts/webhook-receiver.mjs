// A small test receiver for our signed notices (Standard Webhooks), for step 23's live run. It checks each signature, echoes
// the first check's challenge, acts once for each webhook-id, and can lose its answer on purpose: it acts, then answers 500.
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

export function receiver({ secret, loseFirst = true, log = () => {}, now = () => Date.now() }) {
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const acted = new Map();
  const seen = [];
  const good = (h, body) => {
    const [id, ts, sig] = ["webhook-id", "webhook-timestamp", "webhook-signature"].map((n) => String(h[n] ?? ""));
    if (!id || Math.abs(now() / 1000 - Number(ts)) > 300) return false;
    const want = Buffer.from(createHmac("sha256", key).update(`${id}.${ts}.${body}`).digest("base64"));
    return sig.split(" ").some((s) => { const got = Buffer.from(s.replace(/^v1,/, "")); return got.length === want.length && timingSafeEqual(got, want); });
  };
  let lost = !loseFirst;
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const c of req) body += c;
    const say = (status, o = {}) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(o)); };
    const id = String(req.headers["webhook-id"] ?? "");
    if (req.method !== "POST" || !good(req.headers, body)) { seen.push({ id, what: "refused", status: 401 }); log("refused a post with no good signature: 401"); return say(401); }
    const m = JSON.parse(body);
    if (m.type === "verification") { seen.push({ id: "verify", what: "check", status: 200 }); log("the first check came, signed; its challenge was echoed: 200"); return say(200, { challenge: m.challenge }); }
    if (acted.has(id)) { seen.push({ id, what: "repeat", status: 200 }); log(`REPEAT ${id}: already acted on, dropped: 200`); return say(200); }
    acted.set(id, m);
    const status = lost ? 200 : 500;
    lost = true;
    seen.push({ id, what: "acted", status });
    log(`ACTED ${id}: ${status}${status === 500 ? " (the answer is lost on purpose)" : ""}\n  ${JSON.stringify({ ...m, cursor: m.cursor ? "(left out)" : undefined })}`);
    say(status);
  });
  return { server, seen, acted };
}
