#!/usr/bin/env python3
"""Trigger test for the step 4 skills, run in the real Claude Code on the founder's machine.

Each query runs in its own fresh `claude -p` process from the repo root, with the skills
installed as they really are (.claude/skills/). It only checks whether Claude calls the
Skill tool for the expected skill, so turns are capped and no tool can write or run commands.
Usage (from the repo root): python3 step-04-agent-skills/evidence/run-trigger-test.py RUNS_PER_QUERY
Logs go to /tmp/step04-trigger/ (outside the repo); a summary is printed as Markdown.
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = int(sys.argv[1]) if len(sys.argv) > 1 else 1
LOGS = "/tmp/step04-trigger"
os.makedirs(LOGS, exist_ok=True)
queries = json.load(open(os.path.join(HERE, "trigger-queries.json")))

def run(job):
    i, r, q = job
    log = f"{LOGS}/q{i:02d}-r{r}.jsonl"
    cmd = ["claude", "-p", q["query"], "--output-format", "stream-json", "--verbose",
           "--max-turns", "3",
           "--disallowedTools", "Write,Edit,NotebookEdit,Bash,WebFetch,WebSearch"]
    with open(log, "w") as f:
        subprocess.run(cmd, stdout=f, stderr=subprocess.STDOUT, timeout=300)
    loaded = set()
    for line in open(log):
        try:
            ev = json.loads(line)
        except ValueError:
            continue
        if ev.get("type") != "assistant":
            continue
        for c in ev.get("message", {}).get("content", []):
            if c.get("type") == "tool_use" and c.get("name") == "Skill":
                loaded.add(json.dumps(c.get("input", {})))
    hit = any(q["skill"] in s for s in loaded)
    return i, hit

jobs = [(i, r, q) for i, q in enumerate(queries) for r in range(RUNS)]
hits = {}
with ThreadPoolExecutor(max_workers=4) as ex:
    for i, hit in ex.map(run, jobs):
        hits.setdefault(i, []).append(hit)

for skill in ("competitor-teardown", "business-or-personal"):
    print(f"\n### {skill}\n\n| Request (first 70 chars) | Should load | Loaded |\n|---|---|---|")
    tp = fn = fp = tn = 0
    for i, q in enumerate(queries):
        if q["skill"] != skill:
            continue
        n = sum(hits[i])
        print(f"| {q['query'][:70].replace('|','/').replace(chr(10),' ')} | {q['should_trigger']} | {n}/{RUNS} |")
        if q["should_trigger"]:
            tp += n; fn += RUNS - n
        else:
            fp += n; tn += RUNS - n
    print(f"\nShould load: loaded {tp} of {tp+fn} runs. Should not load: loaded {fp} of {fp+tn} runs.")
