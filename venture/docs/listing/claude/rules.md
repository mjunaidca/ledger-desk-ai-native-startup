# Claude's directory: its rules, and where Ledger Desk stands

*Rules read by Claude on 24 December 2026. The founder has to read them too: the step asks for it. "Meets" below comes from reading our code and notes. The connector was submitted on 25 December 2026 and is in review; the plugin has not been submitted.*

Sources, opened that day: [submitting a connector](https://claude.com/docs/connectors/building/submission.md), [pre-submission checklist](https://claude.com/docs/connectors/building/review-criteria.md), [software directory policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy), [testing and test accounts](https://claude.com/docs/connectors/building/testing.md), [submitting a plugin](https://claude.com/docs/plugins/submit.md).

A connector and a plugin are two separate submissions. A connector is scanned automatically and, by default, approved as a "Community" listing; the founder then presses Publish.

## The connector

| Rule | Ledger Desk today | State |
| --- | --- | --- |
| Reached over HTTPS, with OAuth sign-in | Yes | Meets |
| Every tool has a title and a read-only or destructive mark | The form (24 December) read 12 tools and asked for a title mark on each: the title was there, but not inside the marks (`annotations.title`). Live since 25 December, and the form then asked for none. Whether "not destructive" is right for each writing tool is still to be checked one by one | Meets since 25 December |
| Tool descriptions say what the tool does and don't steer Claude beyond it | Until 25 December the live ones broke the form's box: "Tool descriptions contain no instructions about model behavior, other tools…". Ours said, for example, "never work one out" and "use what_needs_me". The connector now has its own wording (`src/mcp/listed.ts`), with the guidance moved to the server's instructions. Live since 25 December: the form shows the new wording. Answers still carry instructions, such as "Before you reply…"; the form's box is about descriptions | Meets since 25 December |
| Every tool answers when called properly, with clear errors | Tested. The sleeping personal-details check, which refused a first question, was changed in step 35 and is on production since 24 December. Not every tool was run on production inside Claude, so the form's optional "Self-tested" box is left empty | Check |
| Doesn't move money | It doesn't. Bills are paid on Stripe's page | Meets |
| The server's address matches the service | `ledger-desk-prod.mr-junaid-ca.workers.dev`. Not our own domain | **Gap** |
| Public privacy policy | Live, for the made-up client only | Meets |
| Support contact | The support page is live, with a contact form; the listing form took its address | Meets |
| Public instructions | [`how-it-works.html`](../../../product/web/public/how-it-works.html) is live | Meets |
| 3 to 5 PNG screenshots, 1000 px wide or more, answer only, each with its prompt | The form had no place for screenshots on 24 December. Production's made-up client in my sign-in, Copperleaf, has no started November to show | Not asked for by the form |
| At least three working example prompts | Can come from step 34's questions | To make |
| A test account with sample data (asked for by email, only for "Verified" review) | The two sample clients exist. No reviewer account | To make |
| Submitted from a paid Claude plan | The founder has one | Meets |

## The plugin

| Rule | Ledger Desk today | State |
| --- | --- | --- |
| The plugin's GitHub repository is public before it goes live | Ledger Desk's code and evidence are in one repository. A small repository with only the plugin would keep them apart | To decide |
| Passes `claude plugin validate` and the portal's checks, with a README and a licence | Validation passes. The portal's checks have not run | Part done |
| The shared skill | Our expert approved it on 27 December 2026, as the founder reported (step 39). It is in the plugin since version 0.2.0, 28 December 2026, as an exact copy | Done |

## Assumed by Claude

- "Server address should match your service" is read as a risk, not a sure refusal. The page doesn't mention workers.dev.
