import { collection, getDocs, doc, getDoc, query, where } from 'firebase/firestore';
import { db } from './firebase';
import { Recipe, RecipeFilters } from './types';
import { getRatingStats } from './ratingService';

export async function getAllRecipes(): Promise<Recipe[]> {
  try {
    const recipesCollection = collection(db, 'recipes');
    const recipesSnapshot = await getDocs(recipesCollection);
    
    const recipes = await Promise.all(recipesSnapshot.docs.map(async (doc) => {
      const data = doc.data();
      const stats = await getRatingStats(doc.id);
      
      // Transform ingredients from objects to strings
      const ingredients = Array.isArray(data.haveIngredients)
        ? data.haveIngredients.map((ing: any) => {
            if (typeof ing === 'string') return ing;
            if (typeof ing === 'object' && ing !== null) {
              // Handle {qty, name, notes} structure
              const parts = [];
              if (ing.qty) parts.push(ing.qty);
              if (ing.name) parts.push(ing.name);
              if (ing.notes) parts.push(`(${ing.notes})`);
              return parts.join(' ');
            }
            return String(ing);
          })
        : [];
      
      return {
        id: doc.id,
        name: data.title || data.name || 'Untitled Recipe',
        description: data.description || '',
        ingredients: ingredients,
        instructions: Array.isArray(data.steps) 
          ? data.steps 
          : Array.isArray(data.instructions) 
            ? data.instructions 
            : [],
        cuisine: data.cuisine || 'Unknown',
        difficulty: data.difficulty || 'medium',
        cookingTime: data.timeMinutes || data.cookingTime || 0,
        servings: data.servings || 4,
        dietaryRestrictions: Array.isArray(data.dietaryRestrictions) 
          ? data.dietaryRestrictions 
          : [],
        nutritionalInfo: data.nutritionalInfo || data.nutrition || {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0
        },
        rating: stats.averageRating,
        ratingCount: stats.totalRatings,
        tags: Array.isArray(data.tags) ? data.tags : []
      };
    }));

    return recipes;
  } catch (error) {
    console.error('Error fetching recipes:', error);
    return [];
  }
}

export async function getRecipeById(id: string): Promise<Recipe | null> {
  try {
    const recipeDoc = doc(db, 'recipes', id);
    const recipeSnapshot = await getDoc(recipeDoc);
    
    if (recipeSnapshot.exists()) {
      const data = recipeSnapshot.data();
      return {
        id: recipeSnapshot.id,
        name: data.title || data.name || 'Untitled Recipe',
        description: data.description || 'A delicious recipe',
        ingredients: data.ingredients || data.haveIngredients || [],
        instructions: data.steps || data.instructions || [],
        cuisine: data.cuisine || 'International',
        difficulty: data.difficulty || 'medium',
        cookingTime: data.timeMinutes || data.cookingTime || 30,
        servings: data.servings || 4,
        dietaryRestrictions: data.dietaryRestrictions || [],
        nutritionalInfo: data.nutrition || data.nutritionalInfo || {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0
        },
        rating: data.rating || 4.0,
        tags: data.tags || []
      } as Recipe;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching recipe:', error);
    return null;
  }
}

export function matchRecipes(
  recipes: Recipe[],
  ingredients: string[],
  filters?: RecipeFilters
): Recipe[] {
  let matched = recipes.filter(recipe => {
    // Calculate ingredient match percentage
    // Ensure ingredients are strings and filter out any non-string values
    const recipeIngredients = recipe.ingredients
      .filter(ing => typeof ing === 'string')
      .map(ing => ing.toLowerCase());
    const availableIngredients = ingredients
      .filter(ing => typeof ing === 'string')
      .map(ing => ing.toLowerCase());
    
    const matchCount = recipeIngredients.filter(recipeIng =>
      availableIngredients.some(availIng => 
        recipeIng.includes(availIng) || availIng.includes(recipeIng)
      )
    ).length;
    
    // Require at least 30% ingredient match
    const matchPercentage = (matchCount / recipeIngredients.length) * 100;
    return matchPercentage >= 30;
  });

  // Apply filters
  if (filters?.difficulty) {
    matched = matched.filter(recipe => recipe.difficulty === filters.difficulty);
  }

  if (filters?.maxCookingTime) {
    matched = matched.filter(recipe => recipe.cookingTime <= filters.maxCookingTime!);
  }

  if (filters?.dietaryRestrictions && filters.dietaryRestrictions.length > 0) {
    matched = matched.filter(recipe =>
      filters.dietaryRestrictions!.every(restriction =>
        recipe.dietaryRestrictions.includes(restriction)
      )
    );
  }

  if (filters?.cuisine) {
    matched = matched.filter(recipe => recipe.cuisine === filters.cuisine);
  }

  // Sort by ingredient match percentage (best matches first)
  matched.sort((a, b) => {
    const aMatch = calculateMatchPercentage(a, ingredients);
    const bMatch = calculateMatchPercentage(b, ingredients);
    return bMatch - aMatch;
  });

  return matched;
}

function calculateMatchPercentage(recipe: Recipe, ingredients: string[]): number {
  const recipeIngredients = recipe.ingredients
    .filter(ing => typeof ing === 'string')
    .map(ing => ing.toLowerCase());
  const availableIngredients = ingredients
    .filter(ing => typeof ing === 'string')
    .map(ing => ing.toLowerCase());
  
  const matchCount = recipeIngredients.filter(recipeIng =>
    availableIngredients.some(availIng => 
      recipeIng.includes(availIng) || availIng.includes(recipeIng)
    )
  ).length;
  
  return (matchCount / recipeIngredients.length) * 100;
}

export function suggestSubstitutions(missingIngredient: string): string[] {
  const substitutions: { [key: string]: string[] } = {
    'milk': ['almond milk', 'soy milk', 'oat milk', 'coconut milk'],
    'butter': ['olive oil', 'coconut oil', 'margarine', 'ghee'],
    'egg': ['flax egg', 'chia egg', 'applesauce', 'mashed banana'],
    'flour': ['almond flour', 'coconut flour', 'oat flour', 'rice flour'],
    'sugar': ['honey', 'maple syrup', 'stevia', 'coconut sugar'],
    'chicken': ['turkey', 'tofu', 'tempeh', 'seitan'],
    'beef': ['lamb', 'pork', 'mushrooms', 'lentils'],
  };

  const ingredient = missingIngredient.toLowerCase();
  for (const [key, subs] of Object.entries(substitutions)) {
    if (ingredient.includes(key)) {
      return subs;
    }
  }
  
  return [];
}