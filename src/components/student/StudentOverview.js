'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardList, Clock, CreditCard, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import StatCard from '@/components/dashboard/StatCard';
import StatusBadge from '@/components/common/StatusBadge';
import EmptyState from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';

// Student-এর overview: সংখ্যার card, সাম্প্রতিক application ও plan
export default function StudentOverview() {
  const { user, loading: userLoading } = useCurrentUser();
  const [applications, setApplications] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/applications/my', { auth: true })
      .then(setApplications)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <EmptyState title="Could not load your applications" description={error} />;
  }

  if (userLoading || !applications) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading your overview...
      </div>
    );
  }

  const accepted = applications.filter((item) => item.status === 'accepted').length;
  const pending = applications.filter((item) => item.status === 'pending').length;
  const recent = applications.slice(0, 5);
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold text-foreground">Welcome back, {firstName}</h2>
        <p className="text-muted-foreground">Here is a summary of your tuition applications.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ClipboardList} label="Total applied" value={applications.length} />
        <StatCard icon={CheckCircle2} label="Accepted" value={accepted} />
        <StatCard icon={Clock} label="Pending" value={pending} tone="accent" />
        <StatCard
          icon={CreditCard}
          label="Current plan"
          value={user?.plan === 'pro' ? 'Pro' : 'Free'}
          tone="accent"
        />
      </div>

      {user?.plan !== 'pro' && (
        <div className="flex flex-col gap-4 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-bold">Upgrade to Pro for unlimited bookmarks</p>
            <p className="text-sm text-primary-foreground/80">Free accounts can save up to 5 tuitions.</p>
          </div>
          <Button
            className="bg-accent text-accent-foreground hover:bg-accent/90"
            nativeButton={false}
            render={<Link href="/pricing" />}
          >
            See plans
          </Button>
        </div>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-foreground">Recent applications</h3>
          <Link
            href="/dashboard/student/my-applications"
            className="text-sm font-semibold text-primary hover:underline"
          >
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            title="No applications yet"
            description="Browse approved batches and apply to the ones that fit your schedule."
            action={
              <Button nativeButton={false} render={<Link href="/tuitions" />}>
                Browse tuitions
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {recent.map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{item.tuitionTitle}</p>
                  <p className="text-sm text-muted-foreground">Applied on {formatDate(item.appliedAt)}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
