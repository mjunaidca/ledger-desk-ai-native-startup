#!/usr/bin/env python3
"""Read-only check: does each worked-example document hold its own row of the expert's pack exactly?

The pack is venture/docs/rulebook/worked-examples-v1.md, pinned by its SHA-256. The row a
document must hold is DERIVED from the pack with the same code that wrote the documents
(venture/docs/rulebook/split_examples_to_ksor.py: rows, file_name, body_lines), never read
from the document. For every knowledge/rules/ex-*.md document (or only the files named on
the command line) it checks that:
  * its file name is the name of exactly one row of the pack;
  * its text (between the frontmatter and the Source line) is exactly that row's Rule,
    Event, Entry and Check lines, with the link to the rule's own lr- document beside it;
  * its Source line names that example's number and its line in the pack;
  * its frontmatter cites the pack by its SHA-256.
When every document is checked (no file names given), it also checks that every row has
its document. Trailing spaces at line ends are ignored. It never changes any file.

Usage (from venture/ksor):
  python3 system/tests/examples-match.py                 # check every ex-*.md
  python3 system/tests/examples-match.py FILE [FILE...]  # check only these
  python3 system/tests/examples-match.py --break         # prove the check can fail
--break copies the rules and the pack to a temporary folder, changes one amount in the
Entry line of one example document of the copy, and runs the same check on the copy.
It must report a failure. The real record is never touched.
Exit 0 when every document matches (or, with --break, when the change is caught).

Drafted by Claude on 10 December 2026; not yet reviewed by the founder.
"""
import hashlib
import importlib.util
import os
import re
import shutil
import sys
import tempfile

SHA = "822e70c2ce404b57be6cc4f1a6867256c7d3b592bcacd6942b52b26e2cb072d8"
HERE = os.path.dirname(os.path.abspath(__file__))
KSOR_ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
SPLITTER = os.path.normpath(os.path.join(KSOR_ROOT, "..", "docs", "rulebook", "split_examples_to_ksor.py"))


def load_splitter():
    sys.dont_write_bytecode = True  # leave no __pycache__ beside the splitter
    spec = importlib.util.spec_from_file_location("split_examples_to_ksor", SPLITTER)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)  # the splitter only runs its main() as a script
    return mod


def pack_path(root):
    return os.path.normpath(os.path.join(root, "..", "docs", "rulebook", "worked-examples-v1.md"))


def norm(lines):
    out = [l.rstrip() for l in lines]
    while out and out[-1] == "":
        out.pop()
    while out and out[0] == "":
        out.pop(0)
    return out


def check_doc(path, by_name, sp):
    name = os.path.basename(path)
    r = by_name.get(name)
    if r is None:
        return "%s: no row of the pack has this file name, so the document's example cannot be derived" % name
    lines = open(path, encoding="utf-8").read().split("\n")
    if not lines or lines[0] != "---":
        return "%s: no frontmatter at the top" % name
    try:
        end = lines.index("---", 1)
    except ValueError:
        return "%s: frontmatter is not closed" % name
    if not any(("example %d (SHA-256 %s)" % (r["n"], SHA)) in l for l in lines[1:end]):
        return "%s: the frontmatter does not cite example %d of the pack with SHA-256 %s" % (name, r["n"], SHA)
    rest = lines[end + 1:]
    src_at = [i for i, l in enumerate(rest) if l.startswith(sp.SOURCE_PREFIX)]
    if len(src_at) != 1:
        return "%s: expected exactly one Source line, found %d" % (name, len(src_at))
    want_src = "%s %d, line %d," % (sp.SOURCE_PREFIX, r["n"], r["line"])
    if not rest[src_at[0]].startswith(want_src):
        return "%s: the Source line does not say example %d, line %d" % (name, r["n"], r["line"])
    body = norm(rest[:src_at[0]])
    if not body or body[-1] != "---":
        return "%s: the separator line before the Source line is missing" % name
    body = norm(body[:-1])
    lr = sp.rule_doc(r, os.path.dirname(path))
    if lr is None:
        return "%s: there is not exactly one lr- document for rule %s beside it" % (name, r["rule_id"])
    want = norm(sp.body_lines(r, lr))
    for k in range(max(len(body), len(want))):
        a = body[k] if k < len(body) else None
        b = want[k] if k < len(want) else None
        if a != b:
            return "%s: text line %d differs from example %d of the pack (document: %r; pack: %r)" % (
                name, k + 1, r["n"], (a or "")[:90], (b or "")[:90])
    return None


def run(root, files):
    sp = load_splitter()
    pp = pack_path(root)
    failures = []
    if not os.path.isfile(pp):
        print("FAIL  pack file not found: %s" % os.path.relpath(pp, root))
        return 1
    raw = open(pp, "rb").read()
    have = hashlib.sha256(raw).hexdigest()
    if have != SHA:
        failures.append("pack SHA-256 is %s, expected %s" % (have, SHA))
    rows = sp.rows(raw.decode("utf-8").split("\n"))
    by_name = {}
    for r in rows:
        n = sp.file_name(r)
        if n in by_name:
            failures.append("examples %d and %d give the same file name %s" % (by_name[n]["n"], r["n"], n))
        by_name[n] = r
    every = not files
    if every:
        d = os.path.join(root, "knowledge", "rules")
        files = sorted(os.path.join(d, f) for f in os.listdir(d) if f.startswith("ex-") and f.endswith(".md"))
    ok = 0
    for f in files:
        msg = check_doc(f, by_name, sp)
        if msg:
            failures.append(msg)
        else:
            ok += 1
    if every:
        have_names = {os.path.basename(f) for f in files}
        for n, r in by_name.items():
            if n not in have_names:
                failures.append("example %d (%s) has no document %s" % (r["n"], r["rule_id"], n))
    for msg in failures:
        print("FAIL  " + msg)
    print("%d of %d example documents hold their own row of the pack exactly (%d rows); pack SHA-256 %s" % (
        ok, len(files), len(rows), "matches" if have == SHA else "DOES NOT MATCH"))
    return 1 if failures else 0


def break_test():
    tmp = tempfile.mkdtemp()
    try:
        root = os.path.join(tmp, "ksor")
        shutil.copytree(os.path.join(KSOR_ROOT, "knowledge", "rules"), os.path.join(root, "knowledge", "rules"))
        os.makedirs(os.path.dirname(pack_path(root)))
        shutil.copy(pack_path(KSOR_ROOT), pack_path(root))
        d = os.path.join(root, "knowledge", "rules")
        for f in sorted(os.listdir(d)):
            if not f.startswith("ex-"):
                continue
            p = os.path.join(d, f)
            text = open(p, encoding="utf-8").read()
            new = re.sub(r"^(Entry: .*?)(\d)(\.\d\d)", lambda m: m.group(1) + str((int(m.group(2)) + 1) % 10) + m.group(3),
                         text, count=1, flags=re.M)
            if new != text:
                open(p, "w", encoding="utf-8").write(new)
                print("BREAK  in a temporary copy, changed one amount in the Entry line of %s" % f)
                if run(root, []) == 1:
                    print("BREAK TEST PASSED: the checker reported the changed amount, as it should.")
                    return 0
                print("BREAK TEST FAILED: the checker did not notice the changed amount.")
                return 1
        print("BREAK TEST FAILED: found no example document with an amount to change.")
        return 1
    finally:
        shutil.rmtree(tmp)


if __name__ == "__main__":
    args = sys.argv[1:]
    if args == ["--break"]:
        sys.exit(break_test())
    sys.exit(run(KSOR_ROOT, [os.path.abspath(a) for a in args]))

# Assumed by Claude (10 December 2026):
# - A document's file name is its identity in the record, so the name the splitter gives a row is the key that
#   says which example a document must hold, as in rulebook-match.py.
# - The pack's SHA-256 above is the file as written on 10 December 2026 at about 09:06 UTC from the text the
#   coordinator gave, which the founder reports the expert approved; this check proves the documents equal that
#   file, not who approved it.
