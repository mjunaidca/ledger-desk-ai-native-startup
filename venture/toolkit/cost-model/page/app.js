// The price check page's screen code. Written by Claude on 10 December 2026, as the founder's developer.
// Every figure comes from model.js, whatif.js and customer.js, which build-page.ts makes from the tested TypeScript;
// this file only draws them. It sends nothing anywhere: inputs are kept in this browser's storage, if it allows.
// 11 December 2026: the owner's and the practice's boxes start blank, and no figure shows until every box is
// filled or an example is picked (given, ready and the headlines are tested in start.test.ts).
// Later on 11 December 2026, after Codex's review (one fix round): a box the page can't use stops counting, so no
// earlier result stays on screen (readBox); what a browser kept for the founder's tab is checked against the page's
// own plans, models and controls; a plan or model button keeps focus when picked; the waiting note names the next
// box; and with no review time the practice's sheet gives no estimate of closes or clients taken back.
import { PRICES, month, plan, sensitivity, withValue } from "./model.js";
import { picksFor, withThreeAssumptions } from "./whatif.js";
import { OWNER_EXAMPLE, PRACTICE_EXAMPLE, given, missing, ownerCompare, ownerHeadline, planNote, practiceCompare, practiceHeadline, readBox, ready } from "./customer.js";

{
  // Public figures shown on the page. page.test.ts checks each against the source register (step-13-price-sources.md).
  const ANCHORS = /*anchors*/[
    { "id": "S3", "what": "Managed HVAC bookkeeping", "figure": "From $300 Monthly", "low": 300, "kind": "from", "publisher": "Wishup", "url": "https://www.wishup.co/industry/professional-services/bookkeeping-services-for-hvac-businesses" },
    { "id": "S5", "what": "Typical small-business bookkeeping", "figure": "around $300 per month", "low": 300, "kind": "about", "publisher": "NerdWallet", "url": "https://www.nerdwallet.com/business/software/learn/bookkeeping-pricing" },
    { "id": "S3", "what": "A dedicated virtual bookkeeper", "figure": "from $999 per month", "low": 999, "kind": "from", "publisher": "Wishup", "url": "https://www.wishup.co/industry/professional-services/bookkeeping-services-for-hvac-businesses" },
    { "id": "S4", "what": "HVAC contractors with $1M to $10M revenue", "figure": "pay between $1,000 and $4,000 per month", "low": 1000, "high": 4000, "kind": "range", "publisher": "A bookkeeping firm's HVAC page", "url": "https://stephsbooks.com/industries-served/hvac-contractors" },
    { "id": "S6", "what": "US bookkeeping clerks, median pay, May 2025", "figure": "$24.36/hour", "kind": "rate", "publisher": "US Bureau of Labor Statistics", "url": "https://www.bls.gov/ooh/office-and-administrative-support/bookkeeping-accounting-and-auditing-clerks.htm" },
    { "id": "S7", "what": "US accountants and auditors, median pay, May 2025", "figure": "$40.23/hour", "kind": "rate", "publisher": "US Bureau of Labor Statistics", "url": "https://www.bls.gov/ooh/business-and-financial/accountants-and-auditors.htm" },
    { "id": "S1", "what": "Claude model prices per million tokens", "figure": "Sonnet 5.5 $2 / $10", "kind": "rate", "publisher": "Anthropic", "url": "https://platform.claude.com/docs/en/about-claude/pricing" },
    { "id": "S9", "what": "Cloudflare Workers paid plan", "figure": "$5/month minimum", "kind": "rate", "publisher": "Cloudflare", "url": "https://developers.cloudflare.com/workers/platform/pricing/" },
    { "id": "S15", "what": "US card payments", "figure": "2.9% + 30¢", "kind": "rate", "publisher": "Stripe", "url": "https://stripe.com/pricing" }
  ]/*end anchors*/;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const usd = (n, d = 2) => {
    const s = "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    return n < -0.004 ? `(${s})` : s;
  };
  const num = (n, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d });
  const cell = (n, hi = false, d = 2) => `<td class="${n < -0.004 ? "neg" : ""}${hi ? " hi" : ""}">${usd(n, d)}</td>`;
  const nil = (hi = false) => `<td class="nil${hi ? " hi" : ""}">–</td>`;
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 600px)");

  const PLAN_NAMES = { books: "Books", booksChecked: "Books checked", practiceFile: "Practice file" };
  const MODEL_NAMES = { "claude-haiku-5-5": "Haiku 5.5", "claude-sonnet-5-5": "Sonnet 5.5", "claude-opus-5-5": "Opus 5.5" };
  const NAMES = {
    linesPerMonth: "Transactions a month", accountsPerMonth: "Accounts to reconcile", receiptsPerMonth: "Receipts a month",
    categorizeTokensIn: "Tokens in to categorize a line", categorizeTokensOut: "Tokens out to categorize a line",
    unmatchedShare: "Lines code can't match", matchTokensIn: "Tokens in to match a line", matchTokensOut: "Tokens out to match a line",
    receiptTokensIn: "Tokens in to read a receipt", receiptTokensOut: "Tokens out to read a receipt",
    questionShare: "Lines that need the owner", questionTokensIn: "Tokens in per question", questionTokensOut: "Tokens out per question",
    closePacksPerMonth: "Month-end packs", closeTokensIn: "Tokens in for the month-end pack", closeTokensOut: "Tokens out for the month-end pack",
    cashNotesPerMonth: "Cash notes a month", cashTokensIn: "Tokens in per cash note", cashTokensOut: "Tokens out per cash note",
    retryExtra: "Extra tokens for retries", runtimePerMonth: "Hosting share", dataPerMonth: "Data and storage",
    supportMinutes: "Our support minutes", supportHourly: "Support rate an hour", refundShare: "Months refunded",
    reviewMinutes: "Review minutes", reviewerHourly: "Reviewer's rate an hour", cardFeePercent: "Card fee, percent", cardFeeFixed: "Card fee, fixed",
    pricePerLine: "Price per line (not used)", flatMonthlyPrice: "Flat price (not used)", tierMonthlyPrice: "Monthly price",
    tierIncludedLines: "Transactions included", tierExtraPerLine: "Price per extra transaction",
  };
  const MONEY = new Set(["supportHourly", "reviewerHourly", "cardFeeFixed", "tierMonthlyPrice", "tierExtraPerLine", "pricePerLine", "flatMonthlyPrice", "runtimePerMonth", "dataPerMonth"]);
  const SHARE = new Set(["unmatchedShare", "questionShare", "cardFeePercent", "refundShare", "retryExtra"]);
  const fmtInput = (k, v) => MONEY.has(k) ? usd(v, v % 1 ? 2 : 0) : SHARE.has(k) ? `${+(v * 100).toFixed(1)}%` : k.endsWith("Minutes") ? `${num(v, 1)} min` : num(v, 1);

  // [key, label, prefix, suffix, step, slider max, note]
  const OWNER_FIELDS = [
    ["transactions", "Bank and card transactions", "", "", 10, 2000, "Count last month's lines on your statements. The example, 400, is a pricing guide's sample, not your number."],
    ["ownerHours", "Your own hours", "", "h", 0.5, 60, "Recording, receipts, reconciling and closing the month."],
    ["ownerHourly", "An hour of your time is worth", "$", "", 1, 300, "Example: $75. What else that hour would earn the business."],
    ["staffHours", "Office staff hours", "", "h", 0.5, 160, "The same work, done by your office."],
    ["staffHourly", "Their pay an hour", "$", "", 0.01, 80, "Example: $24.36, the US median for bookkeeping clerks (BLS, May 2025)."],
    ["outsideMonthly", "Outside bookkeeper, a month", "$", "", 1, 3000, "What you pay someone outside for this same work."],
    ["catchUpYearly", "Catch-up work, a year", "$", "", 1, 10000, "Paid once a year to fix or finish the books. Counted as a twelfth a month."],
    ["minutesPerQuestion", "Minutes to answer one question", "", "min", 0.5, 15, "Ledger Desk asks instead of guessing, about 1 transaction in 20 (a guess)."],
  ];
  const PRACTICE_FIELDS = [
    ["clients", "Contractor clients closed a month", "", "", 1, 60, "Whose books your firm closes each month."],
    ["transactions", "Transactions in one client's month", "", "", 10, 2000, "Example: 400, a pricing guide's sample (a guess)."],
    ["prepHours", "Hours to prepare one close", "", "h", 0.25, 20, "Categorizing, matching, reconciling and the month-end pack."],
    ["prepHourly", "Preparer's pay an hour", "$", "", 0.01, 80, "Example: $24.36, the US median for bookkeeping clerks (BLS, May 2025)."],
    ["reviewHours", "Hours to review one close", "", "h", 0.25, 8, "Checking it before it goes to the client."],
    ["reviewHourly", "Reviewer's pay an hour", "$", "", 0.01, 150, "Example: $40.23, the US median for accountants (BLS, May 2025)."],
    ["feeMonthly", "Your fee from one client, a month", "$", "", 1, 2000, "Example: $417, about $5,000 a year: the middle of a guess of $4,000 to $6,000."],
    ["turnedAway", "New clients turned away, last 12 months", "", "", 1, 30, "For lack of room. Example: 3 (a guess)."],
  ];
  // Quick starts: examples, not real firms (the page says so beside them).
  const OWNER_PRESETS = [
    ["Owner does them at night", { ownerHours: 12, staffHours: 0, outsideMonthly: 0, catchUpYearly: 1500, transactions: 300 }],
    ["Office manager does them", { ownerHours: 2, staffHours: 20, outsideMonthly: 0, catchUpYearly: 0, transactions: 450 }],
    ["Pays a bookkeeper", { ownerHours: 2, staffHours: 4, outsideMonthly: 400, catchUpYearly: 0, transactions: 400 }],
  ];
  const PRACTICE_PRESETS = [
    ["Small practice", { clients: 6, feeMonthly: 350, transactions: 300, turnedAway: 2 }],
    ["Busy practice", { clients: 20, prepHours: 4, reviewHours: 1.5, feeMonthly: 450, transactions: 500, turnedAway: 5 }],
    ["Quick reviewer", { reviewHours: 0.5 }],
  ];

  // Inputs are remembered in this browser only. What it kept is checked before use and taken as the reader's own,
  // unless it was saved as a picked example.
  const KEY = "ledger-desk-price-check:v1";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { saved = {}; }
  const fromOf = (raw, presets) => {
    const example = raw && typeof raw === "object" && presets.some(([name]) => name === raw.example) ? raw.example : null;
    return { example, changed: example !== null && raw.changed === true };
  };
  const FOUNDER_START = { plan: "books", lines: 400, model: "claude-sonnet-5-5", ownerPays: false, three: false, price: null };
  // The founder tab's sliders: a whole-dollar price in each plan's own range, and transactions in steps of 50.
  const priceRange = (name) => (name === "practiceFile" ? [5, 150] : [25, 600]);
  const sf = saved.founder && typeof saved.founder === "object" ? saved.founder : {};
  // Only the page's own plan and model names: a name every object has, such as "toString", is not one.
  const sfPlan = typeof sf.plan === "string" && Object.hasOwn(PLAN_NAMES, sf.plan) ? sf.plan : "books";
  const [sfLo, sfHi] = priceRange(sfPlan);
  const state = {
    owner: given(OWNER_EXAMPLE, saved.owner),
    ownerFrom: fromOf(saved.ownerFrom, OWNER_PRESETS),
    ownerPlan: saved.ownerPlan === "booksChecked" ? "booksChecked" : "books",
    practice: given(PRACTICE_EXAMPLE, saved.practice),
    practiceFrom: fromOf(saved.practiceFrom, PRACTICE_PRESETS),
    founder: {
      plan: sfPlan,
      lines: Number.isInteger(sf.lines) && sf.lines >= 50 && sf.lines <= 1600 && sf.lines % 50 === 0 ? sf.lines : 400,
      model: typeof sf.model === "string" && Object.hasOwn(PRICES, sf.model) ? sf.model : "claude-sonnet-5-5",
      ownerPays: sf.ownerPays === true,
      three: sf.three === true,
      price: Number.isInteger(sf.price) && sf.price >= sfLo && sf.price <= sfHi ? sf.price : null,
    },
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage refused: the page still works */ } };

  // Forms: a number box and a slider for each input, kept in step. Boxes start blank, with the example as a hint.
  const fieldHtml = (p, [k, label, pre, suf, step, max, note], example) =>
    `<div class="f"><label for="${p}-${k}">${label}</label><div class="box" id="${p}-${k}-box">${pre ? `<span>${pre}</span>` : ""}<input id="${p}-${k}" type="number" inputmode="decimal" min="0" step="${step}" placeholder="e.g. ${num(example[k], 2)}">${suf ? `<span>${suf}</span>` : ""}</div><input type="range" id="${p}-${k}-r" min="0" max="${max}" step="${step}" aria-label="${label}"><div class="note">${note}</div></div>`;
  const bindForm = (p, fields, key, example, presets, render) => {
    const from = `${key}From`;
    $(`${p}-fields`).innerHTML = fields.map((f) => fieldHtml(p, f, example)).join("");
    $(`${p}-presets`).innerHTML = presets.map(([name], n) => `<button type="button" data-n="${n}">${name}</button>`).join("");
    const fill = () => {
      for (const [k] of fields) {
        const v = state[key][k];
        $(`${p}-${k}`).value = v === undefined ? "" : String(v);
        $(`${p}-${k}-r`).value = v === undefined ? "0" : String(v);
        $(`${p}-${k}-box`).classList.remove("bad");
        $(`${p}-${k}-box`).parentElement.classList.toggle("unset", v === undefined);
      }
      $(`${p}-err`).textContent = "";
    };
    fill();
    // Every box still holding something the page can't use is named, so fixing one box doesn't hide another.
    const showErrors = () => {
      $(`${p}-err`).textContent = fields
        .filter(([k]) => $(`${p}-${k}-box`).classList.contains("bad"))
        .map(([k, label]) => `${label}: ${readBox(k, $(`${p}-${k}`).validity.badInput ? "?" : $(`${p}-${k}`).value).error ?? "enter a number of 0 or more"}.`)
        .join(" ");
    };
    $(`${p}-form`).addEventListener("input", (e) => {
      const id = e.target.id || "";
      const isRange = id.endsWith("-r");
      const k = id.slice(p.length + 1, isRange ? -2 : undefined);
      if (!id.startsWith(`${p}-`) || !Object.hasOwn(example, k)) return;
      // A number box holding text the browser can't read reports it as empty; it is counted as a mistake instead.
      const r = readBox(k, !isRange && e.target.validity.badInput ? "?" : e.target.value);
      const box = $(`${p}-${k}-box`);
      if ("value" in r) {
        // A number the page can use: the box and its slider show it, and it counts.
        if (isRange) $(`${p}-${k}`).value = String(r.value); else $(`${p}-${k}-r`).value = String(r.value);
        state[key][k] = r.value;
      } else {
        // Empty, or something the page can't use: the box stops counting, so no earlier result stays on screen.
        delete state[key][k];
        $(`${p}-${k}-r`).value = "0";
      }
      box.classList.toggle("bad", "error" in r);
      box.parentElement.classList.toggle("unset", !("value" in r));
      showErrors();
      if (state[from].example) state[from].changed = true;
      save();
      render();
    });
    $(`${p}-form`).addEventListener("submit", (e) => e.preventDefault());
    $(`${p}-presets`).addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const [name, values] = presets[Number(b.dataset.n)];
      state[key] = given(example, { ...example, ...values });
      state[from] = { example: name, changed: false };
      fill();
      save();
      render();
    });
    $(`${p}-reset`).addEventListener("click", () => {
      state[key] = {};
      state[from] = { example: null, changed: false };
      fill();
      save();
      render();
    });
  };
  // Until every box is filled the sheet weighs nothing: no figure shows, only how many boxes are left and which is next.
  const wait = (p, left, fields) => {
    const total = fields.length;
    // The first empty box in the order the form shows them (the example's keys are in another order).
    const next = fields.find(([k]) => left.includes(k))?.[1] ?? "";
    $(`${p}-sheet`).classList.add("wait");
    $(`${p}-wait`).innerHTML = left.length === total
      ? `<b>Nothing to weigh yet.</b>Fill in the ${total} boxes, or pick an example. Next: ${esc(next)}.`
      : `<b>${total - left.length} of ${total} boxes filled.</b>Fill in ${left.length === 1 ? "the last one" : `the other ${left.length}`} to see the comparison. Next: ${esc(next)}. Put 0 in any box that doesn't apply.`;
    for (const part of ["ledger", "svg"]) $(`${p}-${part}`).innerHTML = "";
    for (const part of ["big", "say"]) $(`${p}-${part}`).textContent = "";
    delete scales[`${p}-svg`];
    $(`${p}-peek`).textContent = `${total - left.length} of ${total} boxes filled`;
  };
  // A row of toggle buttons, drawn again on each pick; the button that had focus gets it back.
  const seg = (id, items, current, onPick) => {
    const had = $(id).contains(document.activeElement) ? document.activeElement.dataset.v : null;
    $(id).innerHTML = items.map(([v, label, sub]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${v === current}"${sub ? ` data-tip="${esc(sub)}"` : ""}>${esc(label)}</button>`).join("");
    if (had != null) $(id).querySelector(`button[data-v="${CSS.escape(had)}"]`)?.focus();
    $(id).onclick = (e) => { const btn = e.target.closest("button"); if (btn) onPick(btn.dataset.v); };
  };

  // The balance scale: the heavier pan (the dearer month) sinks. Drawn at real pixel size; the beam is a damped
  // spring, so it overshoots a little and settles, and the stacks ease to their new size.
  const scales = {};
  const niceCeil = (v) => {
    const p = 10 ** Math.floor(Math.log10(Math.max(v, 1)));
    for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
    return 10 * p;
  };
  function paintScale(id) {
    const s = scales[id];
    const svg = $(id);
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!s || !W || !H) return;
    s.drawn = true;
    const wide = W >= 680;
    const room = wide ? 126 : 6;
    const panW = Math.max(84, Math.min(170, W * 0.24));
    const L = Math.max(120, Math.min(560, W - panW - 2 * room));
    const bw = panW * 0.74, postH = 14;
    const cx = W / 2, baseY = H - 8, py = H - 64;
    const th = (s.angle * Math.PI) / 180;
    const ends = [[cx - (L / 2) * Math.cos(th), py - (L / 2) * Math.sin(th)], [cx + (L / 2) * Math.cos(th), py + (L / 2) * Math.sin(th)]];
    const groups = [s.left, s.right];
    const totals = groups.map((g) => sum(g.items.map((i) => i.shown)));
    const space = py - (L / 2) * Math.sin((9 * Math.PI) / 180) - postH - 8 - 54;
    const k = space / Math.max(s.ceilShown, 1);
    let out = `<ellipse cx="${cx}" cy="${baseY}" rx="${Math.min(W * 0.42, 320)}" ry="5" fill="var(--rule)" opacity=".7"/>`;
    out += `<path d="M${cx - 64} ${baseY} L${cx + 64} ${baseY} L${cx + 46} ${baseY - 13} L${cx - 46} ${baseY - 13} Z" fill="var(--metal)"/>`;
    out += `<rect x="${cx - 6}" y="${py}" width="12" height="${baseY - 13 - py}" fill="var(--metal)"/><rect x="${cx - 3}" y="${py}" width="2.5" height="${baseY - 13 - py}" fill="var(--sheet)" opacity=".35"/>`;
    out += `<g transform="rotate(${s.angle.toFixed(3)} ${cx} ${py})"><rect x="${cx - L / 2}" y="${py - 5}" width="${L}" height="10" rx="5" fill="var(--metal)"/><rect x="${cx - L / 2 + 8}" y="${py - 4}" width="${L - 16}" height="2.5" rx="1.2" fill="var(--sheet)" opacity=".4"/></g>`;
    groups.forEach((g, n) => {
      const [ex, ey] = ends[n];
      const panTop = ey - postH - 7;
      out += `<rect x="${ex - 3}" y="${ey - postH}" width="6" height="${postH}" fill="var(--metal)"/><rect x="${ex - panW / 2}" y="${panTop}" width="${panW}" height="7" rx="3.5" fill="var(--metal)"/>`;
      let y = panTop;
      const blocks = [];
      for (const it of g.items) {
        if (!(it.shown > 0.5)) continue;
        const h = Math.max(2, it.shown * k);
        y -= h;
        blocks.push({ ...it, y, h });
        out += `<rect x="${ex - bw / 2}" y="${y}" width="${bw}" height="${h}" rx="2" fill="${it.color}" stroke="var(--sheet)" stroke-width="2" data-tip="${esc(`${it.label}: ${usd(it.value)} a month`)}"/>`;
      }
      out += `<text x="${ex}" y="${y - 31}" text-anchor="middle" font-size="13.5" font-weight="600" fill="var(--muted)">${esc(g.name)}</text>`;
      out += `<text x="${ex}" y="${y - 9}" text-anchor="middle" font-size="22" font-weight="800" font-family="Libre Franklin, system-ui, sans-serif" fill="var(--ink)">${usd(totals[n], 0)}</text>`;
      if (wide) {
        const lx = ex + (n === 0 ? -1 : 1) * (bw / 2 + 12);
        let prev = Infinity;
        for (const b of blocks) {
          const yc = Math.min(b.y + b.h / 2 + 4.5, prev - 16);
          prev = yc;
          out += `<text x="${lx}" y="${yc}" text-anchor="${n === 0 ? "end" : "start"}" font-size="13" fill="var(--ink)">${esc(b.short)} ${usd(b.shown, 0)}</text>`;
        }
      }
    });
    out += `<circle cx="${cx}" cy="${py}" r="9" fill="var(--ink)"/><circle cx="${cx}" cy="${py}" r="3.5" fill="var(--sheet)"/>`;
    svg.innerHTML = out;
    const a = sum(s.left.items.map((i) => i.value)), b = sum(s.right.items.map((i) => i.value));
    svg.setAttribute("aria-label", `A balance scale: ${s.left.name} ${usd(a, 0)} a month against ${s.right.name} ${usd(b, 0)}`);
  }
  function animateScale(id) {
    const s = scales[id];
    if (s.running) return;
    s.running = true;
    let last = performance.now();
    const tick = (now) => {
      // Small fixed steps, as many as the time since the last frame, so a slow or throttled page catches up
      let left = Math.min(0.6, Math.max(0, (now - last) / 1000));
      last = now;
      while (left > 1e-6) {
        const dt = Math.min(1 / 120, left);
        left -= dt;
        s.vel += (-140 * (s.angle - s.target) - 12 * s.vel) * dt;
        s.angle += s.vel * dt;
        const ease = 1 - Math.exp(-dt * 11);
        for (const g of [s.left, s.right]) for (const it of g.items) it.shown += (it.value - it.shown) * ease;
        s.ceilShown += (s.ceil - s.ceilShown) * ease;
      }
      let moving = Math.abs(s.angle - s.target) > 0.02 || Math.abs(s.vel) > 0.05;
      for (const g of [s.left, s.right]) for (const it of g.items) {
        if (Math.abs(it.value - it.shown) > 0.5) moving = true; else it.shown = it.value;
      }
      if (Math.abs(s.ceil - s.ceilShown) > 0.5) moving = true; else s.ceilShown = s.ceil;
      if (!moving) { s.angle = s.target; s.vel = 0; }
      paintScale(id);
      if (moving) requestAnimationFrame(tick); else s.running = false;
    };
    requestAnimationFrame(tick);
  }
  function setScale(id, left, right) {
    const s = scales[id] || (scales[id] = { angle: 0, vel: 0, target: 0, ceil: 1, ceilShown: 1, running: false, drawn: false });
    const carry = (old, g) => ({ ...g, items: g.items.map((it, n) => ({ ...it, shown: old && old.items[n] ? old.items[n].shown : it.value })) });
    s.left = carry(s.left, left);
    s.right = carry(s.right, right);
    const a = sum(left.items.map((i) => i.value)), b = sum(right.items.map((i) => i.value));
    s.target = Math.max(-1, Math.min(1, (b - a) / Math.max(a, b, 1))) * 9;
    s.ceil = niceCeil(Math.max(a, b));
    const fig = $(id).parentElement;
    let key = fig.nextElementSibling;
    if (!key || !key.classList.contains("key")) { key = document.createElement("div"); key.className = "key"; fig.after(key); }
    const seen = new Set();
    key.innerHTML = [...left.items, ...right.items].filter((it) => it.value > 0 && !seen.has(it.label) && seen.add(it.label))
      .map((it) => `<span><i style="background:${it.color}"></i>${esc(it.label)}</span>`).join("");
    if (reduced.matches || !s.drawn || !$(id).clientWidth) {
      s.angle = s.target;
      s.vel = 0;
      s.ceilShown = s.ceil;
      for (const g of [s.left, s.right]) for (const it of g.items) it.shown = it.value;
      paintScale(id);
      return;
    }
    animateScale(id);
  }

  // Owner
  function renderOwner() {
    $("o-title").textContent = ownerHeadline(state.owner, state.ownerFrom);
    seg("o-plan", [["books", "Books", planNote("books")], ["booksChecked", "Books checked", planNote("booksChecked")]], state.ownerPlan, (v) => { state.ownerPlan = v; save(); renderOwner(); });
    $("o-plans").innerHTML = [["books", planNote("books")], ["booksChecked", planNote("booksChecked")]]
      .map(([n, note]) => `<li class="${n === state.ownerPlan ? "on" : ""}">${esc(note)}</li>`).join("");
    const i = ready(OWNER_EXAMPLE, state.owner);
    if (!i) return wait("o", missing(OWNER_EXAMPLE, state.owner), OWNER_FIELDS);
    $("o-sheet").classList.remove("wait");
    const example = state.ownerFrom.example !== null;
    const x = ownerCompare(i);
    const { today: t, books: b, booksChecked: c } = x;
    const col = { today: 1, books: 2, booksChecked: 3 }[x.cheaper];
    const rows = [
      ["Your time on the books", `${num(i.ownerHours, 2)} h at ${usd(i.ownerHourly)}`, t.ownerTime, null, null],
      ["Office time on the books", `${num(i.staffHours, 2)} h at ${usd(i.staffHourly)}`, t.staffTime, null, null],
      ["Outside bookkeeper", "", t.outside, null, null],
      ["Catch-up work", `${usd(i.catchUpYearly, 0)} a year`, t.catchUp, null, null],
      ["Ledger Desk's fee", `${num(i.transactions)} transactions`, null, b.fee, c.fee],
      ["Answering its questions", `${num(b.questions, 1)} at ${num(i.minutesPerQuestion, 1)} min, at your rate`, null, b.questionTime, c.questionTime],
    ];
    const td = (v, n) => (v === null ? nil(col === n) : cell(v, col === n));
    $("o-ledger").innerHTML = `<thead><tr><th>A month</th><th>Today</th><th>Books</th><th>Books checked</th></tr></thead><tbody>${rows
      .map((r) => `<tr><td>${r[0]}${r[1] ? `<small>${r[1]}</small>` : ""}</td>${td(r[2], 1)}${td(r[3], 2)}${td(r[4], 3)}</tr>`).join("")}
      <tr class="total"><td>Total a month</td>${cell(t.total, col === 1)}${cell(b.total, col === 2)}${cell(c.total, col === 3)}</tr>
      <tr><td>Saved against today<small>In red and brackets: costs more</small></td>${nil(col === 1)}${cell(b.saving, col === 2)}${cell(c.saving, col === 3)}</tr></tbody>`;
    const big = $("o-big");
    if (x.cheaper === "today") {
      big.textContent = usd(-Math.max(b.saving, c.saving), 0);
      big.className = "big neg";
      $("o-say").textContent = "a month more on the cheaper plan than you spend today. On these numbers, the way you do it now costs less.";
    } else {
      const other = x.cheaper === "books" ? c : b;
      const s = x[x.cheaper].saving;
      big.textContent = usd(s, 0);
      big.className = "big";
      $("o-say").textContent = `a month less on ${PLAN_NAMES[x.cheaper]} than today, about ${usd(s * 12, 0)} a year. ${x.cheaper === "books" ? "Books checked" : "Books"}: ${other.saving >= 0 ? `${usd(other.saving, 0)} a month less` : `${usd(-other.saving, 0)} a month more`}.`;
    }
    if (example) $("o-say").textContent += " These are an example's numbers, not your own.";
    const r = state.ownerPlan === "books" ? b : c;
    setScale("o-svg",
      { name: "Today", items: [
        { label: "Your time on the books", short: "Your time", value: t.ownerTime, color: "var(--c-own)" },
        { label: "Office time on the books", short: "Office", value: t.staffTime, color: "var(--c-off)" },
        { label: "Outside bookkeeper", short: "Bookkeeper", value: t.outside, color: "var(--c-out)" },
        { label: "Catch-up work, a twelfth of the year", short: "Catch-up", value: t.catchUp, color: "var(--c-cat)" },
      ] },
      { name: PLAN_NAMES[state.ownerPlan], items: [
        { label: "Ledger Desk's fee", short: "Fee", value: r.fee, color: "var(--c-fee)" },
        { label: "Your time answering its questions", short: "Questions", value: r.questionTime, color: "var(--c-q)" },
      ] });
    $("o-peek").textContent = `${example ? "Example: " : ""}Today ${usd(t.total, 0)}, Books ${usd(b.total, 0)}, Books checked ${usd(c.total, 0)} a month`;
  }

  // Practice
  function renderPractice() {
    $("p-title").textContent = practiceHeadline(state.practice, state.practiceFrom);
    $("p-plan-note").textContent = `“Prepared for you” is Ledger Desk's ${planNote("practiceFile")}`;
    const i = ready(PRACTICE_EXAMPLE, state.practice);
    if (!i) return wait("p", missing(PRACTICE_EXAMPLE, state.practice), PRACTICE_FIELDS);
    $("p-sheet").classList.remove("wait");
    const example = state.practiceFrom.example !== null;
    const x = practiceCompare(i);
    const { today: t, withFile: w } = x;
    const prep = i.prepHours * i.prepHourly, review = i.reviewHours * i.reviewHourly;
    $("p-ledger").innerHTML = `<thead><tr><th>One client, a month</th><th>Today</th><th>Prepared for you</th></tr></thead><tbody>
      <tr><td>Preparing the close<small>Today ${num(i.prepHours, 2)} h at ${usd(i.prepHourly)}; or the file fee at ${num(i.transactions)} transactions</small></td>${cell(prep)}${cell(w.fee, true)}</tr>
      <tr><td>Reviewing it<small>${num(i.reviewHours, 2)} h at ${usd(i.reviewHourly)}, either way</small></td>${cell(review)}${cell(review, true)}</tr>
      <tr class="sub"><td>Cost of one close</td>${cell(t.perClose)}${cell(w.perClose, true)}</tr>
      <tr><td>Your fee from the client</td>${cell(i.feeMonthly)}${cell(i.feeMonthly, true)}</tr>
      <tr class="total"><td>Kept from each client</td>${cell(t.marginPerClient)}${cell(w.marginPerClient, true)}</tr>
      <tr><td>All ${num(i.clients)} clients' closes<small>Cost a month</small></td>${cell(t.monthly)}${cell(w.monthly, true)}</tr></tbody>`;
    $("p-big").textContent = `${num(x.hoursFreed, 1)} h`;
    // With no review time there is no estimate of extra closes or of clients taken back (customer.ts gives null).
    const n = x.closesTheHoursCouldReview;
    const could = n === null
      ? ". With no review time entered, the page can't say how many more closes those hours could review."
      : `: enough to review about ${num(n)} more ${n === 1 ? "close" : "closes"} at your review time.`;
    const back = x.takenBack === null ? ""
      : i.turnedAway > 0 && x.takenBack > 0
        ? ` If ${num(x.takenBack)} of the ${num(i.turnedAway)} ${i.turnedAway === 1 ? "client" : "clients"} you turned away came back, they would keep about ${usd(x.takenBackKeptYearly, 0)} a year after the file fee and your review (${usd(x.takenBackFeesYearly, 0)} in fees).`
        : i.turnedAway > 0 ? " Those hours can't review one more close, so no turned-away client could come back." : " You turned no one away, so the gain is the hours and the cost.";
    $("p-say").textContent = `of preparing a month go back to your team${could}${back}${example ? " These are an example's numbers, not your own." : ""}`;
    setScale("p-svg",
      { name: "Today", items: [
        { label: "Preparing the close", short: "Preparing", value: prep, color: "var(--c-own)" },
        { label: "Reviewing it", short: "Review", value: review, color: "var(--c-rev)" },
      ] },
      { name: "Prepared for you", items: [
        { label: "Ledger Desk's file fee", short: "File fee", value: w.fee, color: "var(--c-fee)" },
        { label: "Reviewing it", short: "Review", value: review, color: "var(--c-rev)" },
      ] });
    $("p-peek").textContent = `${example ? "Example: " : ""}One close: ${usd(t.perClose, 0)} today, ${usd(w.perClose, 0)} prepared for you; ${num(x.hoursFreed, 1)} h freed a month`;
  }

  // Founder
  const PLANS = ["books", "booksChecked", "practiceFile"];
  const basePrice = (name) => plan(name).inputs.tierMonthlyPrice.value;
  const withPrice = (a, name) => (name === state.founder.plan && state.founder.price !== null ? withValue(a, "tierMonthlyPrice", state.founder.price) : a);
  const cfg = (name) => {
    const f = state.founder;
    return { ...withPrice(withValue(plan(name), "linesPerMonth", f.lines), name), model: f.model, ownerPaysModel: f.ownerPays };
  };
  let wf = null;
  let wfFreeze = null; // while the fee bar is dragged, the scale holds still so the bar follows the pointer
  function paintWaterfall() {
    const svg = $("f-svg");
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!wf || !W || !H) return;
    let costs = wf.costs.filter((c) => c.v > 0.004);
    if (W < 560) {
      const small = costs.filter((c) => c.v < wf.rev * 0.06);
      if (small.length > 1) costs = costs.filter((c) => c.v >= wf.rev * 0.06).concat({ short: "Other", name: small.map((c) => c.name).join(", "), v: sum(small.map((c) => c.v)) });
    }
    const bars = [{ short: "Fee", name: "Revenue", kind: "rev", a: 0, b: wf.rev }];
    let run = wf.rev;
    for (const c of costs) { bars.push({ short: c.short, name: c.name, kind: "cost", a: run, b: run - c.v, v: c.v }); run -= c.v; }
    bars.push({ short: "Left", name: wf.leftName, kind: run >= 0 ? "rev" : "cost", a: 0, b: run });
    let lo = Math.min(0, ...bars.map((b) => Math.min(b.a, b.b))), hi = Math.max(...bars.map((b) => Math.max(b.a, b.b)));
    if (wfFreeze) { lo = Math.min(lo, wfFreeze.lo); hi = Math.max(hi, wfFreeze.hi); }
    const top = 26, bottom = 30, side = 4;
    wf.dom = { lo, hi, perPx: (hi - lo) / (H - top - bottom) };
    const y = (v) => top + ((hi - v) / (hi - lo || 1)) * (H - top - bottom);
    const band = (W - 2 * side) / bars.length, bw = Math.min(58, band * 0.66);
    let out = "";
    bars.forEach((b, n) => {
      const x = side + band * n + (band - bw) / 2;
      const y1 = y(Math.max(b.a, b.b)), y2 = y(Math.min(b.a, b.b));
      const val = b.kind === "cost" && n < bars.length - 1 ? `−${usd(b.v, b.v < 10 ? 2 : 0)}` : usd(b.b, Math.abs(b.b) < 10 ? 2 : 0);
      const grab = n === 0 ? ` class="grab" data-drag="fee"` : "";
      out += `<rect${grab} x="${x}" y="${y1}" width="${bw}" height="${Math.max(1.5, y2 - y1)}" rx="2" fill="${b.kind === "cost" ? "var(--red)" : "var(--green)"}" data-tip="${esc(n === 0 ? `${b.name}: ${val}. Drag it up or down to try another price` : `${b.name}: ${val}`)}"/>`;
      if (n === 0) out += `<rect x="${x + bw / 2 - 11}" y="${y1 + 6}" width="22" height="3" rx="1.5" fill="var(--sheet)" opacity=".8" pointer-events="none"/><rect x="${x + bw / 2 - 11}" y="${y1 + 12}" width="22" height="3" rx="1.5" fill="var(--sheet)" opacity=".8" pointer-events="none"/>`;
      if (n < bars.length - 1) out += `<line x1="${x + bw}" x2="${x + band}" y1="${y(b.b)}" y2="${y(b.b)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`;
      const below = n === bars.length - 1 && b.b < 0;
      out += `<text x="${x + bw / 2}" y="${below ? y2 + 15 : y1 - 7}" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--ink)">${val}</text>`;
      out += `<text x="${x + bw / 2}" y="${H - 9}" text-anchor="middle" font-size="12.5" fill="var(--muted)">${esc(b.short)}</text>`;
    });
    out += `<line x1="${side}" x2="${W - side}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)" stroke-width="1.5"/>`;
    svg.innerHTML = out;
    svg.setAttribute("aria-label", `A waterfall: ${usd(wf.rev)} in revenue, ${usd(wf.rev - run)} in costs, ${usd(run)} left`);
  }

  function renderFounder() {
    const f = state.founder;
    seg("f-plan", PLANS.map((p) => [p, PLAN_NAMES[p]]), f.plan, (v) => { f.plan = v; f.price = null; save(); renderFounder(); });
    seg("f-model", Object.keys(PRICES).map((k) => [k, MODEL_NAMES[k] || k, `$${PRICES[k].inputPerMillion} in, $${PRICES[k].outputPerMillion} out per million tokens (S1, read ${PRICES[k].readOn})`]), f.model, (v) => { f.model = v; save(); renderFounder(); });
    const [pmin, pmax] = priceRange(f.plan);
    const price = f.price ?? basePrice(f.plan);
    Object.assign($("f-price"), { min: String(pmin), max: String(pmax) });
    $("f-price").value = String(price);
    $("f-price-out").textContent = `${usd(price, 0)}${f.price === null ? ", as set" : ", a what-if"}`;
    $("f-lines").value = String(f.lines);
    $("f-lines-out").textContent = num(f.lines);
    $("f-owner-pays").checked = f.ownerPays;
    $("f-three").checked = f.three;

    const per = PLANS.map((p) => ({ p, m: month(cfg(p)), w: withThreeAssumptions({ ...withPrice(plan(p), p), model: f.model, ownerPaysModel: f.ownerPays }, f.lines, picksFor(p)) }));
    const hi = (p) => p === f.plan;
    const line = (label, sub, get, cls = "") => `<tr class="${cls}"><td>${label}${sub ? `<small>${sub}</small>` : ""}</td>${per.map((x) => cell(get(x), hi(x.p))).join("")}</tr>`;
    let body = line("Revenue", `${num(f.lines)} transactions`, (x) => x.m.revenue)
      + line("Model calls", `${MODEL_NAMES[f.model] || f.model}${f.ownerPays ? ", paid by the owner" : ""}`, (x) => x.m.modelCost)
      + line("Hosting share", "", (x) => x.m.runtime)
      + line("Data and storage", "", (x) => x.m.data)
      + line("Review by a person", "30 min; 60 min by an accountant; none", (x) => x.m.review)
      + line("Our support time", "20 min; 20; 5", (x) => x.m.support)
      + line("Refunds", "1 month in 20", (x) => x.m.refunds)
      + line("Card fee", "2.9% + 30¢", (x) => x.m.paymentFee)
      + line("Total cost", "", (x) => x.m.totalCost, "sub");
    if (f.three) {
      body += line("Contribution I, the model's month", "", (x) => x.m.contribution, "sub")
        + line("Less: more time above 400", "", (x) => -x.w.volumeExtra)
        + line("Less: 1 month in 20 done twice", "", (x) => -x.w.redoExtra)
        + line("Less: setting up, over 12 months", "", (x) => -x.w.onboardingPerMonth)
        + line("Contribution with the three guesses", "", (x) => x.w.contribution, "total");
    } else {
      body += line("Contribution I", "Revenue less total cost", (x) => x.m.contribution, "total");
    }
    const head = (p) => `${PLAN_NAMES[p]}${p === f.plan && f.price !== null ? ` at ${usd(f.price, 0)}` : ""}`;
    const th = (p) => `${PLAN_NAMES[p]}${p === f.plan && f.price !== null ? `<small>at ${usd(f.price, 0)}</small>` : ""}`;
    $("f-ledger").innerHTML = `<thead><tr><th>One customer, a month</th>${PLANS.map((p) => `<th class="${hi(p) ? "hi" : ""}">${th(p)}</th>`).join("")}</tr></thead><tbody>${body}</tbody>`;

    const me = per.find((x) => x.p === f.plan);
    const left = f.three ? me.w.contribution : me.m.contribution;
    $("f-title").textContent = `${head(f.plan)} ${left < 0 ? "loses" : "leaves"} ${usd(Math.abs(left))} a month at ${num(f.lines)} transactions`;
    $("f-sub").textContent = `Serving it costs ${usd(me.m.totalCost)} of its ${usd(me.m.revenue)}: the model ${usd(me.m.modelCost)}, a person's time ${usd(me.m.review + me.m.support)}.${f.three ? ` The three guessed costs take ${usd(me.m.contribution - me.w.contribution)} more.` : ""}`;
    $("f-peek").textContent = `${head(f.plan)}: ${usd(left)} a month at ${num(f.lines)} transactions`;
    wf = {
      rev: me.m.revenue,
      leftName: f.three ? "Contribution with the three guesses" : "Contribution I",
      costs: [
        { short: "Model", name: "Model calls", v: me.m.modelCost },
        { short: "Hosting", name: "Hosting share", v: me.m.runtime },
        { short: "Data", name: "Data and storage", v: me.m.data },
        { short: "Review", name: "Review by a person", v: me.m.review },
        { short: "Support", name: "Our support time", v: me.m.support },
        { short: "Refunds", name: "Refunds", v: me.m.refunds },
        { short: "Card", name: "Card fee", v: me.m.paymentFee },
      ].concat(f.three ? [{ short: "Guesses", name: "The three guessed costs", v: me.m.contribution - me.w.contribution }] : []),
    };
    paintWaterfall();
    renderTornado();
    renderLabels();
  }

  function renderTornado() {
    const f = state.founder;
    const rows = sensitivity(cfg(f.plan)).filter((r) => r.swing >= 0.01).slice(0, 10);
    if (!rows.length) { $("tn").innerHTML = ""; $("tn-axis").innerHTML = ""; return; }
    const base = rows[0].atBase;
    const vals = rows.flatMap((r) => [r.atHalf, r.atDouble]).concat(base);
    const lo = Math.min(...vals), hi = Math.max(...vals);
    const p = (v) => (hi > lo ? (v - lo) / (hi - lo) : 0.5);
    const x = (v) => `calc(64px + ${p(v) * 100}% - ${p(v) * 128}px)`;
    const w = (a, b) => `calc(${Math.abs(p(b) - p(a)) * 100}% - ${Math.abs(p(b) - p(a)) * 128}px)`;
    const bar = (v, cls, tag) => {
      if (Math.abs(v - base) < 0.005) return "";
      const label = `<span class="v" style="top:${cls === "h" ? 4 : 21}px;left:${x(v)};transform:translateX(${v > base ? "6px" : "calc(-100% - 6px)"})">${tag} ${usd(v, 0)}</span>`;
      return `<span class="b ${cls}" style="left:${x(Math.min(v, base))};width:${w(v, base)}"></span>${label}`;
    };
    const top = rows[0];
    $("tn-title").textContent = `For ${PLAN_NAMES[f.plan]}, ${NAMES[top.input].toLowerCase()} moves the margin most`;
    $("tn-sub").textContent = `Each input halved and doubled in turn, the rest as set: ${num(f.lines)} transactions on ${MODEL_NAMES[f.model] || f.model}${f.price !== null ? `, at the what-if price of ${usd(f.price, 0)}` : ""}, before the three guessed costs. The ten biggest moves of 34 inputs.`;
    $("tn-axis").innerHTML = `<span>Input, as set</span><span class="plot"><span style="left:${x(base)}">As set ${usd(base, 0)}</span>${!narrow.matches && p(base) > 0.22 ? `<span style="left:${x(lo)}">${usd(lo, 0)}</span>` : ""}${!narrow.matches && p(base) < 0.78 ? `<span style="left:${x(hi)}">${usd(hi, 0)}</span>` : ""}</span><span style="text-align:right">Biggest move</span>`;
    $("tn").innerHTML = rows.map((r) => `<div class="tr" data-tip="${esc(`${NAMES[r.input]}: at ${fmtInput(r.input, r.halfValue)}, Contribution I is ${usd(r.atHalf)}; at ${fmtInput(r.input, r.doubleValue)}, ${usd(r.atDouble)}. As set (${fmtInput(r.input, r.base)}): ${usd(r.atBase)}.`)}">
      <span class="lab">${esc(NAMES[r.input] || r.input)}<small>Set at ${esc(fmtInput(r.input, r.base))}, ${esc(r.label)}</small></span>
      <span class="plot"><span class="mid" style="left:${x(base)}"></span>${bar(r.atHalf, "h", "½")}${bar(r.atDouble, "d", "2×")}</span>
      <span class="num">${usd(r.swing, 0)}</span></div>`).join("");
  }

  function renderLabels() {
    const inputs = plan(state.founder.plan).inputs;
    const order = { measured: 0, quoted: 1, guessed: 2 };
    const list = Object.entries(inputs).sort((a, b) => order[a[1].label] - order[b[1].label]);
    const count = (l) => list.filter(([, v]) => v.label === l).length;
    $("lb").innerHTML = list.map(([k, v]) => `<i class="${v.label}" data-tip="${esc(`${NAMES[k] || k}: ${fmtInput(k, v.value)}, ${v.label}. ${v.source}`)}"></i>`).join("");
    $("lb-title").textContent = `${count("measured")} measured, ${count("quoted")} quoted, ${count("guessed")} guessed`;
  }

  // Where the price sits among public prices (log scale, $100 to $5,000 a month)
  function renderAnchors() {
    const LO = 100, HI = 5000;
    const p = (v) => (Math.log(v) - Math.log(LO)) / (Math.log(HI) - Math.log(LO));
    const x = (v) => `calc(8px + ${p(v) * 100}% - ${p(v) * 16}px)`;
    const ticks = [100, 300, 1000, 3000];
    const grid = ticks.map((t) => `<span class="gl" style="left:${x(t)}"></span>`).join("");
    const ours = [["Books", 149], ["Books checked", 249]].map(([n, v]) => `<div class="ar ours" data-tip="${n}: $${v} a month for up to 400 transactions; guessed"><span class="lab">Ledger Desk ${n}<small>The founder's first price, guessed</small></span><span class="plot">${grid}<span class="dot" style="left:${x(v)}"></span></span><span class="num">$${v} a month</span></div>`);
    const pub = ANCHORS.filter((a) => a.low).sort((a, b) => a.low - b.low).map((a) => {
      const mark = a.kind === "range"
        ? `<span class="rng" style="left:${x(a.low)};width:calc(${(p(a.high) - p(a.low)) * 100}% - ${(p(a.high) - p(a.low)) * 16}px)"></span>`
        : `${a.kind === "from" ? `<span class="from" style="left:${x(a.low)};width:16%"></span>` : ""}<span class="dot" style="left:${x(a.low)}"></span>`;
      const fig = a.kind === "range" ? `$${num(a.low)} to $${num(a.high)}` : `${a.kind === "from" ? "from" : "about"} $${num(a.low)}`;
      return `<div class="ar" data-tip="${esc(`${a.publisher}: "${a.figure}" (${a.id})`)}"><span class="lab">${esc(a.what)}<small><a href="${esc(a.url)}">${esc(a.publisher)}</a>, ${esc(a.id)}</small></span><span class="plot">${grid}${mark}</span><span class="num">${esc(fig)}</span></div>`;
    });
    $("an").innerHTML = ours.concat(pub).join("");
    $("an-axis").innerHTML = `<span>A month, for one firm</span><span class="plot">${ticks.map((t) => `<span style="left:${x(t)}">$${num(t)}</span>`).join("")}</span><span></span>`;
  }

  function renderSources() {
    $("srcs").innerHTML = ANCHORS.filter((a, n) => ANCHORS.findIndex((b) => b.id === a.id) === n)
      .map((a) => `<p>${esc(a.id)}: <a href="${esc(a.url)}">${esc(a.publisher)}</a>, ${esc(a.kind === "rate" ? `${a.what}, "${a.figure}"` : a.what)}. Opened 10 December 2026.</p>`).join("")
      + `<p>Measured: tokens to categorize one bank line, from 30 test runs on Sonnet. The cost model, its tests and this page's code are in the founder's repository, under venture/toolkit/cost-model.</p>`;
  }

  // Tabs, routed on the hash: #owner, #practice, #founder
  const VIEWS = ["owner", "practice", "founder"];
  const show = (v) => {
    const on = VIEWS.includes(v) ? v : "owner";
    for (const k of VIEWS) {
      $(`v-${k}`).classList.toggle("on", k === on);
      $(`t-${k}`).setAttribute("aria-selected", String(k === on));
      $(`t-${k}`).tabIndex = k === on ? 0 : -1;
    }
  };
  const tabs = document.querySelector(".tabs");
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (location.hash !== `#${b.dataset.v}`) location.hash = b.dataset.v; else show(b.dataset.v);
  });
  tabs.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const cur = VIEWS.findIndex((k) => $(`t-${k}`).getAttribute("aria-selected") === "true");
    const next = VIEWS[(cur + (e.key === "ArrowRight" ? 1 : VIEWS.length - 1)) % VIEWS.length];
    location.hash = next;
    $(`t-${next}`).focus();
  });
  window.addEventListener("hashchange", () => show(location.hash.slice(1)));

  // Start: to the first box of the owner's form, or of the practice's when that tab is open.
  $("start").addEventListener("click", () => {
    const v = location.hash.slice(1) === "practice" ? "practice" : "owner";
    if (location.hash !== `#${v}`) location.hash = v;
    show(v);
    const first = $(v === "practice" ? "p-clients" : "o-transactions");
    first.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "center" });
    first.focus({ preventScroll: true });
  });

  // Tooltip for anything with data-tip
  const tip = $("tip");
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest ? e.target.closest("[data-tip]") : null;
    if (!t) { tip.classList.remove("on"); return; }
    tip.textContent = t.dataset.tip;
    tip.classList.add("on");
  });
  document.addEventListener("pointermove", (e) => {
    if (!tip.classList.contains("on")) return;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = `${Math.min(e.clientX + 14, innerWidth - w - 8)}px`;
    tip.style.top = `${e.clientY + 18 + h > innerHeight ? e.clientY - h - 12 : e.clientY + 18}px`;
  });
  document.addEventListener("pointerleave", () => tip.classList.remove("on"));

  // Drag the fee bar up or down to try another price (the slider does the same, and works by keyboard)
  {
    const svg = $("f-svg");
    let drag = null;
    svg.addEventListener("pointerdown", (e) => {
      if (!e.target.closest || !e.target.closest("[data-drag]") || !wf || !wf.dom) return;
      const f = state.founder;
      drag = { y: e.clientY, p0: f.price ?? basePrice(f.plan), perPx: wf.dom.perPx };
      wfFreeze = { lo: wf.dom.lo, hi: wf.dom.hi };
      svg.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    svg.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const f = state.founder;
      const [pmin, pmax] = priceRange(f.plan);
      const v = Math.round(Math.min(pmax, Math.max(pmin, drag.p0 - (e.clientY - drag.y) * drag.perPx)));
      const next = v === basePrice(f.plan) ? null : v;
      if (next === f.price) return;
      f.price = next;
      save();
      renderFounder();
    });
    const end = () => { if (!drag) return; drag = null; wfFreeze = null; paintWaterfall(); };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
  }

  // Founder controls
  $("f-price").addEventListener("input", (e) => {
    const v = Number(e.target.value);
    state.founder.price = v === basePrice(state.founder.plan) ? null : v;
    save();
    renderFounder();
  });
  $("f-lines").addEventListener("input", (e) => { state.founder.lines = Number(e.target.value); save(); renderFounder(); });
  $("f-owner-pays").addEventListener("change", (e) => { state.founder.ownerPays = e.target.checked; save(); renderFounder(); });
  $("f-three").addEventListener("change", (e) => { state.founder.three = e.target.checked; save(); renderFounder(); });
  $("f-reset").addEventListener("click", () => { state.founder = { ...FOUNDER_START }; save(); renderFounder(); });

  // Pictures redraw at their real size whenever their box changes (a tab shown, a window resized)
  const figs = new ResizeObserver((entries) => {
    for (const en of entries) {
      const id = en.target.querySelector("svg")?.id;
      if (id === "f-svg") paintWaterfall(); else if (id && scales[id]) paintScale(id);
    }
  });
  for (const fig of document.querySelectorAll(".fig")) figs.observe(fig);
  narrow.addEventListener("change", renderTornado);

  bindForm("o", OWNER_FIELDS, "owner", OWNER_EXAMPLE, OWNER_PRESETS, renderOwner);
  bindForm("p", PRACTICE_FIELDS, "practice", PRACTICE_EXAMPLE, PRACTICE_PRESETS, renderPractice);
  show(location.hash.slice(1));
  renderOwner();
  renderPractice();
  renderFounder();
  renderAnchors();
  renderSources();
}
