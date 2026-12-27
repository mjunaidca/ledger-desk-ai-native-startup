// Checks the receiver on this computer, before it stands in a live run: no network, no product.
import { createHmac, randomBytes } from "node:crypto";
import { receiver } from "./webhook-receiver.mjs";
const secret = `whsec_${randomBytes(32).toString("base64")}`;
const r = receiver({ secret });
await new Promise((ok) => r.server.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${r.server.address().port}/in`;
const post = async (id, o, { key = secret, ago = 0 } = {}) => {
  const body = JSON.stringify(o), ts = Math.floor(Date.now() / 1000) - ago;
  const sig = `v1,${createHmac("sha256", Buffer.from(key.slice(6), "base64")).update(`${id}.${ts}.${body}`).digest("base64")}`;
  const a = await fetch(url, { method: "POST", headers: { "webhook-id": id, "webhook-timestamp": String(ts), "webhook-signature": sig }, body });
  return [a.status, await a.json()];
};
const rows = [
  ["echoes the challenge", (await post("verify_1", { type: "verification", challenge: "abc" }))[1].challenge === "abc"],
  ["loses its first answer after acting", (await post("e1", { name: "x" }))[0] === 500 && r.acted.size === 1],
  ["drops the repeat", (await post("e1", { name: "x" }))[0] === 200 && r.acted.size === 1],
  ["acts on the next one", (await post("e2", { name: "x" }))[0] === 200 && r.acted.size === 2],
  ["refuses another secret", (await post("e3", {}, { key: `whsec_${randomBytes(32).toString("base64")}` }))[0] === 401],
  ["refuses an old post", (await post("e4", {}, { ago: 900 }))[0] === 401 && r.acted.size === 2],
];
r.server.close();
for (const [n, ok] of rows) console.log(ok ? "PASS" : "FAIL", n);
process.exitCode = rows.every((x) => x[1]) ? 0 : 1;
