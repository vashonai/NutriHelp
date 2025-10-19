import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, Easing } from 'react-native';
import {
  Card,
  Text,
  Surface,
  ProgressBar,
  useTheme,
  Chip,
  IconButton,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { StreakData, StreakMilestone, streakService } from '../services/streakService';
import { supabaseService } from '../services/supabaseService';

interface StreakDisplayProps {
  userId?: string;
  compact?: boolean;
  showMilestones?: boolean;
}

export default function StreakDisplay({
  userId,
  compact = false,
  showMilestones = true,
}: StreakDisplayProps) {
  const theme = useTheme();
  const [streakData, setStreakData] = useState<StreakData | null>(null);
  const [nextMilestone, setNextMilestone] = useState<StreakMilestone | null>(null);
  const [isAtRisk, setIsAtRisk] = useState(false);
  const [loading, setLoading] = useState(true);

  // Animation values
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const fireAnimations = useRef(
    Array.from({ length: 5 }, () => new Animated.Value(0))
  ).current;

  const currentUserId = userId || supabaseService.getCurrentUserId();

  useEffect(() => {
    loadStreakData();
  }, [currentUserId]);

  useEffect(() => {
    // Entry animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 8,
      tension: 100,
      useNativeDriver: true,
    }).start();

    // Continuous pulse for active streaks
    if (streakData && streakData.current_streak > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Animate progress bar
      const progress = streakService.calculateStreakProgress(streakData.current_streak);
      const validProgress = Math.max(0, Math.min(1, progress.progress || 0));
      Animated.timing(progressAnim, {
        toValue: validProgress,
        duration: 1000,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }

    // Fire animations for high streaks
    if (streakData && streakData.current_streak >= 7) {
      startFireAnimation();
    }
  }, [streakData]);

  const loadStreakData = async () => {
    if (!currentUserId) return;

    try {
      setLoading(true);
      const data = await streakService.getStreak(currentUserId);
      setStreakData(data);

      if (data) {
        const milestone = streakService.getNextMilestone(data.current_streak);
        setNextMilestone(milestone);

        const atRisk = await streakService.isStreakAtRisk(currentUserId);
        setIsAtRisk(atRisk);
      }
    } catch (error) {
      console.error('Error loading streak data:', error);
    } finally {
      setLoading(false);
    }
  };

  const startFireAnimation = () => {
    const createFireSequence = (animValue: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(animValue, {
            toValue: 1,
            duration: 300 + Math.random() * 200,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(animValue, {
            toValue: 0,
            duration: 400 + Math.random() * 300,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
        ])
      );
    };

    fireAnimations.forEach((anim, index) => {
      createFireSequence(anim, index * 100).start();
    });
  };

  const getStreakColor = (streak: number): string => {
    // Simple default colors
    if (streak >= 30) return '#FF6347'; // Tomato red for major milestones
    if (streak >= 14) return '#FF8C00'; // Dark orange for solid progress
    if (streak >= 7) return '#FFD700'; // Gold for first major milestone
    if (streak >= 3) return '#32CD32'; // Lime green for getting started
    return theme.colors.primary; // Default theme color
  };

  const getStreakIcon = (streak: number): string => {
    if (streak >= 100) return 'crown';
    if (streak >= 50) return 'trophy';
    if (streak >= 30) return 'fire';
    if (streak >= 14) return 'star';
    if (streak >= 7) return 'diamond';
    if (streak >= 3) return 'star-outline';
    return 'sprout';
  };

  if (loading) {
    return (
      <Card style={{ margin: 16 }} mode="outlined">
        <Card.Content style={{ padding: 20, alignItems: 'center' }}>
          <Text variant="bodyMedium">Loading streak...</Text>
        </Card.Content>
      </Card>
    );
  }

  if (!streakData) {
    return (
      <Card style={{ margin: 16 }} mode="outlined">
        <Card.Content style={{ padding: 20, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <IconButton icon="sprout" size={24} iconColor={theme.colors.primary} style={{ margin: 0, marginRight: 8 }} />
            <Text variant="titleMedium">
              Start Your Journey!
            </Text>
          </View>
          <Text variant="bodyMedium" style={{ textAlign: 'center', color: theme.colors.onSurfaceVariant }}>
            Log your first meal to begin your streak
          </Text>
        </Card.Content>
      </Card>
    );
  }

  const progress = streakService.calculateStreakProgress(streakData.current_streak);
  const streakColor = getStreakColor(streakData.current_streak);
  const streakIcon = getStreakIcon(streakData.current_streak);

  if (compact) {
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Surface style={{
          borderRadius: 16,
          padding: 12,
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: streakColor + '15'
        }} elevation={2}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <IconButton icon={streakIcon} size={24} iconColor={streakColor} style={{ margin: 0 }} />
          </Animated.View>
          <View>
            <Text variant="titleMedium" style={{ fontWeight: 'bold', color: streakColor }}>
              {streakData.current_streak} days
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              Current streak
            </Text>
          </View>
          {isAtRisk && (
            <Chip
              mode="outlined"
              compact
              style={{ marginLeft: 'auto', borderColor: '#FF6B00' }}
              textStyle={{ color: '#FF6B00' }}
            >
              At Risk
            </Chip>
          )}
        </Surface>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Card style={{ margin: 16 }} mode="elevated">
        {/* Gradient background for high streaks */}
        {streakData.current_streak >= 7 && (
          <LinearGradient
            colors={[streakColor + '20', 'transparent']}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '100%',
            }}
          />
        )}

        <Card.Content style={{ padding: 24 }}>
          {/* Header with streak info */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <Surface
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: streakColor + '20',
                  marginRight: 16,
                }}
                elevation={3}
              >
                <IconButton icon={streakIcon} size={32} iconColor={streakColor} style={{ margin: 0 }} />

                {/* Fire particles for high streaks */}
                {streakData.current_streak >= 7 && (
                  <View style={{ position: 'absolute', top: -5, left: 0, right: 0 }}>
                    {fireAnimations.map((anim, index) => (
                      <Animated.View
                        key={index}
                        style={{
                          position: 'absolute',
                          left: 20 + (index * 5),
                          opacity: anim,
                          transform: [
                            {
                              translateY: anim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0, -20],
                              }),
                            },
                          ],
                        }}
                      >
                        <IconButton icon="star" size={12} iconColor={streakColor} style={{ margin: 0 }} />
                      </Animated.View>
                    ))}
                  </View>
                )}
              </Surface>
            </Animated.View>

            <View style={{ flex: 1 }}>
              <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: streakColor }}>
                {streakData.current_streak} Days
              </Text>
              <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
                Current Streak
              </Text>
              {isAtRisk && (
                <Chip
                  mode="outlined"
                  compact
                  style={{ marginTop: 4, alignSelf: 'flex-start', borderColor: '#FF6B00' }}
                  textStyle={{ color: '#FF6B00' }}
                >
                  At Risk
                </Chip>
              )}
            </View>

            <View style={{ alignItems: 'flex-end' }}>
              <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>
                {streakData.longest_streak}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Best
              </Text>
            </View>
          </View>

          {/* Progress to next milestone */}
          {showMilestones && nextMilestone && (
            <View style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text variant="bodyMedium" style={{ fontWeight: '600' }}>
                  Next: {nextMilestone.title}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {progress.current}/{progress.next} days
                </Text>
              </View>

              <Animated.View>
                <ProgressBar
                  progress={Math.max(0, Math.min(1, progress.progress || 0))}
                  color={streakColor}
                  style={{ height: 8, borderRadius: 4 }}
                />
              </Animated.View>

              <Text variant="bodySmall" style={{
                color: theme.colors.onSurfaceVariant,
                marginTop: 4,
                textAlign: 'center'
              }}>
                {nextMilestone.description}
              </Text>
            </View>
          )}

          {/* Stats row - simplified since we removed total_days_logged */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            <View style={{ alignItems: 'center' }}>
              <Text variant="titleMedium" style={{ fontWeight: 'bold', color: theme.colors.primary }}>
                {streakData.current_streak}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Current
              </Text>
            </View>

            <View style={{ width: 1, backgroundColor: theme.colors.outline, marginHorizontal: 16 }} />

            <View style={{ alignItems: 'center' }}>
              <Text variant="titleMedium" style={{ fontWeight: 'bold', color: theme.colors.primary }}>
                {streakData.longest_streak}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Longest
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    </Animated.View>
  );
}
