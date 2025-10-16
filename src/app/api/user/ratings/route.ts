import { NextRequest, NextResponse } from 'next/server';
import { getRatingStats, getUserRating, updateRating } from '@/lib/ratingService';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const recipeId = searchParams.get('recipeId');

    if (!recipeId) {
      return NextResponse.json({ error: 'Missing recipeId' }, { status: 400 });
    }

    // Get recipe rating stats
    const stats = await getRatingStats(recipeId);
    
    // If userId provided, get user's rating too
    const userRating = userId ? await getUserRating(userId, recipeId) : null;

    return NextResponse.json({
      stats,
      userRating
    });
  } catch (err) {
    console.error('GET ratings error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch ratings' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId, recipeId, rating } = await req.json();
    
    if (!userId || !recipeId || typeof rating !== 'number' || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Invalid request. Requires userId, recipeId, and rating (1-5)' },
        { status: 400 }
      );
    }

    const success = await updateRating(userId, recipeId, rating);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Failed to update rating' },
        { status: 500 }
      );
    }

    // Get updated stats
    const stats = await getRatingStats(recipeId);
    
    return NextResponse.json({ stats });
  } catch (err) {
    console.error('POST ratings error:', err);
    return NextResponse.json(
      { error: 'Failed to update rating' },
      { status: 500 }
    );
  }
}