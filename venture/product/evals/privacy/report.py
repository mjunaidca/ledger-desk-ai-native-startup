# Prints the tables of docs/privacy-filter-eval.md from results.json, so no figure is typed by hand.
import json, os
d = json.load(open(os.path.join(os.path.dirname(__file__), "results.json")))
R = d["results"]
pc = lambda a, b: f"{a} of {b} ({round(100 * a / b)}%)" if b else "none"
NAMES = [("private_person", "Names"), ("private_phone", "Phone numbers"), ("private_email", "Emails"), ("private_address", "Addresses"), ("account_number", "Account, card and ID numbers"), ("secret", "Passwords and keys"), ("private_date", "Birth dates")]
print("### Found (recall), by kind\n\n| Kind | Rules alone | Filter alone | Both |\n| --- | --- | --- | --- |")
for k, n in NAMES:
    print("| " + n + " | " + " | ".join(pc(R[x]["kinds"][k]["found"], R[x]["kinds"][k]["of"]) for x in ["rules", "filter 0", "both 0"]) + " |")
print("| **All** | " + " | ".join(pc(R[x]["found"]["found"], R[x]["found"]["of"]) for x in ["rules", "filter 0", "both 0"]) + " |")
print("\n### Marks that were right (precision), by the label given\n\n| Label | Rules alone | Filter alone |\n| --- | --- | --- |")
for k in ["private_person", "private_phone", "private_email", "private_address", "account_number", "secret", "private_date", "private_url"]:
    c = [R[x]["labels"].get(k, {"right": 0, "wrong": 0}) for x in ["rules", "filter 0"]]
    print(f"| `{k}` | " + " | ".join(pc(x["right"], x["right"] + x["wrong"]) for x in c) + " |")
print("\n### Settings\n\n| Setting | Found | Marks that were wrong | Business names touched | Amounts touched | References touched |\n| --- | --- | --- | --- | --- | --- |")
for n, r in R.items():
    w = sum(l["wrong"] for l in r["labels"].values()); t = w + sum(l["right"] for l in r["labels"].values()); k = r["kept"]
    print(f"| {n} | {pc(r['found']['found'], r['found']['of'])} | {w} of {t} | " + " | ".join(f"{k[x]['hidden']} of {k[x]['of']}" for x in ["business", "amount", "ref"]) + " |")
b = R["both 0"]
print("\n### Every miss (filter and rules together, model's own setting)\n\n| Group | Shape | Piece | How |\n| --- | --- | --- | --- |")
for m in sorted(b["missed"], key=lambda m: m["group"]):
    print(f"| {m['group']} | {m['shape']} | {m['piece']} | {'half hidden' if m['partly'] else 'not seen'} |")
print("\n### Every wrong mark (same setting)\n\n| Hidden by mistake | Shape | Label | What it was |\n| --- | --- | --- | --- |")
for m in b["wrong"]:
    print(f"| {m['piece'].replace(chr(10), ' / ')} | {m['shape']} | `{m['label']}` | {m['on']} |")
print(f"\nTime: {d['msPer1000Chars']} ms for each 1,000 characters (the middle text). Memory: {d['memoryMB']} MB at most.")
