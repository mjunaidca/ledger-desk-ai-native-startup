# Roles and permissions

*24 December 2026, from the one table the product checks on every request (`product/src/auth/roles.ts`).*

| | Owner | Admin | Reviewer | Preparer | Viewer | Client contact |
| --- | --- | --- | --- | --- | --- | --- |
| Ask about their clients' books | yes | yes | yes | yes | yes | only where the month stands |
| Start a month, answer questions, report an expense | – | – | yes | yes | – | sends documents only |
| Approve entries and sign | – | – | **yes** | – | – | – |
| Restart a stopped month | – | – | yes | – | – | – |
| Press the stop switch | yes | yes | yes | yes | – | – |
| Invite, change roles, remove, assign clients | yes | yes | – | – | – | – |
| Bring in a client's month | yes | yes | confirms it | yes | – | – |
| Company keys, bills, activity log, single sign-on | yes | – | – | – | – | – |

- One person can hold two roles. An owner who works alone can also be the reviewer; everything then says "self-confirmed reviewer".
- A preparer, reviewer or viewer sees only the clients they are assigned to.
- **The AI has none of these roles.** It can't approve, sign or invite.
- The role is read from our database on every request, so a change works at once.
- A client contact can't be given a client from a page yet, so that role is not useful today.

## Single sign-on

*Live since 26 December 2026. We tried it with Keycloak, on made-up firms and not on the live service. No firm has used its own provider yet.*

Your people sign in with your firm's own identity provider, by OpenID Connect or SAML.

1. The owner opens **Your firm's own sign-in** on the home page and chooses the kind.
2. They give whoever runs your sign-in the addresses shown there, and type back what they get. OpenID Connect: issuer, client ID, client secret and three endpoint addresses. SAML: sign-in address, entity ID and signing certificate.
3. They prove the email domain is yours by adding the TXT record shown to your DNS. **Nobody can sign in this way until that is proved.**
4. The owner invites people as usual. On the sign-in page they press **Sign in with your firm** and type their work email.

What it does and doesn't do:

| | |
| --- | --- |
| Lets in | Only an email on your proved domain, invited to **your** firm. Your provider can never sign anyone in to another firm |
| Role | The one in the invitation. Your provider can't give or raise a role |
| Limits | One provider and one email domain a firm. Someone who has signed in this way belongs to your firm only: they can't use the same account in another firm, also after they leave or you change provider |
| Changing or removing your provider | Everyone it signed in is signed out at that moment, and their connected AI apps are cut off. They sign in again with a password or passkey they have here. The first time with a new provider they need one of those as well. Someone who has neither is removed and invited again, and gets a new account, so ask your people to add a passkey before you change |
| Someone who already has an account here | The first time, they sign in to it with their password or passkey, and we go on to your firm from there. An email address alone never opens an account that is already here. After that, your firm's sign-in is enough |
| Passwords | Work beside it, until the owner switches them off on the same page. That is possible once one person has signed in through your provider. Then everyone who has come in through your provider needs it, or a passkey. **Everyone else keeps their password**, or they would be locked out: owners (the way back if your provider breaks), clients, people who also belong to another firm, and members until their first time through your firm. The page lists them by email for the owner |
| Switching passwords off | Ends no open session: whoever is signed in stays in for up to seven days. The owner can switch them on again, with a passkey. Removing your provider lets passwords work again |
| Passkeys | Always work beside it |
| Approving and signing | Still need the reviewer's own passkey |
| Client secret | Kept in our database, not encrypted by us beyond the storage itself |

## When someone leaves

**Remove them on the home page.** That ends their access at once. Switching them off at your identity provider only stops the next sign-in through it: a session already open lasts up to seven days, and a password they have here still works, unless you switched passwords off and they had come in through your firm; a passkey works either way. Automatic removal (SCIM) is not built.

**If you give a leaver's email address to someone new,** remove the old member first, then invite the address again. If the old member had ever signed in through your provider, the new person gets an account of their own, and the old one's password, passkeys and sessions stop working then. If the old member only ever used a password here, the address stays with that account: write to us, and we free it. **A new provider doesn't change this:** it vouches for an address, not for who held it before, so the new person can't get in to the old account. They are told to ask you.

## Checking access

Each month the owner gets a list of who has access to what, to confirm. The activity log shows who worked in the firm, role changes, approvals, searches and opened documents. It doesn't show failed sign-ins, or the address or device used.

## Assumed by Claude

- The list and the log are in the live service since 23 December 2026 (security questionnaire, answers 4 and 7). `retention.md` still says otherwise and is out of date.
