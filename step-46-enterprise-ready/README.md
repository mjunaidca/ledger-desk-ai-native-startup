# Step 46: Enterprise Ready

Larger customers buy differently. Before a multi-year contract, their procurement, security and legal teams ask for things a small customer never does. In this step you find out what three target accounts would ask for, and build it: a gap analysis, product documentation a customer's team can use, a support playbook with response times, service levels backed by your step 34 measurements, single sign-on through Better Auth, and a sandbox tenant and demo environment that sells while you are busy.

> 🚀 **For your venture:** an accounting firm with forty small-business clients wants to run all of them on Ledger Desk. It asks for single sign-on for its staff, a 99.5 percent service level on closes, a named support contact, documentation for its team, and a sandbox to try it with made-up clients first.

**Time:** about 10 hours.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Scale stage: scaling technical operations into enterprise-grade infrastructure.
- [18.14 How does a company come in, change and leave?](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/a-companys-life/) and [18.15 Running the sign-in server](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/the-sign-in-server-you-run/).
- [19.7 Shared tables, or a database per company?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/three-ways-to-keep-data-apart/). When an enterprise customer pays for its own database.

**Official docs:**

- [Better Auth: SSO plugin](https://better-auth.com/docs/plugins/sso). Single sign-on with OIDC and SAML, linked to a company.

## Why this step matters

One enterprise customer can be worth fifty small ones, and losing one at procurement after months of selling is painful. Knowing in advance what they will ask, and having it ready, shortens the sale and raises the price you can charge. It also makes your product better for everyone.

## Why this technology for a startup: single sign-on

- **What it is.** Signing in through the customer's own identity provider (OIDC or SAML), so their IT team controls who can reach your product. Better Auth's SSO plugin links each provider to one company's organization.
- **Why a founder uses it.** Enterprise security teams expect it before signing, and it lets their IT remove a leaver everywhere at once.
- **What it solves.** Lost deals at procurement, and accounts that outlive the people who left the customer.
- **Alternatives.** An identity platform such as Auth0, WorkOS or Okta's own (more features, a monthly bill per connection), or building SAML yourself (don't).

## What you will learn

- Run a gap analysis against what enterprise procurement asks for
- Write product documentation a customer's team can use
- Set up support with response times you can keep
- Offer service levels backed by measurements
- Add single sign-on per company
- Build a sandbox tenant and a demo environment

## What you will build

- `venture/docs/enterprise/gap-analysis.md`: for three target accounts (by segment and size, never by name in Git), what their procurement, security and legal teams will ask for before a multi-year contract, from your conversations and public procurement requirements; what you have; the gaps; and a plan.
- `venture/docs/product/`: documentation a customer's team can use: getting started, roles and permissions, the review screens, the connector and plugin, the API and integration, data and deletion, and an FAQ.
- `venture/docs/enterprise/support-playbook.md`: channels, hours, severity levels (from your bug triage), response and resolution times, and escalation.
- `venture/docs/enterprise/service-levels.md`: the service levels you offer, each backed by your step 34 measurements, with what happens if you miss one.
- In `venture/product/`: single sign-on per company with Better Auth's SSO plugin (OIDC and SAML), linked to that company's organization, with tests.
- A sandbox tenant with made-up data that a prospect can try on their own, reset nightly, and a demo environment with a scripted walkthrough.

## Key concepts

- **Procurement**: How a large organization buys, with its security, legal and finance checks.
- **Gap analysis**: What buyers will require, against what you have.
- **Service level agreement**: A service level promised in a contract, with a remedy if missed.
- **Single sign-on (SSO)**: Signing in with the customer's own identity provider.
- **Sandbox tenant**: A safe company with made-up data for prospects to try.

## Outline

1. What three target accounts will ask
2. Documentation a customer's team can use
3. Support with response times
4. Service levels you can back
5. Single sign-on
6. A sandbox that sells

## Prerequisites

- [Step 45](../step-45-the-company-runs-on-workers/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Promise only service levels your step 34 measurements support.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it plays an enterprise buyer's procurement team. As your **developer**, it builds single sign-on and the sandbox. As your **domain expert**, it explains what larger firms in your field require of a supplier. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 46, and write your "Done when" sentence at the top of `step-46-enterprise-ready/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-46-enterprise-ready/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. The gap analysis.**

```text
From my notes on conversations with larger prospects (anonymized) and public procurement requirements for my vertical, draft venture/docs/enterprise/gap-analysis.md for three target accounts described by segment and size only: what their procurement, security and legal teams will ask for before a multi-year contract, what we already have (with links to venture/docs/security/ and the product), the gaps, and a plan in order of what blocks a sale first.
```

**3. Documentation, support and service levels.**

```text
Draft the customer documentation in venture/docs/product/ from what the product does today (check each claim against the code), a support playbook with severity levels from my bug-triage.md, and service levels in venture/docs/enterprise/service-levels.md backed only by measurements in venture/product/docs/service-levels.md and my load report. Flag any promise the measurements don't support.
```

**4. Single sign-on and the sandbox.**

```text
Read the Better Auth SSO plugin docs. Add single sign-on per company (OIDC and SAML) linked to the company's organization, tests first: a user from one company's identity provider can only ever join that company. Then build a sandbox tenant with made-up data that resets nightly, and a demo environment with a scripted walkthrough in venture/docs/enterprise/demo.md. Run the cross-tenant suite.
```

**5. Talk it through with your co-founder.** Rehearse an enterprise buyer. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Run a mock procurement call with me: be the buyer's security lead, then their lawyer, then their finance lead. Ask what each would ask, and afterwards tell me which answers would stall the deal and which document would fix each. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**6. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-46: <what you did>`, tag it `step-46-done` in **History**, and click **Push origin**.

## Testing targets

- The SSO tests pass, including that an identity provider can only admit users to its own company
- The sandbox resets nightly and holds only made-up data

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-46-enterprise-ready/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `gap-analysis.md` for three target accounts (by segment, no names), with a plan
- [ ] Customer documentation, a support playbook and service levels backed by measurements
- [ ] Single sign-on per company with Better Auth's SSO plugin, with tests
- [ ] A sandbox tenant and a demo environment
- [ ] Tenant isolation: a user from one company's identity provider can only ever join that company, and the sandbox can't reach any real customer's data, with tests
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-46-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [Better Auth: SSO plugin](https://better-auth.com/docs/plugins/sso)

---

← [Step 45: The Company Runs on Workers](../step-45-the-company-runs-on-workers/) · [Roadmap](../README.md#roadmap) · [Step 47: Build Go-to-Market](../step-47-build-go-to-market/) →
