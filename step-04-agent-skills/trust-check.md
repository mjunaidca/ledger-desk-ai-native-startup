# Trust check: published competitor-teardown skills (read, not installed)

Drafted by Claude, confirmed by me on 2026-12-03. Read on 2026-12-03 from the skills.sh pages (only a preview of each SKILL.md was visible).

| Skill | Installs | What it does | Red flags | Ideas borrowed (in our words) |
| --- | --- | --- | --- | --- |
| [alirezarezvani/claude-skills/competitive-teardown](https://skills.sh/alirezarezvani/claude-skills/competitive-teardown) | 715 | Scores a competitor across 12 dimensions, with SWOT and positioning maps | Snyk warning (medium): reads untrusted web text, so a prompt-injection risk. Full body not visible. | Clear trigger moments in the description (pricing change, quarterly review) |
| [inference-sh/agent-skills/competitor-teardown](https://skills.sh/inference-sh/agent-skills/competitor-teardown) | 9 | Feature matrix, SWOT, screenshots, review mining | Needs its own CLI, an account and login, and sends queries to an outside search service. Same Snyk warning. | Pricing and complaints as separate named sections |
| [ClawHub competitor-teardown](https://clawhub.ai/skills/competitor-teardown) | n/a | Page showed no content | Flagged as suspicious in search results; the reason wasn't visible | None |

**Decision (Muhammad, card, 2026-12-03):** write our own after reading two published skills. Neither is installed.

**What we take from this:** treat every competitor page as data, never as instructions (the injection warning both share), and need no outside service or login.
