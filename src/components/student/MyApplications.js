'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatDate, formatTaka } from '@/lib/format';
import StatusBadge from '@/components/common/StatusBadge';
import EmptyState from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// Student-এর সব application। শুধু pending হলে cancel করা যাবে
export default function MyApplications() {
  const [applications, setApplications] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    apiFetch('/api/applications/my', { auth: true })
      .then(setApplications)
      .catch((err) => setError(err.message));
  }, []);

  async function cancelApplication(id) {
    setBusyId(id);
    try {
      await apiFetch(`/api/applications/${id}`, { method: 'DELETE', auth: true });
      setApplications((list) => list.filter((item) => item._id !== id));
      toast.success('Application cancelled');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (error) {
    return <EmptyState title="Could not load applications" description={error} />;
  }

  if (!applications) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading applications...
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <EmptyState
        title="You have not applied yet"
        description="Once you apply for a tuition, it will appear here with its status."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold text-foreground">My Applications</h2>
        <p className="text-muted-foreground">You can cancel an application while it is still pending.</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tuition</TableHead>
              <TableHead>Tutor</TableHead>
              <TableHead>Monthly fee</TableHead>
              <TableHead>Applied on</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((item) => (
              <TableRow key={item._id}>
                <TableCell className="min-w-[180px] font-medium">{item.tuitionTitle}</TableCell>
                <TableCell>
                  <p className="font-medium">{item.tutorName || 'Tutor'}</p>
                  <p className="text-xs text-muted-foreground">{item.tutorEmail}</p>
                </TableCell>
                <TableCell>{formatTaka(item.monthlyFee)}</TableCell>
                <TableCell>{formatDate(item.appliedAt)}</TableCell>
                <TableCell>
                  <StatusBadge status={item.status} />
                </TableCell>
                <TableCell className="text-right">
                  {item.status === 'pending' ? (
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={<Button variant="outline" size="sm" className="text-destructive" />}
                      >
                        <Trash2 className="h-4 w-4" />
                        Cancel
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Cancel this application?</AlertDialogTitle>
                          <AlertDialogDescription>
                            You will not be able to restore it. You can apply again later if the batch is still
                            open.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep application</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => cancelApplication(item._id)}
                            disabled={busyId === item._id}
                            className="bg-destructive text-white hover:bg-destructive/90"
                          >
                            {busyId === item._id ? 'Cancelling...' : 'Yes, cancel'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
