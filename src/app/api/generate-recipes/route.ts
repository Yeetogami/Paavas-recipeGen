import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const { ingredients, filters } = await request.json();

    if (!ingredients || ingredients.length === 0) {
      return NextResponse.json(
        { error: 'No ingredients provided' },
        { status: 400 }
      );
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    const prompt = `Generate 5 detailed recipes using these ingredients: ${ingredients.join(', ')}.

${filters?.difficulty ? `Difficulty level: ${filters.difficulty}` : ''}
${filters?.maxCookingTime ? `Maximum cooking time: ${filters.maxCookingTime} minutes` : ''}
${filters?.dietaryRestrictions?.length > 0 ? `Dietary restrictions: ${filters.dietaryRestrictions.join(', ')}` : ''}
${filters?.cuisine ? `Cuisine type: ${filters.cuisine}` : ''}
${filters?.servings ? `Servings: ${filters.servings}` : ''}

For each recipe, provide:
1. Recipe name
2. Description (1-2 sentences)
3. Full list of ingredients with quantities
4. Step-by-step cooking instructions
5. Cooking time in minutes
6. Difficulty level (easy, medium, or hard)
7. Number of servings${filters?.servings ? ` (must be ${filters.servings})` : ''}
8. Nutritional information (calories, protein, carbs, fat per serving)
9. Cuisine type
10. Dietary restrictions it meets (vegetarian, vegan, gluten-free, dairy-free, nut-free, low-carb, keto)

Return the response as a valid JSON array with this exact structure:
[
  {
    "name": "Recipe Name",
    "description": "Brief description",
    "ingredients": ["ingredient 1 with quantity", "ingredient 2 with quantity"],
    "instructions": ["Step 1", "Step 2", "Step 3"],
    "cookingTime": 30,
    "difficulty": "easy",
    "servings": ${filters?.servings || 4},
    "nutrition": {
      "calories": 350,
      "protein": 25,
      "carbs": 45,
      "fat": 12
    },
    "cuisine": "Italian",
    "dietaryRestrictions": ["vegetarian"]
  }
]

Make sure the recipes primarily use the provided ingredients. Generate diverse recipes with different cooking methods and cuisines.

Return ONLY valid JSON, no markdown formatting or additional text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean up the response - remove markdown code blocks if present
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const recipes = JSON.parse(text);

    // Transform the response
    const transformedRecipes = recipes.map((recipe: any) => ({
      ...recipe,
      nutritionalInfo: recipe.nutrition || recipe.nutritionalInfo || { calories: 0, protein: 0, carbs: 0, fat: 0 },
    }));

    return NextResponse.json({ recipes: transformedRecipes });
  } catch (error) {
    console.error('Error generating recipes:', error);
    return NextResponse.json(
      { error: 'Failed to generate recipes', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}