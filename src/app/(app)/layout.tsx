'use client';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { useUser } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useRole } from '@/hooks/useRole';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const { isAdmin, isLoading: isRoleLoading } = useRole();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isUserLoading || isRoleLoading) return;

    if (!user) {
      router.push('/login');
      return;
    }

    // If the user is not an admin and is trying to access a page other than the calculator,
    // redirect them to the calculator.
    if (!isAdmin && pathname !== '/imposition-calculator') {
      router.push('/imposition-calculator');
    }
    
  }, [user, isUserLoading, isAdmin, isRoleLoading, router, pathname]);

  if (isUserLoading || isRoleLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // If the logic is still processing, show a loader. This prevents non-admins
  // from briefly seeing the dashboard before redirection.
  if (!isAdmin && pathname !== '/imposition-calculator') {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }


  if (isAdmin) {
    return (
      <SidebarProvider>
        <Sidebar>
          <AppSidebar />
        </Sidebar>
        <SidebarInset>
          <div className="min-h-screen bg-background">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  // Regular user view (only for the calculator page)
  return (
    <div className="min-h-screen bg-background">
      {children}
    </div>
  );
}
