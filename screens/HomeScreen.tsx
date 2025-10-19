import { useRouter } from 'expo-router';
import React, { useState, useEffect, useRef } from 'react';
import { ScrollView, View, StatusBar, Animated, Easing } from 'react-native';
import {
    Avatar,
    Button,
    Card,
    Chip,
    Divider,
    FAB,
    Surface,
    Text,
    useTheme,
    IconButton,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import CameraComponent from '../components/CameraComponent';
import StreakDisplay from '../components/StreakDisplay';
import AchievementNotification from '../components/AchievementNotification';
import { StreakMilestoneRecord, streakService } from '../services/streakService';
import { supabaseService } from '../services/supabaseService';

export default function HomeScreen() {
    const router = useRouter();
    const theme = useTheme();
    const [showCamera, setShowCamera] = useState(false);
    const [recentAchievement, setRecentAchievement] = useState<StreakMilestoneRecord | null>(null);
    const [showAchievementNotification, setShowAchievementNotification] = useState(false);
    
    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;
    const cardAnimations = useRef(
        Array.from({ length: 4 }, () => ({
            scale: new Animated.Value(0),
            translateY: new Animated.Value(30),
        }))
    ).current;

    useEffect(() => {
        // Entry animations
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 600,
                easing: Easing.out(Easing.back(1.2)),
                useNativeDriver: true,
            }),
        ]).start();

        // Staggered card animations
        cardAnimations.forEach((anim, index) => {
            Animated.parallel([
                Animated.timing(anim.scale, {
                    toValue: 1,
                    duration: 400,
                    delay: index * 100 + 300,
                    easing: Easing.out(Easing.back(1.1)),
                    useNativeDriver: true,
                }),
                Animated.timing(anim.translateY, {
                    toValue: 0,
                    duration: 500,
                    delay: index * 100 + 300,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
            ]).start();
        });

        // Check for recent achievements
        checkRecentAchievements();
    }, []);

    const checkRecentAchievements = async () => {
        const userId = supabaseService.getCurrentUserId();
        if (!userId) return;

        try {
            const achievements = await streakService.getUserMilestones(userId);
            const recent = achievements.find(a => {
                const unlocked = new Date(a.achieved_at);
                const now = new Date();
                const diffHours = (now.getTime() - unlocked.getTime()) / (1000 * 60 * 60);
                return diffHours < 24; // Show if unlocked in last 24 hours
            });

            if (recent) {
                setRecentAchievement(recent);
                setTimeout(() => setShowAchievementNotification(true), 1000);
            }
        } catch (error) {
            console.error('Error checking achievements:', error);
        }
    };

    const handlePhotoTaken = (imageUri: string) => {
        setShowCamera(false);
        console.log('Photo taken:', imageUri);
        router.push('/(tabs)/dashboard');
    };

    const handleCloseCamera = () => {
        setShowCamera(false);
    };

    const animateButtonPress = (index: number) => {
        Animated.sequence([
            Animated.timing(cardAnimations[index].scale, {
                toValue: 0.95,
                duration: 100,
                useNativeDriver: true,
            }),
            Animated.timing(cardAnimations[index].scale, {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
            }),
        ]).start();
    };

    if (showCamera) {
        return <CameraComponent onPhotoTaken={handlePhotoTaken} onClose={handleCloseCamera} />;
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
            
            {/* Achievement Notification */}
            {recentAchievement && (
                <AchievementNotification
                    milestone={streakService.getMilestoneInfo(recentAchievement.milestone_days) || {
                        days: recentAchievement.milestone_days,
                        title: recentAchievement.badge_name || 'Achievement',
                        description: `Completed ${recentAchievement.milestone_days} days`,
                        reward: recentAchievement.badge_name || 'Badge',
                        icon: 'medal',
                        color: '#8BC34A'
                    }}
                    visible={showAchievementNotification}
                    onDismiss={() => {
                        setShowAchievementNotification(false);
                        setRecentAchievement(null);
                    }}
                />
            )}
            
            <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
                    {/* Header */}
                    <View>
                        <Surface style={{ margin: 16, padding: 24, borderRadius: 20, backgroundColor: 'white' }} elevation={2}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                <View style={{ flex: 1 }}>
                                    <Text variant="bodyMedium" style={{ color: theme.colors.primary, marginBottom: 4, fontWeight: '600' }}>
                                        Good morning!
                                    </Text>
                                    <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.onSurface }}>
                                        Ready to track?
                                    </Text>
                                </View>
                                <Avatar.Icon 
                                    size={52} 
                                    icon="account" 
                                    style={{ 
                                        backgroundColor: theme.colors.primaryContainer,
                                        shadowColor: theme.colors.primary,
                                        shadowOffset: { width: 0, height: 2 },
                                        shadowOpacity: 0.2,
                                        shadowRadius: 4,
                                        elevation: 4,
                                    }} 
                                />
                            </View>
                        </Surface>
                    </View>

                    {/* Streak Display */}
                    <StreakDisplay compact={false} showMilestones={true} />

                    {/* Quick Stats with Animation */}
                    <View style={{ flexDirection: 'row', marginHorizontal: 16, gap: 12, marginBottom: 16 }}>
                        <Animated.View 
                            style={{ 
                                flex: 1, 
                                transform: [
                                    { scale: cardAnimations[0].scale },
                                    { translateY: cardAnimations[0].translateY }
                                ]
                            }}
                        >
                            <Card style={{ flex: 1, backgroundColor: 'white' }} mode="elevated">
                                <Card.Content style={{ alignItems: 'center', paddingVertical: 24 }}>
                                    <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.primary, marginBottom: 4 }}>
                                        1,247
                                    </Text>
                                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>
                                        Calories Today
                                    </Text>
                                </Card.Content>
                            </Card>
                        </Animated.View>
                        <Animated.View 
                            style={{ 
                                flex: 1, 
                                transform: [
                                    { scale: cardAnimations[1].scale },
                                    { translateY: cardAnimations[1].translateY }
                                ]
                            }}
                        >
                            <Card style={{ flex: 1, backgroundColor: 'white' }} mode="elevated">
                                <Card.Content style={{ alignItems: 'center', paddingVertical: 24 }}>
                                    <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.primary, marginBottom: 4 }}>
                                        3
                                    </Text>
                                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurface, textAlign: 'center' }}>
                                        Meals Logged
                                    </Text>
                                </Card.Content>
                            </Card>
                        </Animated.View>
                    </View>

                    {/* Quick Actions */}
                    <Surface style={{ margin: 16, borderRadius: 20, backgroundColor: 'white' }} elevation={3}>
                        <View style={{ padding: 24 }}>
                            <Text variant="titleLarge" style={{ fontWeight: '700', marginBottom: 20, color: theme.colors.onSurface }}>
                                Quick Actions
                            </Text>
                            
                            <Animated.View 
                                style={{ 
                                    marginBottom: 16, 
                                    transform: [
                                        { scale: cardAnimations[2].scale },
                                        { translateY: cardAnimations[2].translateY }
                                    ]
                                }}
                            >
                                <Card
                                    style={{ backgroundColor: 'white' }}
                                    mode="elevated"
                                    onPress={() => {
                                        animateButtonPress(2);
                                        setTimeout(() => setShowCamera(true), 150);
                                    }}
                                >
                                    <Card.Content style={{ padding: 20 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Avatar.Icon 
                                                size={60} 
                                                icon="camera" 
                                                style={{ 
                                                    backgroundColor: theme.colors.primary, 
                                                    marginRight: 16,
                                                    shadowColor: theme.colors.primary,
                                                    shadowOffset: { width: 0, height: 4 },
                                                    shadowOpacity: 0.3,
                                                    shadowRadius: 8,
                                                    elevation: 6,
                                                }}
                                            />
                                            <View style={{ flex: 1 }}>
                                                <Text variant="titleMedium" style={{ fontWeight: '700', marginBottom: 4, color: theme.colors.primary }}>
                                                    Scan Food
                                                </Text>
                                                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                                                    Take a photo to analyze nutrition
                                                </Text>
                                            </View>
                                            <IconButton icon="chevron-right" size={24} iconColor={theme.colors.primary} />
                                        </View>
                                    </Card.Content>
                                </Card>
                            </Animated.View>

                            <Animated.View 
                                style={{ 
                                    transform: [
                                        { scale: cardAnimations[3].scale },
                                        { translateY: cardAnimations[3].translateY }
                                    ]
                                }}
                            >
                                <Card
                                    style={{ backgroundColor: 'white' }}
                                    mode="elevated"
                                    onPress={() => {
                                        animateButtonPress(3);
                                        setTimeout(() => router.push('/(tabs)/ai-coach'), 150);
                                    }}
                                >
                                    <Card.Content style={{ padding: 20 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Avatar.Icon 
                                                size={60} 
                                                icon="robot" 
                                                style={{ 
                                                    backgroundColor: theme.colors.secondary, 
                                                    marginRight: 16,
                                                    shadowColor: theme.colors.secondary,
                                                    shadowOffset: { width: 0, height: 4 },
                                                    shadowOpacity: 0.3,
                                                    shadowRadius: 8,
                                                    elevation: 6,
                                                }}
                                            />
                                            <View style={{ flex: 1 }}>
                                                <Text variant="titleMedium" style={{ fontWeight: '700', marginBottom: 4, color: theme.colors.secondary }}>
                                                    AI Coach
                                                </Text>
                                                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                                                    Get personalized nutrition advice
                                                </Text>
                                            </View>
                                            <IconButton icon="chevron-right" size={24} iconColor={theme.colors.secondary} />
                                        </View>
                                    </Card.Content>
                                </Card>
                            </Animated.View>
                        </View>
                    </Surface>

                    {/* Daily Tip with Enhanced Styling */}
                    <Card style={{ margin: 16 }} mode="elevated">
                        <LinearGradient
                            colors={[theme.colors.primary, theme.colors.primary + 'CC']}
                            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                        />
                        <Card.Content style={{ padding: 24 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                                <Surface 
                                    style={{ 
                                        width: 40, 
                                        height: 40, 
                                        borderRadius: 20, 
                                        justifyContent: 'center', 
                                        alignItems: 'center',
                                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                        marginRight: 12
                                    }}
                                    elevation={0}
                                >
                                    <IconButton icon="lightbulb-outline" size={20} iconColor="white" style={{ margin: 0 }} />
                                </Surface>
                                <Text variant="titleMedium" style={{ fontWeight: '700', color: 'white' }}>
                                    Daily Tip
                                </Text>
                            </View>
                            <Text variant="bodyMedium" style={{ color: 'white', lineHeight: 24, opacity: 0.9 }}>
                                Start tracking your meals with our AI-powered food scanner to get personalized nutrition insights and build healthy habits!
                            </Text>
                        </Card.Content>
                    </Card>
                </ScrollView>
            </Animated.View>
            
            {/* Enhanced Floating Action Button */}
            <FAB
                icon="camera"
                size="large"
                style={{
                    position: 'absolute',
                    margin: 20,
                    right: 0,
                    bottom: 0,
                    backgroundColor: theme.colors.primary,
                    shadowColor: theme.colors.primary,
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.4,
                    shadowRadius: 12,
                    elevation: 12,
                }}
                onPress={() => setShowCamera(true)}
            />
        </SafeAreaView>
    );
}

