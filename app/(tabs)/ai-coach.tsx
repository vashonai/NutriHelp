import React from 'react';
import { SafeAreaView } from 'react-native';
import { useTheme } from 'react-native-paper';
import AICoachAgent from '../../components/AICoachAgent';

export default function AICoachTab() {
  const theme = useTheme();
  
  const handleMealLogged = () => {
    console.log('Meal logged via AI Coach');
  };

  const handleGoalUpdated = () => {
    console.log('Goals updated via AI Coach');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <AICoachAgent 
        onMealLogged={handleMealLogged}
        onGoalUpdated={handleGoalUpdated}
      />
    </SafeAreaView>
  );
}