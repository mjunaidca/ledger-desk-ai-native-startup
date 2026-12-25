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

**Not done yet; ready to run.** The founder said yes on 25 December 2026 to one run on staging, up to $1. `product/scripts/cut-off-rehearsal.mjs` starts a made-up firm in the app, cuts the app off with our own switch, and has the month end on our own pages. What tests already show, which is less than a rehearsal:

- A client on the native ledger runs a whole month with no QuickBooks setting present (`product/test/month/`).
- A client whose QuickBooks is cut off is refused as "connect it again", with nothing posted (`product/test/quickbooks/`).

**What reading our own code already shows,** before the run:

| Without Claude's app, a person | Can they, on our pages? |
| --- | --- |
| Starts a month, approves entries, signs | Yes |
| Adds a client | **We found no button for it** on the home page |
| Sees the month's question and answers it | **No.** Our own chat can take the answer, but no page of ours opens it. WhatsApp could, once it is live |

So the table above is too kind when it says the product still runs: a month with a question in it would wait for ever. A page that shows the question and takes the answer is the first thing to build before we rely on being cut off safely.

### The main model provider

| Question | Answer today |
| --- | --- |
| Who is it? | Anthropic: Claude Sonnet 5.5 does the chat and the month |
| Is there a second model allowed to do that work? | **No.** Haiku 5.5 is allowed two small jobs, the second check in search and drafting lessons, but not the chat or the month ([the register](../product/src/platform/models.ts)). It is Anthropic's too |
| Have others been tried? | Yes, on one small job ([model trial](model-trial.md)): Sonnet 90 of 90, Haiku 75, gpt-oss-20b 66, GLM-4.7-Flash 60 |
| Could we switch tomorrow? | The code can route to another model, but none has passed. If Anthropic cut us off, new months would stop. Signed ones stay readable |

So **we depend on one provider.** A second model from another company, GLM-5.3 by Z.ai run by Cloudflare, is ready to answer the 30 newest AI-written cases once, up to $3; the founder said yes on 25 December 2026 ([marks fixed before the run](../product/docs/edge-cases.md#the-same-30-cases-on-a-model-that-isnt-claude)). Passing would make it worth testing further. It would not let it do real work.

## Assumed by Claude

- What a person can do without the app was read from the code on 25 December 2026, not tried yet.
- "Biggest platform" is a choice between Claude's directory and QuickBooks, because no customer has come from either.
- The connector's submission to Claude's directory was being prepared on 24 December; this page doesn't rely on it having happened.
- The app partner footer applies to listing in Intuit's store. Whether it also covers private apps is not known.
