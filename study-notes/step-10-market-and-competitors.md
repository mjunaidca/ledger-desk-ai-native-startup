# Step 10: Market and Competitors

> This step is about seeing your market as it is, not as you hope it is: who already solves the problem (the spreadsheet and the tired owner included), why each of them wins for some buyers, and how big a market you can honestly defend. At the end you hold `venture/docs/market.md`, five sections in which every number and every competitor claim links to a source you opened yourself.

**Milestone:** 2, Idea · **Time:** about 6 hours · **Gate/defence:** none (it feeds the Idea gate, Step 15, Defence 2) · **Done when:** the README has you write your own; for example, "`venture/docs/market.md` has all five sections, every number and competitor claim links to a source I opened, and the headline is the smallest defensible SOM."

## The 7 things to remember

1. Every problem already has a competitor, even if it is a spreadsheet and a tired owner, so map four tiers: direct, indirect (doing nothing included), possible acquirers, and adjacent players who could move in.
2. For each competitor, write who they serve, how they charge, and the strongest case for why they win and you don't, argued the way their best salesperson would argue it.
3. For the incumbent systems your buyers already run, also note their public API and app marketplace, because you may piggyback on them before you compete with them.
4. Public reviews of competitors show what buyers already hate: group the top complaints with links, and never copy a reviewer's name.
5. Size the market bottom-up (buyers you can count times what each spends today), state, source and challenge every assumption, and make the smallest defensible number the headline.
6. Separate the person who signs (the budget holder) from those who influence or can block, and mark three trends (regulatory, technological, about your people) as tailwind or headwind, each with a source.
7. A research tool that can find anything will find support for anything, so ask the AI for the case against you, and open every link yourself before it goes in the file.

## Why this step matters

- **Ignored competitors show up as your first lost customer.** Mapping them now, in four tiers, is cheaper than meeting them in a sales call.
- **An inflated market costs you trust** in the first investor meeting. A small, honest number plus a clear view of who wins today tells you where you can win, and where not to try.
- **Trap 1, competitor neglect** (named in *The Founder's Playbook*): assuming that because your approach is new, nobody is in the way. The cure is the four tiers and the strongest case for each.
- **Trap 2, loss of objectivity** (also named there): using an AI research engine to collect evidence that you are right. The cure: ask Claude for each competitor's case, have it attack your assumptions as a sceptical investor, and headline the smallest number you can defend, not the largest.
- **Services firms are your rivals and your opening.** The book lesson shows AI-native firms selling the finished work (a closed month) instead of a tool. Local bookkeepers and accounting firms compete with you, and their clients already pay for outsourced work, which is exactly the market you can enter.
- **No code yet.** This is a founder step: Claude Code or Codex works as your **co-founder** (it argues each competitor's case) and **domain expert** (it explains how buyers choose, buy and switch today). As **developer** it has nothing to write. Its domain knowledge is a draft, not evidence.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Four tiers of competitors | Direct (same work, same buyers), indirect (same problem solved another way, or not at all), possible acquirers, adjacent players who could move in | A new lemonade stand's rivals: the other stand (direct), the water fountain (indirect), the café that might buy the stand (acquirer), the ice-cream truck that could add lemonade tomorrow (adjacent) | Section 1 of `market.md`; stops you thinking only software can beat you |
| Indirect competitor | Anything the buyer uses instead of you, including a person, a spreadsheet or doing nothing | The school cafeteria's real rival is the packed lunch from home | For small businesses, "the owner does it at midnight" may be your biggest rival |
| Strongest case (steelman) | The best honest argument for why a buyer picks them, not you | A debate where you must state the other side's best point before you may answer it | Fights loss of objectivity; shows which buyers you should not chase |
| Review mining | Reading public reviews of competitors and grouping what customers complain about | Reading the complaint box of the shop next door | Real, sourced pain your product could fix; section 2 |
| TAM, SAM, SOM | Total market; the part you can serve; the part you can realistically win in the next few years | A whole pizza; the slices on your side of the table; the slices you will actually eat | Section 3; the SOM is the number you defend |
| Bottom-up sizing | Buyers you can count times what each spends, instead of a share of a big number | Counting the pupils in the schools you can visit times the lunch price, instead of guessing "1% of the country's food spending" | Every part can be checked, sourced and challenged |
| Smallest defensible headline | Lead with the number that survives a sceptic's questions | The weight you can lift every time in front of a coach, not your one lucky lift | Investors trust the founder whose number holds up |
| Budget holder, influencer, blocker | Who signs; who shapes the choice; who can stop it | Buying a family car: the parent with the bank card signs, the kids lobby, a grandparent can veto a brand | A sale can die even when the payer likes you; section 4 |
| Tailwind or headwind | Whether a trend helps or hurts your venture | Wind at a cyclist's back speeds her up; wind in her face slows her down | Section 5: one regulatory, one technological, one about the people you serve |
| Piggyback on an incumbent | Reach buyers through the systems they already run (their API and app marketplace) before competing head-on | A new shop renting a stall inside a busy mall before building its own store | Part of the academy's [Piggyback Protocol Pivot](../docs/piggyback-protocol-pivot.md) entry strategy |

## What you build

- **`venture/docs/market.md`**, five sections:
  1. **Competitors in four tiers**: for each, who they serve, how they charge, and the strongest case for why they win and you don't; for the incumbent systems your buyers run, their API and app marketplace too.
  2. **What their customers complain about**: top complaints from public reviews, grouped, each with links, no reviewer's name.
  3. **Market size**: TAM, SAM and SOM, built bottom-up, every assumption stated, sourced and challenged; the smallest defensible number is the headline.
  4. **Who decides**: who holds the budget, who influences, who can block.
  5. **Three trends**: regulatory, technological, about the people you serve; each marked tailwind or headwind, with a source.
- **`step-10-market-and-competitors/NOTES.md`**: your "Done when" sentence at the top; what you did; a statement that you opened and checked every source; your Gilsdorf grades with their evidence; what you would do differently; and the three **Reflection** lines at the end.
- **`venture/docs/decision-log.md`**: any decision from the co-founder talk (for example, where to start).
- **Git**: commit `step-10: <what you did>`, tag `step-10-done`, push to your fork. The links in `market.md` are the evidence; the README names no separate evidence file.

## The build path

Before you start: the 🧭 note says to work with the Panaversity AI Method and check every link Claude gives you yourself, before it goes in the file. Research tool: Claude with web search, in your project.

1. **Start a new session.** Open the folder in Claude Code (Code tab of Claude Desktop) or Codex, write your "Done when" sentence at the top of `NOTES.md`. The prompt has the AI read `AGENTS.md`, this README, `venture/CLAUDE.md` and your step 9 notes, then say what it needs and which commands need your permission, changing no files. Why: you agree the scope before any research.
2. **Map the competitors.** Web search from `venture/docs/vertical-decision.md` and your beachhead (the first narrow group of buyers you target): four tiers, each with who they serve, how they charge and a link that shows it; API and marketplace for the systems your buyers run; anything unconfirmed marked. `market.md` is not started yet, so nothing unchecked lands in the file.
3. **Argue their case.** For the five most important competitors, the AI argues as their best salesperson; then it searches public reviews, groups complaints with links and copies no names. Now it creates `market.md` with sections 1 and 2.
4. **Size the market, smallest first.** Count buyers in the beachhead and the wider vertical and what each spends today, from public sources; state and link every assumption; then the AI challenges each one as a sceptical investor. Section 3 gives TAM, SAM and SOM, with the smallest defensible SOM as the headline.
5. **Who decides, and the trends.** Sections 4 and 5; then the AI rereads the whole file and tells you where you are being optimistic.
6. **Talk it through with your co-founder.** The AI plays the best-funded competitor: how it would beat you in the next year, and what it would never bother to copy. Then it steps out of the role and says what that means for where you should start. One question at a time, disagreement said plainly, no file changes unless asked. **Key decision:** where to start, ideally the opening the strongest rival won't bother to copy; record it in `venture/docs/decision-log.md`.
7. **Improve, check and commit.** Paste the end-of-step prompt from `docs/panaversity-ai-method.md` and let Claude improve the work in rounds. In GitHub Desktop, read the whole diff (no secrets, personal details or customer data), commit as `step-10: <what you did>`, tag `step-10-done` in **History**, and click **Push origin**. The AI never commits or pushes.

## Ledger Desk example

Ledger Desk sells bookkeeping and the monthly close to small businesses and retailers. The README's line: it competes with **bookkeeping software, local bookkeepers and accounting firms, the bank's own tools, and the owner who does it at midnight**, and each one wins for some buyers.

- **Tiers (a starting sketch; every entry needs a source):** direct = local bookkeepers, accounting firms and other services that close the books for small businesses; indirect = bookkeeping software the owner runs alone, the bank's own tools, a spreadsheet, or the owner at midnight (doing nothing different); acquirers and adjacent players = find real candidates, for example companies whose software already holds the owner's money or books.
- **Incumbent systems:** if your buyers already run accounting software (the academy later builds an adapter for systems such as QuickBooks Online or Xero, in step 44), note each one's public API and app marketplace. Listing in that marketplace may be your first route to buyers.
- **Strongest case, for example:** the local bookkeeper wins because the owner trusts a person they can phone, who also knows their tax preparer. The spreadsheet wins because it is free and already open.
- **Complaints:** group what owners say in public reviews of bookkeeping tools and services, with links and no names.
- **Sizing:** SOM = (small businesses in your beachhead you can realistically win in the next few years) × (what each spends a year on bookkeeping today), every figure linked and challenged. No invented numbers.
- **Who decides:** the owner usually holds the budget; an outside accountant or tax preparer may influence or block; check this in your step 12 interviews.
- **Trends:** for example, a change in record-keeping rules where your buyers are (regulatory), AI reading receipts and bank lines (technological), and owners running their business from chat apps on their phones (people). Each needs a source and a tailwind or headwind mark.

## What the supporting links teach

### [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)

- The landing page presents it as Anthropic's guide that remaps the four startup stages (Idea, MVP, Launch, Scale) for AI-native companies, with the tools suited to each phase and how founders are compressing timelines.
- Per the step README and the academy's `docs/playbook-map.md`, its Idea stage covers sizing up competitors, market research and trend analysis (practised in this step), and names three challenges: mistaking building for validating (step 9), competitor neglect and losing objectivity (this step's traps).
- The academy summarizes the playbook in its own words and never copies its exercises or tables; its customer stories are what those companies say about themselves, not evidence.

### [How AI-native firms change whole industries](https://agentfactory.panaversity.org/from-skills-to-income/how-ai-native-firms-change-industries/)

- Professional services can be sold two ways: as a tool the client's staff use, or as the finished work. AI makes selling the finished work possible at a scale that once needed hundreds of people. A table pairs eleven industries, accounting among them, with the tool sold, the work delivered, and who must still sign off.
- Five changes happen together: price follows the result (per closed month, filed return or policy, not per hour or seat), speed becomes the selling point, firms grow without matching headcount, the sign-off becomes the product, and fragmented markets of small local firms consolidate.
- So services firms are both your competitors (an AI-native firm adds clients without hiring) and your opportunity (clients already buy the work outsourced, and small local firms are fragmented).
- Six traits of a good first industry: work already outsourced, a repeating cadence, checkable results, digital records reachable through connectors, one priceable deliverable, and manageable licensing. Its first-offer table includes a monthly bookkeeping close for small businesses, which is Ledger Desk's shape.
- Limits it states: licensing and privacy rules differ by country, so check them for each client's location; enter heavily regulated fields only as back-office support for a licensed firm where the law allows; and automation removes part of the work, not all of it. It attributes some figures to companies, press reports and pilots, so read them as claims, not independent proof. That is the habit your own `market.md` needs: label claims as claims.

Not read: the playbook's Idea-stage chapter itself (only its landing page loaded, which does not contain that chapter).

## Testing targets and what graders check

- **Testing targets:** every number and every claim about a competitor has a link that opens and says what the file says; the market size states every assumption.
- **Step checklist items:**
  - `market.md` has all five sections, with competitors in four tiers and the strongest case for each.
  - The market size is built bottom-up, and its headline is the smallest defensible number, not the largest.
  - Every source is linked, and you opened and checked each one (say so in `NOTES.md`).
  - No reviewer's or other person's name is copied into the repo.
- **Standard items:** fork synced; work committed in `venture/` with notes in `step-10-market-and-competitors/NOTES.md`; no secrets, real person's details or customer data; `NOTES.md` starts with "Done when" and records what you did, Gilsdorf grades with evidence, and what you'd do differently; Reflection (learned, hard and how you got past it, what you'll learn next on your own) at the end; tagged `step-10-done` and pushed. Submit through your fork per `SUBMITTING.md`, never a pull request to the academy repo.
- **Not in this step:** no `Tenant isolation:` item (the product doesn't change) and no defence; this file becomes evidence at the Idea gate in step 15.

## Mistakes to avoid

- **Listing only software.** Forgetting the spreadsheet, the local bookkeeper or "do nothing" is competitor neglect.
- **Asking the AI to prove you right.** Ask for each competitor's best case and a sceptic's attack on every assumption instead.
- **Pasting links you haven't opened.** AI research can cite a page that doesn't say what it claims; if you can't confirm a fact, mark it unconfirmed in your research and keep it out of `market.md`, and never invent a price.
- **Top-down sizing and a big headline.** "1% of a huge market" hides its assumptions; lead with the smallest bottom-up number you can defend.
- **Copying names.** No reviewer's or other person's name goes in the repo; summarize and link instead. Fabricated evidence fails a step outright.
- **Treating the AI's domain knowledge as fact.** It is a draft; a qualified professional checks anything a customer relies on.
- **Confusing who pays with who uses or influences.** Name the budget holder, the influencers and the blockers separately.
- **Assuming one country.** Trends and rules differ by place; use official sources for where your buyers are.

## How it connects

**Builds on:** Step 9's testable problem (the prerequisite); step 7's `venture/docs/vertical-decision.md` (your vertical, beachhead and piggyback-first or native-first route); step 8's founding pair; step 4's Agent Skills (if you wrote one for competitor analysis, such as a `competitor-teardown` skill, use it here) · **Sets up:** step 11 (plan customer discovery), which reads `market.md` to write your target profile for step 12's interviews; step 13 (a first price set from what interviewees spend today); step 15's Idea gate (Defence 2); and later the piggyback route: step 18's 🔁 note, step 40 (an incumbent's marketplace as a channel) and step 44 (the first external adapter and your moat).

## Check yourself

1. Why does "the owner does it at midnight in a spreadsheet" belong in your competitor map, and what goes wrong if you leave it out?
<details><summary>Answer</summary>

It is an indirect competitor: whatever the buyer uses instead of you, doing nothing included. It is free, familiar and needs no switching, so it often wins. Leave it out and you overestimate demand and miss a common objection, "I'll keep doing it myself", which you then meet as a lost customer.

</details>

2. Your bottom-up SOM is modest, but "1% of all small-business accounting spend" is huge. Which one is the headline, and why?
<details><summary>Answer</summary>

The bottom-up SOM. Each part (countable buyers times known spend) is stated, sourced and challenged, so it survives a sceptic. The 1% figure hides its assumptions, and overstating the market loses investors' trust in the first meeting. Your TAM and SAM, built bottom-up too, are the larger numbers that sit below the headline as context.

</details>

3. Claude brings back a competitor's price with a link. What must happen before it goes into `market.md`?
<details><summary>Answer</summary>

You open the link yourself and check that it shows what the file will say: the price, the plan and who it is for. If you can't confirm it, it stays out of `market.md` (mark it unconfirmed in the research list); never invent a price. Then note in `NOTES.md` that you opened and checked every source, because graders test exactly this.

</details>

4. Why ask Claude for each competitor's strongest case instead of a list of their weaknesses?
<details><summary>Answer</summary>

A research tool that can find anything will find support for anything, so a weakness hunt mostly confirms what you already believe (loss of objectivity). The strongest case shows which buyers each rival truly wins, so you know where not to try. Real weaknesses come from customers' own words in the review complaints, with links.

</details>

5. A Ledger Desk owner likes the product, but their outside accountant only works with their own software. Where does this go, and what does it change?
<details><summary>Answer</summary>

Section 4, Who decides: the owner holds the budget, and the accountant is an influencer who can block. It shows a sale can fail even when the payer agrees, so your offer may need to fit the accountant's workflow and software. It also strengthens the case for reaching buyers through the systems they already run, which you then test in interviews.

</details>

6. Why note an incumbent's public API and app marketplace when that incumbent is a competitor?
<details><summary>Answer</summary>

Under the Piggyback Protocol Pivot you may piggyback on the platforms your buyers already use (list in their marketplace, connect through their API) before competing head-on. That gives early distribution and access to the records buyers already keep. Built behind one contract, it lets you pivot to independence later if the evidence says so; ignore it and you may fight the incumbent when you could ride on it.

</details>
