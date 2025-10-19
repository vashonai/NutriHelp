// Enhanced AI Coach Agent Service with voice input, food recognition, and health-aware feedback
import { API_KEYS } from '@/config/apiKeys';
import { NutritionData } from './nutritionService';
import { supabaseService } from './supabaseService';
import { EnhancedUserProfile, userProfileService } from './userProfileService';

export interface MealInput {
  type: 'voice' | 'text';
  content: string;
  timestamp: Date;
}

export interface FoodItem {
  name: string;
  quantity?: string;
  unit?: string;
  estimatedNutrition?: Partial<NutritionData>;
}

export interface MealAnalysis {
  recognizedFoods: FoodItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalSugar: number;
  healthScore: number; // 1-10 scale
  concerns: string[];
  recommendations: string[];
}

export interface CoachResponse {
  message: string;
  mealAnalysis?: MealAnalysis;
  actionTaken?: 'logged_meal' | 'updated_goal' | 'updated_profile' | 'none';
  success: boolean;
  error?: string;
}

export interface AgentAction {
  type: 'log_meal' | 'update_goal' | 'update_profile' | 'provide_feedback' | 'ask_clarification';
  data?: any;
  message: string;
}

// Simplified system prompt for reliable AI coach responses
const AI_COACH_AGENT_SYSTEM_PROMPT = `You are NutriHelp AI Coach, a friendly and knowledgeable nutrition assistant. 

Your role is to help users with:
- Nutrition advice and meal feedback
- Healthy eating tips and recommendations
- Support for their health goals
- Encouragement and motivation

Guidelines:
- Be supportive, friendly, and encouraging
- Provide specific, actionable nutrition advice
- Keep responses conversational and helpful
- Focus on practical tips they can use immediately
- Ask follow-up questions to better understand their needs

Respond naturally in plain text (not JSON). Keep your responses helpful, encouraging, and focused on practical nutrition guidance.`;

export class AICoachAgentService {
  private conversationHistory: any[] = [];
  private currentUserProfile: EnhancedUserProfile | null = null;

  constructor() {
    this.initializeUserProfile();
  }

  private async initializeUserProfile() {
    this.currentUserProfile = await userProfileService.getCurrentProfile();
  }

  /**
   * Process user input (voice or text) and provide intelligent response
   */
  async processUserInput(input: MealInput): Promise<CoachResponse> {
    try {
      console.log('AI Coach: Processing user input:', input.content);
      
      // Refresh user profile
      await this.initializeUserProfile();
      
      if (!this.currentUserProfile) {
        console.log('AI Coach: No user profile available, using default profile');
        // Create a basic default profile for demo purposes
        this.currentUserProfile = {
          id: 'demo-user',
          email: 'demo@nutrihelp.com',
          name: 'Demo User',
          age: 30,
          weight: 70,
          height: 175,
          activity_level: 'moderate',
          goal: 'maintain',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          healthConditions: [],
          goals: [],
          dietaryRestrictions: [],
          preferences: {
            mealReminders: true,
            coachMessages: true,
            weeklyReports: true,
            fastingReminders: true,
          }
        };
      }

      try {
        console.log('AI Coach: Building context and calling OpenAI...');
        
        // Use OpenAI directly for AI Coach processing
        const contextPrompt = this.buildContextPrompt();
        const messages = [
          { role: 'system' as const, content: AI_COACH_AGENT_SYSTEM_PROMPT + '\n\n' + contextPrompt },
          ...this.conversationHistory.slice(-10),
          { role: 'user' as const, content: input.content }
        ];

        console.log('AI Coach: Sending request to OpenAI with', messages.length, 'messages');

        // Use fetch instead of OpenAI SDK for React Native compatibility
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${API_KEYS.OPENAI_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-4',
            messages: messages,
            max_tokens: 1500,
            temperature: 0.7,
          }),
        });

        if (!response.ok) {
          throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
        }

        const completion = await response.json();
        console.log('AI Coach: Received response from OpenAI');

        const responseContent = completion.choices[0]?.message?.content;
        if (!responseContent) {
          throw new Error('No response from OpenAI');
        }

        console.log('AI Coach: OpenAI response content:', responseContent.substring(0, 200) + '...');

        // Since we're using simplified prompt, treat all responses as plain text
        console.log('AI Coach: Processing plain text response');
        const result = {
          message: responseContent,
          action: { type: 'provide_feedback', message: 'Provided nutrition guidance' },
          success: true
        };
        
        // Add to conversation history
        this.conversationHistory.push({
          role: 'user',
          content: input.content
        });
        this.conversationHistory.push({
          role: 'assistant',
          content: result.message
        });

        // Process the agent's response and take actions
        const finalResult = await this.processAgentResponse(result, input);
        return finalResult;
      } catch (openaiError) {
        // Fallback response when OpenAI is not available
        console.error('AI Coach: OpenAI API error:', openaiError);
        
        // Check if it's an API key error
        if (openaiError instanceof Error && openaiError.message.includes('401')) {
          console.error('AI Coach: API key error - check OpenAI configuration');
        }
        
        const fallbackResponse = this.generateFallbackResponse(input);
        
        // Add to conversation history
        this.conversationHistory.push({
          role: 'user',
          content: input.content
        });
        this.conversationHistory.push({
          role: 'assistant',
          content: fallbackResponse.message
        });

        console.log('AI Coach: Using fallback response:', fallbackResponse.message);
        return fallbackResponse;
      }

    } catch (error) {
      console.error('AICoachAgent error:', error);
      return {
        message: "I'm experiencing technical difficulties. Please try again in a moment.",
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  /**
   * Generate fallback response when OpenAI is not available
   */
  private generateFallbackResponse(input: MealInput): CoachResponse {
    const lowerContent = input.content.toLowerCase();
    
    console.log('AI Coach: Generating fallback response for:', lowerContent);
    
    // Food-related responses with actual nutrition advice
    if (lowerContent.includes('ate') || lowerContent.includes('food') || lowerContent.includes('meal') || lowerContent.includes('eating')) {
      const foodAdvice = [
        "Great that you're tracking your meals! Remember to include plenty of vegetables, lean proteins, and whole grains for balanced nutrition.",
        "Meal tracking is key to healthy eating! Try to eat a variety of colorful foods to get different nutrients.",
        "Thanks for sharing your meal! For optimal health, aim for half your plate to be vegetables, a quarter protein, and a quarter whole grains."
      ];
      
      return {
        message: foodAdvice[Math.floor(Math.random() * foodAdvice.length)] + " What else would you like to know about nutrition?",
        success: true,
        actionTaken: 'none'
      };
    }
    
    if (lowerContent.includes('goal') || lowerContent.includes('target') || lowerContent.includes('weight')) {
      return {
        message: "Setting health goals is important! Whether you want to lose weight, gain muscle, or maintain your current health, consistency is key. Start with small, achievable changes and build from there. What specific goal are you working towards?",
        success: true,
        actionTaken: 'none'
      };
    }
    
    if (lowerContent.includes('help') || lowerContent.includes('advice') || lowerContent.includes('tips')) {
      const healthTips = [
        "Here's a quick tip: Stay hydrated by drinking at least 8 glasses of water daily!",
        "Health tip: Include a variety of colors on your plate - different colored foods provide different nutrients.",
        "Nutrition advice: Eat slowly and mindfully to better recognize when you're full.",
        "Quick tip: Prepare healthy snacks in advance to avoid reaching for processed foods when hungry."
      ];
      
      return {
        message: healthTips[Math.floor(Math.random() * healthTips.length)] + " Is there anything specific you'd like guidance on?",
        success: true,
        actionTaken: 'none'
      };
    }
    
    // Greetings
    if (lowerContent.includes('hello') || lowerContent.includes('hi') || lowerContent.includes('hey')) {
      return {
        message: "Hello! I'm your NutriHelp AI Coach. I'm here to help you with nutrition guidance, meal tracking, and healthy eating tips. What can I help you with today?",
        success: true,
        actionTaken: 'none'
      };
    }
    
    // Default response with helpful content
    return {
      message: "I'm your NutriHelp AI Coach! I can help you with meal tracking, nutrition advice, and healthy eating tips. Try asking me about foods you've eaten, nutrition questions, or health goals. What would you like to know?",
      success: true,
      actionTaken: 'none'
    };
  }

  /**
   * Build context prompt with user's health conditions and goals
   */
  private buildContextPrompt(): string {
    if (!this.currentUserProfile) return '';

    const context = [];
    
    // User basic info
    context.push(`User Profile:`);
    context.push(`- Name: ${this.currentUserProfile.name}`);
    context.push(`- Age: ${this.currentUserProfile.age || 'Not specified'}`);
    context.push(`- Weight: ${this.currentUserProfile.weight || 'Not specified'} kg`);
    context.push(`- Height: ${this.currentUserProfile.height || 'Not specified'} cm`);
    context.push(`- Activity Level: ${this.currentUserProfile.activity_level}`);
    context.push(`- Primary Goal: ${this.currentUserProfile.goal}`);
    
    // Health conditions
    if (this.currentUserProfile.healthConditions.length > 0) {
      context.push(`\nHealth Conditions:`);
      this.currentUserProfile.healthConditions.forEach(condition => {
        context.push(`- ${condition.name} (${condition.type}, ${condition.severity})`);
        if (condition.restrictions.length > 0) {
          context.push(`  Restrictions: ${condition.restrictions.join(', ')}`);
        }
      });
    }
    
    // Dietary restrictions
    if (this.currentUserProfile.dietaryRestrictions.length > 0) {
      context.push(`\nDietary Restrictions: ${this.currentUserProfile.dietaryRestrictions.join(', ')}`);
    }
    
    // Current goals
    if (this.currentUserProfile.goals.length > 0) {
      context.push(`\nCurrent Goals:`);
      this.currentUserProfile.goals.forEach(goal => {
        context.push(`- ${goal.type}: ${goal.target}`);
        if (goal.targetValue) {
          context.push(`  Target: ${goal.targetValue} (Current: ${goal.currentValue || 'Not set'})`);
        }
      });
    }

    return context.join('\n');
  }

  /**
   * Process agent response and execute actions
   */
  private async processAgentResponse(response: any, input: MealInput): Promise<CoachResponse> {
    let actionTaken: CoachResponse['actionTaken'] = 'none';
    
    try {
      // Execute the agent's recommended action
      if (response.action) {
        switch (response.action.type) {
          case 'log_meal':
            if (response.mealAnalysis?.recognizedFoods?.length > 0) {
              await this.logMealToHistory(response.mealAnalysis, input);
              actionTaken = 'logged_meal';
            }
            break;
            
          case 'update_goal':
            if (response.action.data) {
              await this.updateUserGoal(response.action.data);
              actionTaken = 'updated_goal';
            }
            break;
            
          case 'update_profile':
            if (response.action.data) {
              await this.updateUserProfile(response.action.data);
              actionTaken = 'updated_profile';
            }
            break;
        }
      }

      return {
        message: response.message,
        mealAnalysis: response.mealAnalysis,
        actionTaken,
        success: true
      };
      
    } catch (error) {
      console.error('Error processing agent response:', error);
      return {
        message: response.message || "I processed your request but encountered an issue saving the data.",
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Log meal to user's food history
   */
  private async logMealToHistory(mealAnalysis: MealAnalysis, input: MealInput): Promise<void> {
    try {
      // Create a simplified nutrition entry for each recognized food
      for (const food of mealAnalysis.recognizedFoods) {
        const nutritionData: NutritionData = {
          food_name: food.name,
          nf_calories: food.estimatedNutrition?.nf_calories || 0,
          nf_protein: food.estimatedNutrition?.nf_protein || 0,
          nf_total_carbohydrate: food.estimatedNutrition?.nf_total_carbohydrate || 0,
          nf_total_fat: food.estimatedNutrition?.nf_total_fat || 0,
          nf_dietary_fiber: food.estimatedNutrition?.nf_dietary_fiber || 0,
          nf_sugars: food.estimatedNutrition?.nf_sugars || 0,
          nf_sodium: food.estimatedNutrition?.nf_sodium || 0,
          serving_weight_grams: 100, // Default serving size
          nf_iron: food.estimatedNutrition?.nf_iron || 0,
          serving_unit: 'g',
          nf_saturated_fat: food.estimatedNutrition?.nf_saturated_fat || 0,
          nf_cholesterol: food.estimatedNutrition?.nf_cholesterol || 0,
          nf_potassium: food.estimatedNutrition?.nf_potassium || 0,
          nf_vitamin_c: food.estimatedNutrition?.nf_vitamin_c || 0,
          nf_calcium: food.estimatedNutrition?.nf_calcium || 0,
        };

        await supabaseService.saveNutritionEntry(
          food.name,
          nutritionData
        );
      }
    } catch (error) {
      console.error('Error logging meal to history:', error);
      throw error;
    }
  }

  /**
   * Update user goal based on agent recommendation
   */
  private async updateUserGoal(goalData: any): Promise<void> {
    try {
      if (goalData.id) {
        // Update existing goal
        await userProfileService.updateUserGoal(goalData.id, goalData);
      } else {
        // Create new goal
        await userProfileService.addUserGoal(goalData);
      }
    } catch (error) {
      console.error('Error updating user goal:', error);
      throw error;
    }
  }

  /**
   * Update user profile based on agent recommendation
   */
  private async updateUserProfile(profileData: any): Promise<void> {
    try {
      if (profileData.healthConditions) {
        for (const condition of profileData.healthConditions) {
          if (condition.id) {
            await userProfileService.updateHealthCondition(condition.id, condition);
          } else {
            await userProfileService.addHealthCondition(condition);
          }
        }
      }
      
      if (profileData.dietaryRestrictions) {
        await userProfileService.updateDietaryRestrictions(profileData.dietaryRestrictions);
      }
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  /**
   * Get conversation history
   */
  getConversationHistory(): any[] {
    return [...this.conversationHistory];
  }

  /**
   * Clear conversation history
   */
  clearConversationHistory(): void {
    this.conversationHistory = [];
  }

  /**
   * Refresh user profile
   */
  async refreshUserProfile(): Promise<void> {
    await this.initializeUserProfile();
  }
}

export const aiCoachAgentService = new AICoachAgentService();
