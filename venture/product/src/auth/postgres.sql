-- Sign-in's tables in Postgres (step 20). Applied by the database's owner after Better Auth's own
-- tables (src/auth/schema.generated.sql) and after the door's records (src/dsor/records/schema.sql).
--
-- Two walls between sign-in and the records:
-- - ledger_auth (what sign-in's own login acts as) may read and write sign-in's tables and nothing else.
-- - ledger_app (what the door's login acts as) may not read sign-in's tables at all: no password
--   hash, session token or passkey is ever within its reach.
--
-- One source for who is in a firm: Better Auth's "organization" and "member" tables. A trigger copies
-- each change into the door's own door_firms and door_members in the same transaction, so the two can
-- never disagree after a commit. Removing a person also removes their client assignments.

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_auth') THEN
    CREATE ROLE ledger_auth NOLOGIN NOBYPASSRLS;
  END IF;
END $$;

GRANT SELECT, INSERT, UPDATE, DELETE ON "user", "session", "account", "verification", "organization", "member", "invitation", "passkey" TO ledger_auth;
REVOKE ALL ON "user", "session", "account", "verification", "organization", "member", "invitation", "passkey" FROM ledger_app;
REVOKE ALL ON "user", "session", "account", "verification", "organization", "member", "invitation", "passkey" FROM PUBLIC;

-- The door's firm, created with the organization. The exception limit starts at the rulebook's
-- default and is the firm's own setting to change.
CREATE FUNCTION auth_copy_firm() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM set_config('app.firm_id', NEW.id, true);
  INSERT INTO door_firms (firm_id, exception_limit) VALUES (NEW.id, '1000.00') ON CONFLICT (firm_id) DO NOTHING;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION auth_copy_firm() FROM PUBLIC;
CREATE TRIGGER auth_copy_firm AFTER INSERT ON "organization" FOR EACH ROW EXECUTE FUNCTION auth_copy_firm();

-- The door's members, kept equal to the firm's members.
CREATE FUNCTION auth_copy_member() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    PERFORM set_config('app.firm_id', OLD."organizationId", true);
    IF TG_OP = 'DELETE' OR NEW."userId" IS DISTINCT FROM OLD."userId" OR NEW."organizationId" IS DISTINCT FROM OLD."organizationId" THEN
      DELETE FROM door_assignments WHERE firm_id = OLD."organizationId" AND user_id = OLD."userId";
      DELETE FROM door_members WHERE firm_id = OLD."organizationId" AND user_id = OLD."userId";
    END IF;
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    PERFORM set_config('app.firm_id', NEW."organizationId", true);
    INSERT INTO door_members (firm_id, user_id, role, kind, position)
      VALUES (NEW."organizationId", NEW."userId", NEW.role, 'human',
              (SELECT coalesce(max(position), 0) + 1 FROM door_members WHERE firm_id = NEW."organizationId"))
      ON CONFLICT (firm_id, user_id) DO UPDATE SET role = EXCLUDED.role;
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION auth_copy_member() FROM PUBLIC;
CREATE TRIGGER auth_copy_member AFTER INSERT OR UPDATE OR DELETE ON "member" FOR EACH ROW EXECUTE FUNCTION auth_copy_member();

-- A firm's organization is never deleted while the door has records of it: its decisions and the
-- case file are kept (the deletion path is step 30).
CREATE FUNCTION auth_keep_firm() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  RAISE EXCEPTION 'A firm is not deleted here: its records are kept until the deletion path (step 30) is built.';
END $$;
REVOKE ALL ON FUNCTION auth_keep_firm() FROM PUBLIC;
CREATE TRIGGER auth_keep_firm BEFORE DELETE ON "organization" FOR EACH ROW EXECUTE FUNCTION auth_keep_firm();

-- Assumed by Claude (14 December 2026):
-- - A new firm's exception limit starts at 1000.00, the value every made-up firm used so far; the firm changes it in its settings.
-- - Better Auth's tables keep their default names and camelCase columns.
-- - door_members rows are written only here and by the owner's own set-up, never by the Worker.
