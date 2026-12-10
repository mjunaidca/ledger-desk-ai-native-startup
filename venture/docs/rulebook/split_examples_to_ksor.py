# Splits "Ledger Desk Rulebook v1: 20 worked examples" (worked-examples-v1.md) into one ksor
# document per example, the Event, Entry and Check text unchanged.
# Drafted by Claude, 10 Dec 2026. Every document is written as a draft: Claude never records an approval.
# Usage: python3 split_examples_to_ksor.py worked-examples-v1.md OUTDIR GENERATED_AT
# The row rules (rows, file_name, body_lines, source_line) are also imported by
# venture/ksor/system/tests/examples-match.py, so the check and the split use one definition.
import hashlib, os, re, sys

URL = "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/worked-examples-v1.md"
PACK_TITLE = "Ledger Desk Rulebook v1: 20 worked examples"
SOURCE_PREFIX = "*Source: Ledger Desk Rulebook v1: 20 worked examples, example"

def rows(L):
    """The pack's table rows in order: dicts with n, rule_id, rule_title, event, entry, check, line (1-based)."""
    out = []
    for i, l in enumerate(L):
        if not re.match(r'^\| \d+ \|', l):
            continue
        cells = [c.strip() for c in l.strip().strip('|').split(' | ')]
        if len(cells) != 5:
            raise ValueError('line %d: expected 5 cells, found %d' % (i + 1, len(cells)))
        n, rule, event, entry, check = cells
        m = re.match(r'^(C\d+\.\d+) (.+)$', rule)
        if not m:
            raise ValueError('line %d: the Rule cell does not start with a rule id' % (i + 1))
        out.append(dict(n=int(n), rule_id=m.group(1), rule_title=m.group(2), event=event, entry=entry, check=check, line=i + 1))
    return out

def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:60].strip('-')

def fid(x):  # C1.3 -> c1-03, as in split_to_ksor.py
    head, *rest = x.split('.')
    return '-'.join([head.lower()] + ['%02d' % int(p) for p in rest])

def file_name(r): return f"ex-{fid(r['rule_id'])}-{slug(r['rule_title'])}.md"

def rule_doc(r, rules_dir):
    """The lr-*.md document of the example's rule, or None when there is not exactly one."""
    found = sorted(f for f in os.listdir(rules_dir) if f.startswith(f"lr-{fid(r['rule_id'])}-") and f.endswith('.md'))
    return found[0] if len(found) == 1 else None

def body_lines(r, lr_name):
    return [f"Rule: {r['rule_id']} {r['rule_title']} ([{r['rule_id']} in the rulebook]({lr_name}))", '',
            f"Event: {r['event']}", '', f"Entry: {r['entry']}", '', f"Check: {r['check']}"]

def source_line(r, now):
    return (f"{SOURCE_PREFIX} {r['n']}, line {r['line']}, text unchanged.[^examples] The worked examples were approved "
            "by Ledger Desk's committed expert, as reported by the founder; the expert's messages are kept outside Git. "
            "Whether this document's approval is recorded in this record is shown only by its own `approval` field, "
            f"which a draft does not have. Split into this document by Claude on {now[:10]}.*")

def main(src, outdir, now):
    raw = open(src, 'rb').read(); sha = hashlib.sha256(raw).hexdigest()
    rs = rows(raw.decode().split('\n'))
    for r in rs:
        lr = rule_doc(r, outdir)
        if lr is None:
            sys.exit(f"No single lr- document for {r['rule_id']} in {outdir}; nothing written for it.")
        title = f"Example: {r['rule_id']} {r['rule_title']}".replace('"', "'")
        desc = f"A made-up worked example of Ledger Desk Rulebook v1, section {r['rule_id']}, from the expert's pack of 20 worked examples.".replace('"', "'")
        fm = ['---', 'type: Example', f'generated: {{ by: "claude-code/opus-5.5", at: {now} }}', f'title: "{title}"',
              f'description: "{desc}"', 'status: draft', 'sources:',
              f'  - {{ id: examples, resource: "{URL}", title: "{PACK_TITLE}, example {r["n"]} (SHA-256 {sha})" }}',
              'ksor:', '  audience: [public]', '  owner: human:expert', '---', '']
        tail = ['', '---', '', source_line(r, now), '', f"[^examples]: {PACK_TITLE}, example {r['n']} (SHA-256 {sha}) {URL}", '']
        open(os.path.join(outdir, file_name(r)), 'w').write('\n'.join(fm + body_lines(r, lr) + tail))
    print(len(rs), 'example documents; sha', sha)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])

# Assumed by Claude (10 December 2026):
# - type: Example (a type ksor reserves for examples, which needs sources and an owner, both given) fits these
#   documents better than Policy, which the rule documents use.
# - The file name and the title use the short rule title from the pack (for example "C1.1 Customer invoice"),
#   not the longer section title in the rulebook; the link in each document points to the rule's own lr- document.
# - Table cells hold no " | " of their own; the split refuses a row that does not give exactly 5 cells.
