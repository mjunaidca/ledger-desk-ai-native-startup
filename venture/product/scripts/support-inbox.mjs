// Step 40: shows the messages people sent with the form on the support page. Read only; nothing is written to a file.
//   node scripts/support-inbox.mjs staging|production [days, 7 unless said]
import { execFile } from "node:child_process";
const [where, days = "7"] = process.argv.slice(2);
const bucket = { staging: "ledger-desk-staging-evidence", production: "ledger-desk-prod-evidence" }[where];
if (!bucket || !/^\d{1,2}$/.test(days)) { console.log("Say staging or production, then the number of days. Nothing was read."); process.exit(1); }
const get = (key) => new Promise((ok, no) => execFile("npx", ["wrangler", "r2", "object", "get", `${bucket}/${key}`, "--remote", "--pipe"], (e, out, err) =>
  e ? (/does not exist|not found|10007/i.test(`${err}${out}`) ? ok(null) : no(new Error(`${key} could not be read, so this list is not complete.`))) : ok(out)));
/** A message is a stranger's words: characters that could steer the terminal are taken out. */
const plain = (s) => String(s).replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, "");
let count = 0;
try {
  const all = await Promise.all(Array.from({ length: Number(days) }, async (_, back) => {
    const day = new Date(Date.now() - back * 86_400_000).toISOString().slice(0, 10), found = [];
    for (let n = 1; n <= 50; n++) {
      const text = await get(`support/${day}/${String(n).padStart(2, "0")}.json`);
      if (text === null) break;
      found.push({ ...JSON.parse(text), number: `${day}/${String(n).padStart(2, "0")}` });
    }
    return found;
  }));
  for (const m of all.flat()) { count++; console.log(`${m.number}  ${plain(m.at)}\nReply to: ${plain(m.reply)}\nFirm: ${plain(m.firm) || "not said"}\n${plain(m.message)}\n`); }
  console.log(`${count} message(s) on ${where} in the last ${days} day(s).`);
} catch (e) { console.log(e.message); process.exit(1); }
// Assumed by Claude: a day's places are filled in order, so the first empty one ends the day.
