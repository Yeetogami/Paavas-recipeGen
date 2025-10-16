import { collection, doc, getDoc, getDocs, runTransaction, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export interface RatingStats {
  averageRating: number;
  totalRatings: number;
}

export async function getRatingStats(recipeId: string): Promise<RatingStats> {
  try {
    const statsDoc = await getDoc(doc(db, 'recipeStats', recipeId));
    const data = statsDoc.data();
    return {
      averageRating: data?.averageRating || 0,
      totalRatings: data?.totalRatings || 0
    };
  } catch (error) {
    console.error('Error fetching rating stats:', error);
    return { averageRating: 0, totalRatings: 0 };
  }
}

export async function getUserRating(userId: string, recipeId: string): Promise<number | null> {
  try {
    const ratingDoc = await getDoc(doc(db, 'users', userId, 'ratings', recipeId));
    return ratingDoc.exists() ? ratingDoc.data().value : null;
  } catch (error) {
    console.error('Error fetching user rating:', error);
    return null;
  }
}

export async function updateRating(userId: string, recipeId: string, rating: number): Promise<boolean> {
  if (!userId || !recipeId || typeof rating !== 'number' || rating < 1 || rating > 5) {
    throw new Error('Invalid rating parameters');
  }

  try {
    await runTransaction(db, async (transaction) => {
      // Get current user's rating if exists
      const userRatingDoc = doc(db, 'users', userId, 'ratings', recipeId);
      const userRatingSnap = await transaction.get(userRatingDoc);
      const oldRating = userRatingSnap.exists() ? userRatingSnap.data().value : null;

      // Get current stats
      const statsDoc = doc(db, 'recipeStats', recipeId);
      const statsSnap = await transaction.get(statsDoc);
      const stats = statsSnap.exists() ? statsSnap.data() : { averageRating: 0, totalRatings: 0 };

      // Calculate new stats
      let newAverage: number;
      let newTotal: number;

      if (oldRating === null) {
        // New rating
        newTotal = stats.totalRatings + 1;
        newAverage = ((stats.averageRating * stats.totalRatings) + rating) / newTotal;
      } else {
        // Update existing rating
        newTotal = stats.totalRatings;
        newAverage = ((stats.averageRating * stats.totalRatings) - oldRating + rating) / newTotal;
      }

      // Update stats
      transaction.set(statsDoc, {
        averageRating: Number(newAverage.toFixed(2)),
        totalRatings: newTotal,
        updatedAt: Date.now()
      });

      // Update user rating
      transaction.set(userRatingDoc, {
        value: rating,
        updatedAt: Date.now()
      });
    });

    return true;
  } catch (error) {
    console.error('Error updating rating:', error);
    return false;
  }
}