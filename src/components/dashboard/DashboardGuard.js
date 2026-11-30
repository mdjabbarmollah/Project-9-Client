'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { roleHome } from '@/components/dashboard/navConfig';
import DashboardShell from '@/components/dashboard/DashboardShell';
import { Button } from '@/components/ui/button';

const ROLE_AREAS = ['student', 'tutor', 'admin'];

function DashboardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center gap-3 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      Loading your dashboard...
    </div>
  );
}

// Dashboard-এর দরজা: login না থাকলে বের করে দেবে, অন্য role-এর পাতায় ঢুকতে দেবে না
export default function DashboardGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const { user, loading } = useCurrentUser();

  // Reload-এর পরে session চেক শেষ হওয়ার আগে কিছু করে না, তাই login পাতায় পাঠায় না
  useEffect(() => {
    if (!isPending && !session) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, session, pathname, router]);

  const area = pathname.split('/')[2];
  const wrongRole = Boolean(user) && ROLE_AREAS.includes(area) && area !== user.role;

  // Role মেলেনি হলে নিজের dashboard-এ পাঠানো
  useEffect(() => {
    if (wrongRole) router.replace(roleHome(user.role));
  }, [wrongRole, user, router]);

  if (isPending || (loading && !user) || !session || wrongRole) {
    return <DashboardLoading />;
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <AlertTriangle className="h-10 w-10 text-accent" />
        <h1 className="text-xl font-bold text-foreground">Could not load your profile</h1>
        <p className="max-w-md text-muted-foreground">
          Make sure the backend server is running on port 5000, then try again.
        </p>
        <Button onClick={() => window.location.reload()}>Try again</Button>
      </div>
    );
  }

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
