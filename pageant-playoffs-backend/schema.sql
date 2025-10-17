-- PageantPlayoffs Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  photo_url TEXT,
  facebook_id TEXT,
  last_free_vote TIMESTAMP WITH TIME ZONE,
  total_votes_purchased INTEGER DEFAULT 0,
  total_spent DECIMAL(10, 2) DEFAULT 0,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contests table
CREATE TABLE IF NOT EXISTS contests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('city', 'state', 'national')),
  state TEXT,
  parent_contest_id UUID REFERENCES contests(id),
  max_contestants INTEGER DEFAULT 100,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  voting_war_start TIMESTAMP WITH TIME ZONE,
  prize_percentage DECIMAL(5, 4) DEFAULT 0.15,
  prize_pool DECIMAL(10, 2) DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contestants table
CREATE TABLE IF NOT EXISTS contestants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  photo_url TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  contest_id UUID REFERENCES contests(id) ON DELETE CASCADE,
  round TEXT DEFAULT 'city',
  total_votes INTEGER DEFAULT 0,
  current_rank INTEGER DEFAULT 0,
  prize_amount DECIMAL(10, 2) DEFAULT 0,
  stripe_connect_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Votes table
CREATE TABLE IF NOT EXISTS votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  contestant_id UUID REFERENCES contestants(id) ON DELETE CASCADE,
  contest_id UUID REFERENCES contests(id) ON DELETE CASCADE,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('free', 'paid')),
  vote_count INTEGER NOT NULL DEFAULT 1,
  amount_paid DECIMAL(10, 2) DEFAULT 0,
  stripe_payment_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  contestant_id UUID REFERENCES contestants(id) ON DELETE CASCADE,
  stripe_payment_intent_id TEXT UNIQUE NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  vote_count INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed')),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments table
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  contestant_id UUID REFERENCES contestants(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payouts table
CREATE TABLE IF NOT EXISTS payouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contestant_id UUID REFERENCES contestants(id) ON DELETE CASCADE,
  contest_id UUID REFERENCES contests(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  stripe_transfer_id TEXT,
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_contestants_contest_id ON contestants(contest_id);
CREATE INDEX IF NOT EXISTS idx_contestants_rank ON contestants(current_rank);
CREATE INDEX IF NOT EXISTS idx_votes_user_id ON votes(user_id);
CREATE INDEX IF NOT EXISTS idx_votes_contestant_id ON votes(contestant_id);
CREATE INDEX IF NOT EXISTS idx_votes_contest_id ON votes(contest_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_contestant_id ON comments(contestant_id);
CREATE INDEX IF NOT EXISTS idx_contests_active ON contests(is_active);

-- Drop existing functions to avoid conflicts
DROP FUNCTION IF EXISTS try_free_vote(UUID, UUID, TIMESTAMP WITH TIME ZONE);
DROP FUNCTION IF EXISTS refresh_rankings(UUID);
DROP FUNCTION IF EXISTS calculate_prize_pools(UUID);
DROP FUNCTION IF EXISTS advance_contestants(UUID);

-- Function: Try free vote (with 10-minute cooldown)
CREATE OR REPLACE FUNCTION try_free_vote(
  p_user_id UUID,
  p_contestant_id UUID,
  p_now TIMESTAMP WITH TIME ZONE
)
RETURNS TABLE (
  contest_id UUID,
  new_total_votes INTEGER,
  new_rank INTEGER
) AS $$
DECLARE
  v_last_vote TIMESTAMP WITH TIME ZONE;
  v_contest_id UUID;
  v_new_total INTEGER;
  v_new_rank INTEGER;
BEGIN
  -- Get last free vote time
  SELECT last_free_vote INTO v_last_vote
  FROM users
  WHERE id = p_user_id;

  -- Check cooldown (10 minutes)
  IF v_last_vote IS NOT NULL AND (p_now - v_last_vote) < INTERVAL '10 minutes' THEN
    RETURN;
  END IF;

  -- Get contest_id
  SELECT c.contest_id INTO v_contest_id
  FROM contestants c
  WHERE c.id = p_contestant_id;

  IF v_contest_id IS NULL THEN
    RETURN;
  END IF;

  -- Insert vote
  INSERT INTO votes (user_id, contestant_id, contest_id, vote_type, vote_count)
  VALUES (p_user_id, p_contestant_id, v_contest_id, 'free', 1);

  -- Update user's last free vote
  UPDATE users
  SET last_free_vote = p_now
  WHERE id = p_user_id;

  -- Update contestant's total votes
  UPDATE contestants
  SET total_votes = total_votes + 1
  WHERE id = p_contestant_id
  RETURNING total_votes INTO v_new_total;

  -- Recalculate rankings
  PERFORM refresh_rankings(v_contest_id);

  -- Get new rank
  SELECT current_rank INTO v_new_rank
  FROM contestants
  WHERE id = p_contestant_id;

  RETURN QUERY SELECT v_contest_id, v_new_total, v_new_rank;
END;
$$ LANGUAGE plpgsql;

-- Function: Refresh rankings for a contest
CREATE OR REPLACE FUNCTION refresh_rankings(p_contest_id UUID)
RETURNS VOID AS $$
BEGIN
  WITH ranked AS (
    SELECT 
      id,
      ROW_NUMBER() OVER (ORDER BY total_votes DESC, created_at ASC) as rank
    FROM contestants
    WHERE contest_id = p_contest_id
  )
  UPDATE contestants c
  SET current_rank = r.rank
  FROM ranked r
  WHERE c.id = r.id;
END;
$$ LANGUAGE plpgsql;

-- Function: Calculate prize pools
CREATE OR REPLACE FUNCTION calculate_prize_pools(p_contest_id UUID)
RETURNS VOID AS $$
DECLARE
  v_total_revenue DECIMAL(10, 2);
  v_prize_percentage DECIMAL(5, 4);
  v_total_prize DECIMAL(10, 2);
BEGIN
  -- Get contest prize percentage
  SELECT prize_percentage INTO v_prize_percentage
  FROM contests
  WHERE id = p_contest_id;

  -- Calculate total revenue for this contest
  SELECT COALESCE(SUM(p.amount), 0) INTO v_total_revenue
  FROM payments p
  JOIN contestants c ON p.contestant_id = c.id
  WHERE c.contest_id = p_contest_id
    AND p.status = 'completed';

  -- Calculate total prize pool
  v_total_prize := v_total_revenue * v_prize_percentage;

  -- Update contest prize pool
  UPDATE contests
  SET prize_pool = v_total_prize
  WHERE id = p_contest_id;

  -- Distribute prizes to top contestants (example: top 3)
  WITH ranked_contestants AS (
    SELECT id, current_rank, total_votes
    FROM contestants
    WHERE contest_id = p_contest_id
    ORDER BY current_rank
    LIMIT 3
  )
  UPDATE contestants c
  SET prize_amount = CASE
    WHEN c.current_rank = 1 THEN v_total_prize * 0.50
    WHEN c.current_rank = 2 THEN v_total_prize * 0.30
    WHEN c.current_rank = 3 THEN v_total_prize * 0.20
    ELSE 0
  END
  FROM ranked_contestants rc
  WHERE c.id = rc.id;
END;
$$ LANGUAGE plpgsql;

-- Function: Advance contestants to next round
CREATE OR REPLACE FUNCTION advance_contestants(p_contest_id UUID)
RETURNS TABLE (contestant_id UUID) AS $$
BEGIN
  RETURN QUERY
  SELECT id
  FROM contestants
  WHERE contest_id = p_contest_id
    AND current_rank <= 10;
END;
$$ LANGUAGE plpgsql;

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE contests ENABLE ROW LEVEL SECURITY;
ALTER TABLE contestants ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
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

-- RLS Policies (Allow all for service role, restrict for anon/authenticated)
-- Users
CREATE POLICY "Users are viewable by everyone" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update own record" ON users FOR UPDATE USING (auth.uid() = id);

-- Contests
CREATE POLICY "Contests are viewable by everyone" ON contests FOR SELECT USING (true);
CREATE POLICY "Only admins can insert contests" ON contests FOR INSERT WITH CHECK (false);
CREATE POLICY "Only admins can update contests" ON contests FOR UPDATE USING (false);

-- Contestants
CREATE POLICY "Contestants are viewable by everyone" ON contestants FOR SELECT USING (true);
CREATE POLICY "Only admins can insert contestants" ON contestants FOR INSERT WITH CHECK (false);
CREATE POLICY "Only admins can update contestants" ON contestants FOR UPDATE USING (false);

-- Votes
CREATE POLICY "Votes are viewable by everyone" ON votes FOR SELECT USING (true);
CREATE POLICY "Users can insert own votes" ON votes FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Payments
CREATE POLICY "Users can view own payments" ON payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own payments" ON payments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Comments
CREATE POLICY "Comments are viewable by everyone" ON comments FOR SELECT USING (is_approved = true);
CREATE POLICY "Users can insert own comments" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Payouts
CREATE POLICY "Payouts are viewable by admins only" ON payouts FOR SELECT USING (false);

-- Insert sample data
INSERT INTO contests (name, title, level, start_date, end_date, is_active)
VALUES 
  ('Miss Lagos 2025', 'Miss Lagos Beauty Pageant 2025', 'city', NOW(), NOW() + INTERVAL '30 days', true),
  ('Miss Nigeria 2025', 'Miss Nigeria National Pageant 2025', 'national', NOW() + INTERVAL '60 days', NOW() + INTERVAL '90 days', false)
ON CONFLICT DO NOTHING;
