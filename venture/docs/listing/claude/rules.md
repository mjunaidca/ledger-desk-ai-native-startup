# Claude's directory: its rules, and where Ledger Desk stands

*Rules read by Claude on 24 December 2026. The founder has to read them too: the step asks for it. "Meets" below comes from reading our code and notes; nothing has been submitted.*

Sources, opened that day: [submitting a connector](https://claude.com/docs/connectors/building/submission.md), [pre-submission checklist](https://claude.com/docs/connectors/building/review-criteria.md), [software directory policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy), [testing and test accounts](https://claude.com/docs/connectors/building/testing.md), [submitting a plugin](https://claude.com/docs/plugins/submit.md).

A connector and a plugin are two separate submissions. A connector is scanned automatically and, by default, approved as a "Community" listing; the founder then presses Publish.

## The connector

| Rule | Ledger Desk today | State |
| --- | --- | --- |
| Reached over HTTPS, with OAuth sign-in | Yes | Meets |
| Every tool has a title and a read-only or destructive mark | Every tool registered in `src/mcp/server.ts` has them. Whether "not destructive" is right for each writing tool is still to be checked one by one | Check |
| Tool descriptions say what the tool does and don't steer Claude beyond it | Not reviewed against this rule. Some answers also carry instructions, such as "Before you reply…" | Check |
| Every tool answers when called properly, with clear errors | Tested. The sleeping personal-details check, which refused a first question, was changed in step 35; production does not have that yet | After the release |
| Doesn't move money | It doesn't. Bills are paid on Stripe's page | Meets |
| The server's address matches the service | `ledger-desk-prod.mr-junaid-ca.workers.dev`. Not our own domain | **Gap** |
| Public privacy policy | Written for the made-up client; not live | Waits for the release |
| Support contact | The support page has a contact form; no email address is shown | Ready on staging; if the form insists on an email, the founder types it there |
| Public instructions | [`how-it-works.html`](../../../product/web/public/how-it-works.html) is written; not live | Waits for the release |
| 3 to 5 PNG screenshots, 1000 px wide or more, answer only, each with its prompt | We have screenshots, not cut this way | To make |
| At least three working example prompts | Can come from step 34's questions | To make |
| A test account with sample data (asked for by email, only for "Verified" review) | The two sample clients exist. No reviewer account | To make |
| Submitted from a paid Claude plan | The founder has one | Meets |

## The plugin

| Rule | Ledger Desk today | State |
| --- | --- | --- |
| The plugin's GitHub repository is public before it goes live | Ledger Desk's code and evidence are in one repository. A small repository with only the plugin would keep them apart | To decide |
| Passes `claude plugin validate` and the portal's checks, with a README and a licence | Validation passes. The portal's checks have not run | Part done |
| The shared skill | Waits for the expert's approval (step 39) | Waits |

## Assumed by Claude

- "Server address should match your service" is read as a risk, not a sure refusal. The page doesn't mention workers.dev.
