-- The walls around step 24's two sign-in tables: the count of sign-in tries (F-18) and the reviewers the owner has
-- confirmed (F-17). Applied by the database's owner after src/auth/step24-schema.generated.sql. Same rule as the
-- other sign-in tables: sign-in's role only.
REVOKE ALL ON "rateLimit", "reviewerCheck" FROM PUBLIC, ledger_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON "rateLimit", "reviewerCheck" TO ledger_auth;
