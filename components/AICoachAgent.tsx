import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    ScrollView,
    View,
} from 'react-native';
import {
    ActivityIndicator,
    Appbar,
    Chip,
    IconButton,
    Surface,
    Text,
    TextInput,
    useTheme,
} from 'react-native-paper';
import { aiCoachAgentService, MealInput } from '../services/aiCoachAgentService';
import { voiceInputService } from '../services/voiceInputService';

interface AICoachAgentProps {
  onMealLogged?: () => void;
  onGoalUpdated?: () => void;
}

export default function AICoachAgent({ onMealLogged, onGoalUpdated }: AICoachAgentProps) {
  const theme = useTheme();
  const [messages, setMessages] = useState<{ id: string; type: 'user' | 'assistant'; content: string; timestamp: Date }[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isVoiceAvailable, setIsVoiceAvailable] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const scrollViewRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Check if voice input is available (currently disabled for React Native)
    try {
      setIsVoiceAvailable(voiceInputService.isAvailable());
    } catch (error) {
      console.log('Voice input not available:', error);
      setIsVoiceAvailable(false);
    }
    
    // Add welcome message
    setMessages([{
      id: 'welcome',
      type: 'assistant',
      content: "Hi! I'm your NutriHelp AI Coach. I can help you log meals, track your nutrition, and provide personalized health advice. Type your message below to get started. What would you like to tell me about your food today?",
      timestamp: new Date()
    }]);
  }, []);

  useEffect(() => {
    // Auto-scroll to bottom when new messages are added
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = inputText.trim();
    console.log('AICoachAgent: Sending message:', userMessage);
    setInputText('');
    setIsLoading(true);

    // Add user message to UI
    const userMsgId = Date.now().toString();
    setMessages(prev => [...prev, {
      id: userMsgId,
      type: 'user',
      content: userMessage,
      timestamp: new Date()
    }]);

    try {
      const mealInput: MealInput = {
        type: 'text',
        content: userMessage,
        timestamp: new Date()
      };

      console.log('AICoachAgent: Calling aiCoachAgentService.processUserInput');
      const response = await aiCoachAgentService.processUserInput(mealInput);
      console.log('AICoachAgent: Received response:', response);
      
      // Add assistant response to UI
      const assistantMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: assistantMsgId,
        type: 'assistant',
        content: response.message,
        timestamp: new Date()
      }]);

      // Handle actions taken
      if (response.actionTaken === 'logged_meal' && onMealLogged) {
        onMealLogged();
      }
      if (response.actionTaken === 'updated_goal' && onGoalUpdated) {
        onGoalUpdated();
      }

    } catch (error) {
      console.error('AICoachAgent: Error sending message:', error);
      const errorMsgId = (Date.now() + 1).toString();
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.log('AICoachAgent: Adding error message to UI:', errorMessage);
      
      setMessages(prev => [...prev, {
        id: errorMsgId,
        type: 'assistant',
        content: `I'm sorry, I encountered an error: ${errorMessage}. Please try again.`,
        timestamp: new Date()
      }]);
    } finally {
      console.log('AICoachAgent: Setting loading to false');
      setIsLoading(false);
    }
  };

  const handleVoiceInput = async () => {
    if (!isVoiceAvailable) {
      Alert.alert(
        'Voice Input Not Available',
        'Voice input is not currently supported on this device. Please type your message instead.',
        [{ text: 'OK' }]
      );
      return;
    }

    if (isRecording) {
      // Stop recording
      try {
        voiceInputService.stopRecording();
      } catch (error) {
        console.log('Error stopping voice recording:', error);
      }
      setIsRecording(false);
      stopPulseAnimation();
      return;
    }

    // Start recording
    setIsRecording(true);
    startPulseAnimation();

    try {
      const result = await voiceInputService.startRecording();
      
      if (result.isFinal) {
        setInputText(result.text);
        setIsRecording(false);
        stopPulseAnimation();
        
        // Automatically send the voice input
        setTimeout(() => {
          if (result.text.trim()) {
            handleSendMessage();
          }
        }, 500);
      }
    } catch (error: any) {
      console.log('Voice input error:', error);
      setIsRecording(false);
      stopPulseAnimation();
      
      Alert.alert(
        'Voice Input Error',
        error?.message || 'Voice input is not available on this device. Please type your message instead.',
        [{ text: 'OK' }]
      );
    }
  };

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const stopPulseAnimation = () => {
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  };

  const quickActions = [
    { id: '1', text: 'How many calories should I eat daily?', icon: 'calculator' },
    { id: '2', text: 'Give me healthy meal ideas', icon: 'food' },
    { id: '3', text: 'Track my breakfast', icon: 'coffee' },
    { id: '4', text: 'What nutrients am I missing?', icon: 'chart-line' },
    { id: '5', text: 'Help me lose weight', icon: 'scale-balance' },
    { id: '6', text: 'Show my progress', icon: 'trending-up' },
  ];

  const handleQuickAction = (action: any) => {
    setInputText(action.text);
    setShowQuickActions(false);
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  const clearChat = () => {
    Alert.alert(
      'Clear Chat',
      'Are you sure you want to clear the conversation?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setMessages([{
              id: 'welcome',
              type: 'assistant',
              content: "Hi! I'm your NutriHelp AI Coach. I'm here to help you with:\n\n• Meal logging and nutrition advice\n• Personalized health recommendations\n• Goal setting and tracking\n• Food analysis and insights\n\nYou can type or use the quick actions below. What would you like to know?",
              timestamp: new Date()
            }]);
            setShowQuickActions(true);
            aiCoachAgentService.clearConversationHistory();
          }
        }
      ]
    );
  };

  const renderMessage = (message: any) => (
    <View key={message.id} style={{
      marginBottom: 16,
      maxWidth: '85%',
      alignSelf: message.type === 'user' ? 'flex-end' : 'flex-start'
    }}>
      <Surface 
        style={{
          padding: 12,
          borderRadius: 16,
          backgroundColor: message.type === 'user' ? theme.colors.primary : theme.colors.surfaceVariant,
          ...(message.type === 'user' ? {
            borderBottomRightRadius: 4
          } : {
            borderBottomLeftRadius: 4
          })
        }}
        elevation={1}
      >
        <Text 
          variant="bodyMedium" 
          style={{
            color: message.type === 'user' ? 'white' : theme.colors.onSurfaceVariant,
            lineHeight: 22
          }}
        >
          {message.content}
        </Text>
        <Text 
          variant="bodySmall" 
          style={{
            color: message.type === 'user' ? 'rgba(255,255,255,0.7)' : theme.colors.onSurfaceVariant,
            marginTop: 4,
            textAlign: 'right'
          }}
        >
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </Surface>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Header */}
      <Surface style={{ elevation: 2 }}>
        <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
          <Appbar.Content title="AI Coach" titleStyle={{ fontWeight: '600' }} />
          <Appbar.Action icon="delete-outline" onPress={clearChat} />
        </Appbar.Header>
      </Surface>

      {/* Messages */}
      <ScrollView
        ref={scrollViewRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16 }}
      >
        {messages.map(renderMessage)}
        
        {/* Quick Actions */}
        {showQuickActions && (
          <View style={{ marginTop: 16 }}>
            <Text variant="titleSmall" style={{ marginBottom: 12, color: theme.colors.onSurfaceVariant }}>
              Quick Actions:
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {quickActions.map((action) => (
                <Chip
                  key={action.id}
                  mode="outlined"
                  onPress={() => handleQuickAction(action)}
                  style={{ marginBottom: 8 }}
                  icon={action.icon}
                >
                  {action.text}
                </Chip>
              ))}
            </View>
          </View>
        )}
        
        {isLoading && (
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 12 }}>
            <ActivityIndicator size="small" animating={true} color={theme.colors.primary} />
            <Text variant="bodyMedium" style={{ marginLeft: 8, color: theme.colors.onSurfaceVariant }}>
              AI Coach is thinking...
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Input Area */}
      <Surface style={{ elevation: 3, backgroundColor: theme.colors.surface }}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
            <TextInput
              mode="outlined"
              style={{ flex: 1 }}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Tell me what you ate or ask about nutrition..."
              multiline
              maxLength={500}
              disabled={isRecording}
              contentStyle={{ maxHeight: 100 }}
            />
            
            {isVoiceAvailable && (
              <IconButton
                icon={isRecording ? "stop" : "microphone"}
                mode={isRecording ? "contained" : "outlined"}
                iconColor={isRecording ? 'white' : theme.colors.primary}
                containerColor={isRecording ? '#ff3b30' : undefined}
                onPress={handleVoiceInput}
                disabled={isLoading}
                style={isRecording ? { transform: [{ scale: pulseAnim }] } : undefined}
              />
            )}
            
            <IconButton
              icon="send"
              mode="contained"
              iconColor={inputText.trim() && !isLoading ? 'white' : theme.colors.onSurfaceVariant}
              containerColor={inputText.trim() && !isLoading ? theme.colors.primary : theme.colors.surfaceVariant}
              onPress={() => handleSendMessage()}
              disabled={!inputText.trim() || isLoading}
            />
          </View>
          
          {isRecording && (
            <Chip 
              icon="record" 
              style={{ marginTop: 8, alignSelf: 'flex-start' }}
              textStyle={{ color: theme.colors.error }}
            >
              Listening... Speak now
            </Chip>
          )}
        </View>
      </Surface>
    </View>
  );
}

