# A firm's sign-in with a real provider's software, 26 December 2026

*Written by Claude. Every firm, person, password and domain is made up. No live service was touched, and it cost $0.*

Until today this step's sign-in had only met a provider we made up in our own tests. Here it met **Keycloak 26.4.0**, the open-source identity provider that companies run themselves. Keycloak showed its own sign-in page, checked the password and signed the answer with its own keys. Our side was the product's own sign-in code, over a throwaway Postgres. The code is that of commit `e76f8b1`; production runs the same product files, released as `510d970c`.

**Each firm's person got in to their own firm, and firm A's person was refused by firm B, with OpenID Connect and with SAML.** 11 of 11 checks passed ([output](run.txt)).

| What was tried | OpenID Connect | SAML |
| --- | --- | --- |
| An invited person signs in at their own firm's Keycloak | In, with the role the firm gave | In, with the role the firm gave |
| The same person again, from a new browser | The same account | The same account |
| Keycloak's true answer for firm A, brought to firm B's address | Refused, `invalid_state` | Refused, `saml_error` |
| Firm A's Keycloak names firm B's person, and signs it | Refused, `NOT_YOUR_DOMAIN` | Refused, `NOT_YOUR_DOMAIN` |
| Firm A's person types their password at firm B's Keycloak | Keycloak gives no answer to bring us | The same |
| Keycloak knows the person, and the firm did not invite them | Refused, `NOT_IN_FIRM` | Refused, `NOT_IN_FIRM` |
| The answer is changed after Keycloak signed it | Not tried here | Refused |

**The guards were broken on purpose** ([record](guards-broken.txt)). Without the check on the firm's domain, the "names firm B's person" check failed for both kinds. Without the invitation check, the "did not invite" check failed for both kinds.

## What this does not show

- **It is not a firm's own provider.** We ran Keycloak ourselves, with settings we chose. No firm has signed in its own way.
- **It says nothing about Microsoft Entra, Google Workspace or Okta.** Each has its own habits.
- **It did not run on Cloudflare,** on staging or on production. The code ran in Node.
- The browser was a few lines of code that follow the forms and keep the cookies.
- One Keycloak held both firms, each in its own realm, with its own keys and people.

## Run it again

It needs Java, Node 24, and Postgres with the vector extension.

1. Unpack [Keycloak 26.4.0](https://github.com/keycloak/keycloak/releases/tag/26.4.0). Start it with the settings below.
2. Copy `keycloak.node.ts` into `venture/product/test/native/`.
3. Run the test, then delete the copy. The file is kept here, and not with the product's tests, because it needs a Keycloak that is running.

```sh
KC_BOOTSTRAP_ADMIN_USERNAME=made-up-admin KC_BOOTSTRAP_ADMIN_PASSWORD=made-up-admin bin/kc.sh start-dev --http-port=8180 --hostname-strict=false --proxy-headers=xforwarded
```

```sh
npx vitest run --config vitest.native.config.ts --reporter=verbose test/native/keycloak.node.ts
```

## Assumed by Claude

- Two realms in one Keycloak stand for two firms' servers.
- `login.alder.example` and `login.birch.example` lead to the local Keycloak, and the DNS record that proves a domain is made up. Nobody owns these names.
- Production's product files are the same as this commit's, by step 47's [release record](../production-26-dec.md).
