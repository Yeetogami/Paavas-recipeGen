"use client";

import { Recipe } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, ChefHat, Users, Star, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface RecipeCardProps {
  recipe: Recipe;
  onViewDetails: (recipe: Recipe) => void;
  onToggleFavorite?: (recipeId: string) => void;
  isFavorite?: boolean;
}

export default function RecipeCard({ recipe, onViewDetails, onToggleFavorite, isFavorite }: RecipeCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
        <div className="relative h-48 overflow-hidden flex items-center justify-center bg-gradient-to-br from-primary/10 via-accent/10 to-secondary/10">
          <div className="flex flex-col items-center justify-center text-muted-foreground h-full w-full gap-3">
            <ChefHat className="w-16 h-16 text-primary/40" />
            <span className="text-lg font-serif text-foreground/60">{recipe.cuisine}</span>
          </div>
          <div className="absolute top-3 right-3">
            {onToggleFavorite && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(recipe.id);
                }}
                className="bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-colors"
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart
                  className={`w-5 h-5 ${
                    isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-700'
                  }`}
                />
              </button>
            )}
          </div>
          <div className="absolute top-3 left-3 flex flex-wrap gap-1">
            {recipe.dietaryRestrictions.slice(0, 2).map((restriction) => (
              <Badge key={restriction} variant="secondary" className="text-xs bg-white/90 backdrop-blur-sm">
                {restriction}
              </Badge>
            ))}
          </div>
        </div>
        
        <div className="p-4 space-y-3">
          <div>
            <h3 className="text-xl font-serif font-semibold line-clamp-1">{recipe.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{recipe.description}</p>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{recipe.cookingTime} min</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{recipe.servings} servings</span>
            </div>
            <div className="flex items-center gap-1">
              <ChefHat className="w-4 h-4" />
              <span className="capitalize">{recipe.difficulty}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{recipe.rating?.toFixed(1) || 'N/A'}</span>
            </div>
            <Button onClick={() => onViewDetails(recipe)} size="sm">
              View Recipe
            </Button>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-medium">{recipe.nutritionalInfo?.calories || 0} cal</span>
            <span>•</span>
            <span>{recipe.nutritionalInfo?.protein || 0}g protein</span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}