-- Create streak tracking tables for gamification

-- User streaks table
CREATE TABLE IF NOT EXISTS user_streaks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_activity_date DATE NOT NULL,
    total_days_logged INTEGER DEFAULT 0,
    streak_type TEXT NOT NULL CHECK (streak_type IN ('meal_logging', 'water_intake', 'exercise', 'weight_tracking')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, streak_type)
);

-- User achievements table
CREATE TABLE IF NOT EXISTS user_achievements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    achievement_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL,
    unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    progress INTEGER DEFAULT 0,
    target INTEGER DEFAULT 0,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, achievement_type)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_streaks_user_id ON user_streaks(user_id);
CREATE INDEX IF NOT EXISTS idx_user_streaks_type ON user_streaks(streak_type);
CREATE INDEX IF NOT EXISTS idx_user_streaks_last_activity ON user_streaks(last_activity_date);

CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_type ON user_achievements(achievement_type);
CREATE INDEX IF NOT EXISTS idx_user_achievements_completed ON user_achievements(is_completed);
CREATE INDEX IF NOT EXISTS idx_user_achievements_unlocked ON user_achievements(unlocked_at);

-- Row Level Security (RLS) policies
ALTER TABLE user_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

-- Policies for user_streaks
CREATE POLICY "Users can view their own streaks" ON user_streaks
    FOR SELECT USING (true); -- Allow all reads for demo purposes

CREATE POLICY "Users can insert their own streaks" ON user_streaks
    FOR INSERT WITH CHECK (true); -- Allow all inserts for demo purposes

CREATE POLICY "Users can update their own streaks" ON user_streaks
    FOR UPDATE USING (true); -- Allow all updates for demo purposes

-- Policies for user_achievements
CREATE POLICY "Users can view their own achievements" ON user_achievements
    FOR SELECT USING (true); -- Allow all reads for demo purposes

CREATE POLICY "Users can insert their own achievements" ON user_achievements
    FOR INSERT WITH CHECK (true); -- Allow all inserts for demo purposes

CREATE POLICY "Users can update their own achievements" ON user_achievements
    FOR UPDATE USING (true); -- Allow all updates for demo purposes

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at for user_streaks
CREATE TRIGGER update_user_streaks_updated_at 
    BEFORE UPDATE ON user_streaks 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for demo user
INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_activity_date, total_days_logged, streak_type)
VALUES 
    ('00000000-0000-0000-0000-000000000001', 5, 12, CURRENT_DATE, 15, 'meal_logging'),
    ('00000000-0000-0000-0000-000000000001', 3, 8, CURRENT_DATE, 10, 'water_intake')
ON CONFLICT (user_id, streak_type) DO NOTHING;

-- Insert some sample achievements for demo user
INSERT INTO user_achievements (user_id, achievement_type, title, description, icon, progress, target, is_completed)
VALUES 
    ('00000000-0000-0000-0000-000000000001', 'streak_3_meal_logging', 'Getting Started', 'Log meals for 3 days straight', 'seedling', 3, 3, true),
    ('00000000-0000-0000-0000-000000000001', 'streak_7_meal_logging', 'Week Warrior', 'Complete your first week', 'fire', 5, 7, false)
ON CONFLICT (user_id, achievement_type) DO NOTHING;