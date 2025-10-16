import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recipeId = searchParams.get('recipeId');

    if (!recipeId) {
      return NextResponse.json({ error: 'Recipe ID required' }, { status: 400 });
    }

    const commentsRef = collection(db, 'comments');
    const q = query(
      commentsRef,
      where('recipeId', '==', recipeId)
    );

    const snapshot = await getDocs(q);
    const comments = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toMillis() || Date.now()
    }));

    // Sort by createdAt in memory (descending)
    comments.sort((a, b) => b.createdAt - a.createdAt);

    return NextResponse.json({ comments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, recipeId, comment, userName } = await request.json();

    if (!userId || !recipeId || !comment) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const commentsRef = collection(db, 'comments');
    const newComment = {
      userId,
      recipeId,
      comment,
      userName: userName || 'Anonymous',
      createdAt: Timestamp.now()
    };

    const docRef = await addDoc(commentsRef, newComment);

    return NextResponse.json({
      success: true,
      comment: {
        id: docRef.id,
        ...newComment,
        createdAt: newComment.createdAt.toMillis()
      }
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 });
  }
}