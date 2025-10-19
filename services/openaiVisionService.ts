// OpenAI Vision API service for enhanced food recognition
import { API_KEYS } from '@/config/apiKeys';

export interface OpenAIFoodDetection {
  food: string;
  confidence: number;
  estimatedCalories?: number;
  estimatedProtein?: number;
  estimatedCarbs?: number;
  estimatedFat?: number;
  servingSize?: string;
  description?: string;
}

export class OpenAIVisionService {
  private apiKey: string;
  private baseUrl = 'https://api.openai.com/v1/chat/completions';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async detectFoodWithNutrition(imageUri: string): Promise<OpenAIFoodDetection[]> {
    try {
      console.log('=== OpenAI Vision: Starting Food Detection ===');
      console.log('Processing image with OpenAI GPT-4 Vision...');

      // Prepare the base64 image
      let base64Image: string;
      if (imageUri.startsWith('data:')) {
        base64Image = imageUri;
      } else {
        base64Image = `data:image/jpeg;base64,${imageUri}`;
      }

      const prompt = `Analyze this food image and provide detailed information about the food items you see. For each food item, provide:
1. Name of the food
2. Estimated serving size
3. Estimated calories
4. Estimated protein (grams)
5. Estimated carbohydrates (grams)
6. Estimated fat (grams)
7. Brief description

Format your response as JSON array with this structure:
[
  {
    "food": "food name",
    "servingSize": "estimated serving size",
    "estimatedCalories": number,
    "estimatedProtein": number,
    "estimatedCarbs": number,
    "estimatedFat": number,
    "description": "brief description",
    "confidence": number (0-1)
  }
]

If you cannot identify any food items, return an empty array.`;

      const requestBody = {
        model: 'gpt-4o-mini', // Updated model with vision capabilities
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: prompt,
              },
              {
                type: 'image_url',
                image_url: {
                  url: base64Image,
                  detail: 'high',
                },
              },
            ],
          },
        ],
        max_tokens: 1500,
        temperature: 0.2, // Lower temperature for more consistent results
      };

      console.log('Sending request to OpenAI Vision API...');
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('OpenAI Vision API error:', errorText);
        throw new Error(`OpenAI Vision API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('OpenAI Vision API response received');

      const content = data.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response content from OpenAI Vision API');
      }

      console.log('Parsing OpenAI response:', content.substring(0, 200) + '...');

      // Parse the JSON response
      const detections = this.parseOpenAIResponse(content);
      console.log('Successfully parsed', detections.length, 'food items');

      return detections;
    } catch (error) {
      console.error('=== OpenAI Vision Error ===');
      console.error('Error details:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to analyze food image with OpenAI: ${errorMessage}`);
    }
  }

  private parseOpenAIResponse(content: string): OpenAIFoodDetection[] {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        console.warn('No JSON array found in response, attempting to parse entire content');
        // Try parsing the entire content
        const parsed = JSON.parse(content);
        return Array.isArray(parsed) ? parsed : [parsed];
      }

      const foodArray = JSON.parse(jsonMatch[0]);

      return foodArray.map((item: any) => ({
        food: item.food || item.name || 'Unknown Food',
        confidence: item.confidence || 0.8,
        estimatedCalories: item.estimatedCalories || item.calories || 0,
        estimatedProtein: item.estimatedProtein || item.protein || 0,
        estimatedCarbs: item.estimatedCarbs || item.carbs || item.carbohydrates || 0,
        estimatedFat: item.estimatedFat || item.fat || 0,
        servingSize: item.servingSize || item.serving || '1 serving',
        description: item.description || '',
      }));
    } catch (parseError) {
      console.error('Error parsing OpenAI response:', parseError);
      console.log('Raw content:', content);

      // Fallback: Try to extract food names from text
      return this.extractFoodFromText(content);
    }
  }

  private extractFoodFromText(content: string): OpenAIFoodDetection[] {
    // Simple text extraction as fallback
    const lines = content.split('\n').filter(line => line.trim());
    const detections: OpenAIFoodDetection[] = [];

    for (const line of lines) {
      // Look for lines that might contain food names
      if (line.match(/food|item|detect|identified/i)) {
        const foodMatch = line.match(/[""']([^""']+)[""']/) || line.match(/:\s*(.+?)(?:\.|,|$)/);
        if (foodMatch && foodMatch[1]) {
          detections.push({
            food: foodMatch[1].trim(),
            confidence: 0.7,
            servingSize: '1 serving',
          });
        }
      }
    }

    return detections;
  }

  /**
   * Get nutrition estimate for a specific food item using OpenAI
   */
  async getNutritionEstimate(foodName: string): Promise<OpenAIFoodDetection | null> {
    try {
      const prompt = `Provide detailed nutritional information for "${foodName}" (typical serving).

Return as JSON:
{
  "food": "${foodName}",
  "servingSize": "typical serving size",
  "estimatedCalories": number,
  "estimatedProtein": number (grams),
  "estimatedCarbs": number (grams),
  "estimatedFat": number (grams),
  "description": "brief description"
}`;

      const requestBody = {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a nutrition expert. Provide accurate nutritional estimates for foods.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 500,
        temperature: 0.3,
      };

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;

      if (!content) return null;

      const parsed = JSON.parse(content);
      return {
        food: parsed.food || foodName,
        confidence: 0.9,
        estimatedCalories: parsed.estimatedCalories || parsed.calories,
        estimatedProtein: parsed.estimatedProtein || parsed.protein,
        estimatedCarbs: parsed.estimatedCarbs || parsed.carbs,
        estimatedFat: parsed.estimatedFat || parsed.fat,
        servingSize: parsed.servingSize,
        description: parsed.description,
      };
    } catch (error) {
      console.error('Error getting nutrition estimate:', error);
      return null;
    }
  }
}

// Export singleton instance
export const openaiVisionService = new OpenAIVisionService(API_KEYS.OPENAI_API_KEY);
