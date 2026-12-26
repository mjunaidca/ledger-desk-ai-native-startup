-- Step 47: the walls around single sign-on's two tables, applied by the database's owner after
-- src/auth/sso-schema.generated.sql. The rule: one firm's identity provider can only ever let people into that firm.
-- src/auth/sso.ts keeps it and gives the reasons; here the database keeps it too, also between two requests at once.

-- Sign-in's role only, as for its other tables. The rows hold each firm's client secret.
REVOKE ALL ON "ssoProvider" FROM PUBLIC, ledger_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON "ssoProvider" TO ledger_auth;

-- A provider belongs to a firm, and its ID says which. One a firm; and only one firm holds a proven domain.
ALTER TABLE "ssoProvider"
  ADD CONSTRAINT sso_provider_of_one_firm CHECK ("organizationId" IS NOT NULL AND "providerId" = 'sso-' || "organizationId"),
  ADD CONSTRAINT sso_domain_plain CHECK ("domain" ~ '^[a-z0-9.-]+$'),
  ADD CONSTRAINT sso_firm_exists FOREIGN KEY ("organizationId") REFERENCES "organization" ("id");
CREATE UNIQUE INDEX sso_one_firm_a_domain ON "ssoProvider" ("domain") WHERE "domainVerified";

-- A provider and an invitation are the firm's, not the person's who set them up. That person may leave this firm and be
-- deleted with another one; Better Auth's own link would then delete this firm's provider, and sign its people out
-- (Codex's review, 25 December 2026). So the name is forgotten and the row stays. Whoever is this firm's owner runs it.
ALTER TABLE "ssoProvider" ALTER COLUMN "userId" DROP NOT NULL, DROP CONSTRAINT "ssoProvider_userId_fkey",
  ADD CONSTRAINT "ssoProvider_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" (id) ON DELETE SET NULL;
ALTER TABLE "invitation" ALTER COLUMN "inviterId" DROP NOT NULL, DROP CONSTRAINT "invitation_inviterId_fkey",
  ADD CONSTRAINT "invitation_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES "user" (id) ON DELETE SET NULL;

-- Which firm's provider has ever opened a person's account. Written here and nowhere else, and gone only with the person:
-- the account link can go (the provider is removed, or a library's own route unlinks it) while a session or passkey the
-- provider's keeper got through it lives on, so the rule below must not rest on the link.
REVOKE ALL ON "ssoTie" FROM PUBLIC, ledger_app, ledger_auth;
GRANT SELECT ON "ssoTie" TO ledger_auth;

-- A firm whose owner switched passwords off (founder's pick, 26 December 2026). It hangs on the provider and goes with it, so a
-- firm that removes its sign-in, or leaves, has its passwords back and nobody is locked out by a row left behind.
REVOKE ALL ON "ssoOnly" FROM PUBLIC, ledger_app;
GRANT SELECT, INSERT, DELETE ON "ssoOnly" TO ledger_auth;
ALTER TABLE "ssoOnly" ADD CONSTRAINT sso_only_with_provider FOREIGN KEY ("providerId") REFERENCES "ssoProvider" ("providerId") ON DELETE CASCADE;

-- A person who has signed in through a firm's provider belongs to that firm alone. Asked from both sides; each writes the
-- person's row first, unchanged, so joining a second firm and being tied to a provider cannot both pass at the same moment.
-- A write and not only a lock: a transaction whose view of the database is fixed (REPEATABLE READ) would wait for a lock
-- and then still not see what the other did; after a write the database stops it.
CREATE FUNCTION sso_one_firm() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF TG_TABLE_NAME = 'account' THEN
    IF NEW."providerId" NOT LIKE 'sso-%' THEN RETURN NEW; END IF;
    UPDATE "user" SET "updatedAt" = "updatedAt" WHERE id = NEW."userId";
    IF EXISTS (SELECT 1 FROM "member" m WHERE m."userId" = NEW."userId" AND 'sso-' || m."organizationId" <> NEW."providerId")
       OR EXISTS (SELECT 1 FROM "ssoTie" t WHERE t."userId" = NEW."userId" AND 'sso-' || t."organizationId" <> NEW."providerId")
       OR EXISTS (SELECT 1 FROM "account" a WHERE a."userId" = NEW."userId" AND a."providerId" LIKE 'sso-%' AND a.id <> NEW.id) THEN
      RAISE EXCEPTION 'SSO_ONE_FIRM: this person belongs to another firm, or is tied to another sign-in' USING ERRCODE = 'check_violation';
    END IF;
    INSERT INTO "ssoTie" (id, "userId", "organizationId") VALUES (gen_random_uuid()::text, NEW."userId", substr(NEW."providerId", 5)) ON CONFLICT ("userId") DO NOTHING;
  ELSE
    UPDATE "user" SET "updatedAt" = "updatedAt" WHERE id = NEW."userId";
    IF EXISTS (SELECT 1 FROM "ssoTie" t WHERE t."userId" = NEW."userId" AND t."organizationId" <> NEW."organizationId") THEN
      RAISE EXCEPTION 'SSO_ONE_FIRM: this person signs in through another firm''s own sign-in' USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION sso_one_firm() FROM PUBLIC;
CREATE TRIGGER sso_one_firm BEFORE INSERT OR UPDATE OF "userId", "providerId" ON "account" FOR EACH ROW EXECUTE FUNCTION sso_one_firm();
CREATE TRIGGER sso_one_firm BEFORE INSERT OR UPDATE OF "userId", "organizationId" ON "member" FOR EACH ROW EXECUTE FUNCTION sso_one_firm();

-- A provider that is removed takes with it every session and AI app connection of the people it signed in, and their
-- links to it. If it was removed because somebody else had got hold of it, they are out at that moment; and a new provider
-- whose numbers happen to match the old one's opens nobody's account. Passkeys stay: they may be the only way back in.
CREATE FUNCTION sso_provider_gone() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['session', 'oauthConsent', 'oauthAccessToken', 'oauthRefreshToken'] LOOP
    EXECUTE format('DELETE FROM %I WHERE "userId" IN (SELECT "userId" FROM "ssoTie" WHERE "organizationId" = $1)', t) USING OLD."organizationId";
  END LOOP;
  DELETE FROM "account" WHERE "providerId" = OLD."providerId";
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION sso_provider_gone() FROM PUBLIC;
CREATE TRIGGER sso_provider_gone AFTER DELETE ON "ssoProvider" FOR EACH ROW EXECUTE FUNCTION sso_provider_gone();

-- Once a firm has asked to be deleted, nobody sets a provider up for it again: it would block the firm's last delete.
CREATE FUNCTION sso_not_leaving() RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF firm_leaving(NEW."organizationId") THEN
    RAISE EXCEPTION 'FIRM_LEAVING: this firm is being deleted' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
-- Every column but the setter's: forgetting a person who is deleted with another firm must not be stopped by this firm's leaving.
CREATE TRIGGER sso_not_leaving BEFORE INSERT OR UPDATE OF issuer, "oidcConfig", "samlConfig", "providerId", "organizationId", "domain", "domainVerified" ON "ssoProvider" FOR EACH ROW EXECUTE FUNCTION sso_not_leaving();

-- A firm that leaves takes its provider, and the secret in it, with it: one more store in the deletion's sign-in part
-- (src/deletion/schema.sql, src/deletion/delete-firm.ts), and one more thing its check looks for. So do people the firm
-- removed earlier: they are nobody's members, and only their tie says whose they were.
ALTER FUNCTION deletion_sign_in(text) RENAME TO deletion_sign_in_before_sso;
REVOKE ALL ON FUNCTION deletion_sign_in_before_sso(text) FROM PUBLIC, firm_eraser;
CREATE FUNCTION deletion_sign_in(p_store text) RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  f text := nullif(current_setting('app.erasing', true), '');
  former constant text := 'SELECT t."userId" FROM "ssoTie" t WHERE t."organizationId" = $1 AND NOT EXISTS (SELECT 1 FROM "member" m WHERE m."userId" = t."userId")';
  ways constant text[] := ARRAY['auth:session', 'auth:oauthConsent', 'auth:oauthAccessToken', 'auth:oauthRefreshToken', 'auth:passkey', 'auth:account'];
  s text; n bigint := 0; total bigint;
BEGIN
  IF f IS NULL OR NOT firm_run_open(f) THEN
    RAISE EXCEPTION 'NO_OPEN_RUN: sign-in is deleted only for a firm whose deletion run is open' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF p_store = 'auth:ssoProvider' THEN
    DELETE FROM "verification" WHERE identifier = '_ledger-desk-sso-' || f;
    DELETE FROM "ssoProvider" WHERE "organizationId" = f;
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN n;
  END IF;
  total := deletion_sign_in_before_sso(p_store);
  IF p_store = ANY (ways) OR p_store = 'auth:user' THEN
    PERFORM set_config('app.erasing_sign_in', f, true);
    EXECUTE format('DELETE FROM %I WHERE %I IN (%s)', substr(p_store, 6), CASE p_store WHEN 'auth:user' THEN 'id' ELSE 'userId' END, former) USING f;
    GET DIAGNOSTICS n = ROW_COUNT;
    PERFORM set_config('app.erasing_sign_in', '', true);
    total := total + n;
  ELSIF p_store = 'check:content' THEN
    SELECT total + count(*) INTO total FROM "ssoProvider" WHERE "organizationId" = f;
    FOREACH s IN ARRAY ways LOOP
      EXECUTE format('SELECT count(*) FROM %I WHERE "userId" IN (%s)', substr(s, 6), former) INTO n USING f;
      total := total + n;
    END LOOP;
  ELSIF p_store = 'check:proof' THEN
    SELECT total + count(*) INTO total FROM "ssoTie" WHERE "organizationId" = f;
  END IF;
  RETURN total;
END $$;
REVOKE ALL ON FUNCTION deletion_sign_in(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION deletion_sign_in(text) TO firm_eraser;

-- Assumed by Claude:
-- - A firm's proof record "_ledger-desk-sso-<firm>" in sign-in's verification table goes with the provider; other rows there expire by themselves.
-- - A passkey somebody added while the provider was in the wrong hands stays when the provider is removed. It opens that one
--   firm only; the owner removes the member to end it.
