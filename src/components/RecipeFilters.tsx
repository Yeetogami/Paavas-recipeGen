'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { SlidersHorizontal } from 'lucide-react';
import { RecipeFilters as Filters } from '@/lib/types';

interface RecipeFiltersProps {
  onFiltersChange: (filters: Filters) => void;
}

export default function RecipeFilters({ onFiltersChange }: RecipeFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    maxCookingTime: undefined,
    difficulty: undefined,
    dietaryRestrictions: [],
    cuisine: undefined
  });

  const handleFilterChange = (key: keyof Filters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const dietOptions = [
    { id: 'vegetarian', label: 'Vegetarian' },
    { id: 'vegan', label: 'Vegan' },
    { id: 'gluten-free', label: 'Gluten-Free' },
    { id: 'dairy-free', label: 'Dairy-Free' },
    { id: 'keto', label: 'Keto' }
  ];

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="gap-2">
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="pb-6">
          <SheetTitle className="text-xl">Filter Recipes</SheetTitle>
        </SheetHeader>
        
        <div className="space-y-6 py-4">
          {/* Cooking Time */}
          <div className="space-y-3 px-1">
            <label className="text-sm font-medium">Max Cooking Time</label>
            <Select
              value={filters.maxCookingTime?.toString() || 'any'}
              onValueChange={(value) => 
                handleFilterChange('maxCookingTime', value === 'any' ? undefined : parseInt(value))
              }
            >
              <SelectTrigger>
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
          <div className="space-y-3 px-1">
            <label className="text-sm font-medium">Difficulty Level</label>
            <Select
              value={filters.difficulty || 'any'}
              onValueChange={(value) => 
                handleFilterChange('difficulty', value === 'any' ? undefined : value)
              }
            >
              <SelectTrigger>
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

          {/* Cuisine */}
          <div className="space-y-3 px-1">
            <label className="text-sm font-medium">Cuisine Type</label>
            <Select
              value={filters.cuisine || 'any'}
              onValueChange={(value) => 
                handleFilterChange('cuisine', value === 'any' ? undefined : value)
              }
            >
              <SelectTrigger>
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

          {/* Dietary Restrictions */}
          <div className="space-y-3 px-1">
            <label className="text-sm font-medium">Dietary Preferences</label>
            <div className="grid grid-cols-1 gap-3 pt-2">
              {dietOptions.map((option) => (
                <div key={option.id} className="flex items-center space-x-3">
                  <Checkbox
                    id={option.id}
                    checked={filters.dietaryRestrictions?.includes(option.id)}
                    onCheckedChange={(checked) => {
                      const current = filters.dietaryRestrictions || [];
                      handleFilterChange(
                        'dietaryRestrictions',
                        checked
                          ? [...current, option.id]
                          : current.filter(d => d !== option.id)
                      );
                    }}
                  />
                  <label
                    htmlFor={option.id}
                    className="text-sm cursor-pointer leading-none"
                  >
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Reset Button */}
          <div className="pt-4 px-1">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                const resetFilters = {
                  maxCookingTime: undefined,
                  difficulty: undefined,
                  dietaryRestrictions: [],
                  cuisine: undefined
                };
                setFilters(resetFilters);
                onFiltersChange(resetFilters);
              }}
            >
              Reset Filters
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}