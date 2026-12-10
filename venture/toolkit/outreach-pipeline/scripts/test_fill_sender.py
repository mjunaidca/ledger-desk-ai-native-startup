#!/usr/bin/env python3
"""Tests for the sender's first-name slot in the guide-page templates.

Written by Claude, 10 December 2026, before the change they test. Run from this folder:

    python3 -B -m unittest test_fill_sender -v

They use made-up firms and a made-up sender name only. The founder's own first name is
never written in this file: the templates must hold the slot, and the name is given
when a page is built.
"""
import json
import os
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = os.path.join(HERE, "..", "guide-page")
OWNER_TEMPLATES = ["template.html", "template-plumbing.html", "template-electrical.html"]
ALL_TEMPLATES = OWNER_TEMPLATES + ["template-practice.html"]
SLOT = "{{SENDER_FIRST_NAME}}"
FIRMS = [["T-001", 2, "Testville Example Air, LLC"], ["T-002", 3, "Smith & Sons Example Heating"]]


def run(*args):
    return subprocess.run([sys.executable, "-B", *args], cwd=HERE, capture_output=True, text=True)


class TemplatesHoldTheSlot(unittest.TestCase):
    def test_each_template_names_the_sender_only_through_the_slot(self):
        for t in ALL_TEMPLATES:
            text = open(os.path.join(PAGES, t), encoding="utf-8").read()
            self.assertEqual(text.count(SLOT), 1, t)
            self.assertEqual(text.count("who wrote to you"), 1, t)
            self.assertIn(f"From {SLOT}, who wrote to you.", text, t)


class FillSender(unittest.TestCase):
    TPL = "<style>@media (max-width:480px){.a{b:c}}</style><p>From {{SENDER_FIRST_NAME}}, who wrote to you.</p>"

    def fill(self, tpl, name):
        from fill_sender import fill_sender
        return fill_sender(tpl, name)

    def test_fills_the_slot_and_changes_nothing_else(self):
        self.assertEqual(self.fill(self.TPL, "Testname"), self.TPL.replace(SLOT, "Testname"))

    def test_stops_without_a_name(self):
        for bad in ("", "   ", None):
            with self.assertRaises(SystemExit, msg=repr(bad)):
                self.fill(self.TPL, bad)

    def test_stops_on_a_placeholder_given_as_the_name(self):
        for bad in ("<my first name>", "[my first name]", SLOT, "my first name", "first name", "NAME", "sender"):
            with self.assertRaises(SystemExit, msg=repr(bad)):
                self.fill(self.TPL, bad)

    def test_stops_on_markup_in_the_name(self):
        for bad in ("<b>Test</b>", "Test & Co", 'Test"name', "Test\nname"):
            with self.assertRaises(SystemExit, msg=repr(bad)):
                self.fill(self.TPL, bad)

    def test_stops_when_the_template_has_no_slot(self):
        with self.assertRaises(SystemExit):
            self.fill(self.TPL.replace(SLOT, "Somebody"), "Testname")

    def test_stops_when_the_template_has_the_slot_twice(self):
        with self.assertRaises(SystemExit):
            self.fill(self.TPL + self.TPL, "Testname")


class BuildPages(unittest.TestCase):
    def build(self, tmp, template, sender=None):
        firms = os.path.join(tmp, "firms.json")
        json.dump(FIRMS, open(firms, "w", encoding="utf-8"))
        out = os.path.join(tmp, "out")
        args = ["build_pages.py", os.path.join(PAGES, template), firms, out]
        if sender is not None:
            args.append(sender)
        return run(*args), out

    def test_every_page_carries_the_sender_name_and_no_open_slot(self):
        for t in OWNER_TEMPLATES:
            with tempfile.TemporaryDirectory() as tmp:
                r, out = self.build(tmp, t, "Testname")
                self.assertEqual(r.returncode, 0, r.stderr)
                for fid, _, _ in FIRMS:
                    page = open(os.path.join(out, fid, "index.html"), encoding="utf-8").read()
                    self.assertIn("From Testname, who wrote to you.", page, (t, fid))
                    self.assertNotIn(SLOT, page, (t, fid))
                    self.assertNotIn("SENDER_FIRST_NAME", page, (t, fid))

    def test_stops_without_the_sender_name_and_writes_no_page(self):
        with tempfile.TemporaryDirectory() as tmp:
            r, out = self.build(tmp, "template.html")
            self.assertNotEqual(r.returncode, 0)
            self.assertIn("usage: build_pages.py TEMPLATE.html FIRMS.json OUT_DIR SENDER_FIRST_NAME", r.stderr)
            self.assertFalse(os.path.exists(out))

    def test_stops_on_a_placeholder_name_and_writes_no_page(self):
        with tempfile.TemporaryDirectory() as tmp:
            r, out = self.build(tmp, "template.html", "<my first name>")
            self.assertNotEqual(r.returncode, 0)
            self.assertIn("sender's first name", r.stderr)
            self.assertFalse(os.path.exists(out))


class FillOnePage(unittest.TestCase):
    def test_fills_the_practice_page(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = os.path.join(tmp, "practice.html")
            r = run("fill_sender.py", os.path.join(PAGES, "template-practice.html"), out, "Testname")
            self.assertEqual(r.returncode, 0, r.stderr)
            page = open(out, encoding="utf-8").read()
            self.assertIn("From Testname, who wrote to you.", page)
            self.assertNotIn(SLOT, page)

    def test_never_writes_over_the_template(self):
        with tempfile.TemporaryDirectory() as tmp:
            tpl = os.path.join(tmp, "t.html")
            open(tpl, "w", encoding="utf-8").write(FillSender.TPL)
            r = run("fill_sender.py", tpl, tpl, "Testname")
            self.assertNotEqual(r.returncode, 0)
            self.assertEqual(open(tpl, encoding="utf-8").read(), FillSender.TPL)


if __name__ == "__main__":
    unittest.main()
