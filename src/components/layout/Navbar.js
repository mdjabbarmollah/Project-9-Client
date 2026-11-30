'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { LayoutDashboard, LogOut, Menu, UserCog } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { clearToken } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import Logo from '@/components/common/Logo';
import ThemeToggle from '@/components/common/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/tuitions', label: 'Browse Tuitions' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
];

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

// একটা link, বর্তমান পাতা হলে সবুজ রঙে দেখাবে
function NavLink({ href, label }) {
  const pathname = usePathname();
  const active = href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`text-sm font-medium transition-colors hover:text-primary ${active ? 'text-primary' : 'text-muted-foreground'
        }`}
    >
      {label}
    </Link>
  );
}

// Avatar, নাম ও role badge
function UserSummary({ user }) {
  return (
    <div className="flex items-center gap-2.5">
      <Avatar className="h-9 w-9 border border-border">
        <AvatarImage src={user.image || undefined} alt={user.name} />
        <AvatarFallback className="bg-secondary text-sm font-semibold text-primary">
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col leading-tight">
        <span className="max-w-[80px] truncate text-sm font-semibold text-foreground xl:max-w-[110px]">
          {user.name}
        </span>
        <Badge className={roleStyle[user.role]}>{roleLabel[user.role] || user.role}</Badge>
      </div>
    </div>
  );
}

export default function Navbar() {
  const router = useRouter();
  const { user, loading, refresh } = useCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleSignOut() {
    await authClient.signOut();
    clearToken();
    refresh();
    setMobileOpen(false);
    toast.success('Signed out successfully');
    router.push('/');
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Dashboard sits at the far left, before the MentorLagbe logo. */}
        <div className="flex items-center gap-3 xl:gap-4">
          {user && (
            <div className="hidden lg:block">
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link href="/dashboard" />}
                title="Dashboard"
                aria-label="Dashboard"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden xl:inline">Dashboard</span>
              </Button>
            </div>
          )}
          <Logo />
        </div>

        <div className="hidden items-center gap-5 lg:flex xl:gap-7">
          {navLinks.map((link) => (
            <NavLink key={link.href} {...link} />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {user && (
            <div className="hidden items-center gap-2 lg:flex xl:gap-3">
              <UserSummary user={user} />
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link href="/dashboard/profile" />}
                title="Update Profile"
                aria-label="Update Profile"
              >
                <UserCog className="h-4 w-4" />
                <span className="hidden xl:inline">Update Profile</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleSignOut} title="Sign Out" aria-label="Sign Out">
                <LogOut className="h-4 w-4" />
                <span className="hidden xl:inline">Sign Out</span>
              </Button>
            </div>
          )}

          {!loading && !user && (
            <div className="hidden items-center gap-2 lg:flex">
              <Button variant="ghost" nativeButton={false} render={<Link href="/sign-in" />}>
                Sign In
              </Button>
              <Button
                className="bg-accent text-accent-foreground hover:bg-accent/90"
                nativeButton={false}
                render={<Link href="/sign-up" />}
              >
                Sign Up
              </Button>
            </div>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>

            <SheetContent side="right" className="w-72 bg-background">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>

              {/* On small screens Dashboard sits right below the Menu title. */}
              {user && (
                <div className="mt-4">
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/dashboard" onClick={() => setMobileOpen(false)} />}
                  >
                    Dashboard
                  </Button>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-base font-medium transition-colors hover:bg-secondary"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-border pt-6">
                {user ? (
                  <>
                    <UserSummary user={user} />
                    <Button
                      variant="outline"
                      nativeButton={false}
                      render={<Link href="/dashboard/profile" onClick={() => setMobileOpen(false)} />}
                    >
                      Update Profile
                    </Button>
                    <Button onClick={handleSignOut}>Sign Out</Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      nativeButton={false}
                      render={<Link href="/sign-in" onClick={() => setMobileOpen(false)} />}
                    >
                      Sign In
                    </Button>
                    <Button
                      className="bg-accent text-accent-foreground hover:bg-accent/90"
                      nativeButton={false}
                      render={<Link href="/sign-up" onClick={() => setMobileOpen(false)} />}
                    >
                      Sign Up
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}