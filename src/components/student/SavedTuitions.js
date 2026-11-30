'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import TuitionCard from '@/components/tuition/TuitionCard';
import EmptyState from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';

// Student-এর saved tuitions। Free plan-এ সর্বোচ্চ ৫টা থাকতে পারে
export default function SavedTuitions() {
  const { user, refresh } = useCurrentUser();
  const [tuitions, setTuitions] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    apiFetch('/api/users/bookmarks', { auth: true })
      .then(setTuitions)
      .catch((err) => setError(err.message));
  }, []);

  async function removeBookmark(id) {
    setBusyId(id);
    try {
      await apiFetch(`/api/users/bookmarks/${id}`, { method: 'DELETE', auth: true });
      setTuitions((list) => list.filter((item) => item._id !== id));
      toast.success('Removed from saved tuitions');
      refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (error) {
    return <EmptyState title="Could not load saved tuitions" description={error} />;
  }

  if (!tuitions) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading saved tuitions...
      </div>
    );
  }

  const usageLabel = user?.plan === 'pro' ? 'Unlimited' : `${tuitions.length} of 5 used`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold text-foreground">Saved Tuitions</h2>
          <p className="text-muted-foreground">Batches you bookmarked to apply later.</p>
        </div>
        <span className="inline-flex w-fit rounded-full bg-secondary px-4 py-1.5 text-sm font-semibold text-primary">
          {usageLabel}
        </span>
      </div>

      {tuitions.length === 0 ? (
        <EmptyState
          title="No saved tuitions"
          description="Open any tuition and click Save for later to keep it here."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tuitions.map((tuition) => (
            <div key={tuition._id} className="flex flex-col gap-3">
              <TuitionCard tuition={tuition} />
              <Button
                variant="outline"
                className="w-full text-destructive"
                onClick={() => removeBookmark(tuition._id)}
                disabled={busyId === tuition._id}
              >
                {busyId === tuition._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
