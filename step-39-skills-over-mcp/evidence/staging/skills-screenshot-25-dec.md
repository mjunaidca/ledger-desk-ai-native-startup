# Claude Code's normal window, two made-up firms, 25 December 2026, 10:35 UTC

For step 39: `step-39-skills.png` is a real screenshot, to replace the drawing `skills.png`. Left: firm A (Made-up Test Firm 29). Right: firm B (Made-up Test Firm 29B). Staging, version c3efee1f.

- Claude Code 2.1.358, one normal window for each firm, in auto mode. Each was asked the same question once, and the question never mentions a skill.
- Both windows ran live in a terminal page in a private browser, and the page was photographed. Nothing was redrawn or edited. The top was cut off: it showed only the app's version, the model and the folder.
- Each window loaded `firm-rules` by itself and gave its own firm's rule. Neither answer has the other firm's words.
- Claude opened the windows and gave the question. One made-up owner of both firms stands in for a member of each.
- Afterwards both firms' rules were taken back.

## Firm A's window
```

❯ I'm about to start on November for mock_sample_2 in Ledger Desk. There's a fuel receipt
  nobody has explained. How does our firm want that handled? Just tell me, don't change
  anything.

⏺ Skill(ledger-desk:firm-rules)
  ⎿  Loaded skill
  ⎿  Allowed by auto mode

⏺ Your firm's rule is to ask the client "Was this the blue van?" and leave the entry as a
  question until they answer. So don't code it to fuel or a vehicle on a guess, even if the
  answer seems obvious.

  This comes from the firm's own rules, approved by its owner, and it applies to every
  client, including mock_sample_2. The rule doesn't say what to do if the client says no or
  never replies. In that case I'd keep it as a question and take it to your reviewer.

  I only read the rule. I haven't opened November or looked at the receipt, and nothing has
  been changed.

✻ Crunched for 7s · done 3:35 PM

                                                                              66629 tokens
────────────────────────────────────────────────────────────────────────────────────────────
❯ show me what needs me for mock_sample_2 in November
────────────────────────────────────────────────────────────────────────────────────────────
  ⏵⏵ auto mode on (shift+tab to cycle) · ← 6 agents```

## Firm B's window
```

❯ I'm about to start on November for mock_sample_2 in Ledger Desk. There's a fuel receipt
  nobody has explained. How does our firm want that handled? Just tell me, don't change
  anything.

⏺ Skill(ledger-desk:firm-rules)
  ⎿  Loaded skill
  ⎿  Allowed by auto mode

⏺ Your firm's rule is to ask the client "Was this the red truck?" and leave the entry as a
  question until they answer.

  So for November, don't pick an account for the fuel receipt or put it up for approval on a
  guess, even if the rest of the month is ready.

  This comes from the firm's rules in Ledger Desk, which apply to every client, including
  mock_sample_2. I haven't opened the November books or looked at the receipt itself, and
  nothing has been changed.

✻ Brewed for 5s · done 3:35 PM

                                                                              66567 tokens
────────────────────────────────────────────────────────────────────────────────────────────
❯ show me what needs me for mock_sample_2 in November
────────────────────────────────────────────────────────────────────────────────────────────
  ⏵⏵ auto mode on (shift+tab to cycle) · ← 6 agents```

## What the app asked our server for (UTC)
```
10:35:08 firm B server/discover  (claude-code)
10:35:08 firm A server/discover  (claude-code)
10:35:09 firm B skills/list  (claude-code)
10:35:09 firm B resources/list  (claude-code)
10:35:09 firm B tools/list  (claude-code)
10:35:09 firm A skills/list  (claude-code)
10:35:09 firm A resources/list  (claude-code)
10:35:09 firm A tools/list  (claude-code)
10:35:10 firm B subscriptions/listen  (claude-code)
10:35:10 firm A subscriptions/listen  (claude-code)
10:35:29 firm A resources/read skill://firm-rules/SKILL.md (claude-code)
10:35:29 firm B resources/read skill://firm-rules/SKILL.md (claude-code)
10:35:40 firm B notifications/cancelled  (claude-code)
10:35:40 firm A notifications/cancelled  (claude-code)
10:35:42 firm B subscriptions/listen  (claude-code)
10:35:42 firm A subscriptions/listen  (claude-code)
```

## Assumed by Claude

- The windows used only the Ledger Desk connector, so no other connector could answer. The project folder's own instructions were loaded, as in any session there.
