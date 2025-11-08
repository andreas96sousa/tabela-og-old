'use client';

import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase';
import { collection, getCountFromServer } from 'firebase/firestore';
import { useRole } from './useRole';

export function useUserCount() {
  const [userCount, setUserCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const firestore = useFirestore();
  const { isAdmin } = useRole();

  useEffect(() => {
    const fetchUserCount = async () => {
      if (!firestore || !isAdmin) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const usersCollectionRef = collection(firestore, 'users');
        const snapshot = await getCountFromServer(usersCollectionRef);
        setUserCount(snapshot.data().count);
        setError(null);
      } catch (err: any) {
        console.error("Failed to fetch user count:", err);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserCount();
  }, [firestore, isAdmin]);

  return { userCount, isLoading, error };
}
