'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Check, Loader2, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import StatusBadge from '@/components/common/StatusBadge';
import EmptyState from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const selectClass =
  'h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

// Tutor-এর সব টিউশনে আসা application। Accept বা Reject করা যাবে
export default function Applicants() {
  const [applications, setApplications] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    apiFetch('/api/applications/received', { auth: true })
      .then(setApplications)
      .catch((err) => setError(err.message));
  }, []);

  // Filter-এর জন্য শুধু সেই টিউশনগুলো, যেখানে application আছে
  const tuitionOptions = useMemo(() => {
    if (!applications) return [];
    const seen = new Map();
    applications.forEach((item) => seen.set(String(item.tuitionId), item.tuitionTitle));
    return [...seen.entries()].map(([id, title]) => ({ id, title }));
  }, [applications]);

  const visible = useMemo(() => {
    if (!applications) return [];
    if (filter === 'all') return applications;
    return applications.filter((item) => String(item.tuitionId) === filter);
  }, [applications, filter]);

  async function updateStatus(id, status) {
    setBusyId(id);
    try {
      await apiFetch(`/api/applications/${id}/status`, { method: 'PATCH', auth: true, body: { status } });
      setApplications((list) => list.map((item) => (item._id === id ? { ...item, status } : item)));
      toast.success(status === 'accepted' ? 'Student accepted' : 'Application rejected');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (error) {
    return <EmptyState title="Could not load applicants" description={error} />;
  }

  if (!applications) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading applicants...
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <EmptyState
        title="No applicants yet"
        description="When students apply to your approved batches, they will appear here."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold text-foreground">Applicants</h2>
          <p className="text-muted-foreground">Review each student and accept or reject the application.</p>
        </div>
        <select
          className={selectClass}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter by tuition"
        >
          <option value="all">All tuitions</option>
          {tuitionOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.title}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No applicants for this batch" description="Choose a different tuition from the filter." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Note</TableHead>
                <TableHead>Tuition</TableHead>
                <TableHead>Applied</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Decision</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>
                    <p className="font-medium">{item.studentName}</p>
                    <p className="text-xs text-muted-foreground">{item.studentEmail}</p>
                  </TableCell>
                  <TableCell>{item.studentPhone}</TableCell>
                  <TableCell className="min-w-[140px]">{item.preferredSchedule}</TableCell>
                  <TableCell className="max-w-xs">
                    <p className="line-clamp-2 text-sm text-muted-foreground">{item.studentNote || '—'}</p>
                  </TableCell>
                  <TableCell className="min-w-[160px]">{item.tuitionTitle}</TableCell>
                  <TableCell>{formatDate(item.appliedAt)}</TableCell>
                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        disabled={busyId === item._id || item.status === 'accepted'}
                        onClick={() => updateStatus(item._id, 'accepted')}
                      >
                        <Check className="h-4 w-4" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive"
                        disabled={busyId === item._id || item.status === 'rejected'}
                        onClick={() => updateStatus(item._id, 'rejected')}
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
