# The price check page

A public page for step 13: what a closed month of books costs a trades owner or an accounting practice today, set against Ledger Desk's two guessed plans, and how the price was built. Built by Claude as the founder's developer on 10 December 2026, at the founder's request; the founder set the prices and plans.

Published, private until the founder shares it: https://claude.ai/artifact/3pkGusaFSY7kiGBXjKWvgX

## Files

| File | What it is | Edit by hand? |
| --- | --- | --- |
| `index.html` | The page: layout, words and styles | Yes |
| `app.js` | Draws the page from the model, and holds the public prices it shows, between `/*anchors*/` and `/*end anchors*/` | Yes |
| `model.js`, `whatif.js`, `customer.js` | The tested TypeScript with its types stripped | No: run `npm run page` |

## Change it safely

1. Change the TypeScript (`../model.ts`, `../whatif.ts`, `../customer.ts`) and its tests first, then run `npm run page` in `venture/toolkit/cost-model` to remake the three page files.
2. Run `npx vitest run`. `../page.test.ts` fails if a page file no longer matches its TypeScript, if a public price on the page is not in its row of `venture/evidence/research/step-13-price-sources.md`, or if `app.js` makes a network call.
3. Look at it locally: the `price-check-page` preview in `.claude/launch.json` serves this folder at http://localhost:8765 with caching off.
4. Publish the five files to the same artifact again.

## What never goes on it

- A real person's name or contact details, a customer's data, or anything from an interview.
- The founder's name, or the fork's address (it contains the founder's handle).
- A figure that isn't from the tested model or the source register. Every guess stays labelled.
- A claim that Ledger Desk is for sale, or that a price is tested, before interviews say so.
