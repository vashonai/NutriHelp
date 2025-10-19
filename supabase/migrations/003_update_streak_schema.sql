-- Migration to update streak schema to match new structure
-- This migration updates the streak tables to the simplified schema

-- Step 1: Create or replace the update_updated_at_column function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Step 2: Drop existing tables if they exist (to start fresh)
DROP TABLE IF EXISTS streak_milestones CASCADE;
DROP TABLE IF EXISTS user_streaks CASCADE;
DROP TABLE IF EXISTS user_achievements CASCADE;

-- Step 3: Create User Streaks Table (simplified version)
CREATE TABLE user_streaks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_log_date DATE,
  streak_started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Step 4: Create User Streak Milestones Table
CREATE TABLE streak_milestones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  milestone_days INT NOT NULL CHECK (milestone_days > 0),
  achieved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  badge_name VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, milestone_days)
);

-- Step 5: Create indexes for better performance
CREATE INDEX idx_user_streaks_user_id ON user_streaks(user_id);
CREATE INDEX idx_user_streaks_last_log_date ON user_streaks(last_log_date);
CREATE INDEX idx_streak_milestones_user_id ON streak_milestones(user_id);
CREATE INDEX idx_streak_milestones_milestone ON streak_milestones(user_id, milestone_days);

-- Step 6: Create updated_at trigger for user_streaks
CREATE TRIGGER update_user_streaks_updated_at
    BEFORE UPDATE ON user_streaks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Step 7: Create updated_at trigger for streak_milestones
CREATE TRIGGER update_streak_milestones_updated_at
    BEFORE UPDATE ON streak_milestones
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Step 8: Enable RLS (Row Level Security)
ALTER TABLE user_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE streak_milestones ENABLE ROW LEVEL SECURITY;

-- Step 9: Create RLS policies for authenticated users
CREATE POLICY "Users can view their own streaks"
  ON user_streaks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own streaks"
  ON user_streaks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own streaks"
  ON user_streaks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own milestones"
  ON streak_milestones FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own milestones"
  ON streak_milestones FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE ON user_streaks TO authenticated;
GRANT SELECT, INSERT, UPDATE ON streak_milestones TO authenticated;

-- Success message
SELECT 'Streak tables updated successfully! ✅' as status;
