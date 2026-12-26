// Step 40: shows the messages people sent with the form on the support page. Read only; nothing is written to a file.
//   node scripts/support-inbox.mjs staging|production [days, 7 unless said]
// Step 46: shows every message that is still kept and that you have not said you have read, and asks whether you have read them. Only then
// does the daily line stop naming them. It needs a person at the keyboard, so an AI must never answer it for you.
//   node scripts/support-inbox.mjs staging|production read
import { execFile } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { isRead, markShown, marksIn, READ_UP_TO as MARK } from "../src/support/read-mark.ts";
const [where, asked = "7"] = process.argv.slice(2);
const reading = asked === "read";
const days = reading ? "91" : asked;
const bucket = { staging: "ledger-desk-staging-evidence", production: "ledger-desk-prod-evidence" }[where];
if (!bucket || !/^\d{1,2}$/.test(days)) { console.log("Say staging or production, then the number of days. Nothing was read."); process.exit(1); }
const get = (key) => new Promise((ok, no) => execFile("npx", ["wrangler", "r2", "object", "get", `${bucket}/${key}`, "--remote", "--pipe"], (e, out, err) =>
  e ? (/does not exist|not found|10007/i.test(`${err}${out}`) ? ok(null) : no(new Error(`${key} could not be read, so this list is not complete.`))) : ok(out)));
/** A message is a stranger's words: characters that could steer the terminal are taken out. */
const plain = (s) => String(s).replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, "");
let count = 0;
try {
  if (reading && !(process.stdin.isTTY && process.stdout.isTTY)) throw new Error("Only a person at the keyboard can say that they have read them. Nothing was read or written.");
  // Always as far back as messages are kept (90 days, and today), because an older one may be unread though a newer one was read.
  const before = marksIn(reading ? ((await get(MARK)) ?? "") : "", Date.now());
  if (reading) console.log(`Looking through the last ${days} days. This can take a minute.`);
  const one = async (back) => {
    const day = new Date(Date.now() - back * 86_400_000).toISOString().slice(0, 10), found = [];
    for (let n = 1; n <= 50; n++) {
      const text = await get(`support/${day}/${String(n).padStart(2, "0")}.json`);
      if (text === null) break;
      const kept = JSON.parse(text);
      // The mark that closes a day (src/support/contact.ts) is no message, and nothing comes after it.
      if (kept.closed) break;
      found.push({ ...kept, number: `${day}/${String(n).padStart(2, "0")}` });
    }
    return found;
  };
  const all = [];
  // Ten days at a time, because each question starts a program of its own.
  for (let back = 0; back < Number(days); back += 10) all.push(...(await Promise.all(Array.from({ length: Math.min(10, Number(days) - back) }, (_, i) => one(back + i)))));
  const shown = all.flat().filter((m) => !isRead(before, m.number));
  if (reading) shown.sort((a, b) => (a.number < b.number ? -1 : 1));
  for (const m of shown) { count++; console.log(`${m.number}  ${plain(m.at)}\nReply to: ${plain(m.reply)}\nFirm: ${plain(m.firm) || "not said"}\n${plain(m.message)}\n`); }
  console.log(reading ? `${count} message(s) on ${where} that you have not marked as read.` : `${count} message(s) on ${where} in the last ${days} day(s).`);
  if (reading && count) {
    const ask = createInterface({ input: process.stdin, output: process.stdout });
    const said = (await ask.question("Have you read all of them yourself? Type read, or press Enter to leave them on the daily line: ")).trim().toLowerCase();
    ask.close();
    if (said !== "read") console.log("Nothing was marked. They stay on the daily line.");
    else {
      const mark = markShown(before, shown.map((m) => m.number)), dir = mkdtempSync(join(tmpdir(), "read-"));
      try {
        writeFileSync(join(dir, "mark"), mark);
        await new Promise((ok) => execFile("npx", ["wrangler", "r2", "object", "put", `${bucket}/${MARK}`, "--file", join(dir, "mark"), "--content-type", "text/plain", "--remote"], () => ok()));
        console.log((await get(MARK))?.trim() === mark ? `Marked as read: the ${count} shown here, and no other.` : "Nobody knows whether that was kept. Run this again.");
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  }
} catch (e) { console.log(e.message); process.exit(1); }
// Assumed by Claude: a day's places are filled in order, so the first empty one ends the day.
