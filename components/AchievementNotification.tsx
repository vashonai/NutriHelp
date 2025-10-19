import React, { useEffect, useRef } from 'react';
import { View, Animated, Dimensions, Easing } from 'react-native';
import {
  Card,
  Text,
  Surface,
  useTheme,
  IconButton,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { StreakMilestone } from '../services/streakService';
import * as Haptics from 'expo-haptics';

interface AchievementNotificationProps {
  milestone: StreakMilestone;
  visible: boolean;
  onDismiss: () => void;
  duration?: number;
}

const { width: screenWidth } = Dimensions.get('window');

export default function AchievementNotification({
  milestone,
  visible,
  onDismiss,
  duration = 4000,
}: AchievementNotificationProps) {
  const theme = useTheme();

  // Animation values
  const slideAnim = useRef(new Animated.Value(-200)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const confettiAnimations = useRef(
    Array.from({ length: 12 }, () => ({
      translateY: new Animated.Value(0),
      translateX: new Animated.Value(0),
      rotate: new Animated.Value(0),
      opacity: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    if (visible) {
      // Haptic feedback
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      // Entry animation sequence
      Animated.sequence([
        // Slide down
        Animated.timing(slideAnim, {
          toValue: 60,
          duration: 600,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
        // Scale up icon
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.elastic(1.5)),
          useNativeDriver: true,
        }),
      ]).start();

      // Rotation animation
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      // Confetti animation
      startConfettiAnimation();

      // Auto dismiss
      const timer = setTimeout(() => {
        dismissNotification();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const startConfettiAnimation = () => {
    confettiAnimations.forEach((anim, index) => {
      const randomDelay = Math.random() * 500;
      const randomX = (Math.random() - 0.5) * 200;
      const randomRotation = Math.random() * 720;

      Animated.sequence([
        Animated.delay(randomDelay),
        Animated.parallel([
          Animated.timing(anim.opacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(anim.translateY, {
            toValue: 200 + Math.random() * 100,
            duration: 2000 + Math.random() * 1000,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(anim.translateX, {
            toValue: randomX,
            duration: 2000 + Math.random() * 1000,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(anim.rotate, {
            toValue: randomRotation,
            duration: 2000 + Math.random() * 1000,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(anim.opacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const dismissNotification = () => {
    Animated.timing(slideAnim, {
      toValue: -200,
      duration: 300,
      easing: Easing.in(Easing.back(1.2)),
      useNativeDriver: true,
    }).start(onDismiss);
  };

  const getMilestoneIcon = (): string => {
    switch (milestone.icon) {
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

  const milestoneColor = milestone.color;
  const milestoneIcon = getMilestoneIcon();

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (!visible) return null;

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        alignItems: 'center',
      }}
    >
      {/* Confetti particles */}
      {confettiAnimations.map((anim, index) => (
        <Animated.View
          key={index}
          style={{
            position: 'absolute',
            top: 120,
            left: screenWidth / 2,
            transform: [
              { translateX: anim.translateX },
              { translateY: anim.translateY },
              { rotate: anim.rotate.interpolate({
                inputRange: [0, 720],
                outputRange: ['0deg', '720deg'],
              })},
            ],
            opacity: anim.opacity,
          }}
        >
          <IconButton
            icon={index % 4 === 0 ? 'party-popper' : index % 4 === 1 ? 'star' : index % 4 === 2 ? 'star-outline' : 'shimmer'}
            size={16}
            iconColor={milestoneColor}
            style={{ margin: 0 }}
          />
        </Animated.View>
      ))}

      {/* Main notification */}
      <Animated.View
        style={{
          transform: [{ translateY: slideAnim }],
          width: screenWidth - 32,
          maxWidth: 400,
        }}
      >
        <Card mode="elevated" style={{}}>
          {/* Background gradient */}
          <LinearGradient
            colors={[milestoneColor + '20', milestoneColor + '10', 'transparent']}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '100%',
            }}
          />

          <Card.Content style={{ padding: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {/* Achievement icon */}
              <Animated.View
                style={{
                  transform: [
                    { scale: scaleAnim },
                    { rotate: rotation },
                  ],
                  marginRight: 16,
                }}
              >
                <Surface
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: milestoneColor + '30',
                  }}
                  elevation={4}
                >
                  <IconButton icon={milestoneIcon} size={32} iconColor={milestoneColor} style={{ margin: 0 }} />
                </Surface>
              </Animated.View>

              {/* Achievement info */}
              <View style={{ flex: 1 }}>
                <Text
                  variant="bodySmall"
                  style={{
                    color: milestoneColor,
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                    marginBottom: 2,
                  }}
                >
                  Milestone Unlocked!
                </Text>
                <Text
                  variant="titleMedium"
                  style={{
                    fontWeight: 'bold',
                    color: theme.colors.onSurface,
                    marginBottom: 4,
                  }}
                >
                  {milestone.title}
                </Text>
                <Text
                  variant="bodyMedium"
                  style={{
                    color: theme.colors.onSurfaceVariant,
                  }}
                >
                  {milestone.description}
                </Text>
              </View>

              {/* Close button */}
              <IconButton
                icon="close"
                size={20}
                onPress={dismissNotification}
                style={{
                  backgroundColor: theme.colors.surfaceVariant,
                  margin: 0,
                }}
              />
            </View>
          </Card.Content>
        </Card>
      </Animated.View>
    </View>
  );
}
