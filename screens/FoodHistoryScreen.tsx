import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  View,
} from 'react-native';
import {
  ActivityIndicator,
  Button,
  Card,
  Divider,
  Surface,
  Text,
  useTheme,
  Avatar,
  IconButton,
} from 'react-native-paper';
import { supabaseService, NutritionEntry } from '../services/supabaseService';

export default function FoodHistoryScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [foodEntries, setFoodEntries] = useState<NutritionEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadFoodHistory();
  }, []);

  const loadFoodHistory = async () => {
    try {
      console.log('Loading food history...');
      const history = await supabaseService.getNutritionHistory(20);
      setFoodEntries(history);
      console.log('Loaded', history.length, 'food entries');
    } catch (error) {
      console.error('Error loading food history:', error);
      setFoodEntries([]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const renderFoodEntry = (entry: NutritionEntry) => (
    <Card key={entry.id} style={{ marginBottom: 12 }} mode="outlined">
      <Card.Content>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={{ fontWeight: '600', marginBottom: 4 }}>
              {entry.meal.detected_items?.[0] || 'Unknown Food'}
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {formatTime(entry.created_at)} • {formatDate(entry.created_at)}
            </Text>
          </View>
          <Text variant="titleMedium" style={{ fontWeight: '600', color: theme.colors.primary }}>
            {Math.round(entry.meal.total_calories)} cal
          </Text>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Surface style={{ padding: 20, borderRadius: 16, marginBottom: 16 }} elevation={0}>
          <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.onSurface }}>
            My Food History
          </Text>
        </Surface>

        {isLoading ? (
          <Surface style={{ padding: 60, borderRadius: 16, alignItems: 'center' }} elevation={1}>
            <ActivityIndicator size="large" animating={true} color={theme.colors.primary} />
            <Text variant="bodyLarge" style={{ marginTop: 16, color: theme.colors.onSurfaceVariant }}>
              Loading your food history...
            </Text>
          </Surface>
        ) : foodEntries.length === 0 ? (
          <Surface style={{ padding: 40, borderRadius: 16, alignItems: 'center' }} elevation={1}>
            <Text style={{ fontSize: 64, marginBottom: 16 }}>🍽️</Text>
            <Text variant="titleLarge" style={{ fontWeight: '600', marginBottom: 8, textAlign: 'center' }}>
              No food has been logged yet
            </Text>
            <Text variant="bodyMedium" style={{ 
              color: theme.colors.onSurfaceVariant, 
              textAlign: 'center', 
              lineHeight: 24, 
              marginBottom: 24 
            }}>
              Start tracking your meals to see your food history here
            </Text>
            <Button 
              mode="contained" 
              icon="camera" 
              onPress={() => router.push('/(tabs)')}
              style={{ backgroundColor: theme.colors.primary }}
            >
              Scan Your First Meal
            </Button>
          </Surface>
        ) : (
          <View>
            {foodEntries.map(renderFoodEntry)}
            
            <Card style={{ marginTop: 8 }} mode="outlined" onPress={() => router.push('/(tabs)')}>
              <Card.Content style={{ padding: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <Avatar.Icon size={40} icon="camera" style={{ backgroundColor: theme.colors.primaryContainer, marginRight: 12 }} />
                  <Text variant="titleMedium" style={{ fontWeight: '600', color: theme.colors.primary }}>
                    Scan More Food
                  </Text>
                </View>
              </Card.Content>
            </Card>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

