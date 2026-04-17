'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Ticket,
  Users,
  History,
  Wifi,
  LogOut,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/codes/generate', label: 'Generate Codes', icon: Ticket },
  { href: '/admin/codes/manage', label: 'Manage Codes', icon: Ticket },
  { href: '/admin/routers', label: 'Routers', icon: Settings },
  { href: '/admin/sessions/active', label: 'Active Sessions', icon: Users },
  { href: '/admin/sessions/history', label: 'Session History', icon: History },
];

export function AdminNav() {
  const { data: session } = useSession() || {};
  const pathname = usePathname();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <Wifi className="w-8 h-8 text-[#FF9800]" />
            <span className="font-bold text-xl text-[#1a237e]">
              LeoPrime <span className="text-[#FF9800]">Admin</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {navItems?.map((item) => {
              const Icon = item?.icon;
              const isActive = pathname === item?.href;
              return (
                <Link key={item?.href} href={item?.href}>
                  <Button
                    variant="ghost"
                    className={cn(
                      'gap-2',
                      isActive
                        ? 'bg-[#FF9800]/10 text-[#FF9800]'
                        : 'text-gray-600 hover:text-[#FF9800] hover:bg-[#FF9800]/5'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item?.label}
                  </Button>
                </Link>
              );
            })}
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            <div className="hidden md:block text-sm text-gray-600">
              {session?.user?.name ?? session?.user?.email}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Logout</span>
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden pb-4 flex gap-2 overflow-x-auto">
          {navItems?.map((item) => {
            const Icon = item?.icon;
            const isActive = pathname === item?.href;
            return (
              <Link key={item?.href} href={item?.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'gap-2 whitespace-nowrap',
                    isActive
                      ? 'bg-[#FF9800]/10 text-[#FF9800]'
                      : 'text-gray-600'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item?.label}
                </Button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
