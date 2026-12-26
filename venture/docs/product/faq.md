# Questions people ask

*24 December 2026. No customer has asked these yet: Claude chose them from the procurement sources in the [gap analysis](../enterprise/gap-analysis.md).*

**Can the AI post to my client's books by itself?** No. A reviewer at your firm approves each entry with a passkey.

**Does it work with QuickBooks?** Not yet. A month comes in as CSV files, and approved entries are posted on our own ledger.

**How accurate is it?** We promise no number. Your reviewer sees the evidence for every entry.

**How long does a month take?** Our part took 10 to 45 seconds with small made-up clients. Most of a month is people answering and reviewing. We make no promise about time yet.

**What does it cost?** Our practice price is $25 for each client month your reviewer signs, $37 above 200 transactions, and $0.25 for each one above 400. Your first signed month is free. Everyone at your firm uses it free. [Pricing](../pricing.md).

**Can we use our own single sign-on?** Yes, with OpenID Connect or SAML. We tried it with Keycloak, a real provider's software that we ran ourselves. No firm has used it with its own provider yet. [How it works](roles-and-permissions.md#single-sign-on).

**Do you have a SOC 2 report?** No. We have [checked ourselves against it](../security/framework-review.md) and list what is missing.

**Do you require multi-factor sign-in?** Approving and signing need a passkey. Signing in doesn't: a password alone works. With single sign-on, live since 26 December 2026, your own provider can require it, and your owner can switch passwords off for everyone who has come in through it.

**What if you go out of business, or we leave?** You get a copy of your records first. [Data and deletion](data-and-deletion.md).

**Can our security team try it?** Yes, in a sandbox with made-up books. It is built and switched off on the live service today, so ask us first. Testing its security needs our written yes first.

**Is it tax software?** No. It prepares books. Tax stays with you.

**Who answers when it breaks?** The founder. [Support](../enterprise/support-playbook.md).

## Assumed by Claude

- None beyond the pages linked.
