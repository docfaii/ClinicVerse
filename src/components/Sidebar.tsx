'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar as ShadSidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar,
} from '@/components/ui/sidebar';
import { Stethoscope, LogOut } from 'lucide-react';
import { siteConfig, navMenuItems } from '@/config/site';
import type { NavItem } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

export default function AppSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { state: sidebarState } = useSidebar();

  if (!user) return null;

  const availableNavItems = navMenuItems.filter(item => item.roles.includes(user.role));

  return (
    <ShadSidebar side="left" variant="sidebar" collapsible="icon" className="border-r">
      <SidebarHeader className="flex items-center justify-center p-4 border-b">
        {/* Logo visible when sidebar expanded */}
        {sidebarState === 'expanded' && (
           <Link href="/dashboard" className="flex items-center gap-2">
            <Stethoscope className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold">{siteConfig.name}</span>
          </Link>
        )}
        {/* Icon visible when sidebar collapsed */}
        {sidebarState === 'collapsed' && (
          <Link href="/dashboard">
            <Stethoscope className="h-7 w-7 text-primary" />
             <span className="sr-only">{siteConfig.name}</span>
          </Link>
        )}
      </SidebarHeader>
      <SidebarContent className="flex-1 p-2">
        <SidebarMenu>
          {availableNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href || (item.subItems && item.subItems.some(sub => pathname === sub.href))}
                tooltip={{ children: item.label, className: "ml-2"}}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
              {item.subItems && (
                <SidebarMenuSub>
                  {item.subItems.map((subItem) => (
                    <SidebarMenuSubItem key={subItem.href}>
                      <SidebarMenuSubButton asChild isActive={pathname === subItem.href}>
                        <Link href={subItem.href}>
                          <subItem.icon />
                          <span>{subItem.label}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              )}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2 border-t">
        <Button variant="ghost" onClick={logout} className={cn("w-full justify-start gap-2", sidebarState === 'collapsed' && "justify-center")}>
          <LogOut className="h-5 w-5" />
          {sidebarState === 'expanded' && <span>Logout</span>}
        </Button>
      </SidebarFooter>
    </ShadSidebar>
  );
}
