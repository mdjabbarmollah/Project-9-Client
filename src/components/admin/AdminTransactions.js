'use client';

import { useEffect, useMemo, useState } from 'react';
import { CircleDollarSign, Loader2, Receipt, Users } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { formatUsd, RoleBadge } from '@/components/admin/shared';
import StatCard from '@/components/dashboard/StatCard';
import EmptyState from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const ROLE_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'student', label: 'Students' },
  { value: 'tutor', label: 'Tutors' },
];

// Stripe থেকে আসা সব subscription payment
export default function AdminTransactions() {
  const [payments, setPayments] = useState(null);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    apiFetch('/api/admin/transactions', { auth: true })
      .then(setPayments)
      .catch((err) => setError(err.message));
  }, []);

  const visible = useMemo(() => {
    if (!payments) return [];
    if (roleFilter === 'all') return payments;
    return payments.filter((item) => item.userRole === roleFilter);
  }, [payments, roleFilter]);

  const shownRevenue = useMemo(
    () => visible.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [visible]
  );

  if (error) {
    return <EmptyState title="Could not load transactions" description={error} />;
  }

  if (!payments) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading transactions...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold text-foreground">Transactions</h2>
        <p className="text-muted-foreground">Every Pro plan payment made through Stripe.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Receipt} label="Payments shown" value={visible.length} />
        <StatCard icon={CircleDollarSign} label="Revenue shown" value={formatUsd(shownRevenue)} tone="accent" />
        <StatCard
          icon={Users}
          label="Paying tutors"
          value={payments.filter((item) => item.userRole === 'tutor').length}
          tone="accent"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {ROLE_FILTERS.map((item) => (
          <Button
            key={item.value}
            size="sm"
            variant={roleFilter === item.value ? 'default' : 'outline'}
            onClick={() => setRoleFilter(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No payments yet"
          description="Payments appear here after a student or tutor completes Stripe checkout."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Paid on</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>
                    <p className="font-medium">{item.userName}</p>
                    <p className="text-xs text-muted-foreground">{item.userEmail}</p>
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={item.userRole} />
                  </TableCell>
                  <TableCell>{item.planName}</TableCell>
                  <TableCell className="font-semibold">{formatUsd(item.amount)}</TableCell>
                  <TableCell className="max-w-[200px] break-all font-mono text-xs text-muted-foreground">
                    {item.transactionId}
                  </TableCell>
                  <TableCell>{formatDate(item.paidAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
