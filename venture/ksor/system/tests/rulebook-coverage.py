#!/usr/bin/env python3
"""Read-only check: is every line of Ledger Desk Rulebook v1 in the rule documents?

It counts every line of the rulebook from "# Part 0" on, except blank lines, "---"
separators and headings, and except the sections the split leaves out on purpose
("Source substance ...", "Source coverage ...", "Not carried forward", "Table of
contents"). Fourth-level headings ("####") inside a section are counted as
text, because they stay in the rule text. Each counted line must appear in the rule text of the knowledge/rules/lr-*.md
documents as often as it appears in the counted part of the rulebook. Headings are
checked separately: each "##" or "###" heading whose section has text of its own must be
the title of one document (a heading with only sub-sections under it has no document).

This proves nothing is missing; rulebook-match.py proves nothing is changed or moved.
It never changes any file.

Usage (from venture/ksor):  python3 system/tests/rulebook-coverage.py
Exit 0 when nothing is missing.

Drafted by Claude on 10 December 2026; not yet reviewed by the founder.
"""
import collections
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
BOOK = os.path.normpath(os.path.join(ROOT, "..", "docs", "rulebook", "LedgerDesk_Rulebook_v1.md"))
SKIP = re.compile(r"^## (Source substance|Source coverage|Not carried forward|Table of contents)")
SOURCE_PREFIX = "*Source: Ledger Desk Rulebook v1, section"

book = [l.rstrip() for l in open(BOOK, encoding="utf-8").read().split("\n")]
start = next(i for i, l in enumerate(book) if l.startswith("# Part 0"))
want, headings, skipping = collections.Counter(), [], False
for i in range(start, len(book)):
    l = book[i]
    if l.startswith("# Part"):
        skipping = False
        continue
    if l.startswith("## "):
        skipping = bool(SKIP.match(l))
    if skipping:
        continue
    if l.startswith("## ") or l.startswith("### "):
        headings.append([l.split(" ", 1)[1], False])
    elif l.strip() and l != "---":
        want[l] += 1
        if headings:
            headings[-1][1] = True  # this heading's section has text of its own

have, titles = collections.Counter(), set()
d = os.path.join(ROOT, "knowledge", "rules")
for f in sorted(os.listdir(d)):
    if not (f.startswith("lr-") and f.endswith(".md")):
        continue
    lines = [l.rstrip() for l in open(os.path.join(d, f), encoding="utf-8").read().split("\n")]
    end = lines.index("---", 1)
    for l in lines[1:end]:
        m = re.match(r'^title: "(.*)"$', l)
        if m:
            titles.add(m.group(1))
    for l in lines[end + 1:]:
        if l.startswith(SOURCE_PREFIX):
            break
        if l.strip() and l != "---":
            have[l] += 1

missing = want - have
group = [h for h, own in headings if not own]  # a heading with only sub-sections under it
headings = [h for h, own in headings if own]
missing_h = [h for h in headings if h.replace('"', "'") not in titles]
total = sum(want.values())
for l, n in missing.items():
    print("MISSING  %r (%d time(s))" % (l[:80], n))
for h in missing_h:
    print("MISSING HEADING  %r" % h[:80])
print("%d rulebook lines counted from Part 0 on (blank lines, separators, headings and the three"
      " left-out kinds of section not counted): %d kept, %d missing; %d of %d headings with text of their own"
      " are document titles (%d group headings have no text of their own, so no document: %s)"
      % (total, total - sum(missing.values()), sum(missing.values()), len(headings) - len(missing_h), len(headings),
         len(group), ", ".join(h.split(" ", 1)[0] for h in group)))
sys.exit(1 if missing or missing_h else 0)

# Assumed by Claude:
# - "Kept" means the same line, trailing spaces ignored, appears in the rule text of some
#   lr-*.md document at least as many times as in the counted rulebook; where it sits is
#   rulebook-match.py's job.
# - A heading with no text of its own (only sub-sections) gets no document; that is how
#   split_to_ksor.py works (it drops a section with no text), and its name survives in
#   the sub-sections' numbers (B1.1, B1.2 and so on).
# - The earlier "1,525 lines" count (10 December, 03:5x UTC) was a one-off check whose code
#   was not kept. Counting the same way but leaving out every line that starts with "#"
#   gives 1,525 again, so it seems to have left out the 20 "####" lines; this script counts
#   them, so its total is 1,545.
# - Text under a "# Part" heading before its first section is counted (the split keeps it
#   as a "Part X introduction" document); the "# Part" headings themselves are not.
