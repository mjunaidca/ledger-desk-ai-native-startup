// "How would you book it?": the page. Written by Claude on 10 December 2026, as the founder's developer.
// Every example, entry and check comes from book.js, the tested book.ts with its types stripped. Nothing is sent
// anywhere: choices, views and notes are kept in this browser's localStorage only.
import * as B from "./book.js";

{
  const KEY = "ledger-desk-book-it:v1";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const N = B.EXAMPLES.length;
  const EX = Object.fromEntries(B.EXAMPLES.map((e) => [e.n, e]));
  const VIEWS = { accept: "I’d accept it", differ: "I’d book it differently", depends: "It depends" };
  const AI_ANSWERS = ["Yes", "Yes, with changes", "No"];

  const blank = () => ({ cur: 1, picks: {}, views: {}, notes: {}, finished: false, answers: { ai: "", first: "" } });
  let st = blank();
  let flash = new Set();

  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* private mode: the page still works */ } }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && s.picks && s.views) st = { ...blank(), ...s, answers: { ...blank().answers, ...(s.answers || {}) } };
    } catch { st = blank(); }
    if (!EX[st.cur]) st.cur = 1;
  }

  const booked = () => Object.keys(st.picks).map(Number).filter((n) => EX[n]).sort((a, b) => a - b);
  const same = (n) => st.picks[n] === EX[n].right;
  const signed = (cents) => (cents === 0 ? "0.00" : `${B.money(Math.abs(cents))}\u00a0<span class="dc">${cents > 0 ? "Dr" : "Cr"}</span>`);
  const label = (acct) => (acct === "PAYROLL" ? "Payroll run\u2019s gross wages (shown so the split balances)" : `${acct} ${B.ACCOUNTS[acct] ?? ""}`);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const btn = (text, act, id = "", cls = "", extra = "") => `<button type="button" class="btn ${cls}" data-act="${act}" data-id="${esc(id)}" ${extra}>${text}</button>`;
  const books = () => {
    const ns = booked();
    const mine = B.ledger(st.picks);
    const theirs = B.ledger(B.rulebookPicks(ns));
    const accts = [...new Set([...mine.keys(), ...theirs.keys()])]
      .sort((a, b) => Number(a === "PAYROLL") - Number(b === "PAYROLL") || a.localeCompare(b));
    return { ns, mine, theirs, accts, diffs: accts.filter((a) => (mine.get(a) ?? 0) !== (theirs.get(a) ?? 0)) };
  };

  // ---------- the strip of twenty ----------
  function strip() {
    return B.EXAMPLES.map((e) => {
      const done = st.picks[e.n] !== undefined;
      const ok = done && same(e.n);
      const v = st.views[e.n];
      const aria = `Example ${e.n}: ${done ? (ok ? "booked as the rulebook does" : "booked differently") : "not booked yet"}${v ? `; your view: ${VIEWS[v]}` : ""}`;
      return `<button type="button" class="cell ${done ? (ok ? "same" : "diff") : ""} ${e.n === st.cur ? "cur" : ""}" data-act="go" data-id="${e.n}" aria-label="${esc(aria)}" ${e.n === st.cur ? 'aria-current="step"' : ""}>` +
        `<span>${e.n}</span><span class="g" aria-hidden="true">${done ? (ok ? "✓" : "≠") : ""}${v ? '<i class="dot"></i>' : ""}</span></button>`;
    }).join("");
  }

  // ---------- the voucher ----------
  function option(e, i) {
    const o = e.options[i];
    const pick = st.picks[e.n];
    const done = pick !== undefined;
    const isRule = done && i === e.right;
    const isMine = done && i === pick;
    const mark = !done ? `<span class="key" aria-hidden="true">${i + 1}</span>`
      : isRule ? `<span class="tag" aria-hidden="true">✓</span>` : isMine ? `<span class="tag" aria-hidden="true">≠</span>` : "";
    const cls = ["opt", mark ? "marked" : "", isRule ? "rule" : "", isMine ? "mine" : "", done && !isRule && !isMine ? "dim" : ""].join(" ");
    const who = isRule && isMine ? "Your choice, and the rulebook’s" : isRule ? "The rulebook’s entry" : isMine ? "Your choice" : "";
    const body = o.lines.length
      ? `<span class="jl h"><span>Account</span><span>Debit</span><span>Credit</span></span>` +
        o.lines.map((l) => `<span class="jl ${l.cr ? "c" : ""} ${l.outside ? "out" : ""}"><span class="a">${esc(label(l.acct))}${l.job ? ` <span class="job">${esc(l.job)}</span>` : ""}</span><span>${l.dr ? B.money(l.dr) : ""}</span><span>${l.cr ? B.money(l.cr) : ""}</span></span>`).join("")
      : `<span class="none">No entry</span>`;
    return `<button type="button" class="${cls}" data-act="pick" data-id="${i}" ${done ? "disabled" : ""}>${mark}${who ? `<span class="who">${who}</span>` : ""}${body}${o.memo ? `<span class="memo">${esc(o.memo)}</span>` : ""}</button>`;
  }

  function reveal(e) {
    const pick = st.picks[e.n];
    if (pick === undefined) return `<p class="hint">Choose the entry you would post. Your first choice stays; keys 1, 2 and 3 work too.</p>`;
    const ok = pick === e.right;
    const v = st.views[e.n];
    return `<div class="reveal">` +
      `<p class="result ${ok ? "ok" : "no"}">${ok ? "✓ You booked it the way the rulebook does." : "≠ The rulebook books it differently."}</p>` +
      `<div class="rulebox"><span class="ref">Ledger Desk Rulebook v1, worked example ${e.n}: ${esc(e.rule)}</span><span class="entry">${esc(e.entry)}</span><span class="check"><b>The rulebook’s check:</b> ${esc(e.check)}</span></div>` +
      (ok ? "" : `<p class="note"><b>Claude’s note on your choice</b>${esc(e.options[pick].note || "")}</p>`) +
      `<fieldset><legend>Would you accept this rule for a real client’s books?</legend><div class="seg">` +
      Object.entries(VIEWS).map(([k, t]) => btn(t, "view", k, v === k ? "on" : "", `aria-pressed="${v === k}"`)).join("") + `</div></fieldset>` +
      `<div><label class="nlabel" for="note-${e.n}">Your note <span class="small">(optional: what you’d change, or what it depends on)</span></label>` +
      `<textarea id="note-${e.n}" data-note="${e.n}" placeholder="No names or client details, please">${esc(st.notes[e.n] || "")}</textarea></div></div>`;
  }

  function voucher() {
    const e = EX[st.cur];
    const m = e.event.match(/^(\d{1,2} \w+ \d{4}): (.*)$/);
    const done = st.picks[e.n] !== undefined;
    return `<section class="sheet voucher" aria-labelledby="vh"><header><span class="ref">Example ${e.n} of ${N}</span><span class="ref">${done ? esc(e.rule) : "Not booked yet"}</span></header>` +
      `<div class="event">${m ? `<span class="date">${esc(m[1])}</span>` : ""}<p>${esc(cap(m ? m[2] : e.event))}</p></div>` +
      `<h2 id="vh">Which entry would you post?</h2><div class="opts" role="group" aria-label="Three ways to book it">${e.options.map((_, i) => option(e, i)).join("")}</div>` +
      reveal(e) +
      `<div class="acts">${btn("← Previous", "prev", "", "", st.cur === 1 ? "disabled" : "")}` +
      (st.cur < N ? btn("Next example →", "next", "", done ? "pri" : "") : btn("See your results", "finish", "", "pri", booked().length ? "" : "disabled")) + `</div></section>`;
  }

  // ---------- the books ----------
  function panel() {
    const { ns, mine, theirs, accts, diffs } = books();
    const sum = (m) => [...m.values()].reduce((s, v) => s + v, 0);
    const count = (k) => ns.filter((n) => st.views[n] === k).length;
    const rows = accts.map((a) => {
      const x = mine.get(a) ?? 0;
      const y = theirs.get(a) ?? 0;
      const d = x !== y;
      return `<tr class="${d ? "diff" : ""} ${flash.has(a) ? "flash" : ""}"><td>${d ? '<span class="ne" aria-hidden="true">≠ </span><span class="sr">Differs: </span>' : ""}${esc(label(a))}</td><td class="n">${signed(x)}</td><td class="n">${signed(y)}</td></tr>`;
    }).join("");
    return `<div class="panel"><h2>Your books against the rulebook’s</h2>` +
      `<p class="small">Balances from the examples you have booked, debits less credits. No opening balances: only these events.</p>` +
      (ns.length ? `<div class="scroll"><table class="ledger"><thead><tr><th>Account</th><th>Yours</th><th>Rulebook</th></tr></thead><tbody>${rows}` +
        `<tr class="total"><td>Total</td><td class="n">${signed(sum(mine))}</td><td class="n">${signed(sum(theirs))}</td></tr></tbody></table></div>`
        : `<p class="empty">Book the first example to start your books.</p>`) +
      (B.projectOnly(st.picks).length ? `<p class="small neg" style="margin-top:8px">Same accounts, different Project or memo: ${B.projectOnly(st.picks).map((n) => `#${n}`).join(", ")}.</p>` : "") +
      `<div class="figs"><div>Booked<b>${ns.length} of ${N}</b></div><div>Same as the rulebook<b>${ns.filter(same).length}</b></div><div>Accounts that differ<b class="${diffs.length ? "neg" : ""}">${diffs.length}</b></div></div>` +
      `<div class="figs"><div>You’d accept<b>${count("accept")}</b></div><div>Book differently<b>${count("differ")}</b></div><div>It depends<b>${count("depends")}</b></div></div>` +
      `<div class="finish">${btn(ns.length === N ? "See your results" : `Finish with ${ns.length} booked`, "finish", "", ns.length === N ? "pri" : "", ns.length ? "" : "disabled")}</div></div>`;
  }

  // ---------- the results ----------
  function summary() {
    const ns = booked();
    const of = (k) => ns.filter((n) => st.views[n] === k);
    const list = (a) => (a.length ? ` (${a.map((n) => `#${n}`).join(", ")})` : "");
    const lines = [
      "Ledger Desk booking check: practice (made-up business, Ledger Desk Rulebook v1, a draft)",
      `Booked: ${ns.length} of ${N}. Same as the rulebook: ${ns.filter(same).length}${list(ns.filter((n) => !same(n))) ? `; booked differently${list(ns.filter((n) => !same(n)))}` : ""}.`,
      `Your view: accept ${of("accept").length}; book it differently ${of("differ").length}${list(of("differ"))}; it depends ${of("depends").length}${list(of("depends"))}; no view ${ns.filter((n) => !st.views[n]).length}.`,
    ];
    const noted = ns.filter((n) => (st.notes[n] || "").trim());
    if (noted.length) lines.push("Notes:", ...noted.map((n) => `#${n} ${EX[n].rule}: ${st.notes[n].trim().replace(/\s+/g, " ")}`));
    lines.push(`Would you let an AI preparer book a client's month by rules like these, with a reviewer checking each close? ${st.answers.ai || "(no answer)"}`);
    lines.push(`The rule you would change first, and why: ${st.answers.first.trim() || "(no answer)"}`);
    return lines.join("\n");
  }

  function results() {
    const ns = booked();
    const sameN = ns.filter(same).length;
    const of = (k) => ns.filter((n) => st.views[n] === k).length;
    const none = ns.filter((n) => !st.views[n]).length;
    const apart = ns.filter((n) => !same(n) || (st.views[n] && st.views[n] !== "accept") || (st.notes[n] || "").trim());
    const head = ns.length === N ? `You booked ${sameN} of the ${N} the way the rulebook does.` : `Of the ${ns.length} you booked, ${sameN} match the rulebook.`;
    const sub = `You’d accept ${of("accept")} rule${of("accept") === 1 ? "" : "s"} as written, book ${of("differ")} differently, and ${of("depends")} depend${of("depends") === 1 ? "s" : ""}` + (none ? `; no view on ${none} yet.` : ".");
    const li = (n) => {
      const v = st.views[n];
      return `<li><button type="button" data-act="go" data-id="${n}">#${n} ${esc(EX[n].rule)}</button><br>` +
        `${same(n) ? '<span class="pill ok">Booked the same</span>' : '<span class="pill no">Booked differently</span>'}${v ? `<span class="pill you">${esc(VIEWS[v])}</span>` : ""}` +
        `${(st.notes[n] || "").trim() ? `<br><q>${esc(st.notes[n].trim())}</q>` : ""}</li>`;
    };
    const radio = (v) => `<label><input type="radio" name="ai" value="${esc(v)}" data-answer="ai" ${st.answers.ai === v ? "checked" : ""}>${esc(v)}</label>`;
    return `<div class="wrap"><div class="headline"><div class="big">${sameN}/${ns.length}</div><div><h2>${esc(head)}</h2><p style="margin-top:8px">${esc(sub)}</p>` +
      `<p class="small" style="margin-top:6px">Matching the rulebook isn’t the same as being right: the rulebook is still a draft, and where you differ is what Ledger Desk most needs to hear.</p></div></div>` +
      `<div class="cols"><div><h3>Where you and the rulebook part ways</h3>` +
      (apart.length ? `<ul class="res">${apart.map(li).join("")}</ul>` : `<p style="margin-top:8px">Nowhere: you booked every one the same way and accepted each rule you gave a view on.</p>`) +
      `</div><div><h3>Your view</h3><div class="qs"><fieldset><legend>Would you let an AI preparer book a client’s month by rules like these, with a reviewer checking each close?</legend><div class="opts2">${AI_ANSWERS.map(radio).join("")}</div></fieldset>` +
      `<div><label class="nlabel" for="a-first">The rule you would change first, and why</label><textarea id="a-first" data-answer="first" placeholder="For example: #9, because …">${esc(st.answers.first)}</textarea></div></div>` +
      `<h3 style="margin-top:20px">Your summary</h3><textarea class="summary" id="summary" readonly style="margin-top:10px">${esc(summary())}</textarea>` +
      `<div class="acts" style="justify-content:flex-start">${btn("Copy summary", "copy", "", "pri")}${btn("Back to the examples", "back")}${btn("Start again", "reset", "", "link")}</div>` +
      `<p class="small" id="copied" style="margin-top:8px">If someone sent you this page, paste the summary into your reply. Please leave out names and client details.</p></div></div></div>`;
  }

  // ---------- render and act ----------
  function render() {
    $("strip").innerHTML = strip();
    $("voucher").innerHTML = voucher();
    $("books").innerHTML = panel();
    const r = $("results");
    if (st.finished) { r.hidden = false; r.innerHTML = results(); } else { r.hidden = true; r.innerHTML = ""; }
    const { ns, diffs } = books();
    $("mbar").innerHTML = `<span>Example ${st.cur} of ${N} · ${ns.filter(same).length} same · ${diffs.length} account${diffs.length === 1 ? "" : "s"} differ${diffs.length === 1 ? "s" : ""}</span>` +
      `<button type="button" data-act="${st.finished ? "goto" : "goto"}" data-id="${st.finished ? "results" : "books"}">${st.finished ? "Results" : "Books"}</button>`;
    save();
  }

  const scrollTo_ = (id) => $(id)?.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "start" });
  const offTop = (id) => { const r = $(id)?.getBoundingClientRect(); return !r || r.top < 0 || r.top > innerHeight * 0.6; };

  function act(name, id) {
    switch (name) {
      case "pick": {
        const e = EX[st.cur];
        if (st.picks[e.n] !== undefined || st.finished) return;
        const i = Number(id);
        st.picks[e.n] = i;
        flash = new Set([...e.options[i].lines, ...e.options[e.right].lines].map((l) => l.acct));
        render();
        $("live").textContent = i === e.right ? "Same as the rulebook." : "The rulebook books it differently.";
        setTimeout(() => { flash = new Set(); document.querySelectorAll("tr.flash").forEach((t) => t.classList.remove("flash")); }, 1300);
        $("voucher").querySelector(".reveal")?.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "nearest" });
        return;
      }
      case "view": {
        const n = st.cur;
        if (st.views[n] === id) delete st.views[n]; else if (VIEWS[id]) st.views[n] = id;
        render();
        $("voucher").querySelector(`button[data-act="view"][data-id="${id}"]`)?.focus();
        return;
      }
      case "prev": case "next":
        st.cur = Math.min(N, Math.max(1, st.cur + (name === "next" ? 1 : -1)));
        render();
        if (offTop("voucher")) scrollTo_("voucher");
        return;
      case "go":
        st.cur = Number(id);
        st.finished = false;
        render();
        scrollTo_("voucher");
        return;
      case "finish": st.finished = true; render(); scrollTo_("results"); return;
      case "back": st.finished = false; render(); scrollTo_("voucher"); return;
      case "reset":
        try { localStorage.removeItem(KEY); } catch { /* nothing kept */ }
        st = blank(); render(); window.scrollTo({ top: 0 }); return;
      case "copy": copy(); return;
      case "goto": scrollTo_(id); return;
      default:
    }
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
    if (b && !b.disabled) act(b.dataset.act, b.dataset.id);
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset?.note) { const n = Number(t.dataset.note); if (t.value.trim()) st.notes[n] = t.value; else delete st.notes[n]; save(); }
    if (t.dataset?.answer && t.type !== "radio") answer(t);
  });
  document.addEventListener("change", (e) => { if (e.target.dataset?.answer) answer(e.target); });
  function answer(t) {
    st.answers[t.dataset.answer] = t.value;
    save();
    const box = $("summary");
    if (box) box.value = summary();
  }
  document.addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || st.finished || ev.target.closest?.("textarea, input")) return;
    if (["1", "2", "3"].includes(ev.key)) {
      const b = $("voucher").querySelector(`button[data-act="pick"][data-id="${Number(ev.key) - 1}"]`);
      if (b && !b.disabled) { ev.preventDefault(); b.click(); }
    } else if (ev.key === "ArrowRight" && st.cur < N) { ev.preventDefault(); act("next"); }
    else if (ev.key === "ArrowLeft" && st.cur > 1) { ev.preventDefault(); act("prev"); }
  });

  const boot = (data) => {
    if (data && data.st && data.st.picks) st = { ...blank(), ...data.st }; else load();
    render();
  };
  window.claude?.hot?.snapshot?.(() => ({ st: JSON.parse(JSON.stringify(st)) }));
  if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
}
