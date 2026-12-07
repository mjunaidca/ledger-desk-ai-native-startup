// Ledger Desk prop, step 14: the Monday cash note.
// Made-up company, made-up numbers. No sign-in, no database, no network calls.
// Works in the browser (sets window.CashNote) and in Node (module.exports) for the tests.
(function (root) {
  "use strict";

  // Synthetic data, shaped like a 5 to 20 staff HVAC firm's next three weeks (payroll every 2 weeks).
  // Payroll falls 18 days out, so the warning comes more than 2 weeks ahead (problem.md, O2).
  // Day numbers count from the Monday the note is sent (0 = Monday).
  const DATA = {
    madeUp: true,
    firm: "Example Heating & Air (made-up)",
    cashToday: 14200,
    moves: [
      { id: "bill", day: 15, amount: -5900, label: "Supply house bill due", source: "Bill in QuickBooks, due date on the bill" },
      { id: "job2231", day: 16, amount: 2100, label: "Job 2231 repair, paid on site", source: "Scheduled job; this customer pays on site" },
      { id: "payroll", day: 18, amount: -16800, label: "Payroll (every 2 weeks)", source: "Average of your last 4 payroll runs" }
    ],
    unpaid: [
      { id: "job2207", amount: 5300, daysSinceInvoice: 18, label: "Job 2207: rooftop unit swap (commercial)" },
      { id: "job2219", amount: 2900, daysSinceInvoice: 11, label: "Job 2219: 3-ton system install (homeowner)" }
    ],
    nextJob: { id: "job2240", amount: 9800, startsDay: 7, label: "Job 2240: new system install", deposit: 2940 },
    followUp: [
      { id: "own-numbers", label: "Yes, show me this with my own numbers" },
      { id: "not-now", label: "Not now" }
    ]
  };

  // The Monday on or before `today` (local time, midnight).
  function noteMonday(today) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const back = (d.getDay() + 6) % 7; // Mon=0 ... Sun=6
    d.setDate(d.getDate() - back);
    return d;
  }

  function addDays(date, n) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() + n);
    return d;
  }

  // Payroll that lands on Christmas or New Year's Day is paid the business day before.
  // Returns a copy; the data itself is not changed.
  function scheduleFor(data, monday) {
    const holiday = d => (d.getMonth() === 11 && d.getDate() === 25) || (d.getMonth() === 0 && d.getDate() === 1);
    const moves = data.moves.map(m => (m.id === "payroll" && holiday(addDays(monday, m.day))) ? Object.assign({}, m, { day: m.day - 1 }) : m);
    return Object.assign({}, data, { moves });
  }

  // Runs the cash balance day by day. Returns the lowest point and the day it happens.
  // `skip` lists move ids to leave out (for "what if" answers such as moving the bill).
  function forecast(data, skip) {
    const out = new Set(skip || []);
    const moves = data.moves.filter(m => !out.has(m.id)).slice().sort((a, b) => a.day - b.day);
    let balance = data.cashToday;
    let lowest = balance;
    let lowestDay = 0;
    const steps = [];
    for (const m of moves) {
      balance += m.amount;
      steps.push({ id: m.id, day: m.day, amount: m.amount, balance });
      if (balance < lowest) { lowest = balance; lowestDay = m.day; }
    }
    return { end: balance, lowest, lowestDay, shortBy: lowest < 0 ? -lowest : 0, steps };
  }

  // One balance per day for the chart: the balance at the end of each day, and the moves on it.
  function dailySeries(data, days) {
    const out = [];
    let balance = data.cashToday;
    for (let d = 0; d < days; d++) {
      const moves = data.moves.filter(m => m.day === d);
      for (const m of moves) balance += m.amount;
      out.push({ day: d, balance, moves: moves.map(m => m.id) });
    }
    return out;
  }

  function unpaidTotal(data) {
    return data.unpaid.reduce((s, u) => s + u.amount, 0);
  }

  // What each action would change, worked out from the same numbers the note shows.
  function whatIf(data, action) {
    const base = forecast(data);
    if (action === "chase") {
      const extra = unpaidTotal(data);
      return { action, shortBy: Math.max(0, base.shortBy - extra), lowestAfter: base.lowest + extra };
    }
    if (action === "deposit") {
      const extra = data.nextJob.deposit;
      return { action, shortBy: Math.max(0, base.shortBy - extra), lowestAfter: base.lowest + extra };
    }
    if (action === "delay") {
      const f = forecast(data, ["bill"]);
      return { action, shortBy: f.shortBy, lowestAfter: f.lowest };
    }
    return { action, shortBy: base.shortBy, lowestAfter: base.lowest };
  }

  function money(n) {
    const sign = n < 0 ? "\u2212" : ""; // a true minus sign
    return sign + "$" + Math.abs(Math.round(n)).toLocaleString("en-US");
  }

  // The short line a person sends back. It holds only what they tapped and when:
  // nothing about them or their business.
  function resultCode(events) {
    const t0 = events.length ? events[0].t : 0;
    const secs = ms => Math.round((ms - t0) / 1000);
    const actions = events.filter(e => e.a.startsWith("action:"));
    const first = actions[0];
    const approved = events.filter(e => e.a.startsWith("approve:")).map(e => e.a.slice(8));
    const how = events.some(e => e.a === "how");
    const plan = [...events].reverse().find(e => e.a.startsWith("plan:"));
    const elseUsed = events.some(e => e.a === "action:else");
    const last = events.length ? events[events.length - 1].t : t0;
    const parts = [
      "LD14",
      "consent: " + (events.some(e => e.a === "open") ? "yes" : "no"),
      "first: " + (first ? first.a.slice(7) + " (" + secs(first.t) + "s)" : "none"),
      "tried: " + (actions.length ? [...new Set(actions.map(e => e.a.slice(7)))].join("+") : "none"),
      "how: " + (how ? "opened" : "no"),
      "approved: " + (approved.length ? [...new Set(approved)].join("+") : "none"),
      "else: " + (elseUsed ? "yes" : "no"),
      "plan: " + (plan ? plan.a.slice(5) : "none"),
      "time: " + secs(last) + "s"
    ];
    return parts.join(" | ");
  }

  // What they copy and send back: the tap line, then, apart from it, only words they typed in the box.
  function composeReply(code, note) {
    const said = (note || "").trim().slice(0, 500);
    return said ? code + "\n\nIn my own words: " + said : code;
  }

  const api = { DATA, composeReply, scheduleFor, noteMonday, addDays, forecast, dailySeries, unpaidTotal, whatIf, money, resultCode };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CashNote = api;
})(typeof window !== "undefined" ? window : globalThis);
