'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { SidebarProvider } from '@/components/ui/sidebar';
import AppHeader from '@/components/Header';
import AppSidebar from '@/components/Sidebar';
import { Toaster } from '@/components/ui/toaster';
import { Skeleton } from '@/components/ui/skeleton';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated && pathname === '/login') {
        router.replace('/dashboard');
      } else if (!isAuthenticated && pathname !== '/login') {
        router.replace('/login');
      }
    }
  }, [pathname, isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <Skeleton className="h-4 w-[250px]" />
          <Skeleton className="h-4 w-[200px]" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated && pathname !== '/login') {
    // Still loading or redirecting, show minimal or null
    return null; 
  }
  
  if (pathname === '/login') {
    return <>{children}</>;
  }
  
  if (isAuthenticated) {
    return (
      <SidebarProvider defaultOpen>
        <div className="flex min-h-screen w-full bg-background">
          <AppSidebar />
          <div className="flex flex-1 flex-col">
            <AppHeader />
            <main className="flex-1 p-4 md:p-6 lg:p-8">
              {children}
            </main>
          </div>
        </div>
        <Toaster />
      </SidebarProvider>
    );
  }

  return null; // Should be covered by redirects or login page rendering
}
