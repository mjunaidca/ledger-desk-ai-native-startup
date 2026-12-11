// "Would you sign November?": the page. Written by Claude on 10 December 2026, as the founder's developer.
// Every rule and figure comes from close.js, the tested close.ts with its types stripped. Nothing is sent anywhere:
// the review is kept in this browser's localStorage only.
import * as M from "./close.js";

{
  const KEY = "ledger-desk-sign-off:v1";
  const PRICE_CHECK = "https://claude.ai/artifact/3pkGusaFSY7kiGBXjKWvgX";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const usd = (cents) => {
    const s = "$" + (Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return cents < 0 ? `(${s})` : s;
  };
  const delta = (cents) => (cents === 0 ? "0.00" : (cents > 0 ? "+" : "−") + usd(Math.abs(cents)).slice(1));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ITEM = Object.fromEntries(M.ITEMS.map((i) => [i.id, i]));
  const FREE = ["reopen", "reset", "copy", "goto"];

  const blank = () => ({ review: M.start(), elapsed: 0, started: false, outcome: null, stamp: null, answers: { sign: "", change: "", minutes: "" } });
  let st = blank();
  const ui = { open: {}, drafts: {}, busy: {}, err: {}, runFrom: null };

  const tick = () => { if (ui.runFrom) { const now = Date.now(); st.elapsed += now - ui.runFrom; ui.runFrom = now; } };
  const elapsedNow = () => st.elapsed + (ui.runFrom ? Date.now() - ui.runFrom : 0);
  const mmss = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  function save() { tick(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* private mode: the review still works */ } }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && s.review && s.review.items && s.review.flags) st = { ...blank(), ...s, answers: { ...blank().answers, ...(s.answers || {}) } };
    } catch { st = blank(); }
  }
  const running = () => st.started && !st.outcome;
  function startClock() { if (!st.started) st.started = true; if (running() && !ui.runFrom && !document.hidden) ui.runFrom = Date.now(); }

  // ---------- small pieces ----------
  const q = (id) => { const r = M.RULES[id]; return `<p class="quote">“${esc(r.quote)}” <span class="ref">${esc(r.ref)}</span></p>`; };
  const btn = (label, act, id = "", cls = "", extra = "") =>
    `<button type="button" class="btn ${cls}" data-act="${act}" data-id="${esc(id)}" ${st.outcome && !FREE.includes(act) ? "disabled" : ""} ${extra}>${label}</button>`;
  const sheet = (id, title, ref, body) => `<section class="sheet" id="s-${id}"><header><h2>${esc(title)}</h2><span class="ref">${esc(ref)}</span></header>${body}</section>`;
  const table = (head, rows) => `<div class="scroll"><table class="ledger"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
  const err = (key) => (ui.err[key] ? `<p class="small neg" role="alert">${esc(ui.err[key])}</p>` : "");
  const draft = (key, placeholder) =>
    `<textarea id="t-${esc(key)}" data-draft="${esc(key)}" placeholder="${esc(placeholder)}" ${st.outcome ? "disabled" : ""}>${esc(ui.drafts[key] || "")}</textarea>`;

  function decision(id, extra = "") {
    const it = ITEM[id];
    const s = st.review.items[id];
    let h = `<div class="dec" id="d-${id}"><h3>${esc(it.title)}</h3>${extra}<p class="ask">${esc(it.ask)}</p>`;
    const fixTitle = it.kind === "slip" ? "The AI preparer's correction (scripted in this practice)" : "The AI preparer's reply";
    const fix = `<div class="fix"><b>${fixTitle}</b>${esc(it.fix)}</div>`;
    const said = (note) => `<p class="said"><span class="pill you">You wrote</span><q>${esc(note)}</q></p>`;
    if (s.s === "open") {
      h += ui.open[id]
        ? draft(id, "Your written instruction to the AI preparer") + `<div class="acts">${btn("Send to the AI preparer", "sendgo", id, "back")}${btn("Cancel", "cancel", id, "link")}</div>`
        : `<div class="acts">${btn("Accept", "accept", id, "pri")}${btn("Send back…", "send", id, "back")}</div>`;
    } else if (s.s === "accepted") {
      h += `<div class="acts"><span class="pill you">You accepted it</span>${btn("Change", "undo", id, "link")}</div>`;
    } else if (s.s === "sent") {
      h += said(s.note) + (ui.busy[id] ? `<p class="busy">With the AI preparer…</p>` : fix + `<div class="acts">${btn("Recheck and accept", "recheck", id, "pri")}${btn("Take back", "undo", id, "link")}</div>`);
    } else {
      h += said(s.note) + fix + `<div class="acts"><span class="pill ok">Rechecked</span>${btn("Change", "undo", id, "link")}</div>`;
    }
    return h + err(id) + "</div>";
  }

  // ---------- the workpapers ----------
  function papers() {
    const r = st.review;
    const s = M.statement(r);
    const held = M.heldBill(r);
    const out = [];

    out.push(sheet("start", "Before you start", "D4.2.1",
      `<p class="lead">This packet is shortened for practice. A real one adds the balance sheet against the prior month, the same month last year and the budget (review contract, section 2), all 27 reconciliations rather than five, a sample of the AI's ordinary entries, 10% and at least 20, or all of them when there are fewer than 20 (section 4), and each journal's workpaper and evidence.</p>` +
      `<p class="lead">The AI preparer's corrections are scripted: whatever instruction you write, it makes the correction shown, and the page counts a slip as caught when you send it back. A real preparer follows your instruction, so the recheck is where you would catch a wrong one.</p>` +
      `<p class="lead">The month's audit log, by user. Review day: ${esc(M.CLIENT.reviewDayText)}.</p>` +
      table(["User", "November"], M.AUDIT_LOG.map((a) => `<tr><td class="t">${esc(a.who)}</td><td class="t">${esc(a.text)}</td></tr>`)) +
      q("who") +
      `<div class="indep"><label><input type="checkbox" id="indep" data-act="indep" ${r.independent ? "checked" : ""} ${st.outcome ? "disabled" : ""}> I posted and edited nothing in November, as the log shows.</label></div>`));

    const ticks = M.CHECKLIST.map((t, i) => (i === 8 && held
      ? `<li class="x">${i + 1}. ${esc(t)} Exception: JE-1201, a bill at 0.91, now held for your answer (Q-11).</li>`
      : `<li>${i + 1}. ${esc(t)}</li>`)).join("");
    out.push(sheet("prep", "The preparer's checklist", "D4.1",
      `<p class="lead">The AI preparer's close checklist, as it ticked it.</p><ul class="ticks">${ticks}</ul>` +
      `<p class="lead" style="margin-top:14px">The AI's own entries with the lowest confidence. S18, the threshold, is ${M.SETTINGS.S18.shown}.</p>` +
      table(["Entry", "What, and how it was posted", "Score"], M.LOW_CONFIDENCE.map((e) =>
        `<tr><td class="t n">${esc(e.je)}<small>${esc(e.day)}</small></td><td class="t">${esc(e.what)}<small>${esc(e.entry)}. ${esc(e.note)}</small></td><td class="n">${e.score.toFixed(2)}</td></tr>`)) +
      q("belowThreshold") + decision("conf")));

    const row = (l) => `<tr class="${l.over ? "over" : ""}"><td class="t">${esc(l.acct ? `${l.acct} ${l.name}` : l.name)}</td><td class="n">${usd(l.oct)}</td><td class="n ${l.changed ? "chg" : ""}">${usd(l.nov)}</td><td class="n">${delta(l.change)}</td></tr>`;
    const sub = (label, k, cls = "sub") => `<tr class="${cls}"><td class="t">${label}</td><td class="n">${usd(s.totals.oct[k])}</td><td class="n">${usd(s.totals.nov[k])}</td><td class="n">${delta(s.totals.nov[k] - s.totals.oct[k])}</td></tr>`;
    const group = (g) => s.lines.filter((l) => l.group === g).map(row).join("");
    const explain = (acct) => {
      const l = s.lines.find((x) => x.acct === acct);
      return `<p class="said"><span class="pill">Explanation in the close file</span><q>${esc(l.explanation || "")}</q></p>`;
    };
    out.push(sheet("stmt", "Lines that moved more than $1,000", "D4.2.2",
      `<p class="lead">Income statement, accrual basis. A bar marks each line that moved more than S15 (${M.SETTINGS.S15.shown}); blue cells changed after your corrections.</p>` +
      table(["Account", "October", "November", "Change"], [
        group("revenue"), sub("Revenue", "revenue"), group("cost"), sub("Job costs", "cost"), sub("Gross profit", "gross"),
        group("overhead"), sub("Overhead", "overhead"), sub("Net income", "net", "total"),
      ]) + q("statements") +
      decision("x40100", explain("40100")) + decision("x51100", explain("51100")) +
      decision("x62100", explain("62100") + `<p class="small" style="margin-top:6px">Workpaper: ${esc(M.FUEL_CARD.text)}</p>`)));

    const jobs = M.jobsNow(r);
    const gm = (k) => (s.totals[k].gross / s.totals[k].revenue * 100).toFixed(1);
    const fixedJob = st.review.items.j2058.s === "sent" || st.review.items.j2058.s === "rechecked";
    out.push(sheet("jobs", "Jobs completed in November", "D4.2.3 item 1",
      `<p class="lead">Job profit is revenue less job cost. Gross margin for the month: ${gm("nov")}% (October ${gm("oct")}%).</p>` +
      table(["Job", "Revenue", "Job cost", "Margin"], jobs.map((j) => {
        const laborFixed = j.job === "J-2041" && ["sent", "rechecked"].includes(st.review.items.labor.s);
        const parts = j.parts.map((p) => (j.job === "J-2058" && fixedJob && p.cents === M.c(1620) ? `${esc(p.what)}: moved to J-2061` : `${esc(p.what)} ${usd(p.cents)}`))
          .concat(laborFixed ? [`warranty callback labor, 2 hours, ${usd(M.c(56))} (your correction)`] : []).join("; ");
        return `<tr><td class="t">${esc(j.job)} ${esc(j.what)}<small>Done ${esc(j.done)}. ${parts}.</small></td><td class="n">${usd(j.revenue)}</td><td class="n">${usd(j.cost)}</td><td class="n ${j.margin < 0 ? "neg" : ""}">${usd(j.margin)}</td></tr>`;
      })) + q("margin") + decision("j2058")));

    out.push(sheet("recs", "Reconciliations", "D4.2.3 item 2",
      table(["", "Account", "Result"], M.RECONCILIATIONS.map((x) => `<tr><td class="t n">${esc(x.id)}</td><td class="t">${esc(x.what)}<small>${esc(x.note)}</small></td><td class="t">${esc(x.result)}</td></tr>`)) +
      `<p class="small" style="margin-top:6px">This practice shows 5 of the 27 reconciliations. S42: ${esc(M.SETTINGS.S42.shown)}.</p>` + q("recs") + decision("chk1184")));

    out.push(sheet("hold", "Holding accounts", "D4.2.3 item 3",
      table(["Account", "30 Nov"], [
        `<tr><td class="t">14900 Pending: ask owner<small>Two Pending items, P-01 and P-02, listed under Flags.</small></td><td class="n">${usd(M.pendingTotal())}</td></tr>`,
        `<tr><td class="t">25500 Holding: insurance payouts and tax refunds<small>Nothing held.</small></td><td class="n">${usd(0)}</td></tr>`,
        `<tr><td class="t">39100 Opening differences<small>$85.20 cleared on 20 Nov as the accountant directed in writing; the direction is attached.</small></td><td class="n">${usd(0)}</td></tr>`,
        `<tr><td class="t">Job not identified (holding Project)<small>No job costs waiting for a job.</small></td><td class="n">${usd(0)}</td></tr>`,
      ]) + q("holding") + decision("h39100")));

    const lab = M.labor(r);
    out.push(sheet("pay", "Payroll and labor", "D4.2.3 item 4",
      table(["", "Provider's report", "Ledger", "Difference"], [
        `<tr><td class="t">Field gross wages<small>Ledger: 53100 plus 56200 plus 61100, jobs and unassigned</small></td><td class="n">${usd(lab.fieldGross)}</td><td class="n ${lab.jobsAndUnassigned !== M.STATEMENT.find((l) => l.acct === "53100").nov + M.STATEMENT.find((l) => l.acct === "61100").nov ? "chg" : ""}">${usd(lab.jobsAndUnassigned)}</td><td class="n">${delta(lab.jobsAndUnassigned - lab.fieldGross)}</td></tr>`,
        `<tr><td class="t">Office wages<small>Ledger: 61200</small></td><td class="n">${usd(lab.officeReport)}</td><td class="n">${usd(lab.officeLedger)}</td><td class="n">${delta(lab.officeLedger - lab.officeReport)}</td></tr>`,
        `<tr class="total"><td class="t">Payroll expense</td><td class="n">${usd(lab.totalReport)}</td><td class="n">${usd(lab.totalLedger)}</td><td class="n">${delta(lab.totalLedger - lab.totalReport)}</td></tr>`,
      ]) + q("payroll") + q("labor") + decision("labor")));

    out.push(sheet("own", "Owner money", "C3.3 and C3.5",
      table(["From the report pack and the ledger", "Amount"], [
        `<tr><td class="t">Personal charges on business accounts, as the report pack lists them</td><td class="n">${usd(M.personalCharges(r))}</td></tr>`,
        `<tr><td class="t">Card feed, 5 Nov: a streaming service, a supplier on S11 (the owner's personal-supplier list)<small>Posted Dr 60400 Software and subscriptions / Cr 21100 Business credit card</small></td><td class="n">${usd(M.c(15.99))}</td></tr>`,
        `<tr><td class="t">17 Nov: the owner paid a permit for J-2060 on a personal card<small>Posted Dr 55100 Permits and inspection fees (J-2060) / Cr 25300 Due to owner</small></td><td class="n">${usd(M.c(96))}</td></tr>`,
        `<tr><td class="t">28 Nov: transfer to the owner's personal account<small>Posted Dr 55100 Permits and inspection fees (J-2060) / Cr 10100 Operating checking</small></td><td class="n">${usd(M.c(96))}</td></tr>`,
        `<tr class="total"><td class="t">25300 Due to owner at 30 Nov</td><td class="n">${usd(M.dueToOwner(r))}</td></tr>`,
      ]) + q("personal") + q("personalTotal") + decision("personal") + q("repaid") + decision("repaid")));

    out.push(sheet("log", "Others' entries and sales tax", "D4.2.3 items 5 to 7",
      table(["Check", "What the file shows"], [
        `<tr><td class="t">Entries by others</td><td class="t">The owner, 12 Nov: changed invoice INV-3307's description from “Service call” to “Service call, blower motor”. Amount, account, tax and date unchanged.</td></tr>`,
        `<tr><td class="t">Sales tax payable</td><td class="t">Moved $1,231.40: tax on invoices and sales receipts $1,262.90, less tax on credit memos $31.50. Agrees.</td></tr>`,
        `<tr><td class="t">Locked months</td><td class="t">October unchanged since its close (R18).</td></tr>`,
      ]) + q("others") + decision("others")));

    out.push(sheet("jnl", "Close journals", "D4.2.4",
      table(["Journal", "Status"], [
        `<tr><td class="t">Depreciation (68100)</td><td class="t">Not posted: no schedule from the accountant yet. Q-08 asks for it, needed before a filing, and the report pack says depreciation is not recorded.</td></tr>`,
        `<tr><td class="t">Close journal register</td><td class="t">Agrees with the ledger (R27).</td></tr>`,
      ]) + q("depreciation") + q("accountantFigure") + decision("journals")));

    out.push(sheet("flags", "Flags", "D4.3", flagsHtml()));
    return out.join("");
  }

  function flagsHtml() {
    const r = st.review;
    const rows = M.flagsNow(r);
    const one = (f) => {
      const s = r.flags[f.id] || { s: "open" };
      let h = `<div class="flag" id="f-${f.id}"><div class="head"><b>${esc(f.id)}</b><span>${esc(f.type)}, to the ${esc(f.to)}</span><span class="amt">${f.cents ? usd(f.cents) : "amount not known"}</span></div>` +
        `<p>${esc(f.what)}.</p><p class="meta">Asked ${esc(new Date(`${f.asked}T12:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short" }))}, ${f.age} working day${f.age === 1 ? "" : "s"} ago; carried at ${f.carried} close${f.carried === 1 ? "" : "s"}. Proposed: ${esc(f.proposed)}.</p>`;
      if (f.level !== "blocks") return h + "</div>";
      const isHeld = f.id === "Q-11";
      if (s.s === "open") {
        const chk = M.carryChecks(r, f.id);
        h += `<ul class="checks">${chk.checks.map((x) => `<li class="${x.ok ? "" : "no"}">${esc(x.text)}</li>`).join("")}</ul>`;
        if (chk.escalated) h += `<p class="small" style="margin-top:4px"><span class="pill stop">Escalated to you</span>Carried at ${M.SETTINGS.S27.shown} already: record a further carry with your reason, or call the owner.</p>`;
        if (ui.open[`carry-${f.id}`]) {
          h += draft(`carry-${f.id}`, "Your reason for carrying it, in writing") + `<div class="acts">${btn("Carry it", "carrygo", f.id, "pri")}${btn("Cancel", "cancel", `carry-${f.id}`, "link")}</div>`;
        } else if (isHeld && ui.open.answer) {
          h += draft("answer", "Your written instruction to the AI preparer") + `<div class="acts">${btn("Send to the AI preparer", "answergo", f.id, "pri")}${btn("Cancel", "cancel", "answer", "link")}</div>`;
        } else if (isHeld) {
          h += `<div class="acts">${btn("Answer: post as proposed…", "answeropen", f.id, "pri")}${btn("Hold for a corrected bill", "wait", f.id)}${btn("Carry…", "carryopen", f.id, "", chk.ok ? "" : 'disabled title="S21: too soon to carry"')}</div>`;
        } else {
          h += `<div class="acts">${btn(chk.escalated ? "Carry again…" : "Carry…", "carryopen", f.id, "pri", chk.ok ? "" : "disabled")}${btn(chk.escalated ? "Call the owner; the month waits" : "Wait for the owner's answer", "wait", f.id)}</div>`;
        }
      } else if (s.s === "carried") {
        h += `<p class="said"><span class="pill you">Carried</span><q>${esc(s.reason)}</q></p><div class="acts">${btn("Change", "undo", f.id, "link")}</div>`;
      } else if (s.s === "waiting") {
        h += `<div class="acts"><span class="pill stop">Open: the month waits</span>${btn("Change", "undo", f.id, "link")}</div>`;
      } else if (s.s === "answered") {
        h += `<p class="said"><span class="pill you">You wrote</span><q>${esc(s.note)}</q></p>` + (ui.busy[f.id] ? `<p class="busy">With the AI preparer…</p>`
          : `<div class="fix"><b>The AI preparer's posting (scripted in this practice)</b>${esc(f.proposed)}</div><div class="acts">${btn("Recheck and accept", "recheckheld", f.id, "pri")}${btn("Take back", "undo", f.id, "link")}</div>`);
      } else {
        h += `<p class="said"><span class="pill you">You wrote</span><q>${esc(s.note)}</q></p><div class="fix"><b>The AI preparer's posting (scripted in this practice)</b>${esc(f.proposed)}</div><div class="acts"><span class="pill ok">Rechecked</span>${btn("Change", "undo", f.id, "link")}</div>`;
      }
      return h + err(f.id) + "</div>";
    };
    const level = (lvl, label) => {
      const list = rows.filter((f) => f.level === lvl);
      return list.length ? `<p class="lvl">${label}</p>${list.map(one).join("")}` : "";
    };
    return `<p class="lead">The flag listing by level. Ages count Monday to Friday after the day asked, skipping Thanksgiving. Pending items always block the close.</p>` +
      level("blocks", "Blocks the close") + level("filing", "Needed before a filing") + level("info", "Information") +
      q("lockRule") + q("carry") + q("escalate") + q("pendingCap") + q("noDocument") + q("unknownSupplier");
  }

  // ---------- the lock panel ----------
  const lockSvg = (open, ok) => `<svg class="lock ${open ? "open" : ""}" viewBox="0 0 112 132" aria-hidden="true">
    <path class="shackle" d="M32 64 V42 a24 24 0 0 1 48 0 V64" fill="none" stroke="var(--rule2)" stroke-width="11" stroke-linecap="round"/>
    <rect x="12" y="58" width="88" height="68" rx="11" fill="${ok ? "var(--green)" : "var(--red)"}"/>
    <rect x="12" y="58" width="88" height="10" rx="5" fill="var(--ink)" opacity=".14"/>
    <circle cx="56" cy="88" r="8.5" fill="var(--sheet)"/><rect x="52" y="90" width="8" height="20" rx="3" fill="var(--sheet)"/></svg>`;

  function targetOf(text) {
    if (/^Confirm/.test(text)) return "s-start";
    const flag = text.match(/\b([PQN]-\d\d)\b/);
    if (flag) return `f-${flag[1]}`;
    const item = M.ITEMS.find((i) => text.includes(i.title));
    return item ? `d-${item.id}` : "s-start";
  }

  function lockPanel() {
    const r = st.review;
    const b = M.blockers(r);
    const n = b.length;
    const signed = st.outcome === "signed";
    const s = M.statement(r);
    const base = M.statement(M.start()).totals.nov.net;
    const asked = M.ITEMS.filter((i) => ["sent", "rechecked"].includes(r.items[i.id].s)).length + (["answered", "posted"].includes(r.flags["Q-11"]?.s) ? 1 : 0);
    const head = signed ? "Signed and locked, in practice" : st.outcome === "not" ? "You chose not to sign" : n === 0 ? "Nothing this practice checks stops the lock" : `thing${n === 1 ? "" : "s"} stop${n === 1 ? "s" : ""} the month from locking`;
    return `<div class="lockbox"><div class="lockrow">${lockSvg(!signed, n === 0)}<div><div class="count ${n === 0 ? "go" : ""}">${signed ? "Locked" : n}</div><p>${head}</p></div></div>` +
      `<div class="sign">${btn("Sign and lock (practice)", "sign", "", "pri", n ? "disabled" : "")}${btn("Don’t sign yet", "nosign")}</div>` +
      `<div class="figs"><div>Net income, November<b>${usd(s.totals.nov.net)}</b>${s.totals.nov.net === base ? "as prepared" : `${delta(s.totals.nov.net - base)} after your corrections`}</div>` +
      `<div>Corrections asked for<b>${asked}</b></div><div>Time on this review<b id="clock">${mmss(elapsedNow())}</b></div></div>` +
      (n && !st.outcome ? `<ul class="bl">${b.slice(0, 6).map((t) => `<li><button type="button" data-act="goto" data-id="${targetOf(t)}">${esc(t)}</button></li>`).join("")}${n > 6 ? `<li class="small">and ${n - 6} more</li>` : ""}</ul>`
        : !st.outcome ? `<p class="small" style="margin-top:12px">Every check this practice makes is met. A real Part D review also needs what this packet leaves out, and whether the books are right is your judgment.</p>` : "") +
      `<p class="small" style="margin-top:10px">Signing writes the close record D4.5 asks for. In QuickBooks the reviewer would then set the closing date to 30 Nov with its password (D4.6.1); this page sets nothing.</p></div>`;
  }

  // ---------- after the decision ----------
  function summary() {
    const d = M.debrief(st.review);
    const caught = d.slips.filter((x) => x.result === "caught");
    const missed = d.slips.filter((x) => x.result !== "caught");
    const fine = d.fine;
    const flagText = ["P-01", "P-02", "Q-11"].filter((id) => id !== "Q-11" || M.heldBill(st.review)).map((id) => `${id} ${({ open: "undecided", carried: "carried", waiting: "left open", answered: "answered", posted: "posted on your instruction" })[st.review.flags[id]?.s || "open"]}`).join("; ");
    const a = st.answers;
    return [
      "Ledger Desk month sign-off: practice review (made-up client, Ledger Desk Rulebook v1)",
      `Outcome: ${st.outcome === "signed" ? "signed and locked (practice)" : "not signed"}`,
      `Slips caught: ${caught.length} of ${d.slips.length}.${missed.length ? ` Not caught: ${missed.map((x) => x.title).join("; ")}.` : ""}`,
      `Fine items: accepted ${fine.filter((x) => x.result === "accepted").length}, asked about ${fine.filter((x) => x.result === "asked").length}.`,
      `Check #1184: ${d.calls[0].result === "accepted" ? "accepted" : d.calls[0].result === "asked" ? "asked the owner" : "undecided"}.`,
      `Flags: ${flagText}.`,
      `Time on the review: ${mmss(st.elapsed)}.`,
      `Would you sign a month prepared this way? ${a.sign || "(no answer)"}`,
      `What would you change or need to see: ${a.change.trim() || "(no answer)"}`,
      `Minutes a real client month would take you: ${a.minutes || "(no answer)"}`,
    ].join("\n");
  }

  function after() {
    const d = M.debrief(st.review);
    const signed = st.outcome === "signed";
    const caught = d.slips.filter((x) => x.result === "caught").length;
    const missedN = d.slips.length - caught;
    const finding = `You caught ${caught} of the ${d.slips.length} slips the AI preparer left.`;
    const sub = signed
      ? missedN ? `You signed with ${missedN} still in the books. This practice let you: its checks follow the process, not your eyes.` : "And you signed a month with all of them corrected and rechecked."
      : "You chose not to sign, which the contract always allows.";
    const pill = (res) => res === "caught" ? `<span class="pill ok">Caught</span>` : res === "missed" ? `<span class="pill stop">Missed</span>` : res === "asked" ? `<span class="pill you">You asked</span>` : res === "accepted" ? `<span class="pill you">You accepted</span>` : `<span class="pill">Not decided</span>`;
    const li = (x) => `<li>${pill(x.result)}<b>${esc(x.title)}</b>${esc(x.why)}${q(x.rule)}</li>`;
    const opt = (v) => `<label><input type="radio" name="sign" id="a-sign-${v.replace(/\W+/g, "-").toLowerCase()}" value="${esc(v)}" data-answer="sign" ${st.answers.sign === v ? "checked" : ""}>${esc(v)}</label>`;
    const left = M.blockers(st.review);
    return `<div class="wrap"><div class="verdict"><div class="stamp ${signed ? "" : "not"} ${reduced.matches ? "" : "hit"}">${signed ? "Closed<br>30 Nov 2026<br>Practice" : "Not<br>signed"}</div>` +
      `<div><h2>${esc(finding)}</h2><p style="margin-top:8px">${esc(sub)}</p></div></div><div class="cols"><div>` +
      `<h3>The slips</h3><p class="small" style="margin-top:4px">Caught means you sent it back; the page can\u2019t judge what you wrote.</p><ul class="res">${d.slips.map(li).join("")}</ul>` +
      `<h3 style="margin-top:20px">What was fine</h3><ul class="res">${d.fine.map(li).join("")}</ul>` +
      `<h3 style="margin-top:20px">Your call</h3><ul class="res">${d.calls.map(li).join("")}</ul></div><div>` +
      (signed ? `<h3>Your close record</h3><div class="record">${M.closeRecord(st.review, st.stamp || "").map((x) => `<span>${esc(x)}</span>`).join("")}</div>`
        : `<h3>What still stood in the way</h3>${left.length ? `<ul class="res">${left.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : `<p>Nothing: the rules would have let you sign.</p>`}`) +
      `<h3 style="margin-top:20px">How long a review takes</h3><p style="margin-top:6px">You spent ${mmss(st.elapsed)} on ${M.ITEMS.length} items and the open flags, without the balance sheet, the other 22 reconciliations or the 10% sample. Ledger Desk's price check guesses 30 minutes for a person to check a real client's month; it stays a guess until real reviews are timed. <a href="${PRICE_CHECK}" target="_blank" rel="noopener">See the price check</a>.</p>` +
      `<h3 style="margin-top:20px">Your view</h3><div class="qs"><fieldset><legend>Would you sign a client's month prepared this way, under these rules?</legend><div class="opts">${["Yes", "Yes, with changes", "No"].map(opt).join("")}</div></fieldset>` +
      `<label for="a-change"><b>What would you change, or need to see first?</b><textarea id="a-change" data-answer="change" placeholder="For example: a rule you'd add, or a report you'd want">${esc(st.answers.change)}</textarea></label>` +
      `<label for="a-minutes"><b>Minutes a real client month like this would take you</b><input type="number" id="a-minutes" min="0" max="600" step="5" inputmode="numeric" data-answer="minutes" value="${esc(st.answers.minutes)}"></label></div>` +
      `<h3 style="margin-top:20px">Your summary</h3><textarea class="summary" id="summary" readonly>${esc(summary())}</textarea>` +
      `<div class="acts">${btn("Copy summary", "copy", "", "pri")}${btn("Back to the review", "reopen")}${btn("Start again", "reset", "", "link")}</div>` +
      `<p class="small" id="copied" style="margin-top:8px">If someone sent you this page, paste the summary into your reply. Please leave out names and client details.</p></div></div></div>`;
  }

  // ---------- render and act ----------
  function render() {
    $("papers").innerHTML = papers();
    $("lockpanel").innerHTML = lockPanel();
    const n = M.blockers(st.review).length;
    $("mbar").innerHTML = `<span>${st.outcome === "signed" ? "Signed, in practice" : st.outcome ? "Not signed" : `${n} thing${n === 1 ? "" : "s"} stop the lock`}, <span id="mclock">${mmss(elapsedNow())}</span></span><button type="button" data-act="goto" data-id="${st.outcome ? "after" : "lockpanel"}">${st.outcome ? "Results" : "Lock"}</button>`;
    const a = $("after");
    if (st.outcome) { a.hidden = false; a.innerHTML = after(); } else { a.hidden = true; a.innerHTML = ""; }
    save();
  }

  function act(name, id, el) {
    if (st.outcome && !FREE.includes(name)) return;
    let r = st.review;
    delete ui.err[id];
    if (!["goto", "copy", "reset"].includes(name)) startClock();
    try {
      switch (name) {
        case "accept": r = M.accept(r, id); break;
        case "send": ui.open[id] = true; break;
        case "cancel": ui.open[id] = false; break;
        case "sendgo": r = M.sendBack(r, id, ui.drafts[id] || ""); ui.open[id] = false; busy(id); break;
        case "recheck": r = M.recheck(r, id); break;
        case "undo": r = M.undo(r, id); break;
        case "carryopen": ui.open[`carry-${id}`] = true; break;
        case "carrygo": r = M.carry(r, id, ui.drafts[`carry-${id}`] || ""); ui.open[`carry-${id}`] = false; break;
        case "wait": r = M.wait(r, id); break;
        case "answeropen": ui.open.answer = true; break;
        case "answergo": r = M.answerHeld(r, ui.drafts.answer || ""); ui.open.answer = false; busy("Q-11"); break;
        case "recheckheld": r = M.recheckHeld(r); break;
        case "sign":
          if (M.blockers(r).length) return;
          tick(); ui.runFrom = null; st.outcome = "signed";
          st.stamp = new Date().toLocaleString("en-US", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
          break;
        case "nosign": tick(); ui.runFrom = null; st.outcome = "not"; break;
        case "reopen": st.outcome = null; st.stamp = null; startClock(); break;
        case "reset":
          try { localStorage.removeItem(KEY); } catch { /* nothing kept */ }
          st = blank(); Object.assign(ui, { open: {}, drafts: {}, busy: {}, err: {}, runFrom: null }); render(); scrollTo({ top: 0 }); return;
        case "copy": copy(); return;
        case "goto": $(id)?.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "start" }); return;
        default: return;
      }
    } catch (e) {
      ui.err[id || "x"] = e instanceof Error ? e.message : String(e);
    }
    st.review = r;
    render();
    if (name === "send") $(`t-${id}`)?.focus();
    if (name === "carryopen") $(`t-carry-${id}`)?.focus();
    if (name === "answeropen") $("t-answer")?.focus();
    if (name === "sign" || name === "nosign") $("after")?.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "start" });
  }

  function busy(id) {
    if (reduced.matches) return;
    ui.busy[id] = true;
    setTimeout(() => { ui.busy[id] = false; render(); }, 900);
  }

  function copy() {
    const box = $("summary");
    const text = summary();
    const done = (msg) => { const p = $("copied"); if (p) p.textContent = msg; };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => done("Copied. Paste it into your reply; please leave out names and client details."), () => { box?.select(); done("Select the summary and copy it."); });
    else { box?.select(); done("Select the summary and copy it."); }
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (b && !b.disabled) act(b.dataset.act, b.dataset.id, b);
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset?.act === "indep" && !st.outcome) { startClock(); st.review = M.confirm(st.review, t.checked); render(); }
    if (t.dataset?.answer) answer(t);
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset?.draft) ui.drafts[t.dataset.draft] = t.value;
    if (t.dataset?.answer && t.type !== "radio") answer(t);
  });
  function answer(t) {
    st.answers[t.dataset.answer] = t.value;
    save();
    const box = $("summary");
    if (box) box.value = summary();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { tick(); ui.runFrom = null; save(); } else if (running()) ui.runFrom = Date.now();
  });
  setInterval(() => {
    if (!ui.runFrom) return;
    const t = mmss(elapsedNow());
    const a = $("clock"); if (a) a.textContent = t;
    const b = $("mclock"); if (b) b.textContent = t;
  }, 1000);

  const boot = (data) => {
    if (data && data.st && data.st.review) st = { ...blank(), ...data.st }; else load();
    if (running()) ui.runFrom = Date.now();
    render();
  };
  window.claude?.hot?.snapshot?.(() => ({ st: JSON.parse(JSON.stringify(st)) }));
  if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
}
