// "Would you approve it?": the page. Written by Claude on 11 December 2026, as the founder's developer.
// The items, what counts as an answer and the text to copy come from approve.js, the tested approve.ts with its
// types stripped. Nothing is sent anywhere: answers are kept in this browser's localStorage only.
// Changed the same day after Codex's review (one fix round): what a browser kept is checked by approve.js; focus
// moves to where each button leads; any move between items closes the answers; Copy announces what it did; and the
// page no longer hands its state to the host page on a live update, so a reader's notes stay in localStorage only.
import * as A from "./approve.js";

{
  const KEY = "ledger-desk-approve:v1";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const N = A.ITEMS.length;
  const KINDS = ["approve", "send", "unsure"];
  const STAMP = { approve: "Approved", send: "Sent back", unsure: "Not sure" };
  const MARK = { approve: "✓", send: "↩", unsure: "?" };

  const blank = () => ({ cur: 0, answers: {}, role: "", finished: false });
  let st = blank();
  let land = null; // the item whose stamp lands on this render
  let shown = 0; // counts each drawing of the answers, so a late reply from the clipboard only updates its own

  // What a browser kept is checked before use: only this page's items, verdicts, reasons and roles (approve.js).
  const tidy = (s) => {
    const out = blank();
    if (!s || typeof s !== "object") return out;
    if (Number.isInteger(s.cur) && s.cur >= 0 && s.cur < N) out.cur = s.cur;
    out.answers = A.cleanAnswers(s.answers);
    if (A.ROLES.includes(s.role)) out.role = s.role;
    out.finished = s.finished === true;
    return out;
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* private mode: the page still works */ } };
  const load = () => { try { st = tidy(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { st = blank(); } };

  const btn = (text, act, id = "", cls = "", extra = "") => `<button type="button" class="btn ${cls}" data-act="${act}" data-id="${esc(id)}" ${extra}>${text}</button>`;
  const label = (acct) => (acct === "PAYROLL" ? "Payroll run’s gross wages (shown so the split balances)" : `${acct} ${A.ACCOUNTS[acct] ?? ""}`);
  const done = (n) => (A.complete(st.answers[n]) ? st.answers[n].verdict : "");

  // ---------- the strip of ten ----------
  function strip() {
    return A.ITEMS.map((item, i) => {
      const v = done(item.n);
      const aria = `Item ${i + 1}: ${v ? STAMP[v].toLowerCase() : "not answered yet"}`;
      return `<button type="button" class="cell ${v} ${i === st.cur ? "cur" : ""}" data-act="go" data-id="${i}" aria-label="${esc(aria)}" ${i === st.cur ? 'aria-current="step"' : ""}>` +
        `<span>${i + 1}</span><span class="g" aria-hidden="true">${v ? MARK[v] : ""}</span></button>`;
    }).join("");
  }

  // ---------- the voucher ----------
  function entry(item) {
    const rows = item.lines.map((l) => `<span class="jl ${l.cr ? "c" : ""} ${l.outside ? "out" : ""}"><span class="a">${esc(label(l.acct))}${l.job ? ` <span class="job">${esc(l.job)}</span>` : ""}</span><span>${l.dr ? A.money(l.dr) : ""}</span><span>${l.cr ? A.money(l.cr) : ""}</span></span>`).join("");
    return `<details><summary>Show the entry (for accountants)</summary>` +
      `<p class="as">The event as the rulebook writes it: ${esc(item.event)}</p>` +
      `<span class="jl h"><span>Account</span><span>Debit</span><span>Credit</span></span>${rows}` +
      (item.memo ? `<p class="memo">${esc(item.memo)}</p>` : "") +
      `<p class="as" style="margin-top:8px">The rulebook’s entry: ${esc(item.entry)}</p></details>`;
  }

  function voucher() {
    const item = A.ITEMS[st.cur];
    const a = st.answers[item.n];
    const v = a?.verdict ?? "";
    const stamp = A.complete(a) ? `<span class="stamp ${v} ${land === item.n ? "land" : ""}" aria-hidden="true">${STAMP[v]}</span>` : "";
    const verdict = (k) => `<button type="button" class="v ${k}" data-act="verdict" data-id="${k}" aria-pressed="${v === k}">${A.VERDICTS[k]}</button>`;
    const reasons = v === "send"
      ? `<fieldset><legend>Why are you sending it back?</legend><div class="chips">${A.REASONS.map((r) => `<button type="button" class="chip" data-act="reason" data-id="${esc(r)}" aria-pressed="${a.reason === r}">${esc(r)}</button>`).join("")}</div>` +
        (a.reason ? "" : `<p class="need" style="margin-top:8px">Pick a reason to finish this answer.</p>`) + `</fieldset>`
      : "";
    const note = v ? `<div><label class="nlabel" for="note">Your note <span class="small">(optional)</span></label><textarea id="note" data-note="${item.n}" maxlength="400" placeholder="What you’d change, or what it depends on. No names or client details, please.">${esc(a.note ?? "")}</textarea></div>` : "";
    const last = st.cur === N - 1;
    return `<section class="voucher" aria-labelledby="vh">${stamp}` +
      `<span class="ref" id="vh" tabindex="-1">Item ${st.cur + 1} of ${N}</span>` +
      `<h3 class="label">What happened</h3><p class="happened">${esc(item.happened)}</p>` +
      `<h3 class="label">What the AI would record</h3><p class="recorded">${esc(item.recorded)}</p>` +
      `<h3 class="label">The rule it followed</h3><p class="rule">Draft Rulebook v1, worked example ${item.n}: ${esc(item.rule)}. Its check: <q>${esc(item.check)}</q></p>` +
      entry(item) +
      `<div class="ask"><fieldset><legend>Would you approve this for a real client’s books?</legend><div class="verdicts">${KINDS.map(verdict).join("")}</div></fieldset>` +
      (reasons || note ? `<div class="more">${reasons}${note}</div>` : "") + `</div>` +
      `<div class="acts">${btn("← Previous", "prev", "", "", st.cur === 0 ? "disabled" : "")}` +
      (last ? btn("See my answers", "finish", "", "pri") : btn("Next item →", "next", "", A.complete(a) ? "pri" : "")) + `</div></section>`;
  }

  // ---------- the tally ----------
  function side() {
    const t = A.tally(st.answers);
    return `<div class="panel"><h2>Your answers so far</h2>` +
      `<div class="figs"><div class="approve">Approved<b>${t.approve}</b></div><div class="send">Sent back<b>${t.send}</b></div><div class="unsure">Not sure<b>${t.unsure}</b></div><div>Still to answer<b>${t.open}</b></div></div>` +
      `<ul class="how"><li><b>Approve</b> if you would accept it this way for a real client.</li><li><b>Send back</b> if you wouldn’t, and say why.</li><li><b>Not sure</b> if it depends on something.</li></ul>` +
      btn(t.open ? `See my answers (${t.open} still open)` : "See my answers", "finish", "", t.open ? "" : "pri") + `</div>`;
  }

  // ---------- the answers ----------
  function results() {
    const t = A.tally(st.answers);
    const of = (k) => A.ITEMS.filter((item) => done(item.n) === k);
    const li = (item) => {
      const a = st.answers[item.n];
      const note = A.cleanNote(a.note ?? "");
      return `<li><button type="button" data-act="go" data-id="${A.ITEMS.indexOf(item)}">${item.n}. ${esc(item.rule)}</button>` +
        (a.verdict === "send" ? `<br><span class="pill">${esc(a.reason)}</span>` : "") + (note ? `<br><q>${esc(note)}</q>` : "") + `</li>`;
    };
    const list = (title, xs) => `<h3>${title}</h3>` + (xs.length ? `<ul class="res">${xs.map(li).join("")}</ul>` : `<p style="margin:8px 0 18px">None.</p>`);
    const role = (r) => `<button type="button" class="chip role" data-act="role" data-id="${esc(r)}" aria-pressed="${st.role === r}">${esc(r)}</button>`;
    return `<div class="wrap"><div class="headline" id="rh" tabindex="-1"><div class="big">${t.approve} of ${N}</div><div><h2>approved${t.open ? `, ${t.open} still to answer` : ""}</h2>` +
      `<p style="margin-top:8px">You sent back ${t.send} and weren’t sure about ${t.unsure}. Where you differ from the draft rulebook is what Ledger Desk most needs to hear.</p></div></div>` +
      `<div class="cols"><div>${list("Sent back", of("send"))}${list("Not sure", of("unsure"))}</div>` +
      `<div><fieldset><legend>You are <span class="small">(optional)</span></legend><div class="chips">${A.ROLES.map(role).join("")}</div></fieldset>` +
      `<h3 style="margin-top:20px">Your answers to send</h3><textarea class="summary" id="summary" readonly aria-label="Your answers to send">${esc(A.answerText(st.answers, st.role))}</textarea>` +
      `<div class="acts" style="justify-content:flex-start">${btn("Copy my answers", "copy", "", "pri")}${btn("Back to the items", "back")}${btn("Start again", "reset", "", "link")}</div>` +
      `<p class="small" id="copied" role="status" style="margin-top:8px">No name is asked. Your answers are never sent anywhere: Copy puts them on your device’s clipboard, for you to paste where you choose.</p></div></div></div>`;
  }

  // ---------- render and act ----------
  function render() {
    $("strip").innerHTML = strip();
    $("voucher").innerHTML = voucher();
    $("side").innerHTML = side();
    const r = $("results");
    shown += 1;
    if (st.finished) { r.hidden = false; r.innerHTML = results(); } else { r.hidden = true; r.innerHTML = ""; }
    const t = A.tally(st.answers);
    $("mbar").innerHTML = `<span>Item ${st.cur + 1} of ${N} · ${t.approve} approved · ${t.send} sent back</span>` +
      `<button type="button" data-act="${st.finished ? "results" : "finish"}">${st.finished ? "My answers" : "See my answers"}</button>`;
    land = null;
    save();
  }

  const scrollToId = (id) => $(id)?.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "start" });
  const toVoucher = () => {
    const r = $("voucher").getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.6) scrollToId("voucher");
    $("vh")?.focus({ preventScroll: true });
  };
  // Any move between items closes the answers, so what they show is never older than the items.
  const go = (i) => { st.finished = false; st.cur = Math.min(N - 1, Math.max(0, i)); render(); toVoucher(); };
  const toResults = () => { scrollToId("results"); $("rh")?.focus({ preventScroll: true }); };
  const refocus = (where, act, id) => $(where)?.querySelector(`button[data-act="${act}"][data-id="${CSS.escape(id)}"]`)?.focus();

  function act(name, id) {
    const item = A.ITEMS[st.cur];
    switch (name) {
      case "start": scrollToId("voucher"); $("vh")?.focus({ preventScroll: true }); return;
      case "verdict": {
        if (!A.isVerdict(id)) return;
        const before = st.answers[item.n];
        const was = A.complete(before) ? before.verdict : "";
        st.answers[item.n] = { verdict: id };
        if (id === "send" && before?.reason) st.answers[item.n].reason = before.reason;
        if (before?.note) st.answers[item.n].note = before.note;
        const now = A.complete(st.answers[item.n]);
        land = now && was !== id ? item.n : null;
        render();
        refocus("voucher", "verdict", id);
        $("live").textContent = now ? `${STAMP[id]}.` : "Pick a reason for sending it back.";
        return;
      }
      case "reason": {
        const a = st.answers[item.n];
        if (!a || a.verdict !== "send" || !A.REASONS.includes(id)) return;
        land = a.reason ? null : item.n;
        a.reason = id;
        render();
        refocus("voucher", "reason", id);
        $("live").textContent = `Sent back: ${id}.`;
        return;
      }
      case "prev": go(st.cur - 1); return;
      case "next": go(st.cur + 1); return;
      case "go": go(Number(id)); return;
      case "finish": st.finished = true; render(); toResults(); return;
      case "results": toResults(); return;
      case "back": st.finished = false; render(); scrollToId("voucher"); $("vh")?.focus({ preventScroll: true }); return;
      case "role":
        st.role = st.role === id || !A.ROLES.includes(id) ? "" : id;
        render();
        refocus("results", "role", id);
        return;
      case "reset":
        try { localStorage.removeItem(KEY); } catch { /* nothing kept */ }
        st = blank(); render(); window.scrollTo({ top: 0 }); $("start")?.focus({ preventScroll: true }); return;
      case "copy": copy(); return;
      default:
    }
  }

  function copy() {
    const at = shown;
    const text = A.answerText(st.answers, st.role);
    // A reply that comes after the answers were drawn again is dropped: its message and its box are gone.
    const say = (msg) => { const p = $("copied"); if (p && at === shown) p.textContent = msg; };
    const fallback = () => {
      if (at !== shown) return;
      const box = $("summary");
      box?.focus();
      box?.select();
      say("Your browser didn’t allow copying, so the text is selected. Use your device’s Copy command.");
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => say("Copied. Paste it into your reply; please leave out names and client details."), fallback);
    else fallback();
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (b && !b.disabled) act(b.dataset.act, b.dataset.id);
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (!t.dataset?.note) return;
    const a = st.answers[Number(t.dataset.note)];
    if (!a) return;
    if (t.value.trim()) a.note = t.value.slice(0, 400); else delete a.note;
    save();
    // The answers, when open, show notes too: draw them again (the note box being typed in is not part of them).
    if (st.finished) { shown += 1; $("results").innerHTML = results(); }
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || ev.target.closest?.("textarea, input, summary")) return;
    if (ev.key === "ArrowRight" && st.cur < N - 1) { ev.preventDefault(); act("next"); }
    else if (ev.key === "ArrowLeft" && st.cur > 0) { ev.preventDefault(); act("prev"); }
  });

  // What this browser kept, if it allows storage; the page works without it.
  load();
  render();
}
