#!/usr/bin/env python3
"""Tests for morning_report.py and warm-introduction rows (step 12).

Written on 11 December 2026 with Claude, my developer, before the change they test.
Run from this folder:

    python3 -B -m unittest test_morning_report -v

Synthetic tracker rows only: IDs and allowed values, no firm and no person. A warm
introduction (channel warm_intro, allowed by the tracker check since 11 December 2026)
is a talk that came through someone I know, not from the outreach lists. By the
tracker's rules it has no first-message date. So the report must not call it an error,
must not count it as outreach or toward the kill rule, and must still count its talk
when it compares held rows with interview files.
"""
import os
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.environ.get("MORNING_REPORT_SCRIPT", os.path.join(HERE, "morning_report.py"))
COLUMNS = ("interview_id,profile,trade,state,role,size_band,multi_site,offshore,trades_clients_band,channel,"
           "variant,status,first_sent_date,follow_ups,booked_date,consent_notes,consent_recording,held_date,touches").split(",")
COLD = dict(interview_id="H-001", profile="hvac_owner", trade="hvac", state="FL", role="owner", size_band="5-9",
            multi_site="no", offshore="n_a", trades_clients_band="n_a", channel="email", variant="guide",
            status="sent", first_sent_date="2026-12-08", follow_ups="0", booked_date="", consent_notes="",
            consent_recording="", held_date="", touches="1")
# Shaped like INT-01 to INT-03: a local accounting firm, its day not remembered.
WARM = dict(COLD, interview_id="L-001", profile="local_firm", trade="accounting", state="PK", role="unknown",
            size_band="unknown", multi_site="unknown", channel="warm_intro", variant="n_a", status="held",
            first_sent_date="", consent_notes="yes")
# Shaped like INT-05: the manager of a US construction and remodeling company.
BUILDER = dict(WARM, interview_id="C-001", profile="construction_firm", trade="construction_and_remodeling",
               state="US_unknown", role="manager", size_band="unknown")


def report(rows, ints=None, today="2026-12-11"):
    with tempfile.TemporaryDirectory() as d:
        path = os.path.join(d, "tracker.csv")
        with open(path, "w", encoding="utf-8") as f:
            f.write(",".join(COLUMNS) + "\n" + "\n".join(",".join(r[c] for c in COLUMNS) for r in rows) + "\n")
        args = [sys.executable, "-I", SCRIPT, path, today] + ([str(ints)] if ints is not None else [])
        run = subprocess.run(args, capture_output=True, text=True)
        if run.returncode != 0:
            raise AssertionError("the report crashed: " + run.stderr)
        return run.stdout


class WarmIntroductions(unittest.TestCase):
    def test_a_warm_introduction_is_not_reported_as_an_error(self):
        self.assertNotIn("ERROR", report([COLD, WARM, BUILDER]))

    def test_warm_introductions_are_shown_on_their_own_line(self):
        self.assertIn("Warm introductions, left out of the counts above: 2 (2 held)", report([COLD, WARM, BUILDER]))

    def test_the_held_rows_matched_with_interview_files_include_warm_introductions(self):
        self.assertNotIn("interview files", report([COLD, WARM, BUILDER], ints=2))
        self.assertIn("FLAG: 2 held rows but 3 interview files", report([COLD, WARM, BUILDER], ints=3))


# Shaped like INT-06 to INT-08: how the founder met the person was never recorded (added 26 December 2026).
UNRECORDED = dict(WARM, interview_id="L-005", channel="unknown")


class HowWeMetNotRecorded(unittest.TestCase):
    def test_it_has_its_own_line_and_is_neither_an_error_nor_a_warm_introduction(self):
        out = report([COLD, WARM, UNRECORDED], ints=2)
        self.assertNotIn("ERROR", out)
        self.assertNotIn("interview files", out)
        self.assertIn("Warm introductions, left out of the counts above: 1 (1 held)", out)
        self.assertIn("How we met not recorded, left out of the counts above: 1 (1 held)", out)


class GuardsThatStay(unittest.TestCase):
    def test_a_warm_introduction_to_an_hvac_owner_is_not_counted_as_outreach_or_toward_the_kill_rule(self):
        warm_owner = dict(COLD, interview_id="H-002", channel="warm_intro", variant="n_a", status="held",
                          first_sent_date="", consent_notes="yes", held_date="2026-12-10")
        out = report([COLD, warm_owner])
        self.assertIn("First messages sent: 1 of 200", out)
        self.assertIn("counted toward the kill rule: 0", out)

    def test_a_cold_row_past_listed_with_no_first_sent_date_is_still_an_error(self):
        broken = dict(COLD, status="held", first_sent_date="", consent_notes="yes", held_date="2026-12-10")
        self.assertIn("ERROR: H-001: status held but no first_sent_date (left out of every count)", report([broken]))

    def test_no_warm_line_when_there_are_none(self):
        self.assertNotIn("Warm introductions", report([COLD]))


if __name__ == "__main__":
    unittest.main()
