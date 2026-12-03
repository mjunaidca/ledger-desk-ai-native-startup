# Step 39: Plugins and the Directories

Customers find tools for their AI apps in the apps' own directories. In this step you prepare four distinct deliverables, because they are related but not interchangeable: a versioned **plugin** (your skills, a few commands and your connector) for Claude apps that install plugins; a **Claude connector directory listing** for your remote MCP server; a **ChatGPT app submission** for the same server and its screens; and **direct installation** for customers who add your connector by its URL. You keep the paid check from step 36 on every connector call so the value stays on your server, and prepare the listing package for the Claude directory and the ChatGPT apps directory, meeting each one's rules on design, privacy and testing. Then you walk one customer company through setup, administrator approval and an update.

> 🚀 **For your venture:** an accountant searching the directory for "month-end close" finds Ledger Desk, adds it (the plugin in Claude, the app in ChatGPT, or the connector by its URL), signs in, and is asked to pay before their first close. The plugin is free to install; the work is what they pay for, on your server.

> ✨ **Your Universal AI Application:** here you distribute what you built: the connector and apps listed in the Claude and ChatGPT directories, packaged as a plugin, with your standalone AI Worker still doing the paid work on your server. See [where this fits in the architecture](../docs/universal-ai-application.md#the-architecture).

**Time:** about 10 hours, plus the directories' review time.

## Learn first

- [16.5 What a plugin bundles](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/what-a-plugin-bundles/), [16.6 Shipping a version](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/shipping-a-version/) and [16.7 One skill, three bundles](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/one-skill-three-bundles/). What goes in a plugin, and how to version it.
- [17.9 How do you charge for a connector?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/charging-for-a-connector/).
- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/), with its pages [Two ways customers use your product](https://agentfactory.panaversity.org/from-skills-to-income/two-ways-customers-use-your-product/), [Why the value stays on your server](https://agentfactory.panaversity.org/from-skills-to-income/why-the-value-stays-on-your-server/) and [How it works on Claude and on OpenAI](https://agentfactory.panaversity.org/from-skills-to-income/how-it-works-on-claude-and-openai/). The four things you can build and sell, and why a plugin is a free door to paid work.

**Official docs:**

- [Claude Code plugins](https://code.claude.com/docs/en/plugins). The plugin format: skills, commands, agents and MCP servers in one package.
- [Anthropic: connectors directory](https://support.claude.com/en/articles/11596036-anthropic-connectors-directory-faq) and the submission guide it links. How a connector is listed in Claude, and what Anthropic reviews.
- [OpenAI: Apps SDK, submitting your app](https://developers.openai.com/apps-sdk/deploy/submission). How an app is listed in ChatGPT, and OpenAI's rules.

Directory rules change often. Read the current submission guide of each directory before you prepare your package, and record the date you read it.

## Why this step matters

A directory listing is a channel: customers who already use Claude or ChatGPT find you while looking for the work you do. A plugin makes installing your product one step instead of five. But neither may give away what you sell: the paid check stays on your server, so the plugin is a free door to work customers pay for.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/diagram-distribution-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="../assets/diagram-distribution-light.png">
  <img src="../assets/diagram-distribution-light.png" alt="One product core with the paid check on the server reaches customers through four different deliverables: a plugin, a Claude connector directory listing, a ChatGPT app submission and direct installation by URL. Each has its own rules and review. Free door, paid work." width="100%">
</picture>

## Why this technology for a startup: plugins and directories

- **What it is.** A plugin bundles skills, commands, agents and MCP connectors into one versioned package a customer installs. A directory is an AI app's catalogue of reviewed connectors and apps.
- **Why a founder uses it.** One install gives a customer your whole product; a listing puts you where buyers look.
- **What it solves.** Setup that takes a customer an afternoon; being invisible to buyers who search inside their AI app.
- **Alternatives.** Sending setup instructions by email (works for five customers, not fifty), or no listing (you rely on your own channels only).

## What you will learn

- Package skills, commands and a connector as a versioned plugin
- Keep the paid value on your server
- Prepare a listing package that meets each directory's rules on design, privacy and testing
- Take a customer through setup, administrator approval and an update

## What you will build

- `venture/plugin/`: a plugin with your shared skill, two or three commands for your customers' common requests (for Ledger Desk, `/close-status` and `/open-questions`), and your connector, with a version number and a changelog.
- The paid check from step 36 on every connector call, unchanged: the plugin itself carries no paid content.
- **Four host-specific deliverables**, listed in `venture/docs/distribution.md`: what each one ships (the plugin; the connector listing; the ChatGPT app submission; direct installation by URL), which customers it reaches, its own rules and review, and what it does not include. Never assume one package serves every host.
- `venture/docs/listing/`: for each directory, the listing text, screenshots, the privacy and data-use statements (from your step 32 documents), the test account and test steps the reviewers will use (a made-up company, never a customer's), and a checklist of that directory's current rules, with the date you read them.
- `venture/docs/customer-setup.md`: how one customer company installs your product on its host (the plugin, the ChatGPT app or the connector by URL), how its administrator approves it for their organization, and how an update reaches them; walked through with one pilot customer or a made-up company.

**If your customers use neither Claude nor ChatGPT**, you still build and test the plugin, and you may skip the directory submission, with the reason in `NOTES.md`.

## Key concepts

- **Plugin**: A versioned package of skills, commands, agents and connectors.
- **Directory**: An AI app's catalogue of reviewed connectors and apps.
- **Listing package**: Everything a directory's reviewers need: text, screenshots, privacy statements, a test account and test steps.
- **Free door, paid work**: The plugin is free to install; the work behind it is paid for on your server.

## Outline

1. What a plugin bundles
2. Your plugin, versioned
3. The value stays on your server
4. Each directory's rules
5. The listing package
6. One customer: setup, approval, update

## Prerequisites

- [Step 38](../step-38-skills-over-mcp/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Submitting to a directory is outward-facing: you do it yourself, after review.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what a stranger needs to trust your listing. As your **developer**, it builds the plugin and the listing packages. As your **domain expert**, it writes listing examples in the words people in the field use. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 39, and write your "Done when" sentence at the top of `step-39-plugins-and-the-directories/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-39-plugins-and-the-directories/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Build the plugin.**

```text
Read the Claude Code plugins docs and book lessons 16.5 to 16.7. Package venture/plugin/ with my shared skill, two or three commands for my customers' most common requests, and my production connector, with a version number and a CHANGELOG. Make sure it carries no paid content: every paid action goes through the connector and its server-side paid check. Show me how to install it locally and test each command against staging with a made-up company.
```

**3. Check the paid path.**

```text
Write a test that installing the plugin and calling every command and tool as an unpaid made-up company does no paid work and returns the payment link, and that the same calls as a paid company work. Check that nothing in the plugin's files would let someone do the paid work without the connector.
```

**4. Prepare the listing packages.** Read each directory's current submission guide yourself first.

```text
Here are the current submission rules I read today for the Claude directory and the ChatGPT apps directory: [paste the key rules]. For each, draft venture/docs/listing/<directory>/: the listing text, the list of screenshots to take, privacy and data-use statements from venture/docs/security/, a test account for a made-up company with test steps, and a checklist of every rule with where my product meets it. Mark any rule I don't meet yet.
```

**5. One customer, end to end.**

```text
Draft venture/docs/customer-setup.md: how a customer company installs the plugin, how its administrator approves it for the organization, how its people connect, and how an update reaches them. I'll walk through it with one customer or a made-up company and tell you where it broke.
```

Submit to each directory yourself, if your customers use it. Record the submission dates and the outcome in `NOTES.md`.

**6. Talk it through with your co-founder.** Read your listing as a stranger. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Read our directory listing as a sceptical customer comparing three similar plugins. Tell me why you would skip ours, and the one change to the listing or the first-run experience that would make you try it. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-39: <what you did>`, tag it `step-39-done` in **History**, and click **Push origin**.

## Testing targets

- The plugin installs and its commands work against staging
- An unpaid company gets no paid work through any part of the plugin

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-39-plugins-and-the-directories/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `venture/docs/distribution.md` separates the four deliverables (plugin, Claude connector listing, ChatGPT app submission, direct installation by URL), each with its host's rules
- [ ] `venture/plugin/` packages your skills, commands and connector, with a version and a changelog
- [ ] The paid check stays on your server, with a test that an unpaid company gets no paid work
- [ ] A listing package for each directory, with its rules checked and dated
- [ ] `customer-setup.md` walked through with one customer or a made-up company
- [ ] Submitted to the directories your customers use, with dates in `NOTES.md`; or, if your customers use neither Claude nor ChatGPT, the plugin built and tested and the reason for skipping the submission in `NOTES.md`
- [ ] Tenant isolation: the reviewers' test account is a made-up company, and it can't see any real customer's data
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-39-done` and pushed

## References

- [Claude Code plugins](https://code.claude.com/docs/en/plugins)
- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/)
- [16.5 What a plugin bundles](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/what-a-plugin-bundles/)

---

← [Step 38: Skills over MCP](../step-38-skills-over-mcp/) · [Roadmap](../README.md#roadmap) · [Step 40: A Repeatable Channel](../step-40-a-repeatable-channel/) →
