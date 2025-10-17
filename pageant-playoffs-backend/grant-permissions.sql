-- Grant all permissions to authenticated and anon roles
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- Make sure service_role can bypass RLS
ALTER TABLE users FORCE ROW LEVEL SECURITY;
ALTER TABLE contests FORCE ROW LEVEL SECURITY;
ALTER TABLE contestants FORCE ROW LEVEL SECURITY;
ALTER TABLE votes FORCE ROW LEVEL SECURITY;
ALTER TABLE payments FORCE ROW LEVEL SECURITY;
ALTER TABLE comments FORCE ROW LEVEL SECURITY;
ALTER TABLE payouts FORCE ROW LEVEL SECURITY;

-- Drop all policies and create a simple one that allows service_role
DROP POLICY IF EXISTS "Enable all access for service role" ON users;
DROP POLICY IF EXISTS "Enable all access for service role" ON contests;
DROP POLICY IF EXISTS "Enable all access for service role" ON contestants;
DROP POLICY IF EXISTS "Enable all access for service role" ON votes;
DROP POLICY IF EXISTS "Enable all access for service role" ON payments;
DROP POLICY IF EXISTS "Enable all access for service role" ON comments;
DROP POLICY IF EXISTS "Enable all access for service role" ON payouts;

-- Create permissive policies for service_role
CREATE POLICY "service_role_all" ON users FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON contests FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON contestants FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON votes FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON payments FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON comments FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON payouts FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Also allow public read access to contests and contestants
CREATE POLICY "public_read_contests" ON contests FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_contestants" ON contestants FOR SELECT TO anon, authenticated USING (true);
