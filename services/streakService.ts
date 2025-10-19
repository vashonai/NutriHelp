import { supabaseService } from './supabaseService';

// Updated to match new schema
export interface StreakData {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_log_date: string | null; // DATE field
  streak_started_at: string;
  created_at: string;
  updated_at: string;
}

export interface StreakMilestoneRecord {
  id: string;
  user_id: string;
  milestone_days: number;
  achieved_at: string;
  badge_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface StreakMilestone {
  days: number;
  title: string;
  description: string;
  reward: string;
  icon: string;
  color: string;
}

export class StreakService {
  private static instance: StreakService;

  public static getInstance(): StreakService {
    if (!StreakService.instance) {
      StreakService.instance = new StreakService();
    }
    return StreakService.instance;
  }

  // Streak milestones for gamification - using orange/green color scheme
  private streakMilestones: StreakMilestone[] = [
    { days: 3, title: 'Getting Started', description: 'Log meals for 3 days straight', reward: 'Seedling Badge', icon: 'seedling', color: '#8BC34A' },
    { days: 7, title: 'Week Warrior', description: 'Complete your first week', reward: 'Fire Badge', icon: 'fire', color: '#FF8A65' },
    { days: 14, title: 'Two Week Champion', description: '14 days of consistent logging', reward: 'Star Badge', icon: 'star', color: '#8BC34A' },
    { days: 30, title: 'Monthly Master', description: 'One month of dedication', reward: 'Diamond Badge', icon: 'diamond', color: '#FF8A65' },
    { days: 50, title: 'Halfway Hero', description: '50 days of commitment', reward: 'Trophy Badge', icon: 'trophy', color: '#8BC34A' },
    { days: 100, title: 'Century Club', description: '100 days milestone', reward: 'Crown Badge', icon: 'crown', color: '#FF8A65' },
    { days: 365, title: 'Year Legend', description: 'A full year of tracking', reward: 'Legend Badge', icon: 'medal', color: '#FFD700' },
  ];

  async updateStreak(userId: string): Promise<StreakData | null> {
    try {
      const today = new Date().toISOString().split('T')[0];

      // Get current streak data
      const { data: currentStreak, error: fetchError } = await supabaseService.supabase
        .from('user_streaks')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        console.error('Error fetching streak:', fetchError);
        return null;
      }

      let streakData: Partial<StreakData>;
      const lastLogDate = currentStreak?.last_log_date;

      if (!currentStreak) {
        // Create new streak
        streakData = {
          user_id: userId,
          current_streak: 1,
          longest_streak: 1,
          last_log_date: today,
          streak_started_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { data, error } = await supabaseService.supabase
          .from('user_streaks')
          .insert(streakData)
          .select()
          .single();

        if (error) {
          console.error('Error creating streak:', error);
          return null;
        }

        await this.checkAndAwardMilestone(userId, 1);
        return data;
      }

      // Check if activity is for today (already logged) or yesterday (continuing streak)
      const lastDate = new Date(lastLogDate);
      const todayDate = new Date(today);
      const diffTime = todayDate.getTime() - lastDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        // Already logged today, no change needed
        return currentStreak;
      } else if (diffDays === 1) {
        // Continue streak
        const newCurrentStreak = currentStreak.current_streak + 1;
        streakData = {
          current_streak: newCurrentStreak,
          longest_streak: Math.max(currentStreak.longest_streak, newCurrentStreak),
          last_log_date: today,
          updated_at: new Date().toISOString(),
        };
      } else {
        // Streak broken, start new one
        streakData = {
          current_streak: 1,
          longest_streak: currentStreak.longest_streak,
          last_log_date: today,
          streak_started_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
      }

      const { data, error } = await supabaseService.supabase
        .from('user_streaks')
        .update(streakData)
        .eq('id', currentStreak.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating streak:', error);
        return null;
      }

      // Check for milestones
      await this.checkAndAwardMilestone(userId, data.current_streak);

      return data;
    } catch (error) {
      console.error('Error in updateStreak:', error);
      return null;
    }
  }

  async getStreak(userId: string): Promise<StreakData | null> {
    try {
      const { data, error } = await supabaseService.supabase
        .from('user_streaks')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching streak:', error);
        return null;
      }

      return data || null;
    } catch (error) {
      console.error('Error in getStreak:', error);
      return null;
    }
  }

  async getUserMilestones(userId: string): Promise<StreakMilestoneRecord[]> {
    try {
      const { data, error } = await supabaseService.supabase
        .from('streak_milestones')
        .select('*')
        .eq('user_id', userId)
        .order('milestone_days', { ascending: true });

      if (error) {
        console.error('Error fetching milestones:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUserMilestones:', error);
      return [];
    }
  }

  private async checkAndAwardMilestone(userId: string, currentStreak: number): Promise<void> {
    try {
      // Check for streak milestones
      const milestone = this.streakMilestones.find(m => m.days === currentStreak);

      if (milestone) {
        // Check if milestone already exists
        const { data: existingMilestone } = await supabaseService.supabase
          .from('streak_milestones')
          .select('id')
          .eq('user_id', userId)
          .eq('milestone_days', milestone.days)
          .single();

        if (!existingMilestone) {
          // Award new milestone
          const milestoneRecord: Partial<StreakMilestoneRecord> = {
            user_id: userId,
            milestone_days: milestone.days,
            badge_name: milestone.reward,
            achieved_at: new Date().toISOString(),
          };

          const { error } = await supabaseService.supabase
            .from('streak_milestones')
            .insert(milestoneRecord);

          if (error) {
            console.error('Error inserting milestone:', error);
          } else {
            console.log(`Milestone unlocked: ${milestone.title} (${milestone.days} days)`);
          }
        }
      }
    } catch (error) {
      console.error('Error checking milestones:', error);
    }
  }

  getStreakMilestones(): StreakMilestone[] {
    return this.streakMilestones;
  }

  getNextMilestone(currentStreak: number): StreakMilestone | null {
    return this.streakMilestones.find(m => m.days > currentStreak) || null;
  }

  getMilestoneInfo(milestoneDays: number): StreakMilestone | undefined {
    return this.streakMilestones.find(m => m.days === milestoneDays);
  }

  calculateStreakProgress(currentStreak: number): { current: number; next: number; progress: number } {
    // Ensure currentStreak is a valid number
    const validStreak = Math.max(0, isNaN(currentStreak) ? 0 : currentStreak);
    
    const nextMilestone = this.getNextMilestone(validStreak);

    if (!nextMilestone) {
      // Beyond all milestones
      const lastMilestone = this.streakMilestones[this.streakMilestones.length - 1];
      return {
        current: validStreak,
        next: lastMilestone.days,
        progress: 1
      };
    }

    const previousMilestone = this.streakMilestones
      .filter(m => m.days <= validStreak)
      .pop();

    const prevDays = previousMilestone?.days || 0;
    const nextDays = nextMilestone.days;
    
    // Prevent division by zero
    const progress = nextDays > prevDays ? (validStreak - prevDays) / (nextDays - prevDays) : 0;

    return {
      current: validStreak,
      next: nextDays,
      progress: Math.min(Math.max(progress, 0), 1)
    };
  }

  // Check if streak is at risk (last activity was yesterday)
  async isStreakAtRisk(userId: string): Promise<boolean> {
    const streak = await this.getStreak(userId);
    if (!streak || !streak.last_log_date) return false;

    const today = new Date().toISOString().split('T')[0];
    const lastDate = new Date(streak.last_log_date);
    const todayDate = new Date(today);
    const diffTime = todayDate.getTime() - lastDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays === 1; // Streak is at risk if last activity was yesterday
  }

  // Check if user has logged today
  async hasLoggedToday(userId: string): Promise<boolean> {
    const streak = await this.getStreak(userId);
    if (!streak || !streak.last_log_date) return false;

    const today = new Date().toISOString().split('T')[0];
    return streak.last_log_date === today;
  }
}

export const streakService = StreakService.getInstance();
