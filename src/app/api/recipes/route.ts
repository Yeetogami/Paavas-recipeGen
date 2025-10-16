import { NextRequest, NextResponse } from 'next/server';
import { getAllRecipes } from '@/lib/recipeService';

export async function GET(request: NextRequest) {
  try {
    const recipes = await getAllRecipes();
    return NextResponse.json({ recipes });
  } catch (error) {
    console.error('Error in recipes API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recipes' },
      { status: 500 }
    );
  }
}