# Splits Ledger Desk Rulebook v1 into one ksor document per rule section, text unchanged.
# Drafted by Claude, 10 Dec 2026. Every document is written as a draft: Claude never records an approval.
# Usage: python3 split_to_ksor.py RULEBOOK.md OUTDIR GENERATED_AT
# The section rules (segments, file_name, rule_text) are also imported by
# venture/ksor/system/tests/rulebook-match.py, so the check and the split use one definition.
import re, sys, os, hashlib, json
URL = "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md"
SKIP = re.compile(r'^## (Source substance|Source coverage|Not carried forward|Table of contents)')

def segments(L):
    """The rulebook's sections in order: dicts with id, title, body (raw lines) and line (1-based)."""
    part = None; segs = []; cur = None; skipping = False
    def close():
        nonlocal cur
        if cur and any(l.strip() not in ('', '---') for l in cur['body']): segs.append(cur)
        cur = None
    for i, l in enumerate(L):
        m1 = re.match(r'^# Part (\S+) (.*)', l)
        if m1:
            close(); part = m1.group(1); skipping = False; continue
        if part is None: continue
        if l.startswith('## '):
            close(); skipping = bool(SKIP.match(l))
            if skipping: continue
            m = re.match(r'^## (\S+) (.*)', l)
            cur = dict(id=m.group(1), title=m.group(2), body=[], line=i+1); continue
        if skipping: continue
        if l.startswith('### '):
            close(); m = re.match(r'^### (\S+) (.*)', l)
            cur = dict(id=m.group(1), title=m.group(2), body=[], line=i+1); continue
        if cur is None:  # text under a Part heading before any section
            cur = dict(id=f'Part {part}', title='introduction', body=[], line=i+1)
        cur['body'].append(l)
    close()
    return segs

def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:60].strip('-')

def fid(x):
    x = x.replace('Part ', 'part-')
    parts = x.split('.')
    head = parts[0].lower()
    rest = ['%02d' % int(p) if p.isdigit() else p for p in parts[1:]]
    return '-'.join([head] + rest)

def file_name(s): return f"lr-{fid(s['id'])}-{slug(s['title'])}.md"

def rule_text(s):
    """The rule text a document carries for section s: its lines, outer blank lines and one closing '---' removed."""
    body = '\n'.join(s['body']).strip('\n')
    return re.sub(r'\n---\s*$', '', body).strip('\n')

def main(src, outdir, now):
    raw = open(src, 'rb').read(); sha = hashlib.sha256(raw).hexdigest()
    L = raw.decode().split('\n')
    segs = segments(L)
    os.makedirs(outdir, exist_ok=True); index = []
    for s in segs:
        body = rule_text(s)
        name = file_name(s)
        title = f"{s['id']} {s['title']}".replace('"', "'")
        desc = f"Ledger Desk Rulebook v1, section {s['id']}: {s['title']}.".replace('"', "'")
        fm = ['---', 'type: Policy', f'generated: {{ by: "claude-code/opus-5.5", at: {now} }}', f'title: "{title}"',
              f'description: "{desc}"', 'status: draft', 'sources:',
              f'  - {{ id: rulebook, resource: "{URL}", title: "Ledger Desk Rulebook v1, section {s["id"]} (SHA-256 {sha})" }}',
              'ksor:', '  audience: [public]', '  owner: human:expert', '---', '']
        tail = ['', '---', '',
                f"*Source: Ledger Desk Rulebook v1, section {s['id']}, line {s['line']}, text unchanged.[^rulebook] The rulebook was written by Ledger Desk's committed expert, a qualified chartered accountant, who approved it as a whole, as reported by the founder; the expert's messages are kept outside Git. Whether this document's approval is recorded in this record is shown only by its own `approval` field, which a draft does not have. Split into this document by Claude on {now[:10]}.*",
                '', f"[^rulebook]: Ledger Desk Rulebook v1, section {s['id']} (SHA-256 {sha}) {URL}", '']
        open(os.path.join(outdir, name), 'w').write('\n'.join(fm) + body + '\n' + '\n'.join(tail))
        index.append((name, title, desc))
    with open(os.path.join(outdir, 'index.md'), 'w') as f:
        f.write('# Rules\n\nLedger Desk Rulebook v1, one document per section, in the rulebook\'s order. The rules written before the rulebook stay in Git history under the step-08-done tag (commit b4f4b70).\n\n')
        for n, t, d in index: f.write(f'* [{t}]({n}) - {d}\n')
    json.dump([dict(file=n, title=t) for n, t, d in index], open(os.path.join(outdir, '..', 'split-manifest.json'), 'w'), indent=1)
    print(len(segs), 'documents; sha', sha)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])

# Assumed by Claude (10 December 2026, about 08:45 UTC, footer wording for future runs only,
# after the Codex review of version 2; the 143 documents already written keep their footer):
# - Separating "the expert approved the rulebook, as the founder reports" from "this document's
#   approval is recorded" is what the review asked; the footer's first words, up to
#   "text unchanged.", are kept so rulebook-match.py still finds the Source line and its line number.
# Assumed by Claude (10 December 2026, about 09:05 UTC, the same logic moved into functions so
# rulebook-match.py can import it, after the Codex re-score):
# - Moving the code into functions changes nothing it writes; this was checked by running the
#   old and the new script on the rulebook into two temporary folders and comparing every file
#   (step-08-the-founding-pair/evidence/rulebook-v1-build-and-gate-2026-12-10.txt, section 8).
# - The unused variable h2 of the first version was dropped; it was assigned and never read.
