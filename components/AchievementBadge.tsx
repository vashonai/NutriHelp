import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import {
  Card,
  Text,
  Surface,
  useTheme,
  IconButton,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { StreakMilestoneRecord, streakService } from '../services/streakService';

interface AchievementBadgeProps {
  milestone: StreakMilestoneRecord;
  size?: 'small' | 'medium' | 'large';
  animated?: boolean;
}

export default function AchievementBadge({
  milestone,
  size = 'medium',
  animated = true,
}: AchievementBadgeProps) {
  const theme = useTheme();

  // Animation values
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    if (animated) {
      // Entry animation with bounce
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 100,
        useNativeDriver: true,
      }).start();

      // Rotation animation
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      // Glow effect
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 2000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
        ])
      ).start();

      // Shimmer effect for special achievements (100+ days)
      if (milestone.milestone_days >= 100) {
        Animated.loop(
          Animated.timing(shimmerAnim, {
            toValue: 1,
            duration: 1500,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: false,
          })
        ).start();
      }
    }
  }, [animated, milestone.milestone_days]);

  const getMilestoneColor = (): string => {
    // Simple default colors
    if (milestone.milestone_days >= 365) return '#FFD700'; // Gold for year
    if (milestone.milestone_days >= 100) return '#FF6347'; // Tomato for century
    if (milestone.milestone_days >= 50) return '#FF8C00'; // Dark orange for 50+
    if (milestone.milestone_days >= 30) return '#FF8C00'; // Dark orange for month
    if (milestone.milestone_days >= 14) return '#32CD32'; // Lime green for 2 weeks
    if (milestone.milestone_days >= 7) return '#32CD32'; // Lime green for week
    return theme.colors.primary; // Default theme color
  };

  const getMilestoneIcon = (): string => {
    const milestoneInfo = streakService.getMilestoneInfo(milestone.milestone_days);
    if (!milestoneInfo) return 'medal';

    switch (milestoneInfo.icon) {
      case 'seedling': return 'sprout';
      case 'fire': return 'fire';
      case 'star': return 'star';
      case 'diamond': return 'diamond';
      case 'trophy': return 'trophy';
      case 'crown': return 'crown';
      case 'medal': return 'medal';
      default: return 'medal';
    }
  };

  const getMilestoneTitle = (): string => {
    const milestoneInfo = streakService.getMilestoneInfo(milestone.milestone_days);
    return milestoneInfo?.title || `${milestone.milestone_days} Days`;
  };

  const getMilestoneDescription = (): string => {
    const milestoneInfo = streakService.getMilestoneInfo(milestone.milestone_days);
    return milestoneInfo?.description || `Achieved ${milestone.milestone_days} day milestone`;
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          containerSize: 50,
          iconSize: 24,
          titleVariant: 'bodySmall' as const,
          descriptionVariant: 'bodySmall' as const,
          padding: 8,
        };
      case 'large':
        return {
          containerSize: 100,
          iconSize: 48,
          titleVariant: 'titleLarge' as const,
          descriptionVariant: 'bodyMedium' as const,
          padding: 24,
        };
      default: // medium
        return {
          containerSize: 70,
          iconSize: 32,
          titleVariant: 'titleMedium' as const,
          descriptionVariant: 'bodyMedium' as const,
          padding: 16,
        };
    }
  };

  const styles = getSizeStyles();
  const milestoneColor = getMilestoneColor();
  const milestoneIcon = getMilestoneIcon();

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: [-200, 200],
  });

  if (size === 'small') {
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Surface
          style={{
            width: styles.containerSize,
            height: styles.containerSize,
            borderRadius: styles.containerSize / 2,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: milestoneColor + '20',
          }}
          elevation={4}
        >
          <Animated.View
            style={{
              transform: [{ rotate: rotation }],
            }}
          >
            <IconButton icon={milestoneIcon} size={styles.iconSize} iconColor={milestoneColor} style={{ margin: 0 }} />
          </Animated.View>
        </Surface>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Card
        style={{
          margin: 8,
          overflow: 'hidden',
        }}
        mode="elevated"
      >
        {/* Gradient background */}
        <LinearGradient
          colors={[milestoneColor + '20', 'transparent']}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '100%',
          }}
        />

        {/* Shimmer effect for special achievements */}
        {milestone.milestone_days >= 100 && (
          <Animated.View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 100,
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
              transform: [{ translateX: shimmerTranslate }],
            }}
          />
        )}

        <Card.Content style={{ padding: styles.padding, alignItems: 'center' }}>
          <Animated.View
            style={{
              marginBottom: 12,
              transform: [{ rotate: rotation }],
            }}
          >
            <Surface
              style={{
                width: styles.containerSize,
                height: styles.containerSize,
                borderRadius: styles.containerSize / 2,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: milestoneColor + '20',
              }}
              elevation={4}
            >
              {/* Glow effect */}
              <Animated.View
                style={{
                  position: 'absolute',
                  width: styles.containerSize + 10,
                  height: styles.containerSize + 10,
                  borderRadius: (styles.containerSize + 10) / 2,
                  backgroundColor: milestoneColor,
                  opacity: glowAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 0.3],
                  }),
                }}
              />

              <IconButton icon={milestoneIcon} size={styles.iconSize} iconColor={milestoneColor} style={{ margin: 0 }} />
            </Surface>
          </Animated.View>

          <Text
            variant={styles.titleVariant}
            style={{
              fontWeight: 'bold',
              textAlign: 'center',
              marginBottom: 4,
              color: milestoneColor,
            }}
          >
            {getMilestoneTitle()}
          </Text>

          <Text
            variant={styles.descriptionVariant}
            style={{
              textAlign: 'center',
              color: theme.colors.onSurfaceVariant,
              marginBottom: 8,
            }}
          >
            {getMilestoneDescription()}
          </Text>

          {/* Badge name */}
          {milestone.badge_name && (
            <Text
              variant="bodySmall"
              style={{
                color: milestoneColor,
                fontWeight: '600',
                marginBottom: 4,
              }}
            >
              {milestone.badge_name}
            </Text>
          )}

          {/* Completion date */}
          <Text
            variant="bodySmall"
            style={{
              color: theme.colors.onSurfaceVariant,
              fontStyle: 'italic',
            }}
          >
            Unlocked {new Date(milestone.achieved_at).toLocaleDateString()}
          </Text>
        </Card.Content>
      </Card>
    </Animated.View>
  );
}
