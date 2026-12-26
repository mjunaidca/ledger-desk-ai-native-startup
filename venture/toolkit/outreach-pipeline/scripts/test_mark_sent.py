#!/usr/bin/env python3
"""Tests for mark_sent.py: a row that may have been sent waits until sent mail has been checked (step 12).

Written on 26 December 2026 with Claude, my developer, before the change they test.
Run from this folder:

    python3 -B -m unittest test_mark_sent -v

Synthetic tracker rows only: IDs and allowed values, no firm and no person. The fault they
guard against: a send ends without a clear "Message sent", the row is put back to `listed`,
and the next run writes to the same firm a second time although the first message had left.
"""
import datetime as dt
import os
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.environ.get("MARK_SENT_SCRIPT", os.path.join(HERE, "mark_sent.py"))
HEADER = ("interview_id,profile,trade,state,role,size_band,multi_site,offshore,trades_clients_band,channel,"
          "variant,status,first_sent_date,follow_ups,booked_date,consent_notes,consent_recording,held_date,touches")
LISTED = "H-001,hvac_owner,hvac,FL,owner,unknown,unknown,n_a,n_a,web_form,plain,listed,,0,,,,,0"
OTHER = "H-002,hvac_owner,hvac,AZ,owner,unknown,unknown,n_a,n_a,web_form,plain,listed,,0,,,,,0"
NOW = dt.datetime.now(dt.timezone.utc)
TODAY = NOW.date().isoformat()


def at(delta):
    return (NOW + delta).strftime("%Y-%m-%dT%H:%MZ")


CHECKED = at(dt.timedelta(0))


class Case(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.path = os.path.join(self.dir.name, "tracker.csv")
        self.start = "\n".join([HEADER, LISTED, OTHER]) + "\n"
        with open(self.path, "w", encoding="utf-8") as f:
            f.write(self.start)

    def tearDown(self):
        self.dir.cleanup()

    def run_it(self, *args):
        return subprocess.run([sys.executable, "-I", SCRIPT, self.path, *args], capture_output=True, text=True)

    def text(self):
        with open(self.path, encoding="utf-8") as f:
            return f.read()

    def mark(self):
        self.assertEqual(self.run_it("sent", TODAY, "H-001").returncode, 0)
        return self.text()

    def refused(self, *args):
        before = self.text()
        r = self.run_it(*args)
        self.assertNotEqual(r.returncode, 0, "it was accepted: " + r.stdout)
        self.assertEqual(self.text(), before, "the tracker changed although the command was refused")
        return r.stdout


class AnUnclearSendWaits(Case):
    def test_a_row_cannot_go_back_before_sent_mail_was_checked(self):
        self.mark()
        self.assertIn("sent mail", self.refused("revert", "web_form", "plain", "H-001"))

    def test_a_waiting_row_cannot_be_sent_a_second_time(self):
        self.mark()
        self.refused("sent", TODAY, "H-001")

    def test_a_message_found_in_sent_mail_keeps_its_row(self):
        self.mark()
        self.assertIn("stays", self.refused("revert", "--sent-mail", "found", CHECKED, "web_form", "plain", "H-001"))

    def test_an_unclear_check_keeps_the_row_waiting(self):
        self.mark()
        self.refused("revert", "--sent-mail", "unclear", CHECKED, "web_form", "plain", "H-001")

    def test_a_check_dated_before_the_send_does_not_count(self):
        self.mark()
        self.refused("revert", "--sent-mail", "not_found", at(-dt.timedelta(days=3)), "web_form", "plain", "H-001")

    def test_a_check_in_the_future_does_not_count(self):
        self.mark()
        self.refused("revert", "--sent-mail", "not_found", at(dt.timedelta(days=1)), "web_form", "plain", "H-001")

    def test_a_check_with_no_clock_time_does_not_count(self):
        self.mark()
        self.refused("revert", "--sent-mail", "not_found", TODAY, "web_form", "plain", "H-001")


class AfterTheCheck(Case):
    def test_a_message_that_never_left_puts_the_row_back_exactly(self):
        self.mark()
        r = self.run_it("revert", "--sent-mail", "not_found", CHECKED, "web_form", "plain", "H-001")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertEqual(self.text(), self.start)
        self.assertIn(f"sent mail checked {CHECKED}: not_found", r.stdout)

    def test_a_bounced_message_puts_the_row_back(self):
        self.mark()
        r = self.run_it("revert", "--sent-mail", "bounced", CHECKED, "web_form", "plain", "H-001")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertEqual(self.text(), self.start)


if __name__ == "__main__":
    unittest.main()

# Assumed by Claude (26 December 2026):
# - The tracker check beside the script runs too when Node is there; the rows here pass it.
