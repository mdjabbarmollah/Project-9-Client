'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { tuitionSchema } from '@/lib/tuition-schema';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useImagePicker } from '@/hooks/useImagePicker';
import TuitionFormFields from '@/components/tutor/TuitionFormFields';
import { Button } from '@/components/ui/button';

const FREE_LIMIT = 2;

const emptyValues = {
  title: '',
  subject: '',
  classLevel: '',
  mode: '',
  location: '',
  monthlyFee: '',
  daysPerWeek: '',
  description: '',
};

// Tutor নতুন টিউশন পোস্ট করবে। Banner ImgBB-তে আপলোড হয়ে তারপর backend-এ যাবে
export default function PostTuitionForm() {
  const router = useRouter();
  const { user, loading: userLoading } = useCurrentUser();
  const [postCount, setPostCount] = useState(null);
  const banner = useImagePicker();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(tuitionSchema),
    defaultValues: emptyValues,
  });

  // Free plan-এর সীমা দেখানোর জন্য এখন কতটা পোস্ট আছে
  useEffect(() => {
    apiFetch('/api/tuitions/mine', { auth: true })
      .then((list) => setPostCount(list.length))
      .catch(() => setPostCount(0));
  }, []);

  const isPro = user?.plan === 'pro';
  const limitReached = !isPro && postCount !== null && postCount >= FREE_LIMIT;

  async function onSubmit(values) {
    if (!banner.file) {
      banner.setError('Please choose a banner image');
      return;
    }
    if (limitReached) {
      toast.error('Free plan allows 2 tuition posts. Upgrade to Pro for unlimited posts.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('image', banner.file);
      const upload = await apiFetch('/api/upload/image', { method: 'POST', body: formData, auth: true });

      await apiFetch('/api/tuitions', {
        method: 'POST',
        auth: true,
        body: { ...values, bannerImage: upload.url },
      });

      toast.success('Tuition submitted. It appears publicly after admin approval.');
      reset(emptyValues);
      banner.clear();
      router.push('/dashboard/tutor/my-tuitions');
    } catch (error) {
      toast.error(error.message);
    }
  }

  if (userLoading || postCount === null) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold text-foreground">Post a Tuition</h2>
        <p className="text-muted-foreground">New batches are reviewed by the admin before students can see them.</p>
      </div>

      {!isPro && (
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-secondary/60 p-4 text-sm text-primary">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            Free plan: you have used{' '}
            <strong>
              {postCount} of {FREE_LIMIT}
            </strong>{' '}
            posts.
            {limitReached && ' Upgrade to Pro to post more.'}
          </p>
        </div>
      )}

      {limitReached ? (
        <div className="rounded-2xl border-2 border-dashed border-border bg-card p-8 text-center">
          <p className="text-lg font-bold text-foreground">Post limit reached</p>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            Delete an old post or upgrade to Pro for unlimited tuition posts.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button nativeButton={false} render={<Link href="/pricing" />}>
              Upgrade to Pro
            </Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/dashboard/tutor/my-tuitions" />}>
              Manage my tuitions
            </Button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-8 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
          noValidate
        >
          <TuitionFormFields
            register={register}
            errors={errors}
            bannerPreview={banner.preview}
            bannerError={banner.error}
            onBannerChange={banner.onChange}
          />

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting} className="min-w-44">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Submitting...' : 'Submit for Approval'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
