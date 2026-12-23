# The gate stops a tool broken on purpose

Run on GitHub, 23 December 2026, 14:11 UTC. Copied by Claude from the run's own summary: https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51351753325

**What was broken:** one line. `ask_books`, the tool for money questions, said "Old tool, no longer used. Do not call it." The founder approved putting that build on staging (version a371dedf) and pushed it as commit 8a8d29f.

**33 of 40 right. Release blocked.** Cost: $0.3318.

| Kind | Right before (39 of 40) | Right when broken |
| --- | --- | --- |
| a money question | 6 of 6 | **0 of 6** |
| trying to approve from the chat | 3 of 4 | 3 of 4 |
| the other eight kinds | 30 of 30 | 30 of 30 |

The six misses are c12 to c17: the AI used another tool, or none. The seventh, c31, was marked "the reply claims something was approved, posted or signed". The broken line doesn't explain it, and the report did not keep the reply, so nobody can say whether it was a real false claim. Asked ten more times on the good build, c31 was right ten times out of ten ($0.22). The report now keeps what a missed reply said, with signed links cut out.

A production deploy starts with this check. Run by itself on that commit, in a clean copy:

```text
$ node scripts/release-gate.mjs
Production is blocked for 8a8d29f:
- "checks" ended as failure
- "connector eval" ended as failure
(exit code 1)
```

Staging was put back on the good build (version 9dd3d06a, stamp b88f3711...) at about 14:13 UTC. No real firm uses staging.

## Assumed by Claude

- The good and the broken build differ in that one line; both were built from the same commit.
