import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StatusBar,
    View,
} from 'react-native';
import {
    ActivityIndicator,
    Avatar,
    Button,
    Card,
    Chip,
    Divider,
    FAB,
    IconButton,
    ProgressBar,
    Surface,
    Text,
    useTheme,
} from 'react-native-paper';

import AICoachBubble from '../components/AICoachBubble';
import CameraComponent from '../components/CameraComponent';
import CameraDebugComponent from '../components/CameraDebugComponent';
import CircularProgress from '../components/CircularProgress';
import FoodSelection from '../components/FoodSelection';
import MacroProgressBar from '../components/MacroProgressBar';
import NutritionDisplay from '../components/NutritionDisplay';
import { API_KEYS } from '../config/apiKeys';
import { AICoachAdvice, aiCoachService } from '../services/aiCoachService';
import { imageUploadService } from '../services/imageUploadService';
import { NutritionData, NutritionService } from '../services/nutritionService';
import { supabaseService } from '../services/supabaseService';
import { FoodDetection, VisionService } from '../services/visionService';
import { openaiVisionService, OpenAIFoodDetection } from '../services/openaiVisionService';

export default function DashboardScreen() {
  const router = useRouter();
  const theme = useTheme();

  // Camera and nutrition analysis state
  const [showCamera, setShowCamera] = useState(false);
  const [showFoodSelection, setShowFoodSelection] = useState(false);
  const [showNutrition, setShowNutrition] = useState(false);
  const [detectedFoods, setDetectedFoods] = useState<FoodDetection[]>([]);
  const [selectedFood, setSelectedFood] = useState<FoodDetection | null>(null);
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCameraDebug, setShowCameraDebug] = useState(false);
  const [showAICoach, setShowAICoach] = useState(true);
  const [aiAdvice, setAiAdvice] = useState<AICoachAdvice | null>(null);

  // Services
  const visionService = new VisionService(API_KEYS.GOOGLE_VISION_API_KEY);
  const nutritionService = new NutritionService(API_KEYS.NUTRITIONIX_APP_ID, API_KEYS.NUTRITIONIX_API_KEY);

  // State for AI provider selection
  const [useOpenAIVision, setUseOpenAIVision] = useState(false); // Default to Google Vision for reliability

  // State synchronization to fix React 18 batching issues
  useEffect(() => {
    console.log('==========================================');
    console.log('STATE CHANGE - showNutrition:', showNutrition);
    console.log('Current nutritionData:', nutritionData ? 'SET' : 'NULL');
    console.log('Should render NutritionDisplay?', showNutrition && nutritionData ? 'YES' : 'NO');
    console.log('==========================================');
    
    // Ensure showNutrition is true when nutritionData is available
    if (nutritionData && !showNutrition) {
      console.log('Auto-setting showNutrition to true because nutritionData is available');
      setShowNutrition(true);
    }
  }, [showNutrition, nutritionData]);

  useEffect(() => {
    console.log('==========================================');
    console.log('STATE CHANGE - nutritionData:', nutritionData ? 'SET' : 'NULL', nutritionData?.food_name);
    console.log('Current showNutrition:', showNutrition);
    console.log('Should render NutritionDisplay?', showNutrition && nutritionData ? 'YES' : 'NO');
    console.log('==========================================');
    
    // Ensure showNutrition is false when nutritionData is null
    if (!nutritionData && showNutrition) {
      console.log('Auto-setting showNutrition to false because nutritionData is null');
      setShowNutrition(false);
    }
  }, [nutritionData, showNutrition]);

  useEffect(() => {
    console.log('STATE CHANGE - isProcessing:', isProcessing);
  }, [isProcessing]);

  useEffect(() => {
    console.log('STATE CHANGE - showCamera:', showCamera);
  }, [showCamera]);

  useEffect(() => {
    console.log('STATE CHANGE - showFoodSelection:', showFoodSelection);
  }, [showFoodSelection]);

  // Mock data for demonstration
  const calorieData = {
    consumed: 500,
    target: 2000,
    remaining: 1500,
  };

  const macroData = [
    { label: 'Carbs', current: 80, target: 200, unit: 'g', color: '#6C757D', icon: '🍞' },
    { label: 'Protein', current: 80, target: 200, unit: 'g', color: '#4ECDC4', icon: '🥩' },
    { label: 'Fats', current: 80, target: 200, unit: 'g', color: '#6C757D', icon: '🥑' },
  ];


  // Camera and nutrition analysis handlers
  const handleTakePhoto = async (imageUri: string) => {
    console.log('=== handleTakePhoto CALLED ===');
    console.log('Image URI received:', imageUri.substring(0, 100) + '...');
    console.log('Image URI length:', imageUri.length);
    console.log('Image URI type:', typeof imageUri);

    console.log('Setting showCamera to false...');
    setShowCamera(false);

    console.log('Setting isProcessing to true...');
    setIsProcessing(true);

    try {
      console.log('=== Starting Food Scan ===');
      console.log('Processing image:', imageUri.substring(0, 100) + '...');
      console.log('Using AI Provider:', useOpenAIVision ? 'OpenAI Vision' : 'Google Vision');

      let foods: FoodDetection[] = [];

      if (useOpenAIVision) {
        // Step 1A: Use OpenAI Vision API for enhanced food detection
        console.log('Step 1: Detecting food with OpenAI Vision API (GPT-4 Vision)...');
        try {
          console.log('Calling openaiVisionService.detectFoodWithNutrition...');
          const openaiDetections = await openaiVisionService.detectFoodWithNutrition(imageUri);
          console.log('OpenAI Vision detection complete. Found', openaiDetections.length, 'food items');
          console.log('OpenAI detections:', JSON.stringify(openaiDetections, null, 2));

          // Convert OpenAI detections to standard format
          foods = openaiDetections.map((item: OpenAIFoodDetection) => ({
            food: item.food,
            confidence: item.confidence,
            // Store nutrition estimates for later use
            nutritionEstimate: item.estimatedCalories ? {
              calories: item.estimatedCalories,
              protein: item.estimatedProtein || 0,
              carbs: item.estimatedCarbs || 0,
              fat: item.estimatedFat || 0,
            } : undefined,
          }));
          console.log('Converted foods array:', JSON.stringify(foods, null, 2));
        } catch (openaiError) {
          console.error('OpenAI Vision failed with error:', openaiError);
          console.error('Error type:', openaiError instanceof Error ? openaiError.constructor.name : typeof openaiError);
          console.error('Error message:', openaiError instanceof Error ? openaiError.message : openaiError);
          console.warn('Falling back to Google Vision...');
          // Fallback to Google Vision
          console.log('Calling visionService.detectFood...');
          const googleFoods = await visionService.detectFood(imageUri);
          console.log('Google Vision detections:', JSON.stringify(googleFoods, null, 2));
          foods = googleFoods;
        }
      } else {
        // Step 1B: Use Google Vision API
        console.log('Step 1: Detecting food with Google Vision API...');
        console.log('Calling visionService.detectFood...');
        foods = await visionService.detectFood(imageUri);
        console.log('Google Vision detections:', JSON.stringify(foods, null, 2));
      }

      console.log('Food detection complete. Found', foods.length, 'food items');
      console.log('Foods array:', JSON.stringify(foods, null, 2));

      if (foods.length === 0) {
        console.log('No food detected in image');
        console.log('Setting isProcessing to false...');
        Alert.alert(
          'No Food Detected',
          'We couldn\'t identify any food items in this image. Please try taking another photo with better lighting.',
          [{ text: 'OK', onPress: () => setIsProcessing(false) }]
        );
        return;
      }

      console.log('Detected foods:', foods.map(f => f.food).join(', '));

      if (foods.length === 1) {
        // If only one food detected, proceed directly
        console.log('Single food detected, proceeding to nutrition analysis...');
        console.log('Setting selectedFood to:', foods[0]);
        setSelectedFood(foods[0]);
        console.log('Calling fetchNutritionData...');
        await fetchNutritionData(foods[0]);
        console.log('fetchNutritionData completed');
      } else {
        // If multiple foods detected, show selection screen
        console.log('Multiple foods detected, showing selection screen');
        console.log('Setting detectedFoods to:', foods.length, 'items');
        setDetectedFoods(foods);
        console.log('Setting showFoodSelection to true...');
        setShowFoodSelection(true);
        console.log('Setting isProcessing to false...');
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('=== Error During Food Scan ===');
      console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
      console.error('Error message:', error instanceof Error ? error.message : error);
      console.error('Error details:', error);
      console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace');

      // Provide more specific error messages
      let errorMessage = 'Failed to analyze the image. Please try again.';

      if (error instanceof Error) {
        console.error('Error message:', error.message);
        if (error.message.includes('File does not exist')) {
          errorMessage = 'Image file was not found. Please try taking the photo again.';
        } else if (error.message.includes('Vision API error')) {
          errorMessage = 'AI service is temporarily unavailable. Please try again later.';
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your internet connection and try again.';
        }
      }

      console.log('Setting isProcessing to false due to error...');
      setIsProcessing(false);

      Alert.alert('Scan Error', errorMessage, [
        { text: 'OK' }
      ]);
    }
  };

  const handleFoodSelect = async (food: FoodDetection) => {
    console.log('=== handleFoodSelect CALLED ===');
    console.log('Selected food:', food.food);
    console.log('Setting showFoodSelection to false...');
    setShowFoodSelection(false);
    console.log('Setting selectedFood to:', food);
    setSelectedFood(food);
    console.log('Calling fetchNutritionData...');
    await fetchNutritionData(food);
    console.log('fetchNutritionData completed');
  };

  const fetchNutritionData = async (food: FoodDetection) => {
    console.log('=== Fetching Nutrition Data ===');
    console.log('Step 2: Getting nutrition data for:', food.food);
    console.log('Current state - showNutrition:', showNutrition, 'nutritionData:', !!nutritionData);

    try {
      console.log('Calling nutritionService.getNutritionData...');
      // Step 2: Get nutrition data using Nutritionix API
      const nutrition = await nutritionService.getNutritionData(food.food);

      console.log('Nutrition service response received');
      console.log('Nutrition is null?', nutrition === null);
      console.log('Nutrition object:', JSON.stringify(nutrition, null, 2));

      if (!nutrition) {
        console.error('CRITICAL: Nutrition service returned null - this should never happen with fallback!');
        console.log('Attempting to use generic fallback...');

        // Create a generic fallback if service fails
        const fallbackNutrition: NutritionData = {
          food_name: food.food,
          serving_unit: 'serving',
          serving_weight_grams: 100,
          nf_calories: 150,
          nf_total_fat: 5,
          nf_saturated_fat: 1,
          nf_cholesterol: 0,
          nf_sodium: 200,
          nf_total_carbohydrate: 25,
          nf_dietary_fiber: 3,
          nf_sugars: 5,
          nf_protein: 8,
          nf_potassium: 200,
          nf_vitamin_c: 5,
          nf_calcium: 50,
          nf_iron: 1,
        };

        console.log('Using fallback nutrition data');
        setNutritionData(fallbackNutrition);
        setShowNutrition(true);
        setIsProcessing(false);

        Alert.alert(
          'Using Estimated Data',
          `We couldn't find exact nutritional information for "${food.food}". Showing estimated values.`,
          [{ text: 'OK' }]
        );
        return;
      }

      console.log('Nutrition data retrieved successfully!');
      console.log('Food name:', nutrition.food_name);
      console.log('Calories:', nutrition.nf_calories);
      console.log('Protein:', nutrition.nf_protein, 'g');
      console.log('Carbs:', nutrition.nf_total_carbohydrate, 'g');
      console.log('Fat:', nutrition.nf_total_fat, 'g');

      console.log('BEFORE setState - showNutrition:', showNutrition, 'nutritionData:', !!nutritionData);

      // Update states with proper batching - set nutritionData first, then others
      console.log('Setting nutritionData...');
      setNutritionData(nutrition);

      // Use setTimeout to ensure nutritionData is set before showNutrition
      setTimeout(() => {
        console.log('Setting showNutrition to true...');
        setShowNutrition(true);
        
        console.log('Setting isProcessing to false...');
        setIsProcessing(false);
        
        console.log('AFTER setState calls - nutrition should be ready');
      }, 100);

      console.log('AFTER setState calls (queued) - about to trigger re-render');

      // Generate AI coach advice based on the food analysis
      try {
        console.log('Generating AI coach advice...');
        const foodAnalysis = aiCoachService.analyzeFood(nutrition);
        const advice = aiCoachService.generateAdvice(foodAnalysis);
        setAiAdvice(advice);
        console.log('AI advice generated successfully');
      } catch (adviceError) {
        console.warn('Error generating AI advice:', adviceError);
        // Continue even if advice fails
      }

      console.log('=== Nutrition Display Ready ===');
      console.log('Final state should be - showNutrition: true, nutritionData: SET');
    } catch (error) {
      console.error('=== Error Fetching Nutrition Data ===');
      console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
      console.error('Error message:', error instanceof Error ? error.message : error);
      console.error('Full error:', error);
      console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace');

      // Even on error, try to show something
      const errorFallbackNutrition: NutritionData = {
        food_name: food.food,
        serving_unit: 'serving',
        serving_weight_grams: 100,
        nf_calories: 150,
        nf_total_fat: 5,
        nf_saturated_fat: 1,
        nf_cholesterol: 0,
        nf_sodium: 200,
        nf_total_carbohydrate: 25,
        nf_dietary_fiber: 3,
        nf_sugars: 5,
        nf_protein: 8,
        nf_potassium: 200,
        nf_vitamin_c: 5,
        nf_calcium: 50,
        nf_iron: 1,
      };

      console.log('Setting error fallback nutrition data...');
      setNutritionData(errorFallbackNutrition);
      setShowNutrition(true);
      setIsProcessing(false);

      Alert.alert(
        'Using Estimated Data',
        `An error occurred while fetching nutrition data for "${food.food}". Showing estimated values.`,
        [{ text: 'OK' }]
      );
    }
  };

  const handleSaveNutrition = async () => {
    if (!nutritionData || !selectedFood) return;

    try {
      await supabaseService.saveNutritionEntry(
        selectedFood.food,
        nutritionData,
        undefined // imageUri - could be passed from camera if needed
      );

      Alert.alert('Saved!', `Nutrition data for "${selectedFood.food}" has been saved to your history.`);
      handleCloseNutrition();
    } catch (error) {
      console.error('Error saving nutrition data:', error);
      Alert.alert('Error', 'Failed to save nutrition data. Please try again.');
    }
  };

  const handleCloseNutrition = () => {
    setShowNutrition(false);
    setNutritionData(null);
    setSelectedFood(null);
    setDetectedFoods([]);
  };

  const handleCloseFoodSelection = () => {
    setShowFoodSelection(false);
    setDetectedFoods([]);
  };

  const handleAIAdviceGenerated = (advice: AICoachAdvice) => {
    setAiAdvice(advice);
  };

  const handleMealLogged = () => {
    // Refresh dashboard data when meal is logged via AI Coach
    console.log('Meal logged via AI Coach - refreshing dashboard');
    // You can add logic here to refresh the calorie data or other dashboard metrics
  };

  const handleGoalUpdated = () => {
    // Refresh dashboard data when goals are updated via AI Coach
    console.log('Goals updated via AI Coach - refreshing dashboard');
    // You can add logic here to refresh goal-related data
  };

  const toggleAICoach = () => {
    setShowAICoach(!showAICoach);
  };

  // Handle image upload from gallery
  const handleImageUpload = async () => {
    try {
      const imageResult = await imageUploadService.showImagePickerOptions();
      if (imageResult) {
        await handleTakePhoto(imageResult.uri);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    }
  };

  // Test function with a sample image
  const handleTestImage = async () => {
    try {
      // Use a test image data URL
      const testImageData = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/8A';

      console.log('Testing with sample image...');
      await handleTakePhoto(testImageData);
    } catch (error) {
      console.error('Error with test image:', error);
      Alert.alert('Error', 'Test image failed. Please try camera or upload.');
    }
  };


  // Render camera, food selection, nutrition display, or test flow if active
  console.log('=== RENDER DECISION POINT ===');
  console.log('showCamera:', showCamera);
  console.log('showFoodSelection:', showFoodSelection);
  console.log('showNutrition:', showNutrition);
  console.log('nutritionData:', nutritionData ? 'EXISTS' : 'NULL');
  console.log('showCameraDebug:', showCameraDebug);
  console.log('isProcessing:', isProcessing);

  // Define shouldShowNutrition with proper validation
  const shouldShowNutrition = showNutrition && nutritionData && !isProcessing;
  console.log('shouldShowNutrition:', shouldShowNutrition);

  if (showCamera) {
    console.log('>>> RENDERING: CameraComponent');
    return <CameraComponent onPhotoTaken={handleTakePhoto} onClose={() => setShowCamera(false)} />;
  }

  if (showFoodSelection) {
    console.log('>>> RENDERING: FoodSelection with', detectedFoods.length, 'foods');
    return <FoodSelection detectedFoods={detectedFoods} onFoodSelect={handleFoodSelect} onClose={handleCloseFoodSelection} />;
  }

  if (shouldShowNutrition) {
    console.log('>>> RENDERING: NutritionDisplay for', nutritionData.food_name);
    return <NutritionDisplay nutritionData={nutritionData} onClose={handleCloseNutrition} onSave={handleSaveNutrition} />;
  }

  if (showCameraDebug) {
    console.log('>>> RENDERING: CameraDebugComponent');
    return <CameraDebugComponent onClose={() => setShowCameraDebug(false)} />;
  }

  console.log('>>> RENDERING: Dashboard Main View');
  console.log('Why not showing nutrition? showNutrition =', showNutrition, ', nutritionData =', !!nutritionData, ', isProcessing =', isProcessing);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      {/* Processing Overlay */}
      {isProcessing && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          zIndex: 1000,
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <Surface style={{ padding: 30, borderRadius: 20, alignItems: 'center' }} elevation={5}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text variant="titleMedium" style={{ marginTop: 20, color: theme.colors.onSurface }}>
              Analyzing Food...
            </Text>
            <Text variant="bodyMedium" style={{ marginTop: 8, color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>
              Please wait while we scan and{'\n'}calculate nutrition information
            </Text>
          </Surface>
        </View>
      )}

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Surface style={{ margin: 16, padding: 20, borderRadius: 16 }} elevation={0}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Avatar.Icon size={32} icon="view-dashboard" style={{ backgroundColor: theme.colors.primaryContainer, marginRight: 8 }} />
              <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: theme.colors.onSurface }}>
                Dashboard
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              {/* AI Provider Toggle */}
              <Chip
                selected={useOpenAIVision}
                onPress={() => setUseOpenAIVision(!useOpenAIVision)}
                mode="outlined"
                icon={useOpenAIVision ? 'robot' : 'google'}
                compact
                style={{ backgroundColor: useOpenAIVision ? theme.colors.primaryContainer : theme.colors.surfaceVariant }}
              >
                {useOpenAIVision ? 'OpenAI' : 'Google'}
              </Chip>
              <IconButton
                icon="bug"
                size={20}
                onPress={() => setShowCameraDebug(true)}
                style={{ backgroundColor: theme.colors.surface }}
              />
            </View>
          </View>
        </Surface>

        {/* Today's Focus */}
        <Card style={{ margin: 16, marginTop: 0 }} mode="contained">
          <Card.Content style={{ alignItems: 'center', paddingVertical: 24 }}>
            <Text variant="headlineSmall" style={{ fontWeight: 'bold', marginBottom: 4 }}>
              Today's Progress
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </Text>
          </Card.Content>
        </Card>

        {/* Calorie Summary Cards */}
        <View style={{ flexDirection: 'row', marginHorizontal: 16, gap: 8, marginBottom: 16 }}>
          <Card style={{ flex: 1 }} mode="outlined">
            <Card.Content style={{ alignItems: 'center', paddingVertical: 16 }}>
              <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.primary, marginBottom: 4 }}>
                {calorieData.remaining.toLocaleString()}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>
                CALS LEFT
              </Text>
            </Card.Content>
          </Card>
          <Card style={{ flex: 1 }} mode="outlined">
            <Card.Content style={{ alignItems: 'center', paddingVertical: 16 }}>
              <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.secondary, marginBottom: 4 }}>
                {calorieData.consumed}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>
                CONSUMED
              </Text>
            </Card.Content>
          </Card>
        </View>

        {/* Quick Tracker Pills */}
        <View style={{ flexDirection: 'row', marginHorizontal: 16, gap: 8, marginBottom: 16 }}>
          <Surface style={{ flex: 1, borderRadius: 20, padding: 12 }} elevation={1}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              <Avatar.Icon size={32} icon="water" style={{ backgroundColor: theme.colors.primaryContainer, marginRight: 8 }} />
              <Text variant="bodyMedium" style={{ fontWeight: '600' }}>Water</Text>
            </View>
          </Surface>
          <Surface style={{ flex: 1, borderRadius: 20, padding: 12 }} elevation={1}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              <Avatar.Icon size={32} icon="walk" style={{ backgroundColor: theme.colors.primaryContainer, marginRight: 8 }} />
              <Text variant="bodyMedium" style={{ fontWeight: '600' }}>Steps</Text>
            </View>
          </Surface>
        </View>

        {/* Macro Nutrients */}
        <Surface style={{ margin: 16, borderRadius: 16 }} elevation={1}>
          <View style={{ padding: 20 }}>
            <Text variant="titleLarge" style={{ fontWeight: '600', marginBottom: 16 }}>
              Macro Nutrients
            </Text>
            {macroData.map((macro, index) => (
              <View key={index} style={{ marginBottom: index < macroData.length - 1 ? 16 : 0 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 20, marginRight: 8 }}>{macro.icon}</Text>
                    <Text variant="bodyLarge" style={{ fontWeight: '600' }}>{macro.label}</Text>
                  </View>
                  <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                    {macro.current}/{macro.target}{macro.unit}
                  </Text>
                </View>
                <ProgressBar progress={macro.current / macro.target} color={macro.color} style={{ height: 8, borderRadius: 4 }} />
              </View>
            ))}
          </View>
        </Surface>

        {/* Quick Actions */}
        <Surface style={{ margin: 16, borderRadius: 16 }} elevation={1}>
          <View style={{ padding: 20 }}>
            <Text variant="titleLarge" style={{ fontWeight: '600', marginBottom: 16 }}>
              Quick Actions
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Card style={{ flex: 1 }} mode="outlined" onPress={() => setShowCamera(true)}>
                <Card.Content style={{ alignItems: 'center', paddingVertical: 20 }}>
                  <Avatar.Icon size={40} icon="camera" style={{ backgroundColor: theme.colors.primary, marginBottom: 8 }} />
                  <Text variant="bodyMedium" style={{ fontWeight: '600', textAlign: 'center' }}>
                    Scan Food
                  </Text>
                </Card.Content>
              </Card>
              <Card style={{ flex: 1 }} mode="outlined" onPress={() => router.push('/(tabs)/food-history')}>
                <Card.Content style={{ alignItems: 'center', paddingVertical: 20 }}>
                  <Avatar.Icon size={40} icon="history" style={{ backgroundColor: theme.colors.secondary, marginBottom: 8 }} />
                  <Text variant="bodyMedium" style={{ fontWeight: '600', textAlign: 'center' }}>
                    View History
                  </Text>
                </Card.Content>
              </Card>
            </View>
          </View>
        </Surface>

        {/* Debug Panel */}
        <Surface style={{ margin: 16, borderRadius: 16, backgroundColor: '#f0f0f0' }} elevation={1}>
          <View style={{ padding: 16 }}>
            <Text variant="titleSmall" style={{ fontWeight: '600', marginBottom: 12, color: '#333' }}>
              Debug Info
            </Text>
            <View style={{ gap: 6 }}>
              <Text variant="bodySmall" style={{ fontFamily: 'monospace', color: '#666' }}>
                showCamera: {showCamera ? 'true' : 'false'}
              </Text>
              <Text variant="bodySmall" style={{ fontFamily: 'monospace', color: '#666' }}>
                showFoodSelection: {showFoodSelection ? 'true' : 'false'}
              </Text>
              <Text variant="bodySmall" style={{ fontFamily: 'monospace', color: showNutrition ? '#22c55e' : '#ef4444', fontWeight: '600' }}>
                showNutrition: {showNutrition ? 'true' : 'false'}
              </Text>
              <Text variant="bodySmall" style={{ fontFamily: 'monospace', color: nutritionData ? '#22c55e' : '#ef4444', fontWeight: '600' }}>
                nutritionData: {nutritionData ? `SET (${nutritionData.food_name})` : 'NULL'}
              </Text>
              <Text variant="bodySmall" style={{ fontFamily: 'monospace', color: '#666' }}>
                isProcessing: {isProcessing ? 'true' : 'false'}
              </Text>
              <Text variant="bodySmall" style={{ fontFamily: 'monospace', color: '#666' }}>
                selectedFood: {selectedFood ? selectedFood.food : 'null'}
              </Text>
              <Text variant="bodySmall" style={{ fontFamily: 'monospace', color: '#666' }}>
                detectedFoods: {detectedFoods.length} items
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              {nutritionData && (
                <Button
                  mode="contained"
                  onPress={() => {
                    console.log('Manual trigger: setting showNutrition to true');
                    setShowNutrition(true);
                  }}
                  style={{ flex: 1 }}
                >
                  Force Show Nutrition
                </Button>
              )}
              <Button
                mode="outlined"
                onPress={handleTestImage}
                style={{ flex: 1 }}
              >
                Test Sample Image
              </Button>
            </View>
          </View>
        </Surface>
      </ScrollView>

      {/* Floating Camera Button */}
      <FAB
        icon={isProcessing ? undefined : "camera"}
        label="Camera"
        loading={isProcessing}
        style={{
          position: 'absolute',
          margin: 16,
          right: 0,
          bottom: 0,
          backgroundColor: theme.colors.primary,
        }}
        onPress={() => setShowCamera(true)}
        disabled={isProcessing}
      />

      {/* AI Coach Bubble */}
      {showAICoach && <AICoachBubble onMealLogged={handleMealLogged} onGoalUpdated={handleGoalUpdated} />}
    </SafeAreaView>
  );
}

