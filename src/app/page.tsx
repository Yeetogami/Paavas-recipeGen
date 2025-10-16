"use client";

import { useState, useEffect } from 'react';
import { Recipe, RecipeFilters as Filters } from '@/lib/types';
import FoodCarousel from '@/components/FoodCarousel';
import IngredientInput from '@/components/IngredientInput';
import RecipeCard from '@/components/RecipeCard';
import RecipeFilters from '@/components/RecipeFilters';
import RecipeDetailModal from '@/components/RecipeDetailModal';
import { Button } from '@/components/ui/button';
import { Loader2, ChefHat, Search, Sparkles, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function Home() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [storedRecipes, setStoredRecipes] = useState<Recipe[]>([]);
  const [filteredStoredRecipes, setFilteredStoredRecipes] = useState<Recipe[]>([]);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [filterIngredients, setFilterIngredients] = useState<string[]>([]);
  const [cuisineFilter, setCuisineFilter] = useState<string>('all');
  const [filters, setFilters] = useState<Filters>({});
  const [generationOptions, setGenerationOptions] = useState({
    maxCookingTime: '60',
    difficulty: 'any',
    diet: [] as string[],
    cuisine: 'any',
    servings: '4'
  });
  const [isSearching, setIsSearching] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [userRatings, setUserRatings] = useState<{ [key: string]: number }>({});
  const [showResults, setShowResults] = useState(false);
  const [showStoredRecipes, setShowStoredRecipes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string>('');

  // ensure an anonymous user id for storing favorites/ratings in Firestore
  const ensureUserId = () => {
    let id = localStorage.getItem('anonUserId');
    if (!id) {
      id = `anon-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem('anonUserId', id);
    }
    return id;
  };

  useEffect(() => {
    // initialize user id first
    const id = ensureUserId();
    setUserId(id);
    fetchStoredRecipes();
  }, []);

  useEffect(() => {
    if (!userId) return;
    loadUserPreferences();
  }, [userId]);

  useEffect(() => {
    filterStoredRecipesByIngredients();
  }, [filterIngredients, storedRecipes, cuisineFilter]);

  const fetchStoredRecipes = async () => {
    try {
      const response = await fetch('/api/recipes');
      const data = await response.json();
      if (data.recipes) {
        setStoredRecipes(data.recipes);
        setFilteredStoredRecipes(data.recipes);
      }
    } catch (error) {
      console.error('Error fetching stored recipes:', error);
    }
  };

  const filterStoredRecipesByIngredients = () => {
    let filtered = storedRecipes;

    // Filter by cuisine
    if (cuisineFilter !== 'all') {
      filtered = filtered.filter(recipe => 
        recipe.cuisine.toLowerCase() === cuisineFilter.toLowerCase()
      );
    }

    // Filter by ingredients - show recipes that contain ANY of the entered ingredients
    if (filterIngredients.length > 0) {
      filtered = filtered.filter(recipe => {
        const recipeIngredients = recipe.ingredients.map(i => i.toLowerCase());
        return filterIngredients.some(filterIng => 
          recipeIngredients.some(recipeIng => 
            recipeIng.includes(filterIng.toLowerCase())
          )
        );
      });
    }

    setFilteredStoredRecipes(filtered);
  };

  const loadUserPreferences = async () => {
    try {
      // fetch favorites
      const favRes = await fetch(`/api/user/favorites?userId=${encodeURIComponent(userId)}`);
      if (favRes.ok) {
        const favData = await favRes.json();
        setFavorites(favData.ids || []);
      } else {
        const savedFavorites = localStorage.getItem('favorites');
        if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
      }

      // fetch ratings
      const ratRes = await fetch(`/api/user/ratings?userId=${encodeURIComponent(userId)}`);
      if (ratRes.ok) {
        const ratData = await ratRes.json();
        setUserRatings(ratData.ratings || {});
      } else {
        const savedRatings = localStorage.getItem('ratings');
        if (savedRatings) setUserRatings(JSON.parse(savedRatings));
      }
    } catch (e) {
      // fallback to local
      const savedFavorites = localStorage.getItem('favorites');
      const savedRatings = localStorage.getItem('ratings');
      if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
      if (savedRatings) setUserRatings(JSON.parse(savedRatings));
    }
  };

  const handleSearch = async () => {
    if (ingredients.length === 0) return;
    
    setIsSearching(true);
    setError(null);

    try {
      // Build filters from generation options
      const searchFilters: Filters = {
        maxCookingTime: generationOptions.maxCookingTime !== 'any' ? parseInt(generationOptions.maxCookingTime) : undefined,
        difficulty: generationOptions.difficulty !== 'any' ? generationOptions.difficulty as any : undefined,
        dietaryRestrictions: generationOptions.diet.length > 0 ? generationOptions.diet : undefined,
        cuisine: generationOptions.cuisine !== 'any' ? generationOptions.cuisine : undefined,
        servings: generationOptions.servings !== 'any' ? parseInt(generationOptions.servings) : undefined
      };

      const response = await fetch('/api/generate-recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients, filters: searchFilters })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate recipes');
      }

      const recipesWithIds = data.recipes.map((recipe: Recipe, index: number) => ({
        ...recipe,
        id: `generated-${Date.now()}-${index}`
      }));

      setRecipes(recipesWithIds);
      setShowResults(true);
    } catch (err) {
      console.error('Error generating recipes:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate recipes. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleFiltersChange = (newFilters: Filters) => {
    setFilters(newFilters);
  };

  const toggleFavorite = async (recipeId: string) => {
    const currentFav = favorites.includes(recipeId);
    const newFavorites = currentFav
      ? favorites.filter(id => id !== recipeId)
      : [...favorites, recipeId];
    setFavorites(newFavorites);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));

    try {
      const uid = userId || ensureUserId();
      await fetch('/api/user/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: uid, recipeId, favorite: !currentFav })
      });

      // If favoriting a generated recipe, save it to Firestore
      if (!currentFav && recipeId.startsWith('generated-')) {
        const recipe = recipes.find(r => r.id === recipeId);
        if (recipe) {
          await saveRecipeToFirestore(recipe);
        }
      }
    } catch (e) {
      console.error('Error toggling favorite:', e);
      // revert on failure
      setFavorites(favorites);
    }
  };

  const saveRecipeToFirestore = async (recipe: Recipe) => {
    try {
      const recipeId = `saved-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const recipeData = {
        id: recipeId,
        title: recipe.name,
        description: recipe.description,
        haveIngredients: recipe.ingredients,
        steps: recipe.instructions,
        cuisine: recipe.cuisine,
        difficulty: recipe.difficulty,
        timeMinutes: recipe.cookingTime,
        servings: recipe.servings,
        dietaryRestrictions: recipe.dietaryRestrictions,
        nutrition: recipe.nutritionalInfo,
        rating: 0,
        tags: recipe.tags || []
      };
      
      await setDoc(doc(db, 'recipes', recipeId), recipeData);
      console.log('Recipe saved to Firestore:', recipeId);
      
      // Refresh stored recipes to show the newly saved recipe
      await fetchStoredRecipes();
    } catch (error) {
      console.error('Error saving recipe to Firestore:', error);
    }
  };

  const handleRate = async (recipeId: string, rating: number) => {
    const newRatings = { ...userRatings, [recipeId]: rating };
    setUserRatings(newRatings);
    localStorage.setItem('ratings', JSON.stringify(newRatings));

    try {
      const uid = userId || ensureUserId();
      await fetch('/api/user/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: uid, recipeId, rating })
      });
    } catch (e) {
      // ignore, UI already updated optimistically
    }
  };

  const dietOptions = [
    { id: 'vegetarian', label: 'Vegetarian' },
    { id: 'vegan', label: 'Vegan' },
    { id: 'non-vegetarian', label: 'Non-Vegetarian' },
    { id: 'gluten-free', label: 'Gluten-Free' },
    { id: 'dairy-free', label: 'Dairy-Free' },
    { id: 'keto', label: 'Keto' }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <ChefHat className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-serif font-bold">Recipe Finder</h1>
                <p className="text-sm text-muted-foreground">AI-powered recipe generation</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setShowStoredRecipes(!showStoredRecipes);
                setShowResults(false);
              }}
              className="gap-2"
            >
              <BookOpen className="w-4 h-4" />
              {showStoredRecipes ? 'Generate New' : 'Saved Recipes'}
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section with Carousel Background */}
      {!showResults && !showStoredRecipes && (
        <section className="relative min-h-[calc(100vh-80px)] flex items-center">
          {/* Background Carousel */}
          <div className="absolute inset-0 z-0">
            <FoodCarousel />
            <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/70 to-background/90" />
          </div>

          {/* Hero Content */}
          <div className="container mx-auto px-4 py-12 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl mx-auto text-center space-y-8"
            >
              <div className="space-y-4">
                <h2 className="text-4xl md:text-5xl lg:text-7xl font-serif font-bold leading-tight">
                  Cook Something
                  <span className="block text-primary">Delicious Today</span>
                </h2>
                <p className="text-lg md:text-xl text-muted-foreground">
                  Enter your available ingredients or upload a photo. Our AI will generate personalized recipes just for you.
                </p>
              </div>

              <div className="relative bg-card/40 backdrop-blur-md border border-border/50 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl
                before:absolute before:inset-0 before:bg-gradient-to-br before:from-card/60 before:to-card/20 before:rounded-2xl before:-z-10
                after:absolute after:inset-0 after:bg-white/5 after:backdrop-blur-sm after:rounded-2xl after:-z-10">
                <div className="flex items-center gap-2 justify-center mb-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-lg">What ingredients do you have?</h3>
                </div>
                <IngredientInput onIngredientsChange={setIngredients} />
                
                {/* Recipe Generation Options */}
                <div className="space-y-4 pt-4 border-t border-border/50">
                  <h4 className="font-medium text-sm text-muted-foreground text-left">Recipe Preferences</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Serving Size */}
                    <div className="space-y-2">
                      <Label htmlFor="servings" className="text-sm">Serving Size</Label>
                      <Select
                        value={generationOptions.servings}
                        onValueChange={(value) => 
                          setGenerationOptions(prev => ({ ...prev, servings: value }))
                        }
                      >
                        <SelectTrigger id="servings">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 serving</SelectItem>
                          <SelectItem value="2">2 servings</SelectItem>
                          <SelectItem value="3">3 servings</SelectItem>
                          <SelectItem value="4">4 servings</SelectItem>
                          <SelectItem value="6">6 servings</SelectItem>
                          <SelectItem value="8">8 servings</SelectItem>
                          <SelectItem value="any">Any size</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Cooking Time */}
                    <div className="space-y-2">
                      <Label htmlFor="cooking-time" className="text-sm">Max Cooking Time</Label>
                      <Select
                        value={generationOptions.maxCookingTime}
                        onValueChange={(value) => 
                          setGenerationOptions(prev => ({ ...prev, maxCookingTime: value }))
                        }
                      >
                        <SelectTrigger id="cooking-time">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any Time</SelectItem>
                          <SelectItem value="15">15 minutes</SelectItem>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="45">45 minutes</SelectItem>
                          <SelectItem value="60">1 hour</SelectItem>
                          <SelectItem value="90">1.5 hours</SelectItem>
                          <SelectItem value="120">2 hours</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Difficulty */}
                    <div className="space-y-2">
                      <Label htmlFor="difficulty" className="text-sm">Difficulty Level</Label>
                      <Select
                        value={generationOptions.difficulty}
                        onValueChange={(value) => 
                          setGenerationOptions(prev => ({ ...prev, difficulty: value }))
                        }
                      >
                        <SelectTrigger id="difficulty">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any Level</SelectItem>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Cuisine Type */}
                    <div className="space-y-2">
                      <Label htmlFor="cuisine" className="text-sm">Cuisine Type</Label>
                      <Select
                        value={generationOptions.cuisine}
                        onValueChange={(value) => 
                          setGenerationOptions(prev => ({ ...prev, cuisine: value }))
                        }
                      >
                        <SelectTrigger id="cuisine">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any Cuisine</SelectItem>
                          <SelectItem value="indian">Indian</SelectItem>
                          <SelectItem value="italian">Italian</SelectItem>
                          <SelectItem value="chinese">Chinese</SelectItem>
                          <SelectItem value="mexican">Mexican</SelectItem>
                          <SelectItem value="thai">Thai</SelectItem>
                          <SelectItem value="japanese">Japanese</SelectItem>
                          <SelectItem value="mediterranean">Mediterranean</SelectItem>
                          <SelectItem value="american">American</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Diet Options */}
                  <div className="space-y-2">
                    <Label className="text-sm">Dietary Preferences</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {dietOptions.map((option) => (
                        <div key={option.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={option.id}
                            checked={generationOptions.diet.includes(option.id)}
                            onCheckedChange={(checked) => {
                              setGenerationOptions(prev => ({
                                ...prev,
                                diet: checked
                                  ? [...prev.diet, option.id]
                                  : prev.diet.filter(d => d !== option.id)
                              }));
                            }}
                          />
                          <label
                            htmlFor={option.id}
                            className="text-sm cursor-pointer"
                          >
                            {option.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 text-sm text-destructive">
                    {error}
                  </div>
                )}

                <Button
                  onClick={handleSearch}
                  disabled={ingredients.length === 0 || isSearching}
                  size="lg"
                  className="w-full gap-2 text-lg py-6"
                >
                  {isSearching ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating Recipes with AI...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      Generate Recipes
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Stored Recipes Section */}
      {showStoredRecipes && (
        <section className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <h2 className="text-3xl font-serif font-bold mb-4">Saved Recipes</h2>
            <p className="text-muted-foreground mb-4">
              Browse {storedRecipes.length} recipes from our collection
            </p>
            
            {/* Filters Container */}
            <div className="bg-card border rounded-xl p-6 mb-6 space-y-4">
              {/* Cuisine Filter */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Filter by Cuisine</Label>
                <Select value={cuisineFilter} onValueChange={setCuisineFilter}>
                  <SelectTrigger className="w-full sm:w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cuisines</SelectItem>
                    <SelectItem value="indian">Indian</SelectItem>
                    <SelectItem value="italian">Italian</SelectItem>
                    <SelectItem value="chinese">Chinese</SelectItem>
                    <SelectItem value="mexican">Mexican</SelectItem>
                    <SelectItem value="thai">Thai</SelectItem>
                    <SelectItem value="japanese">Japanese</SelectItem>
                    <SelectItem value="american">American</SelectItem>
                    <SelectItem value="mediterranean">Mediterranean</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Ingredient Filter */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Filter by Ingredients</Label>
                <p className="text-xs text-muted-foreground">
                  Enter ingredients to filter recipes. Only recipes containing all entered ingredients will be shown.
                </p>
                <IngredientInput onIngredientsChange={setFilterIngredients} />
              </div>

              {/* Results Count */}
              {(filterIngredients.length > 0 || cuisineFilter !== 'all') && (
                <p className="text-sm text-muted-foreground pt-2 border-t">
                  Showing {filteredStoredRecipes.length} of {storedRecipes.length} recipes
                </p>
              )}
            </div>
          </div>

          {filteredStoredRecipes.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-lg text-muted-foreground">
                {filterIngredients.length > 0 
                  ? 'No recipes found with the selected ingredients. Try different ingredients.'
                  : 'No saved recipes available.'}
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStoredRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onViewDetails={setSelectedRecipe}
                  onToggleFavorite={toggleFavorite}
                  isFavorite={favorites.includes(recipe.id)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Results Section */}
      {showResults && (
        <section className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <Button
              variant="ghost"
              onClick={() => {
                setShowResults(false);
                setRecipes([]);
              }}
              className="mb-4"
            >
              ← New Search
            </Button>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-serif font-bold">
                  {recipes.length} Recipe{recipes.length !== 1 ? 's' : ''} Generated
                </h2>
                <p className="text-muted-foreground mt-1">
                  Based on your ingredients: {ingredients.join(', ')}
                </p>
              </div>
              <RecipeFilters onFiltersChange={handleFiltersChange} />
            </div>
          </div>

          {recipes.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-lg text-muted-foreground">
                No recipes generated. Please try different ingredients.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onViewDetails={setSelectedRecipe}
                  onToggleFavorite={toggleFavorite}
                  isFavorite={favorites.includes(recipe.id)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Recipe Detail Modal */}
      <RecipeDetailModal
        recipe={selectedRecipe}
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        onRate={handleRate}
        userRating={selectedRecipe ? userRatings[selectedRecipe.id] : undefined}
        userId={userId}
      />

      {/* Footer */}
      <footer className="relative z-10 border-t bg-card/95 backdrop-blur-sm mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center space-y-2">
            <p className="text-sm font-medium">Made by Paavas</p>
            <p className="text-xs text-muted-foreground max-w-2xl mx-auto">
              Calorie and nutritional values are AI-generated estimates and should not be relied upon as medical or nutritional advice. 
              Please consult with a healthcare professional or registered dietitian for accurate nutritional information.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}