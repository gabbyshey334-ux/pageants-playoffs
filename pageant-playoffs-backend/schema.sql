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
  voting_war_duration INTEGER DEFAULT 0, -- Duration in hours (3-5 hours for finals)
  prize_percentage DECIMAL(5, 4) DEFAULT 0.15,
  prize_pool DECIMAL(10, 2) DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Vote packs table
CREATE TABLE IF NOT EXISTS vote_packs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  vote_count INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  is_popular BOOLEAN DEFAULT FALSE,
  is_best_value BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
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
  bonus_votes INTEGER DEFAULT 0, -- Bonus votes for non-winners
  badges JSONB DEFAULT '[]', -- Store badges as JSON array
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

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  contestant_id UUID REFERENCES contestants(id) ON DELETE CASCADE,
  contest_id UUID REFERENCES contests(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'rank_change', 'contest_end', 'new_comment', etc.
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Badges table
CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_url TEXT,
  criteria TEXT, -- JSON describing how badge is earned
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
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
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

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

-- Function: Calculate prize pools with variable winner counts and caps
CREATE OR REPLACE FUNCTION calculate_prize_pools(p_contest_id UUID)
RETURNS VOID AS $$
DECLARE
  v_total_revenue DECIMAL(10, 2);
  v_prize_percentage DECIMAL(5, 4);
  v_total_prize DECIMAL(10, 2);
  v_contest_level TEXT;
  v_winner_count INTEGER;
  v_first_place_cap DECIMAL(10, 2) := 15000.00; -- Cap for National 1st place
BEGIN
  -- Get contest details
  SELECT prize_percentage, level INTO v_prize_percentage, v_contest_level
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

  -- Determine winner count based on contest level
  IF v_contest_level = 'city' THEN
    v_winner_count := 10;
  ELSIF v_contest_level = 'state' THEN
    v_winner_count := 5;
  ELSIF v_contest_level = 'national' THEN
    v_winner_count := 10;
  ELSE
    v_winner_count := 3; -- Default fallback
  END IF;

  -- Distribute prizes to top contestants
  WITH ranked_contestants AS (
    SELECT id, current_rank, total_votes
    FROM contestants
    WHERE contest_id = p_contest_id
    ORDER BY current_rank
    LIMIT v_winner_count
  )
  UPDATE contestants c
  SET prize_amount = CASE
    WHEN c.current_rank = 1 AND v_contest_level = 'national' THEN 
      LEAST(v_total_prize * 0.50, v_first_place_cap) -- Cap National 1st place at $15,000
    WHEN c.current_rank = 1 THEN v_total_prize * 0.50
    WHEN c.current_rank = 2 THEN v_total_prize * 0.30
    WHEN c.current_rank = 3 THEN v_total_prize * 0.20
    WHEN c.current_rank = 4 THEN v_total_prize * 0.10
    WHEN c.current_rank = 5 THEN v_total_prize * 0.08
    WHEN c.current_rank = 6 THEN v_total_prize * 0.06
    WHEN c.current_rank = 7 THEN v_total_prize * 0.05
    WHEN c.current_rank = 8 THEN v_total_prize * 0.04
    WHEN c.current_rank = 9 THEN v_total_prize * 0.03
    WHEN c.current_rank = 10 THEN v_total_prize * 0.02
    ELSE 0
  END
  FROM ranked_contestants rc
  WHERE c.id = rc.id;
END;
$$ LANGUAGE plpgsql;

-- Function: Advance contestants to next round with full workflow
CREATE OR REPLACE FUNCTION advance_contestants(p_contest_id UUID)
RETURNS TABLE (contestant_id UUID) AS $$
DECLARE
  v_contest_level TEXT;
  v_contest_state TEXT;
  v_next_level TEXT;
  v_next_contest_id UUID;
  v_winner_count INTEGER;
BEGIN
  -- Get current contest details
  SELECT level, state INTO v_contest_level, v_contest_state
  FROM contests
  WHERE id = p_contest_id;

  -- Determine next level
  IF v_contest_level = 'city' THEN
    v_next_level := 'state';
    v_winner_count := 10;
  ELSIF v_contest_level = 'state' THEN
    v_next_level := 'national';
    v_winner_count := 5;
  ELSE
    -- National level - no further advancement
    RETURN;
  END IF;

  -- Check if next level contest already exists
  SELECT id INTO v_next_contest_id
  FROM contests
  WHERE level = v_next_level 
    AND state = v_contest_state
    AND is_active = FALSE; -- Assume inactive until ready

  -- If not exists, create it
  IF v_next_contest_id IS NULL THEN
    INSERT INTO contests (
      name, title, level, state, parent_contest_id,
      start_date, end_date, prize_percentage
    ) VALUES (
      CASE 
        WHEN v_next_level = 'state' THEN 'State Finals ' || COALESCE(v_contest_state, '') || ' 2025'
        ELSE 'National Finals 2025'
      END,
      CASE 
        WHEN v_next_level = 'state' THEN 'State Finals ' || COALESCE(v_contest_state, '') || ' 2025'
        ELSE 'National Finals 2025'
      END,
      v_next_level,
      v_contest_state,
      p_contest_id,
      NOW() + INTERVAL '1 day',
      NOW() + INTERVAL '31 days',
      0.15
    )
    RETURNING id INTO v_next_contest_id;
  END IF;

  -- Move top contestants to next level
  RETURN QUERY
  INSERT INTO contestants (
    name, photo_url, city, state, contest_id, round,
    total_votes, current_rank, prize_amount, bonus_votes
  )
  SELECT 
    c.name, c.photo_url, c.city, c.state, v_next_contest_id, v_next_level,
    c.bonus_votes, -- Start with bonus votes
    0, -- Reset rank
    0, -- Reset prize amount
    0  -- Reset bonus votes for next round
  FROM contestants c
  WHERE c.contest_id = p_contest_id
    AND c.current_rank <= v_winner_count
  RETURNING id;

  -- Award bonus votes to non-winners (engagement retention)
  UPDATE contestants
  SET bonus_votes = CASE
    WHEN current_rank <= 10 THEN 100  -- Top 10 get 100 bonus votes
    WHEN current_rank <= 50 THEN 50   -- Top 50 get 50 bonus votes
    WHEN current_rank <= 100 THEN 25  -- Top 100 get 25 bonus votes
    ELSE 10                           -- Everyone else gets 10 bonus votes
  END
  WHERE contest_id = p_contest_id
    AND current_rank > v_winner_count;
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
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE vote_packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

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
DROP POLICY IF EXISTS "Notifications are viewable by owner" ON notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
DROP POLICY IF EXISTS "Vote packs are viewable by everyone" ON vote_packs;
DROP POLICY IF EXISTS "Only admins can insert vote packs" ON vote_packs;
DROP POLICY IF EXISTS "Only admins can update vote packs" ON vote_packs;
DROP POLICY IF EXISTS "Badges are viewable by everyone" ON badges;
DROP POLICY IF EXISTS "Only admins can insert badges" ON badges;
DROP POLICY IF EXISTS "Only admins can update badges" ON badges;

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

-- Notifications
CREATE POLICY "Notifications are viewable by owner" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);

-- Vote packs
CREATE POLICY "Vote packs are viewable by everyone" ON vote_packs FOR SELECT USING (is_active = true);
CREATE POLICY "Only admins can insert vote packs" ON vote_packs FOR INSERT WITH CHECK (false);
CREATE POLICY "Only admins can update vote packs" ON vote_packs FOR UPDATE USING (false);

-- Badges
CREATE POLICY "Badges are viewable by everyone" ON badges FOR SELECT USING (true);
CREATE POLICY "Only admins can insert badges" ON badges FOR INSERT WITH CHECK (false);
CREATE POLICY "Only admins can update badges" ON badges FOR UPDATE USING (false);

-- Insert sample vote packs
INSERT INTO vote_packs (name, vote_count, price, is_popular, is_best_value, sort_order) VALUES
  ('Starter Pack', 150, 3.99, false, false, 1),
  ('Value Pack', 400, 7.99, false, false, 2),
  ('Popular Pack', 1000, 12.99, true, false, 3),
  ('Power Pack', 2000, 24.99, false, false, 4),
  ('Mega Pack', 5000, 54.99, false, false, 5),
  ('Ultra Pack', 10000, 99.99, false, false, 6),
  ('Premium Pack', 25000, 199.99, false, false, 7),
  ('Champion Pack', 50000, 349.99, false, true, 8)
ON CONFLICT DO NOTHING;

-- Insert sample badges
INSERT INTO badges (name, description, criteria) VALUES
  ('Quarterfinalist', 'Advanced to the quarter-finals', '{"min_rank": 25}'),
  ('Top 100', 'Ranked in the top 100 contestants', '{"min_rank": 100}'),
  ('Semi-Finalist', 'Advanced to the semi-finals', '{"min_rank": 10}'),
  ('Finalist', 'Advanced to the finals', '{"min_rank": 5}'),
  ('Winner', 'Won the contest', '{"min_rank": 1}'),
  ('Popular Choice', 'Received over 10,000 votes', '{"min_votes": 10000}'),
  ('Rising Star', 'Received first 100 votes', '{"min_votes": 100}')
ON CONFLICT DO NOTHING;

-- Insert sample data
INSERT INTO contests (name, title, level, state, start_date, end_date, is_active) VALUES 
  ('Miss Lagos 2025', 'Miss Lagos Beauty Pageant 2025', 'city', 'Lagos', NOW(), NOW() + INTERVAL '30 days', true),
  ('Miss Nigeria 2025', 'Miss Nigeria National Pageant 2025', 'national', NULL, NOW() + INTERVAL '60 days', NOW() + INTERVAL '90 days', false)
ON CONFLICT DO NOTHING;