#!/usr/bin/env python3
"""Read-only check: does each rule document's text equal its own rulebook section exactly?

The section a document must hold is DERIVED, never read from the document: the
rulebook (pinned by its SHA-256) is cut into sections with the same code that wrote
the documents (venture/docs/rulebook/split_to_ksor.py: segments, file_name,
rule_text), and each section's file name says which document carries it. For every
knowledge/rules/lr-*.md document (or only the files named on the command line) it
checks that:
  * its file name is the name of exactly one rulebook section;
  * its rule text (between the frontmatter and the line that starts
    "*Source: Ledger Desk Rulebook v1, section") equals that section's text exactly:
    every line, in order, with nothing added, dropped, moved or borrowed from
    another section, and nothing of the section left out;
  * its Source line names that section and that section's line number
    ("section C1.3, line 931"), so a pointer that was moved is caught too.
When every document is checked (no file names given), it also checks that every
rulebook section has its document. It checks the rulebook file's SHA-256 too.
Trailing spaces at line ends are ignored on both sides.

It never changes any file.

Usage (from venture/ksor):
  python3 system/tests/rulebook-match.py                 # check every lr-*.md
  python3 system/tests/rulebook-match.py FILE [FILE...]  # check only these
  python3 system/tests/rulebook-match.py --break         # prove the check can fail (lines swapped)
  python3 system/tests/rulebook-match.py --break2        # prove the check can fail (section moved)
--break copies the rules and the rulebook to a temporary folder, swaps one rule
line with the next line in one document of the copy, and runs the same check on
the copy. --break2 does the same, but writes another section's whole text AND its
Source pointer (section and line) into one document of the copy, so the text and
the pointer agree with each other and only the file name says it is in the wrong
place. Each must report a failure. The real record is never touched.
Exit 0 when every document matches (or, with --break or --break2, when the change is caught).

Drafted by Claude on 10 December 2026; not yet reviewed by the founder.
"""
import hashlib
import importlib.util
import os
import re
import shutil
import sys
import tempfile

SHA = "7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02"
SOURCE_PREFIX = "*Source: Ledger Desk Rulebook v1, section"
HERE = os.path.dirname(os.path.abspath(__file__))
KSOR_ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
SPLITTER = os.path.normpath(os.path.join(KSOR_ROOT, "..", "docs", "rulebook", "split_to_ksor.py"))


def load_splitter():
    sys.dont_write_bytecode = True  # leave no __pycache__ beside the splitter
    spec = importlib.util.spec_from_file_location("split_to_ksor", SPLITTER)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)  # the splitter only runs its main() as a script
    return mod


def book_path(root):
    return os.path.normpath(os.path.join(root, "..", "docs", "rulebook", "LedgerDesk_Rulebook_v1.md"))


def norm(lines):
    """Trailing spaces removed from each line, blank lines removed at both ends."""
    out = [l.rstrip() for l in lines]
    while out and out[-1] == "":
        out.pop()
    while out and out[0] == "":
        out.pop(0)
    return out


def split_doc(text):
    """Return (rule text lines, source line, error) for one document."""
    lines = text.split("\n")
    if not lines or lines[0] != "---":
        return None, None, "no frontmatter at the top"
    try:
        end = lines.index("---", 1)
    except ValueError:
        return None, None, "frontmatter is not closed"
    rest = lines[end + 1:]
    src_at = [i for i, l in enumerate(rest) if l.startswith(SOURCE_PREFIX)]
    if len(src_at) != 1:
        return None, None, "expected exactly one Source line, found %d" % len(src_at)
    body = norm(rest[:src_at[0]])
    if not body or body[-1] != "---":
        return None, None, "the separator line before the Source line is missing"
    body.pop()
    return norm(body), rest[src_at[0]], None


def check_doc(path, sections, sp):
    """Return a failure message, or None when the document holds its own section exactly."""
    name = os.path.basename(path)
    seg = sections.get(name)
    if seg is None:
        return "%s: no rulebook section has this file name, so the document's section cannot be derived" % name
    body, src, err = split_doc(open(path, encoding="utf-8").read())
    if err:
        return "%s: %s" % (name, err)
    if not body:
        return "%s: the rule text is empty" % name
    m = re.search(r"section (.+?), line (\d+),", src)
    if not m:
        return "%s: the Source line gives no section and line" % name
    if (m.group(1), int(m.group(2))) != (seg["id"], seg["line"]):
        return "%s: the Source line says section %s, line %s, but this file holds section %s, line %d" % (
            name, m.group(1), m.group(2), seg["id"], seg["line"])
    want = norm(sp.rule_text(seg).split("\n"))
    for k in range(max(len(body), len(want))):
        a = body[k] if k < len(body) else None
        b = want[k] if k < len(want) else None
        if a != b:
            if a is None:
                return "%s: the document stops at rule line %d, but section %s goes on (%r)" % (name, k, seg["id"], b[:60])
            if b is None:
                return "%s: rule line %d is not in section %s (%r)" % (name, k + 1, seg["id"], a[:60])
            c = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
            c = max(0, c - 20)  # show the text around the first difference
            return "%s: rule line %d differs from section %s's line %d (document: %r; rulebook: %r)" % (
                name, k + 1, seg["id"], k + 1, a[c:c + 60], b[c:c + 60])
    return None


def run(root, files):
    sp = load_splitter()
    bp = book_path(root)
    failures = []
    if not os.path.isfile(bp):
        print("FAIL  rulebook file not found: %s" % os.path.relpath(bp, root))
        return 1
    raw = open(bp, "rb").read()
    have = hashlib.sha256(raw).hexdigest()
    if have != SHA:
        failures.append("rulebook SHA-256 is %s, expected %s" % (have, SHA))
    segs = sp.segments(raw.decode("utf-8").split("\n"))
    sections = {}
    for s in segs:
        n = sp.file_name(s)
        if n in sections:
            failures.append("two rulebook sections (%s and %s) give the same file name %s" % (sections[n]["id"], s["id"], n))
        sections[n] = s
    every = not files
    if every:
        d = os.path.join(root, "knowledge", "rules")
        files = sorted(os.path.join(d, f) for f in os.listdir(d) if f.startswith("lr-") and f.endswith(".md"))
    ok = 0
    for f in files:
        msg = check_doc(f, sections, sp)
        if msg:
            failures.append(msg)
        else:
            ok += 1
    if every:
        have_names = {os.path.basename(f) for f in files}
        for n, s in sections.items():
            if n not in have_names:
                failures.append("section %s (line %d) has no document %s" % (s["id"], s["line"], n))
    for msg in failures:
        print("FAIL  " + msg)
    print("%d of %d documents hold their own rulebook section exactly (section derived from the rulebook, %d sections); "
          "rulebook SHA-256 %s" % (ok, len(files), len(segs), "matches" if have == SHA else "DOES NOT MATCH"))
    return 1 if failures else 0


def temp_copy(tmp):
    root = os.path.join(tmp, "ksor")
    shutil.copytree(os.path.join(KSOR_ROOT, "knowledge", "rules"), os.path.join(root, "knowledge", "rules"))
    os.makedirs(os.path.dirname(book_path(root)))
    shutil.copy(book_path(KSOR_ROOT), book_path(root))
    return root, os.path.join(root, "knowledge", "rules")


def break_test():
    tmp = tempfile.mkdtemp()
    try:
        root, d = temp_copy(tmp)
        for f in sorted(os.listdir(d)):
            if not f.startswith("lr-"):
                continue
            p = os.path.join(d, f)
            lines = open(p, encoding="utf-8").read().split("\n")
            end = lines.index("---", 1)
            for i in range(end + 1, len(lines) - 1):
                a, b = lines[i], lines[i + 1]
                if a.strip() and b.strip() and a != b and not b.startswith(SOURCE_PREFIX) and b != "---":
                    lines[i], lines[i + 1] = b, a
                    open(p, "w", encoding="utf-8").write("\n".join(lines))
                    print("BREAK  in a temporary copy, swapped lines %d and %d of %s" % (i + 1, i + 2, f))
                    if run(root, []) == 1:
                        print("BREAK TEST PASSED: the checker reported the swapped lines, as it should.")
                        return 0
                    print("BREAK TEST FAILED: the checker did not notice the swapped lines.")
                    return 1
        print("BREAK TEST FAILED: found no document with two rule lines to swap.")
        return 1
    finally:
        shutil.rmtree(tmp)


def parts(text):
    """(frontmatter lines, rule text lines, footer lines from the Source line on) of one document."""
    lines = text.split("\n")
    end = lines.index("---", 1)
    src = next(i for i, l in enumerate(lines) if l.startswith(SOURCE_PREFIX))
    return lines[:end + 1], lines[end + 1:src], lines[src:]


def break2_test():
    tmp = tempfile.mkdtemp()
    try:
        root, d = temp_copy(tmp)
        docs = sorted(f for f in os.listdir(d) if f.startswith("lr-"))
        a, b = docs[0], docs[1]
        fa, _, taila = parts(open(os.path.join(d, a), encoding="utf-8").read())
        _, bodyb, tailb = parts(open(os.path.join(d, b), encoding="utf-8").read())
        m = re.search(r"section (.+?), line (\d+),", tailb[0])
        # A's frontmatter and file name stay; its text and its Source pointer become B's,
        # so text and pointer agree with each other and with the rulebook at that place.
        taila[0] = re.sub(r"section (.+?), line (\d+),", "section %s, line %s," % (m.group(1), m.group(2)), taila[0], count=1)
        open(os.path.join(d, a), "w", encoding="utf-8").write("\n".join(fa + bodyb + taila))
        print("BREAK2  in a temporary copy, %s now holds the text of %s and points to section %s, line %s"
              % (a, b, m.group(1), m.group(2)))
        if run(root, []) == 1:
            print("BREAK2 TEST PASSED: the checker reported the moved section, as it should.")
            return 0
        print("BREAK2 TEST FAILED: the checker did not notice the moved section.")
        return 1
    finally:
        shutil.rmtree(tmp)


if __name__ == "__main__":
    args = sys.argv[1:]
    if args == ["--break"]:
        sys.exit(break_test())
    if args == ["--break2"]:
        sys.exit(break2_test())
    sys.exit(run(KSOR_ROOT, [os.path.abspath(a) for a in args]))

# Assumed by Claude (first version, 10 December 2026):
# - Exact means equal line by line after removing trailing spaces; a closing "---" and
#   blank lines around the rule text are layout added or removed by the split script.
# Assumed by Claude (10 December 2026, about 09:05 UTC, section derived from the rulebook,
# after the Codex re-score found the first version trusted the document's own "line N"):
# - A document's file name is its identity in the record (ksor: path is identity), so the
#   name the splitter gives a section is the right key to derive which section a document holds.
# - The splitter's functions are the single definition of a section; importing them, rather than
#   copying the heading rules here, keeps the split and the check from drifting apart. The
#   splitter's own output was shown unchanged by the move into functions.
# - The rulebook's three left-out kinds of section (source substance, source coverage, not
#   carried forward) and the table of contents have no documents, as in the split.
