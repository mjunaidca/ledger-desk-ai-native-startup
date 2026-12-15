-- The wall around the AI apps' sign-in tables (step 21). Applied by the database's owner after
-- src/auth/connector-schema.generated.sql. Same rule as step 20's: sign-in's role may use them, and the
-- door's role and everyone else may not read one. The signing key (jwks) is stored encrypted by Better Auth.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['jwks', 'oauthClient', 'oauthResource', 'oauthClientResource', 'oauthRefreshToken', 'oauthAccessToken', 'oauthConsent', 'oauthClientAssertion'] LOOP
    EXECUTE format('REVOKE ALL ON %I FROM PUBLIC, ledger_app', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON %I TO ledger_auth', t);
  END LOOP;
END $$;

-- Assumed by Claude:
-- - Better Auth 1.7.30 needs these eight tables and no more; the native test fails if a plugin upgrade adds one.
