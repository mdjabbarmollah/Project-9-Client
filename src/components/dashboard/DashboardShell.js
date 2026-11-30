'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { ChevronsLeft, ChevronsRight, GraduationCap, LogOut, Menu } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { clearToken } from '@/lib/api';
import { accountNav, navByRole, roleHome } from '@/components/dashboard/navConfig';
import ThemeToggle from '@/components/common/ThemeToggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const roleLabel = { student: 'Student', tutor: 'Tutor', admin: 'Admin' };
const roleStyle = {
  student: 'bg-secondary text-primary hover:bg-secondary',
  tutor: 'bg-accent text-accent-foreground hover:bg-accent',
  admin: 'bg-foreground text-background hover:bg-foreground',
};

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'U';

// Overview পাতা শুধু ঠিক সেই URL-এ active হবে, বাকিগুলো নিজের sub-path-এও
function isActive(pathname, href, role) {
  if (href === roleHome(role)) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavList({ role, pathname, collapsed = false, onNavigate }) {
  const items = [...(navByRole[role] || []), ...accountNav];

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href, role);

        return (
          <Link
            key={item.href}
            href={item.href}
            title={collapsed ? item.label : undefined}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              collapsed ? 'justify-center' : ''
            } ${
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-secondary hover:text-primary'
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

// Dashboard-এর সব পাতার কাঠামো: sidebar, top bar ও main content
export default function DashboardShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleSignOut() {
    await authClient.signOut();
    clearToken();
    toast.success('Signed out successfully');
    router.push('/');
    router.refresh();
  }

  const pageTitle =
    [...(navByRole[user.role] || []), ...accountNav].find((item) => item.href === pathname)?.label ||
    'Dashboard';

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-border bg-card p-4 transition-[width] duration-300 md:flex ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <Link
          href="/"
          className={`mb-8 flex items-center px-2 ${collapsed ? 'justify-center' : 'gap-2.5'}`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap className="h-5 w-5" />
          </span>
          {!collapsed && (
            <span className="text-lg font-extrabold tracking-tight text-foreground">
              Mentor<span className="text-primary">Lagbe</span>
            </span>
          )}
        </Link>

        <div className="flex-1 overflow-y-auto">
          <NavList role={user.role} pathname={pathname} collapsed={collapsed} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2">
            {/* Mobile: sidebar একটা sheet হিসেবে খুলবে */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />}
              >
                <Menu className="h-5 w-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-card">
                <SheetHeader>
                  <SheetTitle>MentorLagbe</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <NavList
                    role={user.role}
                    pathname={pathname}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </div>
              </SheetContent>
            </Sheet>

            {/* Desktop: sidebar ছোট ও বড় করার বোতাম */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:inline-flex"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronsRight className="h-5 w-5" /> : <ChevronsLeft className="h-5 w-5" />}
            </Button>

            <p className="text-lg font-bold text-foreground">{pageTitle}</p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            <div className="hidden items-center gap-2.5 sm:flex">
              <Avatar className="h-9 w-9 border border-border">
                <AvatarImage src={user.image || undefined} alt={user.name} />
                <AvatarFallback className="bg-secondary text-sm font-semibold text-primary">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col leading-tight">
                <span className="max-w-[140px] truncate text-sm font-semibold text-foreground">
                  {user.name}
                </span>
                <Badge className={roleStyle[user.role]}>{roleLabel[user.role] || user.role}</Badge>
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
