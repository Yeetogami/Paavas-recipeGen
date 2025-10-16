"use client";

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Camera, Plus, X, Loader2, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface IngredientInputProps {
  onIngredientsChange: (ingredients: string[]) => void;
}

export default function IngredientInput({ onIngredientsChange }: IngredientInputProps) {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addIngredient = () => {
    if (inputValue.trim() && !ingredients.includes(inputValue.trim().toLowerCase())) {
      const newIngredients = [...ingredients, inputValue.trim().toLowerCase()];
      setIngredients(newIngredients);
      onIngredientsChange(newIngredients);
      setInputValue('');
      setError('');
    }
  };

  const removeIngredient = (ingredient: string) => {
    const newIngredients = ingredients.filter(i => i !== ingredient);
    setIngredients(newIngredients);
    onIngredientsChange(newIngredients);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsDetecting(true);
    setError('');

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const imageData = reader.result as string;

          const response = await fetch('/api/detect-ingredients', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageData }),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Failed to detect ingredients');
          }

          const { ingredients: detectedIngredients } = data;
          
          // Merge with existing ingredients
          const allIngredients = [...new Set([...ingredients, ...detectedIngredients])];
          setIngredients(allIngredients);
          onIngredientsChange(allIngredients);
        } catch (err) {
          console.error('Detection error:', err);
          setError(err instanceof Error ? err.message : 'Failed to detect ingredients. Please try again.');
        } finally {
          setIsDetecting(false);
        }
      };

      reader.onerror = () => {
        setError('Failed to read image file. Please try again.');
        setIsDetecting(false);
      };

      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Upload error:', err);
      setError('Failed to process image. Please try again.');
      setIsDetecting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            type="text"
            placeholder="Add ingredient (e.g., tomato, chicken, rice)"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addIngredient()}
            className="h-12"
          />
        </div>
        <Button onClick={addIngredient} size="lg" className="gap-2">
          <Plus className="w-4 h-4" />
          Add
        </Button>
      </div>

      <div className="flex gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageUpload}
          accept="image/*"
          className="hidden"
        />
        <Button
          onClick={() => fileInputRef.current?.click()}
          variant="outline"
          size="lg"
          disabled={isDetecting}
          className="flex-1 gap-2"
        >
          {isDetecting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Detecting...
            </>
          ) : (
            <>
              <Camera className="w-4 h-4" />
              Upload Photo
            </>
          )}
        </Button>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      {ingredients.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {ingredients.map((ingredient) => (
              <motion.div
                key={ingredient}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
              >
                <Badge variant="secondary" className="text-sm py-2 px-3 gap-2">
                  {ingredient}
                  <button
                    onClick={() => removeIngredient(ingredient)}
                    className="hover:text-destructive transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}