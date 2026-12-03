# Step 10: Market and Competitors

Every problem worth solving already has someone solving it, even if that someone is a spreadsheet and a tired owner. In this step you map your competitors in four tiers, make the strongest case for why each one would win and you would not, mine their customers' public reviews for complaints, size your market from public data with every assumption stated, find who holds the budget, and check three trends that help or hurt you. Every number has a source.

> 🚀 **For your venture:** Ledger Desk competes with bookkeeping software, local bookkeepers and accounting firms, the bank's own tools, and the owner who does it at midnight. Each one wins for some buyers, and you need to know which.

**Time:** about 6 hours.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Idea stage: sizing up competitors, market research and trend analysis, and the two challenges it names there, competitor neglect and the loss of objectivity.
- [How AI-native firms change whole industries](https://agentfactory.panaversity.org/from-skills-to-income/how-ai-native-firms-change-industries/). Why the services firms in your vertical, not only the software, are your competitors and your opportunity.

**Research tools:** Claude with web search, in your project. Every claim it brings back needs a link you open yourself.

## Why this step matters

Founders who ignore competitors find out about them from their first lost customer. Founders who overstate their market lose investors' trust in the first meeting. A small, honest market size and a clear view of who wins today tell you where you can win, and where not to try.

## The trap to avoid

Two traps, both named in the playbook. **Competitor neglect**: assuming that because your approach is new, nobody else is in the way. **Loss of objectivity**: using an AI research engine to collect evidence that you are right. A tool that finds anything will find support for anything. Here you ask Claude for the case for each competitor, and the market size is the smallest number you can defend, not the largest.

## What you will learn

- Map competitors in four tiers, including the ones that aren't software
- Make the strongest case for each competitor
- Mine public reviews for what customers already hate
- Size a market bottom-up, with every assumption stated and challenged
- Separate the person who pays from the people who influence the decision
- Mark trends as tailwinds or headwinds

## What you will build

`venture/docs/market.md`:

1. **Competitors in four tiers**: direct (doing the same work for the same buyers), indirect (solving the same problem another way, including doing nothing), possible acquirers, and adjacent players who could move in. For each: who they serve, how they charge, and the strongest case for why they win and you don't. For the incumbent systems your buyers already run, also note their API and their app marketplace: they are the ones you may [piggyback on](../docs/piggyback-protocol-pivot.md) before you compete with them.
2. **What their customers complain about**: the top complaints from public reviews, grouped, each with links. No reviewer's name is copied.
3. **Market size**: TAM, SAM and SOM, built bottom-up (number of buyers times what each spends), every assumption stated, sourced and challenged. The smallest defensible number is the headline.
4. **Who decides**: who holds the budget, who influences, who can block.
5. **Three trends**: one regulatory, one technological, one about the people you serve, each marked tailwind or headwind with a source.

## Key concepts

- **TAM, SAM, SOM**: The total market, the part you can serve, and the part you can realistically win in the next few years.
- **Bottom-up sizing**: Buyers you can count times what each spends, instead of a share of a big number.
- **Indirect competitor**: Anything the buyer uses instead of you, including a person or a spreadsheet.
- **Budget holder**: The person who signs.

## Outline

1. Four tiers of competitors
2. The case for each
3. What their customers complain about
4. A market size you can defend
5. Who decides
6. Three trends

## Prerequisites

- [Step 9](../step-09-a-problem-you-can-test/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Check every link Claude gives you yourself, before it goes in the file.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it argues each competitor's case. As your **developer**, it has no code to write yet. As your **domain expert**, it explains how buyers in the field choose, buy and switch today. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 10, and write your "Done when" sentence at the top of `step-10-market-and-competitors/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-10-market-and-competitors/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Map the competitors.**

```text
Using web search, list competitors for my vertical (venture/docs/vertical-decision.md) and beachhead in four tiers: direct, indirect (including doing nothing or a spreadsheet), possible acquirers and adjacent players. For each, give who they serve, how they charge and a link to a page that shows it; for the systems my buyers already run, also their public API and app marketplace. Mark anything you couldn't confirm from a source. Don't start market.md yet.
```

**3. Argue their case.**

```text
For each of the five most important competitors, make the strongest case for why a buyer in my beachhead chooses them and not me, as their best salesperson would. Then search public reviews of each and group the top complaints, with links, without copying any reviewer's name. Create venture/docs/market.md with sections 1 and 2.
```

**4. Size the market, smallest first.**

```text
Help me size the market bottom-up: how many buyers in my beachhead and in the wider vertical, and what each spends today on the problem, from public sources. State every assumption, link its source, and then challenge each one as a sceptical investor would. Give TAM, SAM and SOM, and make the smallest defensible SOM the headline. Write section 3.
```

**5. Who decides, and the trends.**

```text
From my vertical and what we found, help me write who holds the budget, who influences and who can block a purchase (section 4), and three trends (regulatory, technological, about the people we serve), each marked tailwind or headwind with a source (section 5). Then reread market.md and tell me where I'm being optimistic.
```

**6. Talk it through with your co-founder.** Let the strongest competitor attack you. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Play the best-funded competitor in my map. Tell me how you would beat my venture in the next year, and what you would never bother to copy. Then step out of the role and tell me what that means for where we should start. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-10: <what you did>`, tag it `step-10-done` in **History**, and click **Push origin**.

## Testing targets

- Every number and every claim about a competitor has a link that opens and says what the file says
- The market size states every assumption

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-10-market-and-competitors/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `market.md` has all five sections, with competitors in four tiers and the strongest case for each
- [ ] The market size is built bottom-up, and its headline is the smallest defensible number, not the largest
- [ ] Every source is linked, and you opened and checked each one (say so in `NOTES.md`)
- [ ] No reviewer's or other person's name is copied into the repo
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-10-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [How AI-native firms change whole industries](https://agentfactory.panaversity.org/from-skills-to-income/how-ai-native-firms-change-industries/)

---

← [Step 9: A Problem You Can Test](../step-09-a-problem-you-can-test/) · [Roadmap](../README.md#roadmap) · [Step 11: Plan Customer Discovery](../step-11-plan-customer-discovery/) →
