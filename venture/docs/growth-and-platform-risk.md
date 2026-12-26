# Growth loops and platform risk

*Step 45, 24 December 2026. Drafted by Claude from this repo's records. On 25 December the founder picked the loops they believe in, the first two below, and agreed to Claude's proposal that Claude's app is the platform to rehearse losing.*

## Part 1. Growth loops

**None is turning.** A loop needs a customer to start it, and there are 0. We have no network effect: one more firm makes Ledger Desk no better for the others today.

| Loop we could claim | Its steps | The measure | Today | What would start it |
| --- | --- | --- | --- | --- |
| An accountant brings other clients | An accountant gets "ready to sign", signs, likes it, brings another client | New client months whose firm or accountant came through an earlier one, out of all new ones | 0 of 0 | One outside accountant who signs two months |
| Corrections make the next month better | A reviewer corrects, we keep the reason, the same client's next month needs less | Corrections per signed month, month 1 against month 3, for the same client | No real month. A made-up baseline only: 8 of 10 decided jobs accepted unchanged ([PMF verdict](pmf-verdict.md)) | Three signed months of one client. Step 43 builds the learning part |
| Use lifts our place in a directory | A firm uses the connector, the listing rises, strangers find it | New firms that say the directory sent them | 0 | A live listing, and proof that use changes its place. *Unverified: we have not read that any directory ranks this way* |

**A limit on the second loop.** What we learn from a client stays with that client. Only a general rule, written without anyone's details and approved by our expert, may be shared. Intuit goes further for data read from QuickBooks: it may not be used for training, evaluation, analytics or product improvement ([platform requirements](https://developer.intuit.com/app/developer/qbo/docs/go-live/publish-app/platform-requirements), read 24 December 2026). So "we get better with every client's books" is not a claim we can make for QuickBooks clients. Whether even a rule written fresh, after seeing QuickBooks data, is allowed is a question for a lawyer.

## Part 2. The cut-off test

**The platform: Claude's app** (proposed by Claude, agreed by the founder on 25 December 2026). It is the only outside door that works today. QuickBooks is switched off, so losing it would test nothing yet; its answers are kept beside it for later.

| | Claude's directory and app | QuickBooks (Intuit) |
| --- | --- | --- |
| **Can the product still run?** | Yes, by design: sign-in, approval, signing and the month run on our own pages and Worker. A person would lose the chat inside Claude. ChatGPT speaks to the same connector, but we aren't listed there | Yes, on our own ledger or an export file. A QuickBooks client could be read by export only, and approved entries typed in by hand |
| **Can we legally reach our customers?** | There are none. When there are: firms sign up with us and we would bill them, so the contact is ours. *Unverified: whether the directory's terms limit how we use it* | The same. *Unverified: Intuit's developer terms after access ends* |
| **Revenue left after 30 and 90 days** | $0 of $0. No share can be worked out | $0 of $0 |
| **First week** | 1. Write to every firm from our own list. 2. Send them to our own web page. 3. Offer the ChatGPT connector by address | 1. Tell each firm which months are open. 2. Ask for an export. 3. Prove from the export and return the entries as a file |

**The worst case is that both are one bet.** Intuit's own tool already runs inside Claude (launched 8 December 2026, `pmf-verdict.md`). If a firm keeps its books in QuickBooks and works in Claude, Intuit can reach it without us.

**What going live on QuickBooks asks for** (Intuit's pages, read 24 December 2026)

| Fact | Why it matters |
| --- | --- |
| Production keys need an [app assessment and a yearly security review](https://developer.intuit.com/app/developer/qbo/docs/go-live/publish-app/platform-requirements), for private apps too | Intuit can say no, or stop us later |
| We must name every outside AI model, where it runs, and that it doesn't train on the data (same page) | Our model provider's terms become part of Intuit's review |
| [500 requests a minute for each company, 10 a second](https://developer.intuit.com/app/developer/qbo/docs/learn/limits-and-throttles) | Enough for one month's work. The cost of growth is the monthly allowance on the same page: 500,000 counted calls on the lowest tier |
| Its app store has a [technical, security and marketing review](https://developer.intuit.com/app/developer/qbo/docs/go-live/list-on-the-app-store) | The page gives no duration |
| A footer on Intuit's pages says its App Partner Program is available to partners in the US, UK, Australia and Canada (without Quebec) | **It may shut us out before we start. Not settled:** what a founder elsewhere may do has to be asked of Intuit |

### The rehearsal

**Done once on staging, 25 December 2026** ([output](../../step-45-your-moat/evidence/cut-off-rehearsal/run-2026-12-25.txt)). A made-up firm of one added a client in the app. Then our own switch cut the app off, and it stayed refused to the end. **The month started, was signed and finished on our own pages, in under two minutes, for $0.03 of AI.** The run stands for the platform refusing us. It didn't rehearse losing the listing, or a real firm.

| Without Claude's app, a person | Can they, on our pages? | How we know |
| --- | --- | --- |
| Starts a month, signs it, ends it | **Yes** | The run |
| Approves an entry | Yes, on the same kind of page | Tests and earlier runs. This month had no entry to approve |
| Adds a client | **No.** The home page has no button for it, and the sample is added only by the app's tool. A client's books can be brought in through our API, which needs someone technical | Read in the code. The run's STUCK line is printed every time, so it proves nothing by itself |
| Sees the month's open question | Yes, on the signing page, as an open item with a box for what will be done about it | The run: all three boxes were filled there |
| Answers it, so that an entry is made | **No.** Our own chat can take the answer, but no page of ours opens it. WhatsApp could, once it is live | Read in the code, not tried |

**What broke, in one line:** a person can end the month by handing an open question over in writing, but nobody can answer it into the books. This month was signed with three open items: two balances that didn't agree (-420.00 and 50.00) and the question about a card charge of 87.50. **Nobody answered that question.** The script typed the words for all three on the signing page ([read from staging afterwards](../../step-45-your-moat/evidence/cut-off-rehearsal/README.md)).

*Correction: before the run Claude wrote here that such a month would wait for ever. That was wrong. A month never stops for a question; it is signed with the question handed over.*

**To build before we rely on this:** a way to add a client, and a place to answer a question, on our own pages.

### The main model provider

| Question | Answer today |
| --- | --- |
| Who is it? | Anthropic: Claude Sonnet 5.5 does the chat and the month |
| Is there a second model allowed to do that work? | **No.** Haiku 5.5 is allowed two small jobs, the second check in search and drafting lessons, but not the chat or the month ([the register](../product/src/platform/models.ts)). It is Anthropic's too |
| Have others been tried? | Yes, on one small job ([model trial](model-trial.md)): Sonnet 90 of 90, Haiku 75, gpt-oss-20b 66, GLM-4.7-Flash 60 |
| Could we switch tomorrow? | No. The code can route to another model, but none is allowed this work, and in the live product a model that reads only text can't read our papers. If Anthropic cut us off, new months would stop. Signed ones stay readable |

So **we depend on one provider.** 

**Tried once on 25 December 2026, and nothing was shown.** Our worker ran the 30 newest AI-written cases on GLM-5.3, by Z.ai: 8 right, 17 wrong, 5 without an answer ([result](../../step-45-your-moat/evidence/second-model/README.md)). The model never saw a paper, because our worker hands PDFs over in a form only Claude takes. **So the dependence is deeper than we had written:** we can't switch until our worker can give a paper to another model.

**Tried again on 26 December 2026, on a test branch that is not in the live product: not a stand-in today.** There the same model gets the words of each PDF. 23 of 30 right, and 27 were needed. Of the other seven, 3 asked when they should have recorded, 1 asked the wrong question, 1 drafted a wrong entry and 2 broke off when our computer's disk was full ([result](../../step-45-your-moat/evidence/second-model/second-try/README.md)). It still can't read a photo or a scan. The live product still depends on one provider.

## Assumed by Claude

- Ending the person's app connections stands for the platform shutting us out.
- "Biggest platform" is a choice between Claude's directory and QuickBooks, because no customer has come from either.
- The connector's submission to Claude's directory was being prepared on 24 December; this page doesn't rely on it having happened.
- The app partner footer applies to listing in Intuit's store. Whether it also covers private apps is not known.
