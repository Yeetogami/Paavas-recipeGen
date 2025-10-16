import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function detectIngredientsFromImage(imageData: string): Promise<string[]> {
  try {
    console.log('[Gemini] Detecting ingredients from image...');
    
    // Use gemini-2.0-flash-exp which supports multimodal inputs including images
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    const prompt = `Analyze this image and identify all visible food ingredients. 
    Return ONLY a JSON array of ingredient names as strings, nothing else.
    Example format: ["tomato", "onion", "garlic", "chicken"]
    Be specific but concise. If you see a dish, try to identify the main ingredients used.`;

    // Extract base64 data and detect mime type
    const base64Match = imageData.match(/^data:(.+);base64,(.+)$/);
    if (!base64Match) {
      throw new Error('Invalid image data format');
    }

    const mimeType = base64Match[1];
    const base64Data = base64Match[2];

    console.log('Detecting ingredients with mime type:', mimeType);

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType,
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();
    
    console.log('Gemini response:', text);
    
    // Extract JSON array from response
    const jsonMatch = text.match(/\[.*?\]/s);
    if (jsonMatch) {
      const ingredients = JSON.parse(jsonMatch[0]);
      return ingredients.map((ing: string) => ing.toLowerCase().trim());
    }
    
    // Fallback: if no JSON found, return empty array
    console.warn('No JSON array found in response, returning empty array');
    return [];
  } catch (error) {
    console.error('Detailed error detecting ingredients:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to detect ingredients: ${error.message}`);
    }
    throw new Error('Failed to detect ingredients from image');
  }
}