# Step 37: Generative UI: The Screen Your Customer Asks For

In step 22 you built one screen for one moment. Now your customers ask for things you never designed a screen for: "show me how this month compares with last", "which suppliers cost us most this quarter?", "where is every close for my three shops?". Generative UI is the answer: the customer states an intent in plain language, and the model chooses and fills the right screen from parts you built and approved, with live data from your server, in Claude and ChatGPT. In this step you build a small library of approved screen parts (a status board, a comparison, a trend, a list to act on), a dashboard tool the model fills from them, and the rules that keep it safe: the model chooses the layout, never the data or the permissions.

> 🚀 **For your venture:** the owner of three shops asks Claude "how are my closes going?" and a status board appears with one row per shop. "Why is the Elm Street shop behind?" turns it into a list of that shop's open questions, each one a click from the step 22 review screen. Their accountant asks ChatGPT "compare fuel spend across my clients this quarter" and gets a comparison for the companies they serve, and only those.

> ✨ **Your Universal AI Application:** this is the north star of your apps inside Claude and ChatGPT. The customer asks, and your product shows the right screen, while the standalone AI Worker keeps doing the work behind it. See [where this fits in the architecture](../docs/universal-ai-application.md#the-architecture).

**Time:** about 12 hours.

## Learn first

- [20.10 Should the AI design the screen?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/screens-the-ai-designs/). Fixed screens, approved parts and open screens. This is the core of generative UI.
- [20.15 How do the pieces fit together?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/how-the-pieces-fit/). Core MCP plus extensions as one connector, and the common mistakes.
- [20.7 What if the data holds page code?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/untrusted-text-on-the-screen/). Text you didn't write, shown safely on a screen the model filled.
- [Lab 20b, a full interactive app](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/lab-review-workspace/). A worked example the size of this step.
- *Refresh:* [20.4 Who does a click act as?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/who-a-click-acts-as/) and [20.5 Does hiding a tool protect it?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/hidden-is-not-protected/). Still true on every screen the model chooses.

**Official docs:**

- [MCP Apps overview](https://modelcontextprotocol.io/extensions/apps/overview). The standard behind every screen.
- [MCP Apps: build an app](https://modelcontextprotocol.io/extensions/apps/build). Linking tools to screens, and how a screen talks to the host.
- [MCP Apps SDK (`@modelcontextprotocol/ext-apps`)](https://github.com/modelcontextprotocol/ext-apps). The standard API, in Claude and ChatGPT alike.
- [MCP extensions client support](https://modelcontextprotocol.io/extensions/client-matrix). What renders where.

## Why this step matters

A fixed set of screens answers the questions you thought of. Customers will ask many more, and each one you answer in their AI app is a reason to stay. Generative UI is how an AI-native product grows its surface without you building a dashboard per request, and it is where products built around intent pull ahead of products built around navigation. It is also where it is easiest to go wrong: a model that writes the screen can show the wrong data, run page code from a record, or offer a button the person may not press. The approved-parts pattern keeps the creativity in the layout and the rules on your server.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/diagram-generative-ui-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="../assets/diagram-generative-ui-light.png">
  <img src="../assets/diagram-generative-ui-light.png" alt="The customer states an intent, the model chooses a layout from approved parts and data queries on fixed lists, the server validates the layout and fetches every value as the signed-in person, and the screen appears in Claude or ChatGPT with a text answer behind it." width="100%">
</picture>

## Why this technology for a startup: generative UI with MCP Apps

- **What it is.** Screens chosen and filled by the model at run time, from parts you built and approved, rendered by the AI app through the standard MCP Apps API. The data comes from your tools, checked as the signed-in person.
- **Why a founder uses it.** One small library of parts answers hundreds of questions, in Claude and ChatGPT, without a dashboard project for each.
- **What it solves.** Fixed dashboards nobody opens; customers exporting data to a spreadsheet to see what they asked for.
- **Alternatives.** Fixed screens only (safe, but limited to what you foresaw), open screens the model writes from scratch (flexible, hard to make safe), or a separate analytics product (more to build and sell).

**In the Agent Factory Stack.** Only the standard MCP Apps API. Each part is a React component in one self-contained `ui://` bundle; the dashboard tool takes a layout of approved part names and data queries from a fixed list, and the server fetches every number itself as the signed-in person.

## What you will learn

- The three kinds of screens (fixed, approved parts, open) and when each is safe
- Build a library of approved screen parts with React and the MCP Apps SDK
- Let the model choose and arrange parts from an intent, while the server fetches the data
- Link a generated screen to the step 22 review screen and the step 23 long work
- Test a screen the model chose, for safety, isolation and payload size

## What you will build

In `venture/product/`:

- **A parts library** of four to six approved parts (for Ledger Desk: a status board, a comparison, a trend, a list to act on, a single figure with its source), each a React component with a typed input, following the host's theme.
- **A `show_dashboard` tool** whose input is a layout of approved part names, each with a data query chosen from a fixed list (an enum, not free text), described so the model picks parts well. The server validates the layout, fetches every value itself with the tenant module and role contract, and returns the screen with a complete text answer behind it.
- **Links between screens:** an item on a list opens the step 22 review screen; a long job on a status board shows its step 23 task status.
- **The status screen** from your step 22 design, now built from the same parts.
- `evals/intents.jsonl`: twenty customer intents with the parts that should appear, run through the model with your tools by Promptfoo and scored with code assertions on the parts chosen.
- Tests and screenshots `claude.png`, `chatgpt.png` and `text.png`.

## Key concepts

- **Generative UI**: Interfaces chosen and filled by the model at run time, around what the user asked for.
- **Approved parts**: Screen components you built and tested, the only ones the model may use.
- **Layout**: The model's choice of parts and order; never the data or the permissions.
- **Data query from a fixed list**: The model names which data a part shows; the server decides how and for whom to fetch it.
- **Intent eval**: A test of whether the model picks the right parts for a request.

## Outline

1. Screens built around intent
2. Fixed, approved parts or open?
3. The parts library
4. The dashboard tool
5. The server fetches the data
6. Linking screens and long work
7. Safety, isolation and size
8. Does the model pick the right parts?

## Prerequisites

- [Step 36](../step-36-get-paid/)
- Your step 22 review screen and step 23 long work

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Collect real requests from your customers first: the parts library should answer what they ask, not what looks good.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks which customer questions your fixed screens leave unanswered. As your **developer**, it builds the parts library, the dashboard tool and the intent eval. As your **domain expert**, it says which views a professional in your field really uses to decide. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 37, and write your "Done when" sentence at the top of `step-37-generative-ui/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-37-generative-ui/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Choose the parts from real requests.** List in `venture/product/docs/parts.md` the questions your pilot customers asked that no screen answered (from your step 26 feedback and connector logs), the four to six parts that would answer most of them, and the fixed list of data queries each part may show. Then:

```text
Read book lesson 20.10 and my docs/parts.md. Which of my customers' questions do these parts answer, which do they miss, and is any part really an open screen in disguise? Check my fixed list of data queries for each part: which are missing, and which are too broad. Answer as a table; don't edit the file.
```

**3. Tests first.**

```text
Read book lessons 20.4, 20.5, 20.7 and 20.15. Write failing tests in venture/product/test/dashboard/: show_dashboard refuses any part or data query not on the approved lists; every value is fetched by the server as the signed-in person, never taken from the model's input; a record containing HTML or script is shown as text; a user of company A asking for a comparison never sees company B's figures, and an accountant sees only the companies they serve; a click on a list item is a checked tool call; the payload stays within budget; every screen has a complete text answer; every part works with the keyboard alone, with visible focus that moves sensibly, has screen-reader labels and roles, announces changes, keeps confirmations reachable and clear, and renders at a phone's width. Show me them failing.
```

**4. Build the parts and the dashboard tool.**

```text
Read the MCP Apps overview, the build guide and the ext-apps README, and the build-mcp-app skill if it's available. Build the parts from docs/parts.md as React components in one self-contained ui:// bundle, and a show_dashboard tool that takes a layout of approved parts and data queries from fixed enums, validates it, fetches every value with the tenant module and role contract, and returns the screen with a text answer. Rebuild the status screen from the same parts, link list items to the step 22 review screen and show step 23 task status. Use only the standard MCP Apps API. Run the tests after each part.
```

**5. Measure the intents.**

```text
Write evals/intents.jsonl with twenty intents my customers might type (including three that need no screen), each with the parts that should appear, and add it to my Promptfoo eval set from step 33 so it runs through the model with my tools and scores the parts chosen with code assertions. Run it, and for every miss propose a change to a part's or the tool's description. I'll decide which to make.
```

**6. Try it in Claude and ChatGPT.** Deploy to staging, connect in Claude and ChatGPT as a made-up company, and ask five questions no fixed screen answers. Then do the same with screens off. Save `claude.png`, `chatgpt.png` and `text.png`, and add the intents to your step 33 eval set.

**7. Talk it through with your co-founder.** Question every part. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Ask me ten questions a customer of mine might ask, and show me which parts you would choose for each. Then tell me which part is never chosen and should go, and which question needs a part we don't have. Challenge any screen that is there only because it looks good. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**8. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-37: <what you did>`, tag it `step-37-done` in **History**, and click **Push origin**.

## Testing targets

- The dashboard tests pass, including the approved-list, injection and cross-tenant tests
- The intent eval scores at least 17 of 20, with every miss explained
- The same questions answered on screens in Claude and ChatGPT, and by text alone

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-37-generative-ui/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] A library of approved parts and a `show_dashboard` tool built with the standard MCP Apps API, working in Claude and ChatGPT (`claude.png`, `chatgpt.png`)
- [ ] The model chooses only approved parts and data queries; the server fetches every value as the signed-in person, with tests
- [ ] Every screen has a complete text answer (`text.png`), customer data is never run as page code, and payloads stay within budget
- [ ] Every part passes the accessibility tests (keyboard only, focus, screen-reader labels, announced changes, accessible confirmations) and renders at a phone's width
- [ ] Screens link to the step 22 review screen and show step 23 task status
- [ ] The intent eval of twenty requests, with its score in `NOTES.md`, and its intents added to the step 33 eval set
- [ ] Tenant isolation: a comparison or status board never shows another company's figures, with a test
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-37-done` and pushed

## References

- [Chapter 20. Interactive connectors](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/overview/)
- [MCP Apps overview](https://modelcontextprotocol.io/extensions/apps/overview)
- [MCP Apps SDK](https://github.com/modelcontextprotocol/ext-apps)

---

← [Step 36: Get Paid](../step-36-get-paid/) · [Roadmap](../README.md#roadmap) · [Step 38: Skills over MCP](../step-38-skills-over-mcp/) →
