// Tests for the step 14 prop. Run: node --test (Node 22 or later, no packages needed).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const CN = require("./cash-note.js");
const { DATA } = CN;

test("1. the gap the note shows is the sum of the lines it shows: short by $6,400", () => {
  const f = CN.forecast(DATA);
  const sum = DATA.cashToday + DATA.moves.reduce((s, m) => s + m.amount, 0);
  assert.equal(f.lowest, sum);
  assert.equal(f.shortBy, 6400);
});

test("2. the lowest point falls on payroll Friday", () => {
  const f = CN.forecast(DATA);
  const payroll = DATA.moves.find(m => m.id === "payroll");
  assert.equal(f.lowestDay, payroll.day);
});

test("3. the two unpaid jobs total $8,200, and chasing both closes the gap with $1,800 left", () => {
  assert.equal(CN.unpaidTotal(DATA), 8200);
  const w = CN.whatIf(DATA, "chase");
  assert.equal(w.shortBy, 0);
  assert.equal(w.lowestAfter, 1800);
});

test("4. moving the supply house bill does NOT fix it: still short $500 (the page must say so)", () => {
  const w = CN.whatIf(DATA, "delay");
  assert.equal(w.shortBy, 500);
});

test("5. a deposit on the next job leaves it short $3,460", () => {
  const w = CN.whatIf(DATA, "deposit");
  assert.equal(w.shortBy, 3460);
});

test("6. ignoring changes nothing", () => {
  assert.equal(CN.whatIf(DATA, "self").shortBy, 6400);
});

test("7. the note's Monday is the Monday on or before today, for every day of a week", () => {
  // 14 to 20 December 2026 is Monday to Sunday.
  for (let d = 14; d <= 20; d++) {
    const m = CN.noteMonday(new Date(2026, 11, d, 15, 30));
    assert.equal(m.getDay(), 1, "a Monday");
    assert.equal(m.getDate(), 14);
  }
  assert.equal(CN.noteMonday(new Date(2026, 11, 13)).getDate(), 7, "Sunday 13 Dec belongs to Monday 7 Dec");
});

test("8. the gap day is a Friday 18 days after the note's Monday (2+ weeks ahead, as O2 asks), even across a month end", () => {
  const m = CN.noteMonday(new Date(2026, 11, 28));
  const payDay = DATA.moves.find(x => x.id === "payroll").day;
  assert.equal(payDay, 18);
  const fri = CN.addDays(m, payDay);
  assert.equal(fri.getMonth(), 0, "falls in January");
  assert.equal(fri.getDay(), 5);
  const m2 = CN.noteMonday(new Date(2027, 0, 1)); // Friday 1 Jan 2027 -> Monday 28 Dec 2026
  assert.equal(m2.getMonth(), 11);
  assert.equal(m2.getDate(), 28);
});

test("9. the result line records what they did, in order, with times", () => {
  const ev = [
    { t: 0, a: "open" },
    { t: 12000, a: "how" },
    { t: 20000, a: "action:delay" },
    { t: 31000, a: "action:chase" },
    { t: 40000, a: "approve:chase" },
    { t: 55000, a: "plan:own-numbers" }
  ];
  assert.equal(
    CN.resultCode(ev),
    "LD14 | consent: yes | first: delay (20s) | tried: delay+chase | how: opened | approved: chase | else: no | plan: own-numbers | time: 55s"
  );
});

test("10. someone who opens it and does nothing gets an honest 'none' line", () => {
  assert.equal(
    CN.resultCode([{ t: 5000, a: "open" }]),
    "LD14 | consent: yes | first: none | tried: none | how: no | approved: none | else: no | plan: none | time: 0s"
  );
});

test("11. the last plan tapped wins (people change their minds)", () => {
  const ev = [{ t: 0, a: "open" }, { t: 1000, a: "plan:own-numbers" }, { t: 2000, a: "plan:not-now" }];
  assert.match(CN.resultCode(ev), /plan: not-now/);
});

test("12. the result line never carries typed text, an email address or a phone number", () => {
  const ev = [{ t: 0, a: "open" }, { t: 1000, a: "action:else" }, { t: 2000, a: "plan:own-numbers" }];
  const line = CN.resultCode(ev);
  assert.doesNotMatch(line, /@/);
  assert.doesNotMatch(line, /\d{3}[- .]?\d{3}[- .]?\d{4}/);
  assert.match(line, /else: yes/);
});

test("13. the data is marked made-up, and the firm's name says so on screen", () => {
  assert.equal(DATA.madeUp, true);
  assert.match(DATA.firm, /made-up/);
  const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
  assert.match(html, /made-up company/i);
});

test("14. the page makes no network calls and stores nothing", () => {
  const files = ["./index.html", "./cash-note.js"].map(f => readFileSync(new URL(f, import.meta.url), "utf8"));
  for (const src of files) {
    assert.doesNotMatch(src, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB|document\.cookie/);
    assert.doesNotMatch(src, /<script[^>]+src=["']https?:/i, "no outside scripts");
  }
});

test("15. no price is shown: the last question asks for a follow-up, not a plan (decision 12:11 UTC)", () => {
  assert.equal(DATA.plans, undefined);
  assert.deepEqual(DATA.followUp.map(f => f.id), ["own-numbers", "not-now"]);
  const files = ["./index.html", "./cash-note.js"].map(f => readFileSync(new URL(f, import.meta.url), "utf8"));
  for (const src of files) assert.doesNotMatch(src, /\b(149|249)\b|a month/);
});

test("16. every number the page shows comes from the data: the page's own text has no dollar figures", () => {
  const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
  assert.doesNotMatch(body, /\$\d/);
});

test("17. the chart's daily balances: 21 days, flat until a move, and payroll day is the low point", () => {
  const s = CN.dailySeries(DATA, 21);
  assert.equal(s.length, 21);
  assert.equal(s[0].balance, DATA.cashToday);
  assert.equal(s[14].balance, DATA.cashToday, "nothing moves in the first two weeks");
  assert.equal(s[15].balance, 14200 - 5900);
  assert.equal(s[18].balance, -6400);
  assert.equal(Math.min(...s.map(d => d.balance)), CN.forecast(DATA).lowest);
  assert.deepEqual(s[18].moves, ["payroll"]);
});

test("18. the reply keeps what they did and what they said apart, and only holds words they typed", () => {
  const code = "LD14 | first: self (9s) | tried: self | how: no | approved: none | else: no | plan: not-now | time: 30s";
  assert.equal(CN.composeReply(code, ""), code, "no box text: the line alone");
  assert.equal(CN.composeReply(code, "   "), code, "blank box: the line alone");
  assert.equal(
    CN.composeReply(code, "  My real problem is techs' hours.  "),
    code + "\n\nIn my own words: My real problem is techs' hours."
  );
});

test("19. a very long note is cut at 500 characters", () => {
  const out = CN.composeReply("LD14", "x".repeat(900));
  assert.equal(out.split("In my own words: ")[1].length, 500);
});

test("20. every id on the page is used once (a repeated id once hid the owner's own words)", () => {
  const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  assert.deepEqual(dup, []);
});

test("21. payroll that would land on Christmas or New Year's Day moves to the business day before", () => {
  const dec7 = CN.noteMonday(new Date(2026, 11, 7));   // +18 = Fri 25 Dec
  const dec14 = CN.noteMonday(new Date(2026, 11, 14)); // +18 = Fri 1 Jan
  const jan11 = CN.noteMonday(new Date(2027, 0, 11));  // +18 = Fri 29 Jan
  const pay = m => CN.scheduleFor(DATA, m).moves.find(x => x.id === "payroll").day;
  assert.equal(pay(dec7), 17);
  assert.equal(pay(dec14), 17);
  assert.equal(pay(jan11), 18);
  assert.equal(CN.forecast(CN.scheduleFor(DATA, dec7)).shortBy, 6400, "same gap, one day earlier");
  assert.equal(DATA.moves.find(x => x.id === "payroll").day, 18, "the data itself is not changed");
});

test("22. the line says consent only when the owner pressed 'I agree, open Monday's note' (the 'open' event)", () => {
  assert.match(CN.resultCode([{ t: 0, a: "open" }]), /^LD14 \| consent: yes \|/);
  assert.match(CN.resultCode([{ t: 0, a: "how" }]), /^LD14 \| consent: no \|/);
  assert.match(CN.resultCode([]), /^LD14 \| consent: no \|/);
});
