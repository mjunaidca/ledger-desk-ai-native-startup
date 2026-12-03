# Competitor pricing pages, saved 2026-12-03

These are public pricing pages saved as evidence for step 4's competitor-teardown eval inputs. They contain no customer data and no personal data. One file was redacted to remove people's names (see below).

Fetched with `curl -sL -m 30` and a normal desktop browser User-Agent: plain GET requests, nothing posted or submitted. Each page was server-rendered (over 5 KB of visible text), so no PDF fallback was needed.

| File | URL (final URL after redirect) | Fetched (UTC) | HTTP | Bytes | sha256 | Prices match the condensed capture? |
| --- | --- | --- | --- | --- | --- | --- |
| `pilot-pricing-2026-12-03.html` | https://pilot.com/pricing | 2026-12-03T18:18:54Z | 200 | 238,280 | `17eb6a911cb16983c476ad0333c26a83235c862b4e86c41c9b71a9774d27f61a` | Yes, all 10 ($99, $100,000, $0, $1,000+, $2,000+, $2,450+, $2,450, $3,150, $5,250, $399/hr, 20%) |
| `bookkeeper360-pricing-2026-12-03-redacted.html` | https://www.bookkeeper360.com/pricing (→ https://bookkeeper360.com/pricing/) | 2026-12-03T18:18:55Z | 200 | 120,312 (redacted; original 126,486) | `4e5eda7cfb60bb8a3515b5e14f65687ffaba3d06de2a2dc3b7f4444682ed8349` (redacted; original `3f68cf439ba9d59223fc2b688078f1df56e1708a2f702a7a0556fbf227fbf226`) | Yes, all 9 ($400, $1,000, $1,200, $550, $1,600, $125, $200, $150, $750) and the 4.8 / 5 across 230+ Google reviews |
| `bench-pricing-2026-12-03.html` | https://bench.co/pricing (→ https://www.bench.co/pricing) | 2026-12-03T18:18:58Z | 200 | 51,423 | `f5682164be1fffcfbb46e515c29bf02c33a3d2586f0387a517cd603ac2505082` | Yes, all 12 ($399, $649, $199, $250K, $3,830, $6,230, $1,910, $699, $999, $300, $2,880, $1,200) |

**How the match was checked:** each price in `venture/skills/competitor-teardown/evals/*/files/*-pricing.txt` was searched for in the page's visible text (scripts and styles stripped) and read in context to confirm it belongs to the same plan. Pilot's $3,150 and $5,250 are split across HTML tags (`$ <span>3,150</span>`), so they match once the space is removed.

**Found on the page but left out of the condensed capture (omissions, not mismatches):** Pilot's "Just incorporated? Starts at $750/year" tax offer and its tax add-on fees; Bench's "Advisory on demand at $250 per call"; Bench's pre-discount annual prices ($7,788, $2,388 and similar).

**Redaction (Bookkeeper360 only):** the live page shows six customer testimonials with each reviewer's full name, photo and company. Those are real people's details, which the venture's privacy rule keeps out of Git, so the `<testimonial-grid>` block was replaced with an HTML comment, and the staff member's handle in the page's HubSpot booking links was replaced with `REDACTED-staff-handle`. Nothing else changed. The unredacted original's sha256 is recorded above; the original file is not in the repo.

**Company contacts removed (2026-12-03, at the founder's request):** the sales email and phone number in the Bookkeeper360 page and the info email in the Pilot page were replaced with `REDACTED-company-contact`, so no contact detail is in Git. Prices were not touched. New sha256 after this edit:
- `bookkeeper360-pricing-2026-12-03-redacted.html`: 10 replacements, 120402 bytes, sha256 `faed4b903dff760c057f6866ed4fdcfd947788ebeed42857efc7b16746431410`
- `pilot-pricing-2026-12-03.html`: 3 replacements, 238310 bytes, sha256 `c33f51dd924d107953301d10f5bcd668a815e8a0d74a8f71a7e2a460b19c7dac`
- Second pass, same day: the Pilot page still had its phone number in the page's structured data (`"telephone"`), which the first pass missed. It was replaced with `REDACTED-company-contact` (1 replacement). New size 238320 bytes, sha256 `4f487d567bd6882ca1de60da8dde5eeb771d0462b4a6a7484a894080e85b4247`. A scan of all three files for email addresses and phone numbers now finds none. (drafted by Claude, confirmed by me)
