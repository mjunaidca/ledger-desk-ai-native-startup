// Step 42: saves the founder's own Telegram chat as BRIEF_TELEGRAM_CHAT in the git-ignored .staging-secrets.env, so the
// weekly brief on staging has somewhere to go. The chat is the one the founder linked on staging in step 20. It is read
// from the dev branch and never printed. It stops unless exactly one private chat is linked.
//   node scripts/staging-brief-chat.mjs
import { execFileSync } from "node:child_process";
import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import pg from "pg";

const FILE = ".staging-secrets.env";
const read = (file, name) => (readFileSync(file, "utf8").split("\n").find((l) => l.startsWith(`${name}=`)) ?? "").slice(name.length + 1).replace(/^"|"$/g, "");
execFileSync("git", ["check-ignore", "-q", FILE]);
const db = new pg.Client({ connectionString: read(".dev.vars", "DATABASE_URL") });
await db.connect();
let chats;
try {
  const branch = (await db.query("SELECT current_setting('neon.branch_id', true) AS b")).rows[0]?.b;
  if (branch !== "br-steep-glitter-aw94ew1n") throw new Error("This is not the dev branch. Nothing was saved.");
  chats = (await db.query("SELECT DISTINCT address FROM channel_links WHERE channel = 'telegram'")).rows.map((r) => String(r.address));
} finally {
  await db.end();
}
if (chats.length !== 1) throw new Error(`${chats.length} Telegram chats are linked, not one, so which is the founder's is not known. Nothing was saved.`);
// A group's number is negative.
if (!/^\d+$/.test(chats[0])) throw new Error("The linked chat is not a private one. Nothing was saved.");
const kept = readFileSync(FILE, "utf8").split("\n").filter((l) => l && !l.startsWith("BRIEF_TELEGRAM_CHAT="));
writeFileSync(FILE, `${[...kept, `BRIEF_TELEGRAM_CHAT=${chats[0]}`].join("\n")}\n`, { mode: 0o600 });
chmodSync(FILE, 0o600);
console.log("Saved BRIEF_TELEGRAM_CHAT: one private chat, not shown.");

// Assumed by Claude:
// - The only Telegram chat linked on staging is the founder's own (step 20, stage 8n).
