# Step 22: Your First MCP App: Approve in the Chat

> Your connector stops only talking and gets one screen: the review screen inside Claude and ChatGPT where a customer accepts or corrects the worker's work and approves it. At the end you hold a React review screen served as a `ui://` resource, a complete text answer behind it, a draft that survives closing the chat, and tests proving every click is checked on your server as the signed-in person.

**Milestone:** 3, Build the MVP · **Time:** about 10 hours · **Gate/defence:** none (Defence 3 is at step 24, and its security review covers this screen) · **Done when:** the README leaves the sentence to you; for example: "A made-up company's open questions can be reviewed and approved on one screen in Claude and in ChatGPT, or by text alone, and the screen tests (click checks, hidden tool, injection, payload, accessibility, tenant isolation, resumable draft) pass in CI."

## The 7 things to remember

1. Approval is the moment your business is paid for, so this screen exists to make that one decision a glance and a click inside the AI app the customer already uses.
2. A screen is a new way to *ask*, not a new way to *do*: every click is a tool call checked on your server, and the same actions work by text, so build one only for work people look through or act on (a review queue), and keep one-answer questions as text.
3. The path never changes: the tool points to a `ui://` page, the AI app draws it in a sandbox, and each click asks the AI app to call your tool with the person's token, which the page itself never sees.
4. A click acts as the signed-in person, for the company in their token, with their role's permissions and never more; and a click is not an approval: approving is a role-checked step your server records.
5. Hidden is not protected: visibility only decides who is *offered* a tool, so a person without the role (a viewer, say) who calls a hidden tool directly is still refused by your tenant module and role contract.
6. Every screen has a complete text answer behind it (same content, same actions), because the model reads only the text and some AI apps show no screens.
7. Customer data is shown as text and never run as code, the screen follows the host's theme, the payload stays within a budget you test, the draft lives in a Durable Object named from the verified identity, and only the standard `@modelcontextprotocol/ext-apps` API is used.

## Why this step matters

- **Approval is where you get paid.** The customer accepting the work is when you can charge for it. Reviewing twenty items in text is slow and easy to get wrong; on a screen in the chat it takes a glance and a click.
- **Build it before your first users.** Doing it now, in the MVP, means the pilot in step 26 measures the product customers will really use, and the step 24 security review covers the screen too.
- **A screen is a new door.** Every click reaches your server as a tool call, so it must be checked as carefully as any API call. A hidden button is not a locked one.
- **Why this technology: MCP Apps.** *What it is:* an MCP extension that lets a tool return an interactive screen (HTML, built here with React) that the AI app renders in a sandbox inside the conversation; the screen calls your tools through the host, as the signed-in person. *Why a founder uses it:* review, approve and check-status moments happen where customers already are, without building and marketing a separate web app. *What it solves:* long text exchanges for work that needs a glance and a click; customers leaving the chat to approve; one integration per AI app. *Alternatives:* text only (works everywhere, slow for reviews), a link out to your own web app (more to build, breaks the flow), a vendor-only app format (one channel, their rules).
- **The stack rule.** Only the standard MCP Apps API (`@modelcontextprotocol/ext-apps`), never client-specific APIs. Screens are React, bundled into self-contained `ui://` resources served by the same Worker as `/mcp`.
- **Your Universal AI Application.** This is where the product becomes an interactive app inside Claude and ChatGPT, not only a connector that talks: the standalone AI Worker from step 18 does the work, this screen is where the customer approves it ([where this fits in the architecture](../docs/universal-ai-application.md#the-architecture)).

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| MCP App | A small interactive page a tool brings with it, which Claude or ChatGPT shows inside the chat | A form a bank clerk slides across the counter: you tick boxes where you stand, and the clerk carries it to the back office | Turns a twenty-item text review into a glance and a click |
| `ui://` resource | The screen packed into one self-contained file (HTML, script and styles) that your server hands out | A blank printed form kept in a drawer: the same for everyone, filled with your details only when it's handed to you | Your `build:screens` script makes it; the customer's data arrives later, in the tool's result |
| Tool pointer (`_meta.ui.resourceUri`) | A line on a tool saying "when this tool runs, show this page" | A sticker on a folder saying "open with form 7" | It is how `review_open_questions` gets its screen |
| Sandbox | The sealed frame the page runs in; it reaches your server only by asking the AI app | A glass kiosk in a hotel lobby: it can show things and pass notes to the front desk, but can't walk into the back office | The page never holds a token; the AI app adds it on the way to your server |
| A click's authority | A button press carries exactly the signed-in person's rights, no more, no less | A hotel clerk charges the room of the guest whose key is shown, whatever the menu board says | Your server checks a click exactly like any other tool call |
| Hidden tool (visibility) | A tool kept off the model's list for the screen's use only (`"app"` versus `"model"`) | A curtain over a stockroom door: it hides the door, but only the lock keeps people out | Hidden tools are still checked; a hidden Approve button is not a permission |
| Text answer | The full answer in words behind every screen, with the same actions possible by typing | Phone banking beside the banking app: the same balances and the same payments, done by talking instead of tapping | Works in apps without screens, and it is what the model reads |
| Payload budget | The largest amount of data you let a screen receive, chosen by you and tested | A parcel size limit: you pick the biggest box you'll send and check every parcel against it | Keeps the screen small and sends only the fields it needs |
| Draft Durable Object | A personal save slot for a half-finished review, named `org:<orgId>:user:<userId>` from the verified sign-in | A locker whose number the front desk prints from your ID badge, so you can't type in someone else's | The review resumes in Claude or ChatGPT, and nobody else can reach it |

## What you build

In `venture/product/`:

- `docs/screens.md`: your own sketch of the screen: what the person sees, what they can do, which tool each action calls, which role it needs, and what the text answer says.
- **The review screen** on one tool (for Ledger Desk, `review_open_questions`): the items to review, each with the worker's suggestion and its reason, accept and correct controls, and a submit that calls a tool on your server. The approver (the accountant) sees an Approve button; others don't, and the server refuses them anyway.
- **A half-finished review that survives:** accepted and corrected items kept as a draft in a Durable Object named `org:<orgId>:user:<userId>` from the verified company and person, never from tool input, so the person can close the chat and finish later, in Claude or in ChatGPT.
- **A text answer** behind the screen with the same content and the same actions by text.
- **Every action a tool call**, checked with the step 20 tenant module and role contract; screen-only tools hidden from the model and still checked.
- **Safe rendering:** customer data as text, never HTML or script; the host's theme followed; the payload under a size you set and test.
- **One screen, two faces:** the same React review component also renders the page behind the worker's signed approval links from step 20.
- A `build:screens` script that bundles the screen into a self-contained `ui://` resource, and screen tests in `test/screens/` that run in CI.

Elsewhere: `step-22-your-first-mcp-app/NOTES.md` (Done when first, Gilsdorf grades with evidence, what you'd do differently, three Reflection lines), `claude.png`, `chatgpt.png` and `text.png` in the step folder, decisions in `venture/docs/decision-log.md`, a commit `step-22: <what you did>`, and the tag `step-22-done`, pushed.

## The build path

Before you start: 🧭 design the screen on paper first (what the person needs to see, and the one decision it helps them make). 🦄 Your AI plays three roles: **co-founder** (asks whether a screen beats text here), **developer** (builds and tests the screen and its text answer) and **domain expert** (checks the screen shows what a professional needs before approving; its knowledge is a draft that a qualified professional checks).

1. **Start a new session.** Open the repo in Claude Code (the Code tab of Claude Desktop) or Codex, start a fresh step-22 session, and write your "Done when" at the top of `NOTES.md`. The co-founder reads `AGENTS.md`, this README, `venture/CLAUDE.md`, `venture/product/CLAUDE.md` and your step-21 notes, then says what it needs from you and which commands need your permission, changing nothing.
2. **Design the screen yourself.** Write `venture/product/docs/screens.md`, then have the co-founder test it against lessons 20.2 and 20.9: does this moment really need a screen, what would a reviewer miss, and can the text answer do the same review? It replies as a table and doesn't edit. **Key decision:** the one decision the screen helps the customer make, and whether a screen beats text for it.
3. **Tests first.** Failing tests in `venture/product/test/screens/`, with made-up data: the tool also returns a complete text answer; an accept or approve click is a tool call checked as the signed-in person; a hidden screen-only tool called directly by a viewer is refused; a record containing HTML or script shows as text, never runs; the payload never exceeds your budget; keyboard-only use with visible focus, screen-reader labels and a phone-width layout; a user of company A can't load company B's screen data; a half-finished review stays in the person's own Durable Object, resumes in another client, and is unreachable by anyone else. Watch them fail.
4. **Build the screen.** The developer reads the MCP Apps overview, the build guide, the `@modelcontextprotocol/ext-apps` README (and the `build-mcp-app` skill if available), then builds the React screen from `docs/screens.md` as a self-contained `ui://` resource on your existing tool, with a `build:screens` script: standard API only, host theme, data as text, payload in budget, every action a tool call checked with the tenant module and role contract. Tests run after each part.
5. **Try it in Claude and ChatGPT.** Deploy to staging, open the connector in both, and review a made-up company's work on the screen. Then turn screens off (or use an app without them) and do the same review by text. Save `claude.png`, `chatgpt.png`, `text.png`.
6. **Talk it through with your co-founder.** **Topic:** question the screen. It uses it as a busy customer and says where it would hesitate or misclick, asks you which decision the screen helps the customer make, and challenges anything there only because it looks good: one question at a time, disagreement stated plainly, no file changes unless asked, decisions into `venture/docs/decision-log.md`.
7. **Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and improve in rounds. In GitHub Desktop read the whole diff (no secrets, personal details or customer data), commit `step-22: <what you did>`, tag `step-22-done` in **History**, and **Push origin**.

## Ledger Desk example

- The owner asks Claude "What do you need from me for October?" and a screen appears in the chat with the month's open questions, each with the worker's suggested answer and its reason, to accept or change. That screen comes from `review_open_questions`.
- The owner accepts and corrects items but sees no Approve button; the accountant, the person who may approve, does. If the owner's token calls the approve tool directly, the server refuses it anyway.
- The accountant opens the same close in ChatGPT and approves it. Neither left their AI app, and neither learned a new website.
- If the owner stops halfway, the accepted and corrected items wait in their own Durable Object and are there when they come back, in either app.
- In an AI app with no screens, the same questions, suggestions and reasons arrive as text, and the same accept, correct and approve actions work by typing.
- A reviewer who gets one of step 20's signed approval links by email sees the same React review screen they know from the chat.
- Tests and screenshots use a made-up company; a made-up vendor name containing a `<script>` tag must appear on screen as plain characters.

## What the supporting links teach

### [20.2 When does a screen beat text?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/when-a-screen-beats-text/)

- The MCP project names five kinds of work where a screen wins: exploring data, setting many options at once, viewing rich media, watching something live, and working through items one by one, such as a review queue. A one-number answer, an explanation or a cited rule stays text.
- Show a screen when the person will look around or act; answer in text when they asked to be told something.
- A screen in the chat beats a link to a website: the context stays, data flows both ways, the AI app's other connections can help (with consent), and the page runs sealed.
- Per Claude's design guide: direct actions on what is shown (sort, filter, toggle, confirm a ready action) belong on the screen; anything needing language (questions, follow-ups, "change this") belongs in the chat.
- Size matters: an inline card stays small (at most two actions and a few data points); anything needing its own scrolling belongs beside the chat or full screen. Decide, and write the choice down.
- The screen can do nothing the person couldn't already ask for by text; lessons 20.4 and 20.5 rest on that.

### [20.3 How does a tool get a screen?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/how-an-mcp-app-works/)

- MCP Apps became the first official MCP extension on 26 January 2026 (protocol name `io.modelcontextprotocol/ui`), and its specification is stable.
- It adds three parts: a `ui://` page (usually one HTML file with its code inside, type `text/html;profile=mcp-app`), a pointer on the tool (`_meta.ui.resourceUri`), and messages between page and AI app over the browser's message channel (`tools/call`, plus new ones such as `ui/initialize`, the page's hello that gets the AI app's settings).
- The AI app may fetch the page before the tool is ever called, then hands it the tool's full input and its result. Early, streamed input is optional, so the page must work from the complete input alone.
- One click takes four hops, and the person's token travels only between the AI app and your server: "The page asks, the AI app calls, the connector answers."
- With app tools the model can change what is on an open screen, but anything that must be saved still goes to your server as a checked tool call; the screen itself keeps nothing.
- Screens show inline or full screen (a side panel in Claude); on phones the page runs in the phone app's built-in browser, so it must work at small widths.

### [20.4 Who does a click act as?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/who-a-click-acts-as/)

- The page holds only a sealed, short-lived handle made for one person and company, never a token, key or password.
- The AI app checks that the page may call that tool (and may ask the person first), then sends the call with the person's token, which was made for your server only.
- Your server runs the same checks on every call (valid token, a scope the role allows, the company taken from the token only, a handle made for this person) and writes the usual audit line: company, person, app, tool and outcome. It never needs to tell a click from the model's choice.
- A page that asks for another company's record gets the same "not found" as anyone, thanks to row-level security, and every "not found" looks alike, so nothing leaks that the record exists. A copied handle fails too.
- A click is a person's act, not an approval: when an action matters, approval is a separate, recorded step the server checks.

### [20.5 Does hiding a tool protect it?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/hidden-is-not-protected/)

- `_meta.ui.visibility` takes `"model"` and `"app"`; a tool without it is both. The AI app must keep a tool without `"model"` off the model's list and refuse a page's call to a tool without `"app"`, but both are the AI app's duties, so your server can't count on them.
- Anyone holding a token can call any tool straight from a script, with no AI app at all. Visibility decides who is offered a tool, never who may call it.
- A hidden button is not a permission: if a role changes while an old screen still shows a button, the server answers 403 naming the missing scope, and the page shows that refusal plainly (no empty box, no retry).
- Hiding buttons for roles that can't use them is polite, not security. Use visibility to keep the model's list short and the page's calls narrow; put every who-may-do-what rule on the server.

### [20.9 What if the AI app shows no screens?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/a-text-answer-behind-every-screen/)

- The standard asks for a text-only fallback on every tool with a page, and meaningful content even when a page exists; an AI app without MCP Apps treats it as an ordinary tool.
- A result has two parts: text (for the model and screen-less apps) and structured data (for the page, not added to what the model reads). Anything the model must know goes in the text.
- Build and test the text answer first, the screen second.
- In `@modelcontextprotocol/ext-apps`, the server uses `registerAppTool()` and `registerAppResource()`, and `App.connect()` in the page finds the AI app by itself. Apps supporting the standard include Claude, ChatGPT, VS Code GitHub Copilot, Microsoft 365 Copilot and Goose.
- ChatGPT's extras (`window.openai`) work only in ChatGPT; OpenAI itself advises the standard first. Whose click it is stays the same in every app.

Not read: [Chapter 20 overview](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/overview/), [20.6 What can the page reach?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/the-sandbox/), [MCP Apps field guide F1](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/field-guide-mcp-apps/#f1-testing-a-page), [How it works on Claude and on OpenAI](https://agentfactory.panaversity.org/from-skills-to-income/how-it-works-on-claude-and-openai/), [MCP Apps overview](https://modelcontextprotocol.io/extensions/apps/overview), [MCP Apps: build an app](https://modelcontextprotocol.io/extensions/apps/build), [MCP Apps SDK](https://github.com/modelcontextprotocol/ext-apps), [MCP extensions client support](https://modelcontextprotocol.io/extensions/client-matrix).

## Testing targets and what graders check

**Testing targets:** the screen tests pass, including the hidden-tool, injection and payload tests; the same review is done on the screen in Claude and ChatGPT, and by text alone.

**The step's own checklist items:**

- A review screen built with the standard MCP Apps API, working in Claude and ChatGPT (`claude.png`, `chatgpt.png`).
- The same review works by text alone (`text.png`), and the same React component renders the worker's signed approval-link page.
- Every click is a tool call checked on the server; a hidden tool called directly is still refused for a person without the role, with a test.
- Customer data is never run as page code, and the payload stays within budget, with tests.
- **Tenant isolation:** a user of one company can't load another company's screen data, with a test. A cross-tenant leak fails the step.

**Standard items:** fork synced; work committed in `venture/` with notes in `step-22-your-first-mcp-app/NOTES.md`; no secrets, real personal details or customer data; `NOTES.md` opens with the "Done when" sentence and records what you did, Gilsdorf grades with evidence and what you'd do differently; it ends with the three [Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect) lines; tagged `step-22-done` and pushed. Submit through your fork per [SUBMITTING.md](../SUBMITTING.md), never a pull request to the academy repo. **Defence:** none here.

## Mistakes to avoid

- Building a screen for a one-answer question, or keeping elements only because they look good: the screen serves one decision.
- Treating a hidden Approve button or `"app"`-only visibility as protection; the role contract on your server is the lock.
- Treating a click as an approval: approval is a role-checked step the server records, not "a button sent a call".
- Taking the company, the person or the draft's Durable Object name from tool input, the page or the model instead of the verified sign-in.
- Rendering customer data as HTML (in React, `dangerouslySetInnerHTML`): a vendor name or memo holding a script tag must show as text.
- Putting what the model needs only in the structured data, or shipping a text answer that can't do the same review.
- Using client-specific calls such as `window.openai`, or fixed colours that ignore the host's theme.
- Real names or data in tests, screenshots or the repo; and taking the AI's domain advice on what an approver needs as final without a qualified professional's check.

## How it connects

**Builds on:** step 21 (the remote MCP connector at `/mcp` and the existing tool the screen attaches to), step 20 (the tenant module, the role contract and the worker's signed approval links), step 18 (the durable worker whose suggestions are reviewed), and `venture/product/CLAUDE.md`. · **Sets up:** step 23 (long work in the chat: Tasks, Events and confirmations), step 24 (the security review, Defence 3, which covers this screen), step 26 (first users, who touch this screen most), step 33 (connector evals across every client) and step 37 (generative UI).

## Check yourself

1. The owner's screen hides the Approve button, so a teammate says "the owner can't approve, we're safe." A tester then calls the approve tool from a script with the owner's token. What should happen, and what actually stops it?

<details><summary>Answer</summary>

The server must refuse it, because the role contract says only the accountant approves. Hiding the button (your page) and `"app"`-only visibility (the AI app) only decide what is shown and who is *offered* a tool; a script with a token passes through neither. The lock is your tenant module and role contract on the server, proved by your click-check and hidden-tool tests.

</details>

2. Why is the draft's Durable Object named `org:<orgId>:user:<userId>` from the verified sign-in rather than from a `draftId` the screen sends? What goes wrong otherwise?

<details><summary>Answer</summary>

Anything in tool input can be changed by whoever sends the call, so a guessed or copied ID would let one person read or overwrite another's draft, even across companies: a leak that fails the step. Naming it from the verified company and person means each person can only reach their own draft. It also makes resuming work, because the same person signing in from Claude or ChatGPT lands on the same object.

</details>

3. You put each suggestion's reason only in the structured data the page receives. What breaks in Claude, and in an AI app with no screens?

<details><summary>Answer</summary>

The model reads only the text part of the result, so in Claude it can't explain the screen or answer "why this suggestion?". In an app without screens the reviewer sees no reasons at all and can't do a real review. The items, reasons and available actions belong in the text answer, which you build and test first.

</details>

4. A made-up vendor's name in your test data is `<img src=x onerror=alert(1)>`. What must the screen do, why does it matter even inside a sandbox, and which test catches a mistake?

<details><summary>Answer</summary>

It must show those characters as plain text and never insert them as HTML. The sandbox limits what the page can reach, but script running in your page could still change what the reviewer sees just before an approval, or ask the AI app to call your tools as them. The injection test (a record containing HTML or script is shown as text, never run) catches it.

</details>

5. The owner also asks "How much did we spend on fuel in October?" Screen or text? And should the review itself be an inline card or sit beside the chat?

<details><summary>Answer</summary>

Text: it is one answer, and screens are for work people look through or act on. The review is "working through items one by one", so it earns a screen, but Claude's design guide keeps inline cards to about two actions and a few data points, and a list with accept and correct on every item plus Approve may belong beside the chat or full screen. Either way, write the choice down in `docs/screens.md`, and make the page work wherever it is shown.

</details>

6. ChatGPT's `window.openai` extras would add a nice touch. Why does the step forbid client-specific APIs?

<details><summary>Answer</summary>

A screen that depends on them works only in ChatGPT, bringing back one integration per AI app, which is the very problem MCP Apps solves. Using only `@modelcontextprotocol/ext-apps` lets one screen run in Claude, ChatGPT and other apps that support the standard. Even OpenAI advises using the standard first and checking that an extra exists before relying on it.

</details>
