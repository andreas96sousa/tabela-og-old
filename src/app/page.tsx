'use client';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useRole } from '@/hooks/useRole';

export default function RootPage() {
  const { user, isUserLoading } = useUser();
  const { isAdmin, isLoading: isRoleLoading } = useRole();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !isRoleLoading) {
      if (user) {
        if (isAdmin) {
          router.push('/dashboard');
        } else {
          router.push('/imposition-calculator');
        }
      } else {
        router.push('/login');
      }
    }
  }, [user, isUserLoading, isAdmin, isRoleLoading, router]);
  
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  );
}
