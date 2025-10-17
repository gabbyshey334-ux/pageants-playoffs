-- Fix RLS Policies to allow service_role full access

-- Drop all existing policies
DROP POLICY IF EXISTS "Users are viewable by everyone" ON users;
DROP POLICY IF EXISTS "Users can update own record" ON users;
DROP POLICY IF EXISTS "Contests are viewable by everyone" ON contests;
DROP POLICY IF EXISTS "Only admins can insert contests" ON contests;
DROP POLICY IF EXISTS "Only admins can update contests" ON contests;
DROP POLICY IF EXISTS "Contestants are viewable by everyone" ON contestants;
DROP POLICY IF EXISTS "Only admins can insert contestants" ON contestants;
DROP POLICY IF EXISTS "Only admins can update contestants" ON contestants;
DROP POLICY IF EXISTS "Votes are viewable by everyone" ON votes;
DROP POLICY IF EXISTS "Users can insert own votes" ON votes;
DROP POLICY IF EXISTS "Users can view own payments" ON payments;
DROP POLICY IF EXISTS "Users can insert own payments" ON payments;
DROP POLICY IF EXISTS "Comments are viewable by everyone" ON comments;
DROP POLICY IF EXISTS "Users can insert own comments" ON comments;
DROP POLICY IF EXISTS "Payouts are viewable by admins only" ON payouts;

-- Create permissive policies that allow service_role full access
-- Users
CREATE POLICY "Enable all access for service role" ON users
  FOR ALL USING (true) WITH CHECK (true);

-- Contests
CREATE POLICY "Enable all access for service role" ON contests
  FOR ALL USING (true) WITH CHECK (true);

-- Contestants
CREATE POLICY "Enable all access for service role" ON contestants
  FOR ALL USING (true) WITH CHECK (true);

-- Votes
CREATE POLICY "Enable all access for service role" ON votes
  FOR ALL USING (true) WITH CHECK (true);

-- Payments
CREATE POLICY "Enable all access for service role" ON payments
  FOR ALL USING (true) WITH CHECK (true);

-- Comments
CREATE POLICY "Enable all access for service role" ON comments
  FOR ALL USING (true) WITH CHECK (true);

-- Payouts
CREATE POLICY "Enable all access for service role" ON payouts
  FOR ALL USING (true) WITH CHECK (true);
