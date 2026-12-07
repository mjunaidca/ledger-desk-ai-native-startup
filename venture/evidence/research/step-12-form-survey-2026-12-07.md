# Contact-form check, 7 December 2026

Drafted by Claude. IDs only: firm names and addresses stay in the private sheet.

**Question:** can Claude submit each drafted firm's contact form in the founder's Chrome, inside its limits (no "prove you're human" check, no required phone number)?

**Method:** each contact page was opened in the founder's Chrome between 13:50 and 14:15 UTC. Claude read the form's fields and looked for reCAPTCHA, hCaptcha and Turnstile on the page. Nothing was submitted except H-026. The cloud machine could not open these sites (its network rules refuse them), so the check ran only in his Chrome.

| Result | Count | IDs |
| --- | --- | --- |
| Sent | 1 | H-026 (form, 14:01 UTC) |
| Blocked: required phone, robot check, or both | 22 | H-004, 009, 014, 016, 022, 024, 034, 046, 052, 054, 056, 060, 062, 066, 068, 070, 072, 074, 078, 084, 086, 088 |
| No form found on the page | 5 | H-006, 018, 036, 048, 076 |
| Could not be read | 9 | H-008, 012, 032, 042, 058, 064, 080, 082, 090 |
| Not checked (they list an email) | 4 | H-092, 094, 096, 098 |

Of the 23 forms Claude could read, 1 let it through.

## Why each was blocked

- Required phone only: H-004, 046, 052, 074, 086. A phone number would open these five.
- Required phone, and the page mentions a captcha: H-034, 062.
- Required phone, no message box: H-054.
- reCAPTCHA only: H-009, 022. Turnstile: H-016.
- Required phone and reCAPTCHA: H-014, 024, 056, 060, 066, 068, 070, 072, 078, 084, 088.

## Why nine could not be read

H-008 the form box stays empty until cookies are accepted. H-012, 042, 058, 064 the page did not finish loading. H-032, 080 the form is an embedded Housecall Pro window. H-082 the site showed its own block page. H-090 a several-step form, not tested.

## Limits of this check

- "Robot check" means reCAPTCHA, hCaptcha or Turnstile code is on the page. Some of these never show a puzzle, but Claude skips them all.
- "Required" is read from the form's own markings. A form can still refuse on submit.
- H-026's form emptied itself after Send with no error. The "thanks" line was not seen on screen, so it is recorded as sent, not as confirmed received.
