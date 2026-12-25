# After the fix for names a bank cuts short: the plan, written before measuring

25 December 2026. The first run lost 9% of messy lines, and kept old suggestions alive, because "LUMB" and "LUMBER" were two words to our code. The fix is in `src/learning/words.ts` and `src/learning/cut-names.sql`.

- **Fresh clients:** 200 tidy and 200 messy with new seeds (`VALUE_FRESH=1`). None was looked at while the fix was made. The kinds of supplier and of line are the same as before, so this shows that the fix works on what it was made for, not on a real bank's lines.
- **Before and after:** the code of commit `9d7e52c` and the fixed code, on these same clients. No model is called.
- **Fair to the plain ways:** after the fix, the plain rule and word counting also read a cut name as the whole one.
- One run of each, kept whatever it says.

| Mark | Pass | Unclear | Fail |
| --- | --- | --- | --- |
| Messy lines, right suggestions | at least 5 points above before | in between | no higher |
| Wrong suggestions, both sets | at most 0.5 points of all lines above before | up to 1 point | more |
| Old suggestions after a supplier's account changed | 0 | | any |
| Tidy lines, right suggestions | within 1 point of before | | lower by more |
| Lessons against word counting | the first plan's marks | | |

## Assumed by Claude

- The slip and move rules are not in this run: they wait for the founder's choice.
