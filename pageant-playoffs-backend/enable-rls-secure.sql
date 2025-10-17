-- Re-enable RLS with proper policies for production

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE contests ENABLE ROW LEVEL SECURITY;
ALTER TABLE contestants ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies
DROP POLICY IF EXISTS "service_role_all" ON users;
DROP POLICY IF EXISTS "service_role_all" ON contests;
DROP POLICY IF EXISTS "service_role_all" ON contestants;
DROP POLICY IF EXISTS "service_role_all" ON votes;
DROP POLICY IF EXISTS "service_role_all" ON payments;
DROP POLICY IF EXISTS "service_role_all" ON comments;
DROP POLICY IF EXISTS "service_role_all" ON payouts;
DROP POLICY IF EXISTS "public_read_contests" ON contests;
DROP POLICY IF EXISTS "public_read_contestants" ON contestants;

-- Users: Public can read, users can update their own
CREATE POLICY "users_public_read" ON users FOR SELECT USING (true);
CREATE POLICY "users_update_own" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "users_insert_own" ON users FOR INSERT WITH CHECK (auth.uid() = id);

-- Contests: Public read, service_role can manage
CREATE POLICY "contests_public_read" ON contests FOR SELECT USING (true);
CREATE POLICY "contests_service_manage" ON contests FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Contestants: Public read, service_role can manage
CREATE POLICY "contestants_public_read" ON contestants FOR SELECT USING (true);
CREATE POLICY "contestants_service_manage" ON contestants FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Votes: Public read, authenticated users can insert their own
CREATE POLICY "votes_public_read" ON votes FOR SELECT USING (true);
CREATE POLICY "votes_insert_own" ON votes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "votes_service_manage" ON votes FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Payments: Users can view/insert their own, service_role can manage
CREATE POLICY "payments_view_own" ON payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "payments_insert_own" ON payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "payments_service_manage" ON payments FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Comments: Public can read approved, users can insert their own
CREATE POLICY "comments_public_read" ON comments FOR SELECT USING (is_approved = true);
CREATE POLICY "comments_insert_own" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "comments_service_manage" ON comments FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Payouts: Only service_role can access
CREATE POLICY "payouts_service_only" ON payouts FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT SELECT ON contests, contestants TO anon, authenticated;
GRANT SELECT, INSERT ON votes TO authenticated;
GRANT SELECT, INSERT ON payments TO authenticated;
GRANT SELECT ON users TO anon, authenticated;
GRANT INSERT, UPDATE ON users TO authenticated;
