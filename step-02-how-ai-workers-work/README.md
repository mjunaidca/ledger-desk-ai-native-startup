# Step 2: How AI Workers Work

Your company will sell work done by an AI Worker, so you need to know what one is under the hood. In this step you build a tiny worker for your venture, by hand, in TypeScript with Claude Code or Codex: one model call, one tool, a loop that keeps going until the job is done or a cap is reached, and a trace of every call. Its test runs from a recorded model answer, so it needs no key and costs nothing. Along the way you learn the words every later step uses: model, token, tool, agent loop, MCP server and AI Worker.

> 🚀 **For your venture:** before you promise a customer that an AI Worker will do their work, see one do a small piece of it, and see exactly what it did and what it cost. For Ledger Desk: given a bank line, look up the business's categories with a tool and suggest one.

**Time:** about 5 hours.

## Learn first

- [21.1 What is an agent, in code?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/what-an-agent-is-in-code/). An agent is a loop around a model call: the model asks for a tool, your code runs it, and the result goes back.
- [21.8 The stops you add yourself](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-stops-you-add-yourself/). Why every loop needs a turn limit and a spending cap that you write.
- [17.1 MCP in one picture](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/mcp-in-one-picture/). How the Model Context Protocol lets any AI app use your tools.

**Official docs:**

- [Messages API](https://platform.claude.com/docs/en/api/messages). The one call every worker makes.
- [Tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview). How a model asks for a tool, and how you send the result back.
- [MCP introduction](https://modelcontextprotocol.io/docs/getting-started/intro). What an MCP server is.
- [Workspaces](https://platform.claude.com/docs/en/manage-claude/workspaces). Keep this academy's key in its own workspace, with a spending limit.

## Why this step matters

Founders who don't understand the machine either promise too much ("it does the books on its own") or too little. After this step you can say exactly what a worker does in one turn, where it can go wrong, what stops it, and why each call costs money. Every product decision in this academy rests on that.

## Why this technology for a startup: an agent loop

- **What it is.** A model call in a loop. Each turn, the model either answers or asks for a tool; your code runs the tool and sends back the result; the loop stops when the model is done or a cap is hit.
- **Why a founder uses it.** It is the smallest true AI Worker. Everything later (durable workers, Workflows, the platform) is this loop made reliable, safe and cheap.
- **What it solves.** Work that needs judgment over several steps, with tools for facts the model doesn't have.
- **Alternatives.** A single prompt with no tools (it can't look anything up), or a framework that hides the loop (fine later, but you should see it once by hand).

**The six words, in one picture:**

```
 you ──task──▶ ┌──────────── agent loop (your code) ────────────┐
               │  model call ──"use tool X"──▶ your tool runs    │
               │      ▲                             │            │
               │      └──────── tool result ────────┘            │
               │  stops when: done · turn cap · dollar cap       │
               └──────────────────────────────┬──────────────────┘
                                              ▼
                                   answer + trace (tokens, cost)
```

A **model** reads text and writes text, counted in **tokens** (pieces of words, which you pay for). A **tool** is a function your code runs when the model asks. The **agent loop** is the code above. An **MCP server** offers tools in a standard way, so Claude, ChatGPT and your own worker can all use them (you build one in step 21). An **AI Worker**, or Digital FTE, is an agent loop made into a dependable employee: it has a job, tools, memory, limits, a reviewer and a cost per result.

## What you will learn

- What a model call sends and receives, and what a token costs
- How a model asks for a tool, and how your code answers
- Why the loop needs a turn cap and a dollar cap that you write
- How a trace shows what ran and what it cost
- How to test a worker from a recorded answer, with no key

## What you will build

`venture/toolkit/tiny-worker/`: a TypeScript project with one tool for your venture (for Ledger Desk, `lookupCategories`, which returns a made-up business's chart of accounts), a loop that stops on the model's answer, a five-turn cap or a five-cent cap, whichever comes first, and a trace file (`trace.json`) with each call's tokens and cost. A test runs the loop from a recorded model answer and checks that the tool was called and the loop stopped for the right reason. All data is made up.

## Key concepts

- **Token**: The unit a model reads and writes in, and is billed by.
- **Tool**: A function your code runs when the model asks for it.
- **Stop reason**: Why the model's turn ended: it answered, or it wants a tool.
- **Turn and dollar caps**: Limits your code enforces, so a confused loop can't run forever or spend without end.
- **Trace**: A record of each call in a run, with its tokens, cost and time.
- **Recorded answer**: A saved model response that lets a test run with no key and no cost.

## Outline

1. A model call, and what it costs
2. One tool for your venture
3. The loop, and the caps you write
4. A trace of every call
5. A test from a recorded answer
6. Where MCP fits

## Prerequisites

- [Step 1](../step-01-your-founder-workspace/)
- An Anthropic Console account with a workspace for this academy, a monthly spending limit, and an API key

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Write your "Done when" sentence in `NOTES.md` before the first prompt.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what you want the worker to do, and why. As your **developer**, it builds the first loop, runs it and tests it with no key. As your **domain expert**, it plays a professional in your field so the worker has a realistic task. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 2, and write your "Done when" sentence at the top of `step-02-how-ai-workers-work/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-02-how-ai-workers-work/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Set the key and the limit first.** In the [Console](https://platform.claude.com/), create a workspace for this academy, set its monthly spending limit, and create a key in it.

```text
Set up venture/toolkit/tiny-worker/ as a small TypeScript project (strict mode, Node 24, Vitest for tests). Put ANTHROPIC_API_KEY in a git-ignored .env and add an .env.example with a placeholder. Check that .env is ignored before you do anything else. Explain each file you create in one line.
```

**3. Build the loop.**

```text
Read the Messages API and tool use docs. Build a tiny worker for my venture in venture/toolkit/tiny-worker/: one tool, [for Ledger Desk: lookupCategories, returning a made-up chart of accounts for a made-up bakery], and a loop that sends the task, runs the tool when the model asks, sends back the result, and stops on the model's answer, after five turns, or when the run's cost passes five cents, whichever comes first. Write each call's input tokens, output tokens, cost and time to trace.json. Keep the code short enough that I can read every line, with a comment on why each part exists. Plan first and show me the plan before writing.
```

**4. Run it once, for real.**

```text
Run the worker once on this task: [for Ledger Desk: "Suggest a category for the bank line 'METRO FLOUR SUPPLY 4,250.00 DR' and say why"]. Show me the trace: each call, whether the model asked for the tool, the stop reason, and the total cost. Then walk me through the loop line by line and ask me three questions to check I understood it.
```

**5. Test it with no key.**

```text
Save the model's answers from that run as a recorded fixture, and write tests that run the loop from the fixture with no key and no network: the tool is called once with the right input, the loop stops for the model's answer, and a fixture that keeps asking for the tool stops at the turn cap with a clear reason. Show me the tests failing first by breaking the cap, then passing.
```

**6. Talk it through with your co-founder.** Check that you can explain your own worker. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Ask me five questions, one at a time, to check that I understand the agent loop, tools, MCP servers and AI Workers well enough to tell a customer what my venture's worker will and won't do on its own. Where my answer is shaky, explain it again with my venture as the example. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-02: <what you did>`, tag it `step-02-done` in **History**, and click **Push origin**.

## Testing targets

- One real run, with its trace and cost
- The fixture tests pass with no key, including the turn-cap test

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-02-how-ai-workers-work/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `venture/toolkit/tiny-worker/` runs one tool in a loop with a turn cap and a dollar cap
- [ ] `trace.json` from one real run is committed, with no key in it
- [ ] The tests run from a recorded answer, with no key, and one proves the turn cap stops the loop
- [ ] Your Console workspace has a spending limit, and the key is only in a git-ignored `.env`
- [ ] `NOTES.md` explains the six words (model, token, tool, agent loop, MCP server, AI Worker) in your own words
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** any decision this step asked of you is in `venture/docs/decision-log.md`, with the options you weighed and who decided it, and the main one is yours
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-02-done` and pushed

## References

- [21.1 What is an agent, in code?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/what-an-agent-is-in-code/)
- [Tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [MCP introduction](https://modelcontextprotocol.io/docs/getting-started/intro)

---

← [Step 1: Your Founder Workspace](../step-01-your-founder-workspace/) · [Roadmap](../README.md#roadmap) · [Step 3: Code You Can Direct](../step-03-code-you-can-direct/) →
