# Step 43: reads a Promptfoo results file: passes by check and model, what failed, cost and time. python3 read.py <results.json>
import collections, json, sys
rows = json.load(open(sys.argv[1]))["results"]["results"]
checks, cost, ms, errors = {}, collections.Counter(), collections.defaultdict(list), collections.Counter()
for x in rows:
    m = x["provider"]["label"]; cost[m] += x.get("cost") or 0
    meta = (x.get("response") or {}).get("metadata") or {}
    if meta.get("ms"): ms[m, x["vars"]["job"]].append(meta["ms"])
    parts = (x.get("gradingResult") or {}).get("componentResults") or []
    if x.get("error") and not parts: errors[m, x["error"][:160]] += 1
    for g in parts:
        t = checks.setdefault(m, {}).setdefault(g["assertion"].get("metric"), [0, 0]); t[1] += 1; t[0] += g["pass"]
        if not g["pass"]: print("MISS", m, "|", x["testCase"].get("description"), "|", g["reason"][:220])
for e, n in errors.items(): print("ERROR", n, "x", *e)
for m, c in checks.items():
    print(m, f"${cost[m]:.5f}", {k: f"{a} of {b}" for k, (a, b) in c.items()})
for k, v in ms.items(): print(*k, "median ms", sorted(v)[len(v) // 2])
