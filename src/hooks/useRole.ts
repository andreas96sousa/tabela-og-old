'use client';

import { useUser } from '@/firebase';
import { useState, useEffect } from 'react';

export function useRole() {
  const { user, isUserLoading } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isUserLoading) {
      setIsLoading(true);
      return;
    }

    if (user) {
      const adminUid = process.env.NEXT_PUBLIC_ADMIN_UID;
      if (adminUid && user.uid === adminUid) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    } else {
      setIsAdmin(false);
    }
    
    setIsLoading(false);
    
  }, [user, isUserLoading]);

  return { isAdmin, isLoading };
}
