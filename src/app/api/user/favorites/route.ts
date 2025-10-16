import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, doc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';

// GET /api/user/favorites?userId=XYZ -> { ids: string[] }
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    const favCol = collection(db, 'users', userId, 'favorites');
    const snap = await getDocs(favCol);
    const ids = snap.docs.map((d) => d.id);
    return NextResponse.json({ ids });
  } catch (err) {
    console.error('GET favorites error', err);
    return NextResponse.json({ error: 'Failed to fetch favorites' }, { status: 500 });
  }
}

// POST /api/user/favorites { userId, recipeId, favorite }
export async function POST(req: NextRequest) {
  try {
    const { userId, recipeId, favorite } = await req.json();
    if (!userId || !recipeId || typeof favorite !== 'boolean') {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const favDoc = doc(db, 'users', userId, 'favorites', recipeId);

    if (favorite) {
      await setDoc(favDoc, { createdAt: Date.now() });
    } else {
      await deleteDoc(favDoc);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST favorites error', err);
    return NextResponse.json({ error: 'Failed to update favorite' }, { status: 500 });
  }
}