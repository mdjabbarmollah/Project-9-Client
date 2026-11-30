'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CircleDollarSign, ClipboardCheck, GraduationCap, Loader2, Users } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { ApprovalBadge, formatUsd } from '@/components/admin/shared';
import StatCard from '@/components/dashboard/StatCard';
import EmptyState from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';

// Admin-এর overview: platform-এর সংখ্যা ও অপেক্ষারত টিউশন
export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiFetch('/api/admin/stats', { auth: true }),
      apiFetch('/api/admin/tuitions?status=pending', { auth: true }),
    ])
      .then(([statsData, pendingData]) => {
        setStats(statsData);
        setPending(pendingData);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <EmptyState title="Could not load the admin overview" description={error} />;
  }

  if (!stats || !pending) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading overview...
      </div>
    );
  }

  const preview = pending.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold text-foreground">Platform overview</h2>
        <p className="text-muted-foreground">Users, approvals and revenue across MentorLagbe.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={stats.totalUsers} />
        <StatCard icon={GraduationCap} label="Total tutors" value={stats.totalTutors} />
        <StatCard
          icon={ClipboardCheck}
          label="Pending / approved tuitions"
          value={`${stats.pendingTuitions} / ${stats.approvedTuitions}`}
          tone="accent"
        />
        <StatCard
          icon={CircleDollarSign}
          label="Stripe revenue"
          value={formatUsd(stats.totalRevenue)}
          tone="accent"
        />
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-foreground">Waiting for approval</h3>
          <Link href="/dashboard/admin/tuitions" className="text-sm font-semibold text-primary hover:underline">
            Review all
          </Link>
        </div>

        {preview.length === 0 ? (
          <EmptyState title="Nothing to review" description="All submitted tuitions have been reviewed." />
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {preview.map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{item.title}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {item.tutorName} · {item.subject} · {formatDate(item.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <ApprovalBadge status={item.approvalStatus} />
                  <Button
                    size="sm"
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/dashboard/admin/tuitions" />}
                  >
                    Review
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
