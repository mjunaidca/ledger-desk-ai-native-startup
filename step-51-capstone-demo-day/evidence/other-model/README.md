# What moving to another model provider touches in our code

*Written by Claude, 27 December 2026. No AI model was asked, nothing was paid, and nothing was released.*

The academy's fourth test asks that the founder can change the model provider without rewriting the core. This page shows how much of our code that takes. **It doesn't show that another model is good enough, and it isn't the drill:** the live worker has not been switched.

## What was done

On 26 December our worker was tried on GLM-5.3, by Z.ai, run by Cloudflare, on a test branch ([23 of 30 right, 27 needed](../../../step-45-your-moat/evidence/second-model/second-try/README.md)). The product has had releases since. On 27 December the same code was put on main `aa679072` again ([the change](second-model-on-aa679072.patch)). One place in `close-worker.ts` had changed on both sides and was joined by hand.

| Part | Changed |
| --- | --- |
| The worker | `src/worker/close-worker.ts`: 14 lines added, 2 taken out. `src/worker/document-words.ts`: new, 52 lines |
| Packages | One new, `unpdf`, which reads the words in a PDF |
| Tests and their set-up | Four files |
| The door to the books, the rules, approvals, the walls between firms, the database, the connector | Nothing |

The change is there because the other model can't read a PDF. It gets the PDF's words. Claude still gets the PDF.

## What was run

- The type check passed.
- The tests of the new file and of the choice of model: 26 of 26.
- The 30 cases with made-up answers in place of a model's: [29 of 30](rehearsal.txt). The one that failed, sim-114, fails here because our product refuses the entry its made-up answer proposes. It failed in the rehearsal of 26 December too.

The product's whole test suites were not run with this change.

## What is still open

- A second model that passes the main job.
- The drill: switch the live worker to it once, and back.
- Only the chat's work was tried on another model, on PDFs with real text. Preparing a whole month, photos and scans were not.

## Assumed by Claude

- "The core" means the parts in the table's last row.
