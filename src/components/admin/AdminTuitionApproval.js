'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Check, Loader2, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatDate, formatTaka } from '@/lib/format';
import { ApprovalBadge } from '@/components/admin/shared';
import EmptyState from '@/components/common/EmptyState';
import CoverFallback from '@/components/tuition/CoverFallback';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const FILTERS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
];

// Tutor-এর post approve বা reject করা। Approve হলেই public পাতায় দেখাবে
export default function AdminTuitionApproval() {
  const [filter, setFilter] = useState('pending');
  const [tuitions, setTuitions] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const path = filter === 'all' ? '/api/admin/tuitions' : `/api/admin/tuitions?status=${filter}`;

    // Clear stale rows before the filtered fetch resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTuitions(null);
    setError('');
    apiFetch(path, { auth: true })
      .then((data) => {
        if (active) setTuitions(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [filter, reloadKey]);

  async function decide(tuition, approvalStatus) {
    setBusyId(tuition._id);
    try {
      await apiFetch(`/api/admin/tuitions/${tuition._id}/approval`, {
        method: 'PATCH',
        auth: true,
        body: { approvalStatus },
      });
      toast.success(approvalStatus === 'approved' ? 'Tuition approved' : 'Tuition rejected');

      setTuitions((list) => {
        // বর্তমান filter-এর বাইরে চলে গেলে তালিকা থেকে সরবে
        if (filter !== 'all' && filter !== approvalStatus) {
          return list.filter((item) => item._id !== tuition._id);
        }
        return list.map((item) =>
          item._id === tuition._id ? { ...item, approvalStatus } : item
        );
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold text-foreground">Tuition Approval</h2>
          <p className="text-muted-foreground">Review each batch before it becomes public.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <Button
              key={item.value}
              size="sm"
              variant={filter === item.value ? 'default' : 'outline'}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      {error && (
        <EmptyState
          title="Could not load tuitions"
          description={error}
          action={
            <Button variant="outline" onClick={() => setReloadKey((key) => key + 1)}>
              Try again
            </Button>
          }
        />
      )}

      {!error && !tuitions && (
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          Loading tuitions...
        </div>
      )}

      {!error && tuitions && tuitions.length === 0 && (
        <EmptyState title="Nothing here" description="No tuitions match this filter." />
      )}

      {!error && tuitions && tuitions.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Banner</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Tutor</TableHead>
                <TableHead>Subject / class</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Posted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Decision</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tuitions.map((tuition) => (
                <TableRow key={tuition._id}>
                  <TableCell>
                    {tuition.bannerImage ? (
                      <Image
                        src={tuition.bannerImage}
                        alt=""
                        width={96}
                        height={56}
                        className="h-14 w-24 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="h-14 w-24 overflow-hidden rounded-lg">
                        <CoverFallback subject={tuition.subject} compact />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="min-w-[200px]">
                    <p className="font-medium">{tuition.title}</p>
                    <p className="text-xs text-muted-foreground">{tuition.location}</p>
                  </TableCell>
                  <TableCell>
                    <p>{tuition.tutorName}</p>
                    <p className="text-xs text-muted-foreground">{tuition.tutorEmail}</p>
                  </TableCell>
                  <TableCell>
                    <p>{tuition.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {tuition.classLevel} · {tuition.mode}
                    </p>
                  </TableCell>
                  <TableCell>{formatTaka(tuition.monthlyFee)}</TableCell>
                  <TableCell>{formatDate(tuition.createdAt)}</TableCell>
                  <TableCell>
                    <ApprovalBadge status={tuition.approvalStatus} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        disabled={busyId === tuition._id || tuition.approvalStatus === 'approved'}
                        onClick={() => decide(tuition, 'approved')}
                      >
                        <Check className="h-4 w-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive"
                        disabled={busyId === tuition._id || tuition.approvalStatus === 'rejected'}
                        onClick={() => decide(tuition, 'rejected')}
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
