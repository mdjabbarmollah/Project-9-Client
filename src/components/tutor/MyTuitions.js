'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, Pencil, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatTaka } from '@/lib/format';
import { tuitionSchema } from '@/lib/tuition-schema';
import { useImagePicker } from '@/hooks/useImagePicker';
import TuitionFormFields from '@/components/tutor/TuitionFormFields';
import EmptyState from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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

const approvalStyle = {
  pending: 'bg-accent/30 text-foreground hover:bg-accent/30',
  approved: 'bg-secondary text-primary hover:bg-secondary',
  rejected: 'bg-destructive/15 text-destructive hover:bg-destructive/15',
};

const approvalLabel = { pending: 'Pending review', approved: 'Approved', rejected: 'Rejected' };

function ApprovalBadge({ status }) {
  return <Badge className={approvalStyle[status] || ''}>{approvalLabel[status] || status}</Badge>;
}

// Backend থেকে আসা তথ্য form-এর মতো করে সাজানো
const toFormValues = (tuition) => ({
  title: tuition.title || '',
  subject: tuition.subject || '',
  classLevel: tuition.classLevel || '',
  mode: tuition.mode || '',
  location: tuition.location || '',
  monthlyFee: tuition.monthlyFee ?? '',
  daysPerWeek: tuition.daysPerWeek ?? '',
  description: tuition.description || '',
});

// Edit dialog: তথ্য বদলানো, ছবি বদলানো optional
function EditTuitionDialog({ tuition, onSaved }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const banner = useImagePicker();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(tuitionSchema),
    defaultValues: toFormValues(tuition),
  });

  // Dialog খোলার সময় বর্তমান তথ্য বসবে
  function handleOpenChange(nextOpen) {
    if (nextOpen) {
      reset(toFormValues(tuition));
      banner.clear();
    }
    setOpen(nextOpen);
  }

  async function onSubmit(values) {
    setSaving(true);
    try {
      const body = { ...values };

      if (banner.file) {
        const formData = new FormData();
        formData.append('image', banner.file);
        const upload = await apiFetch('/api/upload/image', { method: 'POST', body: formData, auth: true });
        body.bannerImage = upload.url;
      }

      await apiFetch(`/api/tuitions/${tuition._id}`, { method: 'PATCH', auth: true, body });
      toast.success('Tuition updated');
      onSaved({ ...tuition, ...body });
      setOpen(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Pencil className="h-4 w-4" />
        Edit
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit tuition</DialogTitle>
          <DialogDescription>The approval status stays the same after you save.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <TuitionFormFields
            register={register}
            errors={errors}
            bannerPreview={banner.preview || tuition.bannerImage || ''}
            bannerError={banner.error}
            onBannerChange={banner.onChange}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Tutor নিজের সব টিউশন দেখবে, edit, delete ও Active/Closed toggle করবে
export default function MyTuitions() {
  const [tuitions, setTuitions] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    apiFetch('/api/tuitions/mine', { auth: true })
      .then(setTuitions)
      .catch((err) => setError(err.message));
  }, []);

  function replaceTuition(next) {
    setTuitions((list) => list.map((item) => (item._id === next._id ? { ...item, ...next } : item)));
  }

  async function toggleActive(tuition) {
    setBusyId(tuition._id);
    try {
      const data = await apiFetch(`/api/tuitions/${tuition._id}/toggle`, { method: 'PATCH', auth: true });
      replaceTuition({ _id: tuition._id, isActive: data.isActive });
      toast.success(data.isActive ? 'Batch is now active' : 'Batch is now closed');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function deleteTuition(id) {
    setBusyId(id);
    try {
      await apiFetch(`/api/tuitions/${id}`, { method: 'DELETE', auth: true });
      setTuitions((list) => list.filter((item) => item._id !== id));
      toast.success('Tuition deleted');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (error) {
    return <EmptyState title="Could not load your tuitions" description={error} />;
  }

  if (!tuitions) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading your tuitions...
      </div>
    );
  }

  if (tuitions.length === 0) {
    return (
      <EmptyState
        title="You have not posted a tuition yet"
        description="Create your first batch and it will appear here while the admin reviews it."
        action={
          <Button nativeButton={false} render={<Link href="/dashboard/tutor/post-tuition" />}>
            Post a tuition
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold text-foreground">My Tuitions</h2>
        <p className="text-muted-foreground">
          Edit your batches, pause them with the switch, or delete the ones you no longer offer.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Batch</TableHead>
              <TableHead>Subject / class</TableHead>
              <TableHead>Monthly fee</TableHead>
              <TableHead>Approval</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tuitions.map((tuition) => (
              <TableRow key={tuition._id}>
                <TableCell className="min-w-[200px] font-medium">{tuition.title}</TableCell>
                <TableCell>
                  <p>{tuition.subject}</p>
                  <p className="text-xs text-muted-foreground">{tuition.classLevel}</p>
                </TableCell>
                <TableCell>{formatTaka(tuition.monthlyFee)}</TableCell>
                <TableCell>
                  <ApprovalBadge status={tuition.approvalStatus} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={tuition.isActive}
                      onCheckedChange={() => toggleActive(tuition)}
                      disabled={busyId === tuition._id}
                      aria-label="Toggle active status"
                    />
                    <span className="text-sm text-muted-foreground">
                      {tuition.isActive ? 'Active' : 'Closed'}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <EditTuitionDialog
                      tuition={tuition}
                      onSaved={(next) => replaceTuition(next)}
                    />

                    <AlertDialog>
                      <AlertDialogTrigger
                        render={<Button variant="outline" size="sm" className="text-destructive" />}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this tuition?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This also removes every application for this batch. This cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep it</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteTuition(tuition._id)}
                            disabled={busyId === tuition._id}
                            className="bg-destructive text-white hover:bg-destructive/90"
                          >
                            {busyId === tuition._id ? 'Deleting...' : 'Yes, delete'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
