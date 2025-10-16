export interface Recipe {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  cuisine: string;
  difficulty: 'easy' | 'medium' | 'hard';
  cookingTime: number; // in minutes
  servings: number;
  dietaryRestrictions: string[]; // e.g., ["vegetarian", "gluten-free"]
  nutritionalInfo: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  rating: number;
  ratingCount: number;
  tags?: string[];
}

export interface UserPreferences {
  dietaryRestrictions: string[];
  favoriteRecipes: string[];
  ratings: { [recipeId: string]: number };
}

export interface RecipeFilters {
  difficulty?: 'easy' | 'medium' | 'hard';
  maxCookingTime?: number;
  dietaryRestrictions?: string[];
  cuisine?: string;
}