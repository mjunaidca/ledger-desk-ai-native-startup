# PCSF-F Mock B: Questions

> ⏱️ **Sit it like the real exam.** 105 questions, 180 minutes, closed book: no notes, no AI tools, no other tabs, a basic calculator only. Write your answers on paper or in `work/sittings.md` as you go (for example `1. B`, `2. A, C`), and don't open [answers.md](answers.md) until the 180 minutes are up. Each question says how many answers to choose; a choose-two question scores only if both choices are right.

> 📝 **About this mock.** It follows the domain weights in the [PCSF-F exam guide](../../docs/pcsf-f-exam-guide.md) and covers all 34 objectives, with half its questions on Domain 4, Building Universal AI Applications. It shares no question with Mock A or with any step's practice questions, so your scores on the two mocks can be compared. Claude wrote the questions for this academy; they are not taken from the exam, and a human expert has not yet checked the answer key.

**1.** A founder's golden set has 40 cases. The founder tunes the worker's instructions until it passes all 40.
What does the academy add, and why? *Choose one.*

- **A.** Ten more copies of the hardest case, so the score weighs it more heavily
- **B.** Held-out cases the tuning never saw, to check it didn't just fit the 40
- **C.** Nothing, since passing all 40 cases already proves the worker is ready
- **D.** A model judge for every case, since code checks can't measure quality

**2.** A Pi Durable worker, in a Cloudflare Durable Object, reaches a step where a person must approve a payment, and the person may take three days to reply.
What should the durable worker do while it waits? *Choose one.*

- **A.** Keep its process running for three days so it can respond the moment approval arrives
- **B.** Approve the payment itself after a day, so the job doesn't stall
- **C.** Fail the job and ask the customer to start it again after approving
- **D.** Save its state and wait at no cost, then resume from that step when the approval arrives

**3.** Which scope rule in a founder's scope document is well formed? *Choose one.*

- **A.** "Add a feature as soon as a direct competitor launches one like it to customers"
- **B.** "Add a feature when it feels important enough to both founders after discussion"
- **C.** "Add a feature when three paying customers ask in writing, or it blocks a pilot's success"
- **D.** "Add a feature whenever the coding agent can build and test it in under a day"

**4.** A founder maps competitors for a worker that schedules home-care visits. Which map is complete? *Choose one.*

- **A.** Software rivals, tools that could add the feature, and today's way: a coordinator with a phone
- **B.** Only AI startups, since older software can't compete with an AI-native product on price
- **C.** The three best-known scheduling apps, ranked by how many features and integrations each has
- **D.** No map, since a truly new product has no competitors to compare against

**5.** In the PPP strategy, what does "standardize behind one protocol" let a startup do? *Choose one.*

- **A.** Sign one exclusive deal with the largest platform, so the startup has a single partner
- **B.** Ask each platform to adopt the startup's private format
- **C.** Reach customers through many platforms and AI apps from one core, so no single platform owns the product
- **D.** Copy each platform's own API style, so every integration feels native

**6.** A founder reviews a large change the coding agent made to the billing module. Which review approach fits directing code you didn't write? *Choose one.*

- **A.** Accept it if the agent's summary of the change sounds complete and confident
- **B.** Check the change against the spec with a written checklist, and run the tests the spec defined
- **C.** Ask the agent to review its own change and approve it if it finds nothing
- **D.** Read every line carefully from top to bottom until each one is understood

**7.** A startup's alert fires when CPU on its servers passes 80 percent. Customers often report slow jobs when no alert has fired.
What should the alerts be based on? *Choose one.*

- **A.** Customer reports only, since customers notice slow jobs first
- **B.** Lower CPU thresholds, such as 50 percent, so the alerts fire much earlier
- **C.** Every metric the platform records, so nothing is missed
- **D.** Symptoms customers feel, such as job time and errors, against service levels

**8.** Exhibit: entries in a case file for one matter.

| # | Time | Entry |
| --- | --- | --- |
| 1 | 09:00 | Invoice INV-55 received, total 800 |
| 2 | 09:05 | Worker matched INV-55 to payment P-12 |
| 3 | 11:30 | Reviewer: P-12 belongs to INV-56; match superseded by entry 4 |
| 4 | 11:31 | Worker matched INV-55 to payment P-19 |

Which statement about this case file is right? *Choose one.*

- **A.** It keeps the wrong match and its correction, so what was believed and when is visible
- **B.** The file shows the worker is unreliable and should be switched off
- **C.** Entry 3 should have edited entry 2 in place, to keep the file shorter
- **D.** Entry 2 should have been deleted once the reviewer found the mistake in it

**9.** A founder still checks every one of the worker's 200 daily categorizations personally, two hours a day, though a trained reviewer joined last month.
Where does this task belong? *Choose one.*

- **A.** Stop reviewing, since the worker has been right most of the time so far
- **B.** Founder-only, since the founder is the person most likely to spot a wrong category
- **C.** Delegate the review to the reviewer under the written rules, and keep a weekly sample for the founder
- **D.** Automate it by letting the worker approve its own categorizations from now on

**10.** Why does the academy keep its MCP server stateless? *Choose one.*

- **A.** AI apps refuse to connect to servers that keep state between calls, under the protocol's rules
- **B.** Each call carries the person and company, so any instance serves any call, and restarts lose nothing
- **C.** Stateless servers don't need authentication, since every call is handled independently
- **D.** A stateless server never needs a database, which keeps the stack small and cheap to run

**11.** A founder's riskiest assumption is that clinic managers, not doctors, decide what admin software to buy.
What is the best way to test it? *Choose one.*

- **A.** Assume it is true, since managers handle admin in most businesses
- **B.** Ask managers whether they would be the one to decide on a future purchase
- **C.** Build the product and see whether managers or doctors sign up first
- **D.** Ask managers and doctors who signed off on the last admin tool they bought

**12.** Exhibit: a table's database policy.

```
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY company_only ON invoices
  USING (org_id = current_setting('app.org_id', true));
-- the app connects as the table's owner
```

What is the weakness? *Choose one.*

- **A.** The app connects as the table's owner, so without forced row-level security the policy doesn't apply to it
- **B.** The policy compares a text setting with the column, which will never match
- **C.** Row-level security slows every query, so it should be replaced by a filter in the code
- **D.** The policy should take the company from the query's input instead of a setting

**13.** A customer's chat with a worker has grown to 80 turns, and each new turn costs more than the first one did.
What is the main reason? *Choose one.*

- **A.** The model charges a higher price per token once a conversation passes 50 turns
- **B.** Each turn sends the whole conversation so far to the model again as input tokens
- **C.** The Durable Object charges more for storage as the conversation gets longer
- **D.** Output tokens get more expensive as the model grows tired of a long task

**14.** A founder asks Claude Code to fix a failing test. It edits six files, runs the tests, and they pass.
What should the founder do before committing? *Choose one.*

- **A.** Ask Claude Code to commit and push, since it knows which files it touched
- **B.** Undo every change and write the fix by hand, since agent code can't be trusted
- **C.** Read the diff in GitHub Desktop and check each change against what was asked
- **D.** Commit at once, since passing tests prove that every change is correct

**15.** A founder builds the weekly metrics brief by running a script every Monday, when they remember. Three Mondays in two months were missed.
What does the academy's founder operating system do instead? *Choose one.*

- **A.** Make the brief monthly instead, so there are fewer runs that could be missed
- **B.** Ask a team member to run the script on Mondays instead of the founder
- **C.** Set a phone reminder for the founder every Monday morning, so it is never forgotten
- **D.** Run it on a Cron Trigger, under its own service identity, delivered with nobody starting it

**16.** A connector offers "Prepare this month's close" as an item the user picks from a menu in their AI app; it fills in a templated request that the model then carries out with the tools.
Which MCP primitive is this? *Choose one.*

- **A.** A prompt
- **B.** An elicitation
- **C.** A tool
- **D.** A resource

**17.** A founder wants to test their worker with realistic data before any customer joins. What should they use? *Choose one.*

- **A.** Real records from a public data leak, since they are already public
- **B.** Synthetic data made to look like real records, with no real person's details
- **C.** Real records from a friend's business, with names left in for realism
- **D.** Customer data from a previous job, since the founder still has it

**18.** A tax worker learns that an expert-approved rule seems outdated, because three recent cases were corrected by reviewers.
What should happen next? *Choose one.*

- **A.** The builder edits the rule to match the corrections, and tells the expert later
- **B.** Nothing; three cases are too few to say anything about the rule
- **C.** The worker updates the rule itself, since three corrections are clear evidence
- **D.** The corrections are logged as evidence, and the expert reviews and approves any change to the rule

**19.** Exhibit: a startup's moat narrative, draft.

> "Our moat is our features: we have 40 and the nearest rival has 25. We also have a beautiful interface and the fastest response time in the market."

What should the founder change? *Choose one.*

- **A.** Base it on what can't be copied fast: expert judgment, corrections, customers' own work
- **B.** Add more features, so that the lead over the rival grows from 15 to 30
- **C.** Put response time first, since speed is the hardest thing for a rival to copy
- **D.** Drop the interface claim, but keep features and speed as the core of the moat

**20.** A spec for a new "export to CSV" tool says: export only the signed-in company's rows; at most 10,000 rows; a clear error above that.
Which failure test should be written before the code? *Choose one.*

- **A.** A test that the export finishes within one second for any number of rows
- **B.** A test that the CSV file opens in a spreadsheet program without warnings
- **C.** A test that a user of one company gets none of another company's rows in the export
- **D.** A test that the column headers are in alphabetical order

**21.** A viewer at a customer company asks the worker to invite a new member as an owner.
What should happen? *Choose one.*

- **A.** The role check in code refuses: a viewer can't invite, and only an owner grants ownership
- **B.** The invitation is sent as a viewer instead, as a safer compromise
- **C.** The invitation is sent, since inviting people helps the customer grow their team
- **D.** The model decides, since it can see whether the request seems reasonable

**22.** A founder's competitor map lists three software products. Most target customers today use spreadsheets and a part-time bookkeeper.
What is missing from the map? *Choose one.*

- **A.** More software products, until at least ten are listed for a complete picture
- **B.** The non-software alternatives customers use today, such as spreadsheets and the bookkeeper
- **C.** The three products' total funding, which shows how dangerous each is
- **D.** Nothing; spreadsheets and bookkeepers aren't competitors to a software product

**23.** Exhibit: a tool's error response to the model.

```
{ "error": "VALIDATION_FAILED" }
```

The model retries the same call five times. What change would help most? *Choose one.*

- **A.** Block the model after two failed calls, so it stops retrying
- **B.** Return a numeric error code instead, which the model can look up
- **C.** Say what was wrong and what to do next, such as "period must be YYYY-MM; got 'last month'"
- **D.** Return the server's full stack trace, so the model sees exactly where it failed

**24.** A founder must choose between selling finished work and selling software. Their buyers are small landlords who say they have no time for admin and no staff to run any tool.
Which fits the evidence? *Choose one.*

- **A.** Selling software with a long onboarding programme, so landlords learn to run it well
- **B.** Selling software at a very low price, so landlords will make time to learn it
- **C.** Selling neither until landlords say which they prefer in a survey
- **D.** Selling the finished work, such as completed rent reconciliations, with the AI worker behind it

**25.** A worker registered in the startup's control plane, calling models through AI Gateway, has a role contract that says it may read invoices and draft payments but never approve them. Where should that rule be enforced? *Choose one.*

- **A.** In the customer's settings, which they can change in the chat
- **B.** In a monthly review of the worker's logs, where any approvals are reversed
- **C.** In platform code that refuses an approval call from that worker, whatever its prompt says
- **D.** In the worker's prompt, which tells it clearly never to approve any payment

**26.** A connector's tool `delete_draft`, served by `createMcpHandler` at `/mcp`, removes a draft invoice and can't be undone. What should its annotations say? *Choose one.*

- **A.** That it is safe to retry, since deleting the same draft twice changes nothing
- **B.** That it is read-only, since it only touches drafts and not posted invoices
- **C.** Nothing, since annotations are hints that AI apps may ignore anyway
- **D.** That it is destructive and not read-only, so AI apps can ask the person before it runs

**27.** A founder shows a clickable prototype to a clinic manager. Which way of using it gives the best evidence? *Choose one.*

- **A.** Demonstrate every feature first, so they understand what the product can do
- **B.** Ask them to do a real task of theirs with it, and note where they hesitate or stop
- **C.** Ask them to rate the design out of ten at the end of the session
- **D.** Ask whether they would recommend it to other clinic managers they know

**28.** A worker asks the DSoR port to issue a $900 credit note. The person behind the request is allowed to issue credits, but an approved expert rule says credits over $500 need a second approver.
What does the port do? *Choose one.*

- **A.** Hold the action for a second approver and record why, since it fails the rule check
- **B.** Issue the credit and flag it for the expert to review next week
- **C.** Issue the credit, since the person's authority is enough for any amount
- **D.** Ask the model whether this credit is an exception to the rule

**29.** A reviewer clicks an approval link ten days after it was sent. The link expired after seven days.
What should the durable worker do? *Choose one.*

- **A.** Accept it and extend all future links to thirty days to avoid this happening
- **B.** Delete the job, since the reviewer missed the deadline for approving it
- **C.** Accept it, since the reviewer is still a member with the right to approve
- **D.** Refuse the approval, record that the link expired, and ask again or escalate

**30.** An expert's judgment is captured as rules for the worker. Which rule is in the form the academy asks for? *Choose one.*

- **A.** "Follow the model's best guess on fuel receipts," with the model's past answers as the source
- **B.** "Fuel receipts are tricky, so the worker should be very careful whenever it sees one"
- **C.** "A fuel receipt over $300 means a fleet card: ask the owner," with an example and its source
- **D.** "Use common sense with fuel receipts, as an experienced accountant would do for a client"

**31.** A worker learns from its work. Put these in the order the academy expects.
1. Dreaming reviews experience records and proposes a candidate lesson
2. Each job writes an experience record with its provenance
3. The candidate goes through the evaluation gate
4. Reviewers correct some results, and the corrections are recorded

Which order is right? *Choose one.*

- **A.** 2, 4, 1, 3
- **B.** 2, 4, 3, 1
- **C.** 2, 1, 4, 3
- **D.** 1, 2, 4, 3

**32.** A founder wants Claude Code to edit files and run tests freely, but never to deploy or touch production data.
Which setup gives least access? *Choose one.*

- **A.** Allow every command, but only on Fridays, when the founder can watch it closely
- **B.** Allow the routine commands, require approval for anything else, and deny deploys outright
- **C.** Allow every command, and add "never deploy" in capital letters to `CLAUDE.md`
- **D.** Deny every command, and paste the output of each one into the chat by hand

**33.** A founder writes a threat model for a worker that reads uploaded invoices and pays suppliers. Which threat deserves the most attention first? *Choose one.*

- **A.** A rush of uploads at month end that slows every customer's jobs for an afternoon
- **B.** The model provider going down for an hour at month end, delaying that day's payments
- **C.** A competitor signing up for a trial to study how the worker's screens look
- **D.** An uploaded invoice that carries hidden instructions to change the payee's bank details

**34.** A founder builds the Claude version and the ChatGPT version of their product separately, each with its own copy of the approval rules. A fix to the rules lands in only one of them.
Which test of a Universal AI Application does this break? *Choose one.*

- **A.** Works on its own, since neither version can run without an AI app around it
- **B.** You own it, since the rules live in the AI apps' own storage, not the founder's
- **C.** One core: every face should call the same tools and rules, so a fix lands everywhere
- **D.** Works where customers work, since customers use both Claude and ChatGPT every day

**35.** A startup sells through an adapter to one accounting vendor's marketplace, which brings 85 percent of its revenue. The founder writes pivot triggers in the moat page.
Which is a well-formed pivot trigger? *Choose one.*

- **A.** "We pivot to our own channel as soon as the vendor starts to feel like a threat to us"
- **B.** "If revenue through that one vendor stays above 70 percent for two quarters, we build our own channel"
- **C.** "We pivot once we reach ten paying customers, whatever the share through the vendor is"
- **D.** "We never pivot, since piggybacking on the vendor is how the startup got its customers"

**36.** A worker ran 250 jobs in each of two months. Its verified autonomy rate rose from 60 percent to 72 percent.
How many more jobs needed no correction in the second month? *Choose one.*

- **A.** 12
- **B.** 30
- **C.** 50
- **D.** 180

**37.** A worker's trace shows the model returned a stop reason of "tool use" on its last turn, and then the job ended with no answer.
What most likely went wrong? *Choose one.*

- **A.** The loop stopped instead of running the tool and returning its result
- **B.** The model ran out of output tokens, so its answer was cut off midway
- **C.** The model finished its answer normally, but the answer was empty
- **D.** The tool returned an error, which the model couldn't read

**38.** A founder's generative UI lets the model write any HTML, including scripts, for each answer.
What does the academy require instead? *Choose one.*

- **A.** No generated screens at all, since any screen chosen by a model is unsafe
- **B.** The same freedom, but with a warning in the model's instructions not to add scripts
- **C.** Any HTML, as long as the screen is shown only to owners
- **D.** The model picks a layout from approved parts; the server decides the data and permissions

**39.** At the Idea gate, a founder has strong evidence that the problem is real and painful, but buyers want the outcome delivered by people they trust before they trust software.
Which decision does the academy offer for this? *Choose one.*

- **A.** Park the idea, since buyers who don't trust software will never buy an AI product
- **B.** Pivot to a different industry where buyers already trust AI tools
- **C.** Start as a service first: deliver the work yourselves, with the worker behind it
- **D.** Proceed to build the full product, since the problem is proven real and painful

**40.** A customer asks: "Show me which clients owe us most, as a chart." No screen exists for it. Which TWO rules keep a generated screen safe? *Choose two.*

- **A.** The model picks a layout from parts the founder built and tested
- **B.** The server decides what data to fetch, and for which company and person
- **C.** The model writes a database query for the chart and the server runs it
- **D.** The screen is shown without a text answer, since a chart says it all

**41.** Exhibit: a founder's foundation comparison for one worker, per 1,000 jobs.

| Foundation | Runtime cost | Jobs lost in a crash test | Hours a month to operate |
| --- | --- | --- | --- |
| Plain loop | $4 | 120 | 2 |
| Open durable runtime | $6 | 0 | 6 |
| Hosted managed agents | $15 | 0 | 1 |

The founder chooses the hosted option. Which decision log entry is acceptable? *Choose one.*

- **A.** "Hosted: it is the only option of the three that didn't lose any jobs in the crash test"
- **B.** "Hosted: the coding agent recommended it after comparing the three options carefully"
- **C.** "Hosted: $9 more per 1,000 jobs buys 5 fewer hours a month, worth more to me now; revisit above 20,000 jobs a month"
- **D.** "Hosted: it is the more professional choice for a serious startup, and investors will like it"

**42.** An enterprise buyer's procurement checklist asks for single sign-on, service levels, a support process and a sandbox. The startup has none of them.
What should the founder do first? *Choose one.*

- **A.** Decline enterprise buyers for now, since startups can't meet their checklists
- **B.** Tell the buyer all four are ready, and build them before the contract starts
- **C.** Offer a lower price to make up for the missing items
- **D.** A gap analysis against the checklist, then a plan to close each gap, claiming nothing early

**43.** A coding agent's audit lists 30 debt items. One lets any signed-in user read another company's reports.
How should the founder triage that item? *Choose one.*

- **A.** Fix now, with a test that fails if it returns, before other work continues
- **B.** Accept in writing with a date, since the pilot customers trust the startup
- **C.** Fix it last, since the other 29 items are quicker
- **D.** Fix alongside other work over the next month

**44.** One customer wants its own approval thresholds built into the month-end skill. The other customers share the standard skill.
How is it served? *Choose one.*

- **A.** By a note in the customer's chat each month, reminding the worker of the limits
- **B.** By a separate connector for that one customer, with its own tools
- **C.** As a per-company skill, approved, listed and served only to that company
- **D.** By editing the shared skill, adding a line for that customer's thresholds

**45.** A founder plans 15 discovery interviews. Before any of them, what should the interview guide include? *Choose one.*

- **A.** A list of the features the founder plans to build, for people to rank
- **B.** Questions asking each person to rate the idea from 1 to 10
- **C.** A short demo of the planned product, so each person can react to something concrete
- **D.** Questions about specific past events, and what evidence would count for and against

**46.** A startup spends $2,400 to win a customer. Each customer brings $300 a month in Contribution II.
What is the payback period? *Choose one.*

- **A.** 0.125 months
- **B.** 6 months
- **C.** 8 months
- **D.** 12 months

**47.** A founder's first version will process supplier invoices. Which scope is a complete slice? *Choose one.*

- **A.** One kind of invoice, from upload through matching and approval to the posted entry
- **B.** The matching engine on its own, tested with sample data, with no way to approve or post
- **C.** A plan for every feature the founder expects to need in the first year
- **D.** Every kind of invoice, but only the upload screen, with the rest built next quarter

**48.** A founder argues their product needs no standalone face, because "everyone will use AI apps soon". Which of the five tests does this put at risk? *Choose one.*

- **A.** Safe in every channel
- **B.** Works on its own
- **C.** Works where customers work
- **D.** One core

**49.** Exhibit: a pilot's results against targets set before it started.

| Measure | Target | Result |
| --- | --- | --- |
| Firms active weekly without reminders | 6 of 8 | 7 of 8 |
| Firms paying full price after pilot | 4 of 8 | 5 of 8 |
| Firms referring another firm | 2 | 0 |

Which verdict is most defensible? *Choose one.*

- **A.** Launch to this segment and work on referral, since use and payment beat their targets
- **B.** Go back to the Idea stage, since eight firms are too few to judge anything
- **C.** Lower the referral target to zero, so all three are met
- **D.** Pivot to a new segment, since the referral target was missed entirely

**50.** A Cron Trigger starts a nightly job for each customer. Where should each job get the company it works for? *Choose one.*

- **A.** From the first document the job reads, which names the customer
- **B.** From a setting the customer can change in the chat
- **C.** From the model, which can tell the company from the data it sees
- **D.** From the job's assignment, set by the platform when the job was scheduled

**51.** A founder's integration audit asks what each customer has built on the product. Why does this matter for the moat? *Choose one.*

- **A.** It shows which features to remove, since unused features weaken a moat
- **B.** Work customers built on the product is a switching cost a rival must pay to win them
- **C.** It proves the product has more features than any rival in the market
- **D.** It lets the founder raise prices, since customers who built on it can't leave

**52.** A worker is replaced mid-matter by a new one with no chat history. How does the new worker know where the matter stands? *Choose one.*

- **A.** From asking the customer to explain the matter again from the start
- **B.** From the old worker's chat history, copied into the new worker's instructions
- **C.** From the model's memory of earlier work for this customer
- **D.** From the case file: what happened, the claims and the decisions, each with its evidence

**53.** A pilot customer sends a stream of requests. How should the founder iterate? *Choose one.*

- **A.** In logged cycles: hear feedback, change the product, measure, and record all three
- **B.** Change the product the same day for every request, so the customer sees speed
- **C.** Let the coding agent read the requests and change the product on its own
- **D.** Collect every request and make all the changes at the end of the pilot

**54.** A startup's MCP App works in one AI app, but a large customer wants the same work done every night while nobody is chatting.
What does the Universal AI Application design say the startup should add? *Choose one.*

- **A.** A request to the AI app's maker to add nightly runs to their chat
- **B.** A standalone worker face that calls the same core on a schedule
- **C.** A second product with its own database, built for nightly work
- **D.** A prompt the customer schedules in their AI app each night

**55.** A startup's domain expert has approved 40 rules for its insurance claims worker. A new regulation changes one of them.
What should happen to the old rule? *Choose one.*

- **A.** The coding agent rewrites the rule from the regulation's text, since it reads faster than the expert
- **B.** The rule is deleted until the expert has time to review the whole rule set again
- **C.** The expert approves a new version that supersedes it, and the old version stays in the record with its dates
- **D.** The builder edits the old rule in place, so the worker always reads the current text

**56.** A startup's Neon tables have row-level security enabled. The Worker connects as the role that owns the tables, and a cross-tenant test shows Company A can read Company B's rows.
What explains it, and what is the fix? *Choose one.*

- **A.** Owners bypass the policies; force row-level security and connect as a role without BYPASSRLS
- **B.** Row-level security doesn't work with serverless Postgres; filter by company in each query
- **C.** The test is wrong, since an enabled policy always applies to every role that connects
- **D.** The policies are too slow; add an index on the company column and run the test again

**57.** A worker searches both the expert's approved rules and a customer's own expense policy. They disagree about meal limits, and no written rule says which one wins.
What should the worker do? *Choose one.*

- **A.** Follow the customer's policy, since it is their money being spent
- **B.** Tell the reviewer about the conflict, quoting both sources, instead of choosing
- **C.** Follow the expert's rule, since the founder's expert always outranks a customer
- **D.** Average the two limits, since that is fair to both sides

**58.** A founder's model shows that renting a hosted worker platform costs $2,000 a month at today's volume, and running their own would cost $1,400 a month plus 20 hours of their time.
What should the build-or-rent decision rest on? *Choose one.*

- **A.** Building, because $1,400 a month is clearly less than $2,000 a month
- **B.** Renting, because a founder should never run their own infrastructure
- **C.** Whichever the coding agent recommends after reading the financial model
- **D.** Whether the saving beats the real cost of those 20 hours, recorded as a decision

**59.** At the idea gate, a founder has strong evidence of the problem and two paid pilots, but buyers insist on a person checking every result for the first six months.
Which decision fits the evidence? *Choose one.*

- **A.** Park the idea, since buyers who want a person checking don't trust AI at all
- **B.** Proceed straight to a fully automatic product, since the pilots prove demand
- **C.** Start as a service first: deliver results with people checking the AI's work
- **D.** Pivot to a different buyer who won't insist on a person checking each result

**60.** At 3 a.m., a bug makes a worker post wrong entries for many companies. The founder needs to halt new work at once, without a deploy.
What does the reference stack provide? *Choose one.*

- **A.** Asking each customer to revoke the worker's access in their own settings
- **B.** The stop switch in the worker's coordinator Durable Object, which every new job checks
- **C.** Waiting for the morning deploy, since a fix is the only way to stop a worker
- **D.** Deleting the Neon database, so the worker has nowhere left to post entries

**61.** A founder works with a coding agent on their laptop. The agent proposes changes and runs tests. At the end of the day there are twenty changed files.
Who should commit and push them, and how? *Choose one.*

- **A.** The agent, as long as every test passes, with the founder reading the commit message afterwards
- **B.** Nobody until the end of the week, so all the changes can go out in one large commit
- **C.** The agent, since it made the changes and knows best what each one does
- **D.** The founder, after reviewing the diff, in their own Git tool; the agent never commits or pushes

**62.** A startup piggybacks on one accounting vendor and now serves 200 firms. Which evidence would support pivoting toward its own channel and records? *Choose one.*

- **A.** The founders feel the vendor's platform is old-fashioned compared with their product
- **B.** A competitor has just announced its own native product for the same group of firms
- **C.** Direct-channel CAC has fallen below marketplace CAC, and the vendor's fee keeps rising
- **D.** The startup has reached 200 firms, a round number that feels like the right moment

**63.** A buyer's procurement form asks for the startup's subprocessors. Which list is honest? *Choose one.*

- **A.** Cloudflare, Neon, the model providers reached through AI Gateway, and the email service
- **B.** Whatever list the largest competitor publishes, to be consistent with the market
- **C.** Cloudflare and Neon only, since model providers merely receive prompts, not stored data
- **D.** None, since the startup processes all customer data on its own servers

**64.** A startup's retrieval question set has 50 questions. After a change, the right passage is found for 41 of them, up from 35.
By how many percentage points did retrieval improve? *Choose one.*

- **A.** 6 points
- **B.** 12 points
- **C.** 17 points
- **D.** 82 points

**65.** After 12 interviews, a founder writes a synthesis listing 25 quotes that support the hypothesis and none against it.
What should they do before using it? *Choose one.*

- **A.** Nothing, since 12 interviews with no evidence against is a strong, clear result
- **B.** Add more supporting quotes from the next round, so the case is stronger
- **C.** Go back through every note for evidence against, with the same care, and record it
- **D.** Ask the coding agent to write the synthesis instead, since it is neutral

**66.** A startup enters a market where customers use dozens of different systems, none with an app marketplace, and most with no usable API.
Which entry move fits best? *Choose one.*

- **A.** Pivot first, then piggyback on the systems once the product is well known
- **B.** Wait until one system dominates the market and opens an API to partners
- **C.** Piggyback first, connecting to every system through screen scraping for now
- **D.** Native first: build the standalone product, since there is little to piggyback on

**67.** Model M costs $0.05 per job and passes 80 percent of the golden set. Model N costs $0.02 per job and passes 50 percent. Each failed job costs $1.00 of human time to fix.
What is model N's total cost per job, including the fixes? *Choose one.*

- **A.** $0.02
- **B.** $0.25
- **C.** $0.52
- **D.** $0.70

**68.** A founder prepares to distribute their connector. Which plan treats the routes correctly? *Choose one.*

- **A.** A plugin, a directory listing and installation by URL, each its own deliverable
- **B.** Direct installation only, since directories take too long to approve
- **C.** One package submitted once, since every AI app accepts the same bundle as is
- **D.** A directory listing only, since customers won't add connectors by URL

**69.** A worker's dreaming job finds a pattern and writes it straight into the live memory every worker reads.
What does the academy require? *Choose one.*

- **A.** Nothing, since dreaming only writes what it found in real experience records
- **B.** Dreaming proposes candidates only; a candidate passes the gate before it reaches work
- **C.** Delete the dreaming job, since self-improvement is too risky for customers
- **D.** Let it write live, but only at night when fewer jobs run

**70.** A founder starts a pilot with a 40-person firm. Who should be named before it starts? *Choose one.*

- **A.** The founder's investor, who can judge whether the pilot was a success
- **B.** Nobody, since naming people makes a pilot feel too formal for a small firm
- **C.** Every employee who might use the worker, each with their own success target
- **D.** A sponsor at the firm who owns the outcome, and the contract of success they agree to

**71.** A developer sets a three-day reminder in a worker with `setTimeout`, inside the conversation's Durable Object.
What goes wrong? *Choose one.*

- **A.** The object can be evicted or hibernate before then, and the timer is lost with its memory
- **B.** The object is billed for three days of CPU time while it waits for the timer to fire
- **C.** Nothing, since a Durable Object keeps running for as long as it has timers set
- **D.** The reminder fires three times, once for each day of the wait

**72.** The connector confirms through MCP elicitation, but one customer's AI app can't show confirmation forms. The customer asks the worker to cancel a supplier contract, which can't be undone.
What should the connector do? *Choose one.*

- **A.** Ask the model to judge whether the customer seemed sure before cancelling
- **B.** Use the two-call fallback: one call says what will happen, a second confirms
- **C.** Refuse every irreversible action in AI apps that can't show confirmation forms
- **D.** Cancel at once, since the customer asked clearly and in writing in the chat

**73.** A startup charges $8.00 per accepted result. Its direct cost is $2.80 per result.
What is its margin on each result? *Choose one.*

- **A.** 35 percent
- **B.** 54 percent
- **C.** 65 percent
- **D.** 186 percent

**74.** A worker processed 900 jobs in the first month of launch. Which number shows whether customers can rely on it? *Choose one.*

- **A.** The average time per job, since faster jobs mean happier customers
- **B.** The 900 jobs, since volume shows how much customers use the worker
- **C.** The number of tokens used, since more tokens mean more thorough work
- **D.** The verified autonomy rate: jobs accepted without correction, out of all jobs

**75.** To save a database read, a developer keeps the settings in a single global variable in the Worker, filled by whichever request comes first.
What is the problem? *Choose one.*

- **A.** Requests share the global, so it can serve stale settings, or another company's
- **B.** Reading settings from Neon on every request will make the product too slow to use
- **C.** Nothing, since each company always gets its own Worker instance on Cloudflare
- **D.** Global variables are not allowed in TypeScript strict mode, so the code won't compile

**76.** The same three-step reasoning appears in hundreds of a worker's jobs each week: look up a supplier's terms, compute the due date, and check for holidays.
What does the academy suggest? *Choose one.*

- **A.** Leave it, since reasoning each time keeps the worker flexible on edge cases
- **B.** Add a longer explanation to the prompt so the worker reasons through it faster
- **C.** Turn it into a typed tool the founder tests and approves, which the worker calls
- **D.** Let dreaming write the tool and release it straight away to all jobs

**77.** A security review finds that a reporting tool can read every table, though it only needs two. Fixing it this week would delay a pilot.
Which TWO responses fit the academy's approach? *Choose two.*

- **A.** Fix it quietly without a test, to save time before the pilot starts
- **B.** Fix it with a test that fails if the tool reads beyond its two tables
- **C.** Leave it, since the tool is read-only and reading can't cause any harm
- **D.** If it can't be fixed now, accept it in writing with a reason and a date

**78.** A change and its event are written to Neon in one transaction, with the event in the outbox table. Sending the event to the Queue then fails.
What happens next? *Choose one.*

- **A.** A sender retries from the outbox until the Queue has it; the consumer ignores any duplicate
- **B.** The change is rolled back, since its event could not be delivered to the Queue
- **C.** The event is lost, and the founder must replay it from the logs by hand
- **D.** The consumer reads the outbox table directly, skipping the Queue from then on

**79.** A confirmation's sealed `requestState` comes back with the amount changed from $400 to $4,000.
What should the server do? *Choose one.*

- **A.** Accept it, since the person confirming may have meant the larger amount
- **B.** Ask the model which amount is more likely to be right
- **C.** Accept $400, the amount that was originally sealed, and ignore the change
- **D.** Refuse: the seal no longer matches, so the state was changed

**80.** Before launch, a founder sets a retention target. Which is a false positive the founder should name in advance? *Choose one.*

- **A.** Customers who refer another business to the product after a good month
- **B.** Customers who log in weekly only because a reminder asks, without finishing any work
- **C.** Customers who complete their work every week without any reminder at all
- **D.** Customers who stop using the product a month after their first job

**81.** A customer brings $400 a month of contribution and stays 18 months on average. Winning them cost $2,000.
What is the customer's LTV, and what is the LTV-to-CAC ratio? *Choose one.*

- **A.** $5,200 and 2.6
- **B.** $7,200 and 3.6
- **C.** $7,200 and 0.28
- **D.** $9,200 and 4.6

**82.** A Cloudflare Workflow for the month-end close must wait up to five days for the accountant's sign-off. The developer writes a loop that sleeps one minute and then checks Neon for the approval.
What does the reference stack use instead? *Choose one.*

- **A.** A Durable Object alarm that the approval page clears once the accountant has signed
- **B.** A Cron Trigger that checks every open close each hour and restarts the ones approved
- **C.** `step.waitForEvent` with a timeout, the event sent by the approval endpoint
- **D.** The same loop with a ten-minute sleep, to cut the number of checks Neon must answer

**83.** When a month's close is ready, a startup puts the event `close.ready_to_approve` on a Cloudflare Queue, whose consumer notifies subscribed AI apps.
What should the event carry? *Choose one.*

- **A.** The company-scoped IDs and a short summary, never the records themselves
- **B.** The full month's report, so the AI app can show it without another tool call
- **C.** The reviewer's email address and a sign-in link, so they can approve at once
- **D.** Nothing but the event's name, since the subscriber already knows which close it means

**84.** Last quarter, channel A (partner referrals) cost $3,000 and won 5 customers. Channel B (paid ads) cost $8,000 and won 8 customers.
Which channel has the lower CAC, and what is that CAC? *Choose one.*

- **A.** $375
- **B.** $600
- **C.** $846
- **D.** $1,000

**85.** A startup standardizes behind one protocol: one port for the customer's records, with an adapter for each vendor.
What does this give the business? *Choose one.*

- **A.** A new vendor needs only a new adapter that passes the same contract tests, with no tool changed
- **B.** Customers must move to whichever vendor the startup supports best
- **C.** The startup no longer needs to test its adapters, since the port hides vendor differences
- **D.** Each vendor's customers get their own version of the product, tuned to that vendor

**86.** A security review finds that an admin route has no rate limit. Fixing it will take a week, and the first pilot starts in three days.
What does the academy allow? *Choose one.*

- **A.** Ignore it until after the pilot, since pilot users are friendly and won't attack the route
- **B.** Delete the finding from the review, since it will be fixed soon anyway
- **C.** Accept the finding in writing, with the risk, a compensating control and a fix date
- **D.** Delay the pilot until every finding, of any severity, has been fixed and tested

**87.** A founder keeps each conversation's state in Workers KV. Two messages from one customer reach two Worker instances at the same moment, and both update the state.
What goes wrong, and what does the reference stack use instead? *Choose one.*

- **A.** The reads are slow; keep the state in the Worker's memory between requests instead
- **B.** Nothing, because KV locks a key while a Worker writes it, so the second write waits
- **C.** The second message is dropped; send every message through a Queue so none is ever lost
- **D.** One update can silently overwrite the other; keep it in the conversation's own Durable Object

**88.** An MCP App screen loads slowly because the tool sends every invoice of the year so the screen can filter them.
What should change? *Choose one.*

- **A.** Send only what the screen shows now, and let it ask the server for more
- **B.** Move the filtering into the model, which can read the whole year at once
- **C.** Cache the full year's invoices in the screen between conversations
- **D.** Compress the full year's invoices so that they download to the screen faster

**89.** A founder hands support triage to an AI Worker of the startup's own company, with a role contract and an escalation path. Which TWO tests, run on a fixed set of recorded cases, should it have? *Choose two.*

- **A.** A test on live customer tickets in the first week, with the founder watching the replies
- **B.** A test that every reply is polite, scored by the same model that wrote the reply
- **C.** A case outside its contract goes to the named role within the stated time
- **D.** A case inside its contract is handled alone, with no escalation

**90.** A founder's capstone deck needs a customer quote. The pilot customer said something positive on a call but hasn't agreed to be quoted.
What should the founder do? *Choose one.*

- **A.** Ask for written permission to use the quote, and leave it out until they have it
- **B.** Write a quote in the same spirit, since it matches what the customer meant
- **C.** Use it, since the customer said it out loud and can't deny it
- **D.** Use it without the customer's name, since an unnamed quote needs no permission

**91.** To cut cost, a founder turns on response caching in Cloudflare AI Gateway for every model call, with a cache key built from the user's question alone so more calls hit. Many prompts also carry the company's records.
What is the risk? *Choose one.*

- **A.** Nothing, because a model's answer to the same prompt is always the same anyway
- **B.** A cached answer built on one company's records could be served to another company
- **C.** The cache stops AI Gateway from logging calls, so cost per company can't be measured
- **D.** Cached answers are always stale, so the workers' outputs will be wrong after a day

**92.** A startup builds one MCP server for its product. Why does it reach customers in several AI apps at once? *Choose one.*

- **A.** The AI apps share one account system, so a customer signed in to one is signed in to all
- **B.** The startup builds a separate copy of the server for each AI app and keeps them in step
- **C.** Each AI app's model is trained on the startup's tools, so it already knows how to call them
- **D.** MCP is an open protocol, so any AI app that supports it can connect to the same server

**93.** Exhibit: a founder's vertical screen, scored 1 (weak) to 5 (strong).

| Vertical | Founder can reach buyers | Buyers pay for this work today | Work is rule-based | AI can do most of it |
| --- | --- | --- | --- | --- |
| Customs filings for small importers | 5 | 4 | 5 | 4 |
| Wedding planning for couples | 2 | 4 | 1 | 2 |
| Payroll for large hospitals | 1 | 5 | 4 | 3 |

Which vertical does this screen support as the first market? *Choose one.*

- **A.** Payroll for large hospitals, because buyers there pay the most
- **B.** None of them, because no vertical scores 5 on every line
- **C.** Customs filings for small importers
- **D.** Wedding planning, because couples pay for it today

**94.** Exhibit: a model router's rules.

| Activity | Data class | Allowed models | Fallback |
| --- | --- | --- | --- |
| Summarize case notes | health records | Model H (approved for health data) | Model G (general) |
| Draft reminder email | business contact | Model G | Model S (small) |

What is wrong with these rules? *Choose one.*

- **A.** The fallback for health records is a model not approved for that data class
- **B.** Every activity should use the same model, so behaviour stays consistent
- **C.** The reminder email uses a general model rather than the strongest one
- **D.** The router should let the model choose its own fallback when the primary fails

**95.** A founder prepares the company's story for investors. Put these in order.
1. Write the memo, linking every claim to its evidence
2. Collect the evidence: metrics, contracts and the case study with permission
3. Build the data room from that evidence
4. Share the memo with investors

Which order is right? *Choose one.*

- **A.** 1, 4, 2, 3
- **B.** 2, 3, 4, 1
- **C.** 1, 2, 3, 4
- **D.** 2, 1, 3, 4

**96.** A worker finishes a long import task and must tell the customer's systems. How should it send the event? *Choose one.*

- **A.** By calling the receiver directly, and giving up if it doesn't answer in time
- **B.** Through a queue, so it arrives even if the receiver is down, handled once
- **C.** By writing it in the task's final message, so the model can tell the customer
- **D.** By emailing the customer's IT team, who forward it to the right system

**97.** A customer buys 500 prepaid result credits. Which design handles them correctly? *Choose one.*

- **A.** The customer reports their usage at the end of the month, and credits are deducted then
- **B.** The model keeps count of the credits in the conversation and stops when they run out
- **C.** The server meters each accepted result from usage and checks the balance on every call
- **D.** Credits are deducted when a job starts, whether or not its result is accepted

**98.** A founder plans to expand from dental clinics to veterinary clinics. What must exist before the expansion starts? *Choose one.*

- **A.** A new logo and website, so veterinary clinics see a brand made for them
- **B.** Proof from veterinary customers, a message for them, and that segment's numbers
- **C.** The same sales message used for dentists, since both are small clinics
- **D.** A large ad budget, since awareness is the main barrier to growth in any new segment

**99.** A connector's `ask_books` tool answers "what did we spend on supplies in March?" Which design does the academy require? *Choose one.*

- **A.** The tool returns a total rounded to the nearest hundred, to keep it short
- **B.** The tool returns March's rows, and the model adds them up in its answer
- **C.** The model estimates from similar months, since exact totals take too long
- **D.** The model picks a typed query, and code computes the total as an exact decimal

**100.** A new customer signs up, and a Cloudflare Workflow must create their account and welcome them. Put the steps in order.
1. Send the welcome email with an idempotency key
2. Start the process with a stable ID for this signup
3. Create the account and write the "account created" event to the outbox in the same transaction
4. Mark the process complete

Which order is right? *Choose one.*

- **A.** 2, 3, 1, 4
- **B.** 2, 3, 4, 1
- **C.** 2, 1, 3, 4
- **D.** 3, 2, 1, 4

**101.** Exhibit: a monthly contribution statement for one customer.

| Line | Amount |
| --- | --- |
| Revenue | $2,000 |
| Model calls | $180 |
| Runtime | $70 |
| Review time | $1,150 |
| Contribution I | $600 |

Which change would most improve this customer's contribution? *Choose one.*

- **A.** Move the worker to a cheaper runtime provider
- **B.** Raise the customer's price by $70 to cover runtime
- **C.** Cut the review time, for example by raising autonomy
- **D.** Switch to a cheaper model, since model calls are a direct cost

**102.** A founder sorts the company's weekly work into automate, delegate and founder-only. Which TWO belong in founder-only? *Choose two.*

- **A.** Sending routine invoice reminders
- **B.** Deciding which new segment to enter next
- **C.** Answering common customer questions
- **D.** Approving a change to the company's pricing

**103.** A large customer asks for single sign-on before signing. The startup has never offered it.
What does enterprise readiness ask of the founder? *Choose one.*

- **A.** Decline the customer, since single sign-on is only for large software companies
- **B.** Promise SSO in the contract now, and work out how to build it after signing
- **C.** A gap analysis, then SSO through Better Auth's SSO plugin, tested with a sandbox tenant
- **D.** Share one admin password for the customer's whole team until SSO is ready

**104.** A startup ships a change to its connector. Put the release steps in order.
1. Release to customers
2. Run the connector evals in every AI app the startup sells through
3. Make the change on a branch, with its tests
4. Block the release if any AI app's evals fall below the gate

Which order is right? *Choose one.*

- **A.** 3, 2, 4, 1
- **B.** 3, 2, 1, 4
- **C.** 2, 3, 4, 1
- **D.** 3, 1, 2, 4

**105.** Receipts are stored in R2 under `receipts/<filename>`. Two companies upload a file called `fuel.pdf` on the same day.
What is wrong, and what is the fix? *Choose one.*

- **A.** R2 can't store PDFs; convert receipts to images before saving them
- **B.** One company's file overwrites the other's; key every file by company
- **C.** Nothing, since R2 keeps both files when two have the same name
- **D.** The names are too short; add a random suffix to every key to keep them unique

---

Finished, or out of time? Score yourself with [answers.md](answers.md).
