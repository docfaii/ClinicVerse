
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
    <ShadSidebar
        side="left"
        variant="sidebar"
        collapsible="icon"
        className="border-r bg-sidebar text-sidebar-foreground"
    >
      <SidebarHeader className="flex items-center justify-center p-4 border-b border-sidebar-border h-16">
        {sidebarState === 'expanded' && (
           <Link href="/dashboard" className="flex items-center gap-2">
            <Stethoscope className="h-7 w-7 text-sidebar-primary" />
            <span className="text-xl font-bold text-sidebar-foreground">{siteConfig.name}</span>
          </Link>
        )}
        {sidebarState === 'collapsed' && (
          <Link href="/dashboard">
            <Stethoscope className="h-7 w-7 text-sidebar-primary" />
             <span className="sr-only">{siteConfig.name}</span>
          </Link>
        )}
      </SidebarHeader>
      <SidebarContent className="flex-1 p-2">
        <SidebarMenu>
          {availableNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/')) || (item.subItems && item.subItems.some(sub => pathname === sub.href || pathname.startsWith(sub.href + '/')));
            return (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={isActive}
                tooltip={{
                    children: item.label,
                    className: "ml-2 bg-popover text-popover-foreground border-border",
                    side: "right",
                    align: "center"
                }}
                className={cn(
                    "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground relative",
                    isActive && "bg-sidebar-accent text-sidebar-accent-foreground font-medium border-l-4 border-sidebar-primary pl-[calc(0.5rem_-_4px)]" // Adjusted padding for border
                )}
              >
                <Link href={item.href} className="flex items-center gap-2">
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
              {item.subItems && (
                <SidebarMenuSub>
                  {item.subItems.map((subItem) => {
                    const isSubActive = pathname === subItem.href || pathname.startsWith(subItem.href + '/');
                    return (
                    <SidebarMenuSubItem key={subItem.href}>
                      <SidebarMenuSubButton
                        asChild
                        isActive={isSubActive}
                        className={cn(
                            "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground relative",
                            isSubActive && "bg-sidebar-accent text-sidebar-accent-foreground font-medium border-l-4 border-sidebar-primary pl-[calc(0.5rem_-_4px)]" // Adjusted padding for border
                        )}
                      >
                        <Link href={subItem.href} className="flex items-center gap-2">
                          <subItem.icon className="h-4 w-4" />
                          <span>{subItem.label}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  )})}
                </SidebarMenuSub>
              )}
            </SidebarMenuItem>
          )})}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2 border-t border-sidebar-border">
        <Button
            variant="ghost"
            onClick={logout}
            className={cn(
                "w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:bg-sidebar-accent focus-visible:text-sidebar-accent-foreground",
                sidebarState === 'collapsed' && "justify-center"
            )}
        >
          <LogOut className="h-5 w-5" />
          {sidebarState === 'expanded' && <span>Logout</span>}
        </Button>
      </SidebarFooter>
    </ShadSidebar>
  );
}

    