// Points the staging bot at the staging Worker, then reads back its state. Run from venture/product:
//   node ../../step-20-the-customer-door/evidence/stage-08n-telegram-live/telegram-webhook.mjs
// Reads TELEGRAM_BOT_TOKEN and TELEGRAM_SECRET from the git-ignored .staging-secrets.env and never prints them.
// Needs a network that can reach api.telegram.org. Running it again is safe: it sets the same webhook.
// Note: it drops messages sent to the bot before it runs (drop_pending_updates).
import fs from "node:fs";
const env = Object.fromEntries(fs.readFileSync(".staging-secrets.env", "utf8").split("\n").map((l) => l.match(/^([A-Z_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].trim().replace(/^["']|["']$/g, "")]));
const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_SECRET: secret } = env;
if (!token || !secret) { console.log("A Telegram value is missing from .staging-secrets.env. Nothing was sent."); process.exit(1); }
async function call(method, body = {}) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    console.log(method, res.status, JSON.stringify(await res.json(), null, 1).split(token).join("[token]"));
    return res.ok;
  } catch (e) {
    console.log(`${method} failed: ${e.name} ${e.cause?.code ?? ""}`);
    return false;
  }
}
const ok = (await call("getMe")) && (await call("setWebhook", {
  url: "https://ledger-desk-staging.mr-junaid-ca.workers.dev/channels/telegram",
  secret_token: secret, allowed_updates: ["message"], drop_pending_updates: true,
})) && (await call("getWebhookInfo"));
process.exit(ok ? 0 : 1);

// Assumed by Claude:
// - The staging Worker's TELEGRAM_SECRET is the one in .staging-secrets.env (uploaded by the deploy of 14 December 2026, version 4f41d007).
