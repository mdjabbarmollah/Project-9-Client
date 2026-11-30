'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const applySchema = z.object({
  studentPhone: z
    .string()
    .trim()
    .min(11, 'Enter a valid phone number (at least 11 digits)')
    .regex(/^[0-9+\-\s]+$/, 'Only numbers, + and - are allowed'),
  preferredSchedule: z
    .string()
    .trim()
    .min(3, 'Write your preferred schedule, e.g. Sat-Sun 6-8 PM'),
  studentNote: z.string().trim().max(500, 'Keep your note under 500 characters').optional(),
});

// একটা field-এর label, input ও error message একসাথে
function Field({ id, label, error, children }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error.message}</p>}
    </div>
  );
}

// Student-এর application form। Backend-এ duplicate ও role check আগেই হয়
export default function ApplyDialog({ open, onOpenChange, tuition }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(applySchema),
    defaultValues: { studentPhone: '', preferredSchedule: '', studentNote: '' },
  });

  async function onSubmit(values) {
    try {
      await apiFetch('/api/applications', {
        method: 'POST',
        auth: true,
        body: { tuitionId: tuition._id, ...values },
      });
      toast.success('Application sent. Track it in My Applications.');
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Apply for this tuition</DialogTitle>
          <DialogDescription className="line-clamp-2">{tuition.title}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Field id="studentPhone" label="Phone number" error={errors.studentPhone}>
            <Input id="studentPhone" placeholder="01XXXXXXXXX" {...register('studentPhone')} />
          </Field>

          <Field id="preferredSchedule" label="Preferred schedule" error={errors.preferredSchedule}>
            <Input
              id="preferredSchedule"
              placeholder="e.g. Sat-Sun, 6-8 PM"
              {...register('preferredSchedule')}
            />
          </Field>

          <Field id="studentNote" label="Learning note (optional)" error={errors.studentNote}>
            <Textarea
              id="studentNote"
              rows={3}
              placeholder="What do you want to learn or improve?"
              {...register('studentNote')}
            />
          </Field>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send Application'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
