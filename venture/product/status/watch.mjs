// Step 35: asks the status page twice, a minute apart, and fails only when both looks find a problem a customer would feel.
// One bad look is a hiccup; two are an alert. Run by .github/workflows/status-watch.yml, or by hand:
//   STATUS_URL=https://... node status/watch.mjs
export async function ask(url, get = fetch) {
  try {
    const res = await get(new URL("/status.json", url), { signal: AbortSignal.timeout(45_000) });
    if (!res.ok) return { state: "down", say: [`The status page answered ${res.status}.`] };
    const l = await res.json();
    return ["working", "trouble", "down"].includes(l?.state) && Array.isArray(l.say) ? l : { state: "down", say: ["The status page's answer could not be read."] };
  } catch {
    return { state: "down", say: ["The status page did not answer."] };
  }
}
export async function watch(url, { get = fetch, wait = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const first = await ask(url, get);
  if (first.state === "working") return first;
  // Longer than the minute the page keeps a look for, so the second one is a new look.
  await wait(75_000);
  return ask(url, get);
}

if (import.meta.main) {
  const url = process.env.STATUS_URL;
  if (!url) { console.error("Set STATUS_URL to the status page's address."); process.exit(1); }
  const l = await watch(url);
  console.log(`${l.state}${l.say.length ? `: ${l.say.join(" ")}` : ""}`);
  if (l.state !== "working") { console.log(`::error title=Ledger Desk::${[l.state, ...l.say].join(" ").replace(/[\r\n]+/g, " ")}`); console.log("What to do: venture/product/docs/runbook.md"); process.exit(1); }
}

// Assumed by Claude: a person reads the mail, so one alert each 15 minutes while it lasts is not too many.
