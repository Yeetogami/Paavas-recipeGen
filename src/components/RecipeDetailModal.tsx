'use client';

import { useState, useEffect } from 'react';
import { Recipe } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Clock, ChefHat, Users, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  isOpen: boolean;
  onClose: () => void;
  onRate?: (recipeId: string, rating: number) => void;
  userRating?: number;
  userId: string;
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  comment: string;
  createdAt: number;
}

export default function RecipeDetailModal({
  recipe,
  isOpen,
  onClose,
  onRate,
  userRating,
  userId
}: RecipeDetailModalProps) {
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingComments, setIsLoadingComments] = useState(false);

  useEffect(() => {
    if (userRating) {
      setSelectedRating(userRating);
    }
  }, [userRating]);

  useEffect(() => {
    if (recipe?.id && isOpen) {
      loadComments();
    }
  }, [recipe?.id, isOpen]);

  const loadComments = async () => {
    if (!recipe?.id) return;
    
    setIsLoadingComments(true);
    try {
      const response = await fetch(`/api/user/comments?recipeId=${encodeURIComponent(recipe.id)}`);
      if (response.ok) {
        const data = await response.json();
        setComments(data.comments || []);
      }
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleRatingClick = (rating: number) => {
    setSelectedRating(rating);
    if (onRate && recipe) {
      onRate(recipe.id, rating);
    }
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim() || !recipe?.id || !userId) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/user/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          recipeId: recipe.id,
          comment: newComment.trim(),
          userName: 'User'
        })
      });

      if (response.ok) {
        const data = await response.json();
        setComments([data.comment, ...comments]);
        setNewComment('');
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (!recipe) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif">{recipe.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Recipe Info */}
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">{recipe.cookingTime} mins</span>
            </div>
            <div className="flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm capitalize">{recipe.difficulty}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">{recipe.servings} servings</span>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{recipe.cuisine}</Badge>
            {recipe.dietaryRestrictions?.map((restriction) => (
              <Badge key={restriction} variant="outline">
                {restriction}
              </Badge>
            ))}
          </div>

          <p className="text-muted-foreground">{recipe.description}</p>

          <Separator />

          {/* Ingredients */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Ingredients</h3>
            <ul className="space-y-2">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1.5">•</span>
                  <span>{ingredient}</span>
                </li>
              ))}
            </ul>
          </div>

          <Separator />

          {/* Instructions */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Instructions</h3>
            <ol className="space-y-3">
              {recipe.instructions.map((instruction, index) => (
                <li key={index} className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </span>
                  <span className="pt-0.5">{instruction}</span>
                </li>
              ))}
            </ol>
          </div>

          <Separator />

          {/* Nutritional Info */}
          {recipe.nutritionalInfo && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Nutritional Information (per serving)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-sm text-muted-foreground">Calories</p>
                  <p className="text-lg font-semibold">{recipe.nutritionalInfo.calories}</p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-sm text-muted-foreground">Protein</p>
                  <p className="text-lg font-semibold">{recipe.nutritionalInfo.protein}g</p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-sm text-muted-foreground">Carbs</p>
                  <p className="text-lg font-semibold">{recipe.nutritionalInfo.carbs}g</p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-sm text-muted-foreground">Fat</p>
                  <p className="text-lg font-semibold">{recipe.nutritionalInfo.fat}g</p>
                </div>
              </div>
            </div>
          )}

          <Separator />

          {/* Rating */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Rate this Recipe</h3>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => handleRatingClick(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= selectedRating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted-foreground'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Comments Section */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Comments & Feedback</h3>
            
            {/* Add Comment */}
            <div className="space-y-3 mb-6">
              <Label htmlFor="comment">Share your feedback</Label>
              <Textarea
                id="comment"
                placeholder="How did this recipe turn out for you?"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
                className="resize-none"
              />
              <Button
                onClick={handleSubmitComment}
                disabled={!newComment.trim() || isSubmitting}
                className="w-full sm:w-auto"
              >
                {isSubmitting ? 'Posting...' : 'Post Comment'}
              </Button>
            </div>

            {/* Comments List */}
            <div className="space-y-4">
              {isLoadingComments ? (
                <p className="text-sm text-muted-foreground">Loading comments...</p>
              ) : comments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No comments yet. Be the first to share your feedback!</p>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="bg-muted rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm">{comment.userName}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(comment.createdAt)}</p>
                    </div>
                    <p className="text-sm">{comment.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}