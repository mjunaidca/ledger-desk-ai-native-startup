# Codex's review of step 32, round 1, and what was done

22 December 2026. Codex read the code and ran nothing. Written by Claude. One round, as the project's rule says; Codex has not seen the fixes.

| # | Severity | Finding | What was done |
| --- | --- | --- | --- |
| 1 | High | A slow older upload could become the current policy | Fixed. Every finished upload is on record with the time we received it; one that finishes after a newer one is put aside (`document_uploads`, `src/search/ingest.ts`) |
| 2 | High | The embeddings model was called without asking the budget or the stop switch, and its cost was not counted | Fixed, for searches and uploads (`src/search/embed-spend.ts`) |
| 3 | High | The uploaded original and its title are stored unmasked, and the document's short name is kept as typed | Partly. The original stays unmasked in the client's evidence folder on purpose, as `personal-data-flows.md` says, like every other document a client sends; the notes now say so plainly. A short name that seems to hold a personal detail is now refused |
| 4 | Medium | A phone or account number only the filter sees was still sent in a question | Fixed for search questions; a chart code of four or five digits, an amount and a name stay (`src/privacy/clean.ts`) |
| 5 | Medium | Work that failed for good was never started again, though the person was told "received" | Fixed: sending the same upload again restarts it. There is still no page that shows an upload's progress |
| 6 | Medium | The build accepted a wrong line shown beside a right one | Fixed: any wrong line fails the build, except f01, which is on record by name |
| 7 | Medium | The approved rules had no command to publish them, and silence did not say they were missing | Fixed: `scripts/publish-knowledge.sh`, written and not yet run on any database; silence now says when the rules were never loaded |
| 8 | Low | The guard script counted any failing test | Fixed: each break names the test that must fail; 34 of 34 noticed |
| 9 | Low | The notes have no grades and no reflection yet | They come at the close |
| 10 | Medium, a guess | Words inside a document could steer the model | Not tested yet with the real model. The search only shows a line; it cannot act, approve or post |
| 11 | Low, a guess | The same AI wrote the documents, the questions and the test word list | True, and said in NOTES. The fix is questions from a real firm |

## Assumed by Claude

- Finding 3's original stays unmasked because step 31's flows table says so. The founder has not been asked about it on its own; Claude asks at this review.
