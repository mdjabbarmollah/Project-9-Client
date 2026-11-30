'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CalendarCheck, ClipboardList, CreditCard, Library, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import StatCard from '@/components/dashboard/StatCard';
import StatusBadge from '@/components/common/StatusBadge';
import EmptyState from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';

// Tutor-এর overview: সংখ্যার card, সাম্প্রতিক applicant ও plan
export default function TutorOverview() {
  const { user, loading: userLoading } = useCurrentUser();
  const [tuitions, setTuitions] = useState(null);
  const [applications, setApplications] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiFetch('/api/tuitions/mine', { auth: true }),
      apiFetch('/api/applications/received', { auth: true }),
    ])
      .then(([mine, received]) => {
        setTuitions(mine);
        setApplications(received);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <EmptyState title="Could not load your dashboard" description={error} />;
  }

  if (userLoading || !tuitions || !applications) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading your overview...
      </div>
    );
  }

  const liveNow = tuitions.filter((item) => item.approvalStatus === 'approved' && item.isActive).length;
  const pendingReview = tuitions.filter((item) => item.approvalStatus === 'pending').length;
  const firstName = user?.name?.split(' ')[0] || 'there';
  const recent = applications.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold text-foreground">Welcome back, {firstName}</h2>
        <p className="text-muted-foreground">Your teaching activity at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Library} label="Tuitions posted" value={tuitions.length} />
        <StatCard icon={CalendarCheck} label="Live now" value={liveNow} />
        <StatCard icon={ClipboardList} label="Total applicants" value={applications.length} tone="accent" />
        <StatCard
          icon={CreditCard}
          label="Current plan"
          value={user?.plan === 'pro' ? 'Pro' : 'Free'}
          tone="accent"
        />
      </div>

      {pendingReview > 0 && (
        <p className="rounded-xl bg-secondary px-4 py-3 text-sm text-primary">
          {pendingReview} {pendingReview === 1 ? 'batch is' : 'batches are'} waiting for admin approval.
        </p>
      )}

      {user?.plan !== 'pro' && (
        <div className="flex flex-col gap-4 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-bold">Upgrade to Pro for unlimited tuition posts</p>
            <p className="text-sm text-primary-foreground/80">Free accounts can post up to 2 batches.</p>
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
          <h3 className="text-lg font-bold text-foreground">Recent applicants</h3>
          <Link href="/dashboard/tutor/applicants" className="text-sm font-semibold text-primary hover:underline">
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            title="No applicants yet"
            description="Once students apply to your batches, you will see them here."
          />
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {recent.map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{item.studentName}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {item.tuitionTitle} · {formatDate(item.appliedAt)}
                  </p>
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
