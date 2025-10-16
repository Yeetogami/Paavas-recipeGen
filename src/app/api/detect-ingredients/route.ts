import { NextRequest, NextResponse } from 'next/server';
import { detectIngredientsFromImage } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const { imageData } = await request.json();

    if (!imageData) {
      return NextResponse.json(
        { error: 'Image data is required' },
        { status: 400 }
      );
    }

    console.log('API: Starting ingredient detection...');
    console.log('API: GEMINI_API_KEY exists:', !!process.env.GEMINI_API_KEY);
    
    const ingredients = await detectIngredientsFromImage(imageData);

    console.log('API: Detected ingredients:', ingredients);

    return NextResponse.json({ ingredients });
  } catch (error) {
    console.error('Error in detect-ingredients API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to detect ingredients from image';
    console.error('Error details:', errorMessage);
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}