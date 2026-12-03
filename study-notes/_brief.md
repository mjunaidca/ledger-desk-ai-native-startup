# Brief: study notes for one step of the AI-Native Founders Academy

Repo: /Users/mjs/Documents/code/mjunaidca/learn-ai-native-startup (the academy). The user is a learner working through it and wants notes they can study instead of re-reading everything: every key thing they should know from the step README, plus the key teachings of its supporting links ("Learn first" book lessons and official docs). Quality matters most. Hard time budget: write your file within about 4 minutes of starting; a complete file beats a perfect half-file. Other agents are writing the other steps in parallel; touch only your own output file.

## Sources (in this order)
1. `<step folder>/README.md`: read it once, fully. It is the primary source.
2. Its supporting links from "Learn first": book lessons first, then the 1–2 official docs most central to the step. At most 5 sources, about 2 minutes in total.
   - Book pages (https://agentfactory.panaversity.org/...): if your prompt names a local book clone, find the page's source file by its URL slug there (`find <clone> -path '*<last-slug>*' -name '*.md*' | head`) and read it: faster than the web. Otherwise use WebFetch (or `curl -sL <url>` if you have no WebFetch).
   - Skip any source that fails or is slow, and list it under "Not read". Never invent what a source says. Never use agentfactory1.panaversity.org.
3. Optional, only if time allows: one repo guide the README leans on heavily (for example docs/universal-ai-application.md).

## Output
Create ONLY your output file (path in your prompt). GitHub markdown, plain friendly English, explain each term the first time, dense, no filler, about 150–260 lines. Use the README's exact names for files, tools, tables and tags. Use exactly these sections, in this order:

```
# Step N: <title from README>

> <1–2 sentences: what this step is really about, and what you hold at the end>

**Milestone:** … · **Time:** … · **Gate/defence:** … (or "none") · **Done when:** <the README's "Done when" sentence, else your one line>

## The 7 things to remember
(numbered, one sentence each: the load-bearing ideas you'd regret forgetting)

## Why this step matters
(3–6 bullets, founder's view; include the README's "trap to avoid" or "why this technology": what it is, why a founder uses it, what it solves, alternatives)

## Key concepts, simply
| Concept | In plain words | Analogy | Why it matters here |
(5–10 rows; one analogy per concept, chosen so it can't mislead; a 12-year-old should follow "In plain words")

## What you build
(deliverables with exact paths: venture/…, the step's NOTES.md, evidence files, the tag)

## The build path
(numbered, condensed from "Build it with Claude Code or Codex": what each instruction does and why; name the key decision the founder makes and the "talk it through with your co-founder" topic; summarize prompts, don't paste them)

## Ledger Desk example
(how the step plays out for the default venture, from the README's 🚀 line and examples)

## What the supporting links teach
### [Source title](url)
(3–6 bullets of its teachings that matter for this step, in your own words; at most one quote, under 15 words, in quotation marks)
(repeat per source you actually read; end with "Not read: …" listing linked sources you skipped, or omit if none)

## Testing targets and what graders check
(testing targets and the step's own submission checklist items, condensed; include Tenant isolation and defence items; for gate/defence steps, the gate's parts and the possible verdicts)

## Mistakes to avoid
(4–8 bullets: the README's traps and "when Claude Code gets it wrong" items, privacy/evidence rules that apply, pitfalls from the sources)

## How it connects
**Builds on:** (earlier steps/files it uses) · **Sets up:** (what later steps take from it)

## Check yourself
(6 questions that test understanding — decisions, trade-offs, "what goes wrong if…" — not recall. After each question, exactly this shape, with the blank lines:)
<details><summary>Answer</summary>

2–4 sentence answer.

</details>
```

## Rules
- Read-only everywhere except your output file: don't edit any README, NOTES.md, venture/ or other file; no git commands.
- No real person's name or contact details in the notes.
- Keep links exactly as the README gives them.
- If a fact is uncertain, leave it out rather than guess. Don't describe the PCSF-F exam's format.
- When done, reply with ONE line: output path, line count, sources read.
