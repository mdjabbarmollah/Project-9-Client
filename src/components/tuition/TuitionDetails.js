'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Bookmark, BookmarkCheck, CalendarDays, GraduationCap, MapPin, Monitor } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import ApplyDialog from '@/components/tuition/ApplyDialog';
import CoverFallback from '@/components/tuition/CoverFallback';
import EmptyState from '@/components/common/EmptyState';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

const roleName = (role) => (role ? role.charAt(0).toUpperCase() + role.slice(1) : '');

// একটা ছোট তথ্যের বক্স
function InfoTile({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent">
        <Icon className="h-5 w-5 text-accent-foreground" />
      </span>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-semibold text-foreground">{value}</p>
      </div>
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Skeleton className="h-72 w-full rounded-3xl sm:h-96" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  );
}

export default function TuitionDetails({ id }) {
  const { user, loading: userLoading, refresh: refreshUser } = useCurrentUser();
  const [tuition, setTuition] = useState(null);
  const [status, setStatus] = useState('loading');
  const [applyOpen, setApplyOpen] = useState(false);
  const [bookmarking, setBookmarking] = useState(false);

  useEffect(() => {
    let active = true;
    // Reset the view when the route id changes, before the new fetch resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus('loading');

    apiFetch(`/api/tuitions/${id}`)
      .then((data) => {
        if (active) {
          setTuition(data);
          setStatus('ready');
        }
      })
      .catch((error) => {
        if (active) {
          setStatus(error.message.toLowerCase().includes('not found') ? 'notfound' : 'error');
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const isStudent = user?.role === 'student';
  const isSaved = Boolean(user?.bookmarks?.includes(id));

  // Bookmark যোগ বা সরানো। Free student-এর ৫টা সীমা backend-এ যাচাই হয়
  async function toggleBookmark() {
    setBookmarking(true);
    try {
      await apiFetch(`/api/users/bookmarks/${id}`, {
        method: isSaved ? 'DELETE' : 'POST',
        auth: true,
      });
      toast.success(isSaved ? 'Removed from saved tuitions' : 'Saved to your bookmarks');
      refreshUser();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBookmarking(false);
    }
  }

  if (status === 'loading') return <DetailsSkeleton />;

  if (status === 'notfound') {
    return (
      <EmptyState
        title="Tuition not found"
        description="This batch may have been closed or removed."
        action={
          <Button nativeButton={false} render={<Link href="/tuitions" />}>
            Browse tuitions
          </Button>
        }
      />
    );
  }

  if (status === 'error') {
    return (
      <EmptyState
        title="Could not load this tuition"
        description="Check that the backend server is running, then try again."
        action={
          <Button variant="outline" onClick={() => window.location.reload()}>
            Try again
          </Button>
        }
      />
    );
  }

  const ModeIcon = tuition.mode === 'Online' ? Monitor : MapPin;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-8 lg:col-span-2">
        <div className="relative h-72 overflow-hidden rounded-3xl bg-secondary sm:h-96">
          {tuition.bannerImage ? (
            <Image
              src={tuition.bannerImage}
              alt={tuition.title}
              fill
              priority
              sizes="(min-width: 1024px) 66vw, 100vw"
              className="object-cover"
            />
          ) : (
            <CoverFallback subject={tuition.subject} />
          )}
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-secondary text-primary hover:bg-secondary">{tuition.subject}</Badge>
            <Badge variant="outline">{tuition.classLevel}</Badge>
            <Badge variant="outline" className="gap-1.5">
              <ModeIcon className="h-3.5 w-3.5" />
              {tuition.mode}
            </Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {tuition.title}
          </h1>
          <p className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {tuition.location}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <InfoTile icon={CalendarDays} label="Schedule" value={`${tuition.daysPerWeek} days per week`} />
          <InfoTile icon={ModeIcon} label="Mode" value={tuition.mode} />
          <InfoTile icon={GraduationCap} label="Class level" value={tuition.classLevel} />
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-bold text-foreground">About this batch</h2>
          <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{tuition.description}</p>
        </div>

        <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <Avatar className="h-14 w-14">
            <AvatarImage src={tuition.tutor?.image || undefined} alt={tuition.tutorName} />
            <AvatarFallback className="bg-secondary font-semibold text-primary">
              {tuition.tutorName?.charAt(0)?.toUpperCase() || 'T'}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">Your tutor</p>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-foreground">{tuition.tutorName}</h3>
              {tuition.tutor?.plan === 'pro' && (
                <Badge className="bg-accent text-accent-foreground hover:bg-accent">Verified Tutor</Badge>
              )}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {tuition.tutor?.bio || 'This tutor has not added a bio yet.'}
            </p>
          </div>
        </div>
      </div>

      <aside className="h-fit space-y-6 rounded-2xl border border-border bg-card p-6 shadow-lg lg:sticky lg:top-24">
        <div>
          <p className="text-sm text-muted-foreground">Monthly fee</p>
          <p className="text-4xl font-extrabold text-foreground">
            ৳{Number(tuition.monthlyFee).toLocaleString('en-US')}
          </p>
        </div>

        {!userLoading && !user && (
          <div className="space-y-3 rounded-xl bg-secondary p-4">
            <p className="text-sm text-primary">Sign in as a student to apply for this batch.</p>
            <Button
              className="w-full"
              nativeButton={false}
              render={<Link href={`/sign-in?redirect=/tuitions/${id}`} />}
            >
              Sign In to Apply
            </Button>
          </div>
        )}

        {!userLoading && user && !isStudent && (
          <div className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
            Only students can apply for tuitions. You are signed in as {roleName(user.role)}.
          </div>
        )}

        {isStudent && (
          <div className="space-y-3">
            <Button
              className="h-11 w-full bg-accent text-accent-foreground hover:bg-accent/90"
              onClick={() => setApplyOpen(true)}
            >
              Apply for Tuition
            </Button>
            <Button variant="outline" className="h-11 w-full" onClick={toggleBookmark} disabled={bookmarking}>
              {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              {isSaved ? 'Saved' : 'Save for later'}
            </Button>
          </div>
        )}
      </aside>

      {isStudent && <ApplyDialog open={applyOpen} onOpenChange={setApplyOpen} tuition={tuition} />}
    </div>
  );
}
