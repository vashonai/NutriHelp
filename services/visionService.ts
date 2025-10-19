// Google Cloud Vision API service for food recognition
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

export interface FoodDetection {
  food: string;
  confidence: number;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  nutritionEstimate?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

export class VisionService {
  private apiKey: string;
  private baseUrl = 'https://vision.googleapis.com/v1/images:annotate';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async detectFood(imageUri: string): Promise<FoodDetection[]> {
    try {
      console.log('=== VisionService.detectFood ===');
      console.log('Starting food detection for image:', imageUri.substring(0, 100));

      let base64Image: string;

      // Check if it's already a data URL (base64)
      if (imageUri.startsWith('data:')) {
        console.log('Image is already a data URL, extracting base64...');
        base64Image = imageUri.split(',')[1];
        console.log('Extracted base64 length:', base64Image.length);
      } else {
        // For file URIs, copy to permanent location first
        console.log('Image is a file URI, copying to permanent location...');
        const permanentUri = await this.copyImageToPermanentLocation(imageUri);
        console.log('Image copied to permanent location:', permanentUri);

        // Convert image to base64
        console.log('Converting image to base64...');
        base64Image = await this.convertImageToBase64(permanentUri);
        console.log('Image converted to base64, length:', base64Image.length);
      }

      const requestBody = {
        requests: [
          {
            image: {
              content: base64Image,
            },
            features: [
              {
                type: 'LABEL_DETECTION',
                maxResults: 10,
              },
              {
                type: 'OBJECT_LOCALIZATION',
                maxResults: 10,
              },
            ],
          },
        ],
      };

      console.log('Sending request to Google Vision API...');
      console.log('API URL:', `${this.baseUrl}?key=${this.apiKey.substring(0, 10)}...`);
      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Vision API error response:', errorText);
        throw new Error(`Vision API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('Vision API response received');
      console.log('Response data:', JSON.stringify(data, null, 2));

      const detections = this.parseFoodDetections(data);
      console.log('Parsed detections count:', detections.length);
      console.log('Parsed detections:', JSON.stringify(detections, null, 2));

      return detections;
    } catch (error) {
      console.error('=== Error in VisionService.detectFood ===');
      console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
      console.error('Error message:', error instanceof Error ? error.message : error);
      console.error('Error detecting food:', error);
      console.error('Stack:', error instanceof Error ? error.stack : 'No stack');
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to analyze food image: ${errorMessage}`);
    }
  }

  private async copyImageToPermanentLocation(tempUri: string): Promise<string> {
    try {
      console.log('Copying image from:', tempUri);
      console.log('Platform:', Platform.OS);

      // Check if source file exists
      const sourceInfo = await FileSystem.getInfoAsync(tempUri);
      if (!sourceInfo.exists) {
        console.log('Source file does not exist, using original URI');
        return tempUri;
      }

      // Create permanent path with better cross-platform handling
      const fileName = `food_${Date.now()}.jpg`;
      let permanentPath: string;

      // Use cache directory for both platforms for better reliability
      const baseDir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
      if (!baseDir) {
        console.log('No suitable directory found, using original URI');
        return tempUri;
      }

      permanentPath = `${baseDir}${fileName}`;
      console.log('Copying to permanent location:', permanentPath);

      // Copy the file with error handling
      try {
        await FileSystem.copyAsync({
          from: tempUri,
          to: permanentPath,
        });

        // Verify the copy
        const destInfo = await FileSystem.getInfoAsync(permanentPath);
        if (!destInfo.exists) {
          throw new Error('Copy operation failed - destination file does not exist');
        }

        console.log('Image successfully copied to permanent location');
        return permanentPath;
      } catch (copyError) {
        console.error('Copy operation failed:', copyError);
        // Try alternative approach - just return the original URI
        console.log('Using original URI as fallback');
        return tempUri;
      }
    } catch (error) {
      console.error('Error copying image:', error);
      console.log('Using original URI as fallback');
      return tempUri;
    }
  }

  private async convertImageToBase64(imageUri: string): Promise<string> {
    try {
      console.log('Converting image to base64:', imageUri);

      // Handle data URLs (base64 encoded images) - most common case
      if (imageUri.startsWith('data:')) {
        console.log('Processing data URL');
        const base64Data = imageUri.split(',')[1];
        if (!base64Data) {
          throw new Error('Invalid data URL format');
        }
        console.log('Extracted base64 data, length:', base64Data.length);
        return base64Data;
      }

      // Handle file URIs
      if (imageUri.startsWith('file://')) {
        const filePath = imageUri.replace('file://', '');
        console.log('Reading local file:', filePath);
        return await this.readFileAsBase64(filePath);
      }

      // Handle paths without file:// prefix (like documentDirectory paths)
      if (!imageUri.startsWith('http')) {
        console.log('Reading file without file:// prefix:', imageUri);
        return await this.readFileAsBase64(imageUri);
      }

      // Handle web URLs (for testing)
      console.log('Fetching web URL:', imageUri);
      const response = await fetch(imageUri);
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      const blob = await response.blob();

      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          // Remove data:image/jpeg;base64, prefix
          const base64Data = base64.split(',')[1];
          if (!base64Data) {
            reject(new Error('Failed to extract base64 data from blob'));
            return;
          }
          resolve(base64Data);
        };
        reader.onerror = () => reject(new Error('Failed to read blob as data URL'));
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Error converting image to base64:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to process image: ${errorMessage}`);
    }
  }

  private async readFileAsBase64(filePath: string): Promise<string> {
    try {
      // Check if file exists
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists) {
        throw new Error(`File does not exist: ${filePath}`);
      }

      const base64 = await FileSystem.readAsStringAsync(filePath, {
        encoding: FileSystem.EncodingType.Base64,
      });

      if (!base64 || base64.length === 0) {
        throw new Error('File is empty or could not be read');
      }

      console.log('Successfully read file as base64, length:', base64.length);
      return base64;
    } catch (error) {
      console.error('Error reading file as base64:', error);
      throw error;
    }
  }

  private parseFoodDetections(apiResponse: any): FoodDetection[] {
    const detections: FoodDetection[] = [];

    if (apiResponse.responses && apiResponse.responses[0]) {
      const response = apiResponse.responses[0];

      // Parse label detections
      if (response.labelAnnotations) {
        response.labelAnnotations.forEach((label: any) => {
          if (this.isFoodRelated(label.description)) {
            detections.push({
              food: label.description,
              confidence: label.score,
            });
          }
        });
      }

      // Parse object localizations
      if (response.localizedObjectAnnotations) {
        response.localizedObjectAnnotations.forEach((obj: any) => {
          if (this.isFoodRelated(obj.name)) {
            detections.push({
              food: obj.name,
              confidence: obj.score,
              boundingBox: obj.boundingPoly ? {
                x: obj.boundingPoly.normalizedVertices[0]?.x || 0,
                y: obj.boundingPoly.normalizedVertices[0]?.y || 0,
                width: (obj.boundingPoly.normalizedVertices[2]?.x || 0) - (obj.boundingPoly.normalizedVertices[0]?.x || 0),
                height: (obj.boundingPoly.normalizedVertices[2]?.y || 0) - (obj.boundingPoly.normalizedVertices[0]?.y || 0),
              } : undefined,
            });
          }
        });
      }
    }

    // Sort by confidence and remove duplicates
    const uniqueDetections = this.removeDuplicates(detections);
    return uniqueDetections.sort((a, b) => b.confidence - a.confidence);
  }

  private isFoodRelated(description: string): boolean {
    const foodKeywords = [
      'food', 'meal', 'dish', 'cuisine', 'cooking', 'recipe',
      'pizza', 'burger', 'sandwich', 'salad', 'pasta', 'rice',
      'chicken', 'beef', 'pork', 'fish', 'seafood', 'vegetable',
      'fruit', 'bread', 'cake', 'dessert', 'soup', 'stew',
      'breakfast', 'lunch', 'dinner', 'snack', 'appetizer',
      'main course', 'side dish', 'beverage', 'drink'
    ];

    const lowerDescription = description.toLowerCase();
    return foodKeywords.some(keyword => lowerDescription.includes(keyword));
  }

  private removeDuplicates(detections: FoodDetection[]): FoodDetection[] {
    const seen = new Set<string>();
    return detections.filter(detection => {
      const key = detection.food.toLowerCase();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }
}
