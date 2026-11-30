'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { BookOpen, Search, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getPlatformStats } from '@/lib/stats';

// Owner-supplied hero background. Used only in the left text column, never in
// the right-hand card column.
const HERO_BACKGROUND_URL =
  'https://i.ibb.co.com/xK6BVYLN/Gemini-Generated-Image-stx2sustx2sustx2.jpg';

export default function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getPlatformStats().then(setStats).catch(() => setStats(null));
  }, []);

  // Search চাপলে Browse Tuitions পাতায় search শব্দ নিয়ে যাবে
  function handleSearch(event) {
    event.preventDefault();
    const query = search.trim();
    router.push(query ? `/tuitions?search=${encodeURIComponent(query)}` : '/tuitions');
  }

  const statItems = [
    { label: 'Approved tuitions', value: stats?.approvedTuitions },
    { label: 'Online batches', value: stats?.onlineBatches },
    { label: 'Popular subjects', value: stats?.subjectsCovered },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-background to-background">
      <div className="mx-auto grid max-w-7xl items-stretch gap-10 px-4 py-16 sm:px-6 lg:grid-cols-3 lg:px-8 lg:py-24">
        <div className="relative lg:col-span-2">
          {/* Clear, unblurred background image. It stays inside this left
              column only and is absolutely positioned, so it never changes
              the grid or the cards. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-48 top-8 z-0 bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${HERO_BACKGROUND_URL}")` }}
          />
          <div className="relative z-10 space-y-7 bg-background/85 p-6 sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-1.5 text-sm font-semibold text-primary shadow-sm">
            <ShieldCheck className="h-4 w-4" />
            Admin-approved tutors and batches
          </span>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Find Your{' '}
            <span className="rounded-lg bg-accent px-3 text-accent-foreground">Ideal Tutor</span>{' '}
            or Mentorship Batch Today
          </h1>

          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            Browse tuition batches and one-on-one mentorship by subject, class level and mode. Apply in
            minutes and follow your application status live.
          </p>

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-2 shadow-lg sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by subject or title, e.g. Math"
                className="h-12 border-0 bg-transparent pl-10 shadow-none focus-visible:ring-0"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 rounded-xl px-6">
              Search Tuitions
            </Button>
          </form>

          <dl className="grid max-w-xl grid-cols-3 gap-4">
            {statItems.map((item) => (
              <div key={item.label} className="space-y-1">
                <dt className="text-sm text-muted-foreground">{item.label}</dt>
                <dd className="text-2xl font-extrabold text-foreground">{item.value ?? '—'}</dd>
              </div>
            ))}
          </dl>
          </div>
        </div>

        <div className="relative hidden min-h-[460px] flex-col justify-between gap-6 overflow-hidden rounded-[2rem] bg-primary p-5 sm:p-6 lg:flex">
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-accent shadow-lg">
              <BookOpen className="h-10 w-10 text-accent-foreground" />
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-xs font-semibold text-foreground shadow-md sm:text-sm">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
              Verified listings
            </div>
          </div>

          <div className="flex items-end justify-between gap-3">
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="min-w-0 flex-1 rounded-2xl border border-white/30 bg-card/70 p-4 shadow-xl backdrop-blur-md"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent">
                  <Sparkles className="h-5 w-5 text-accent-foreground" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm text-muted-foreground">Live tuition batches</p>
                  <p className="text-2xl font-extrabold text-foreground">
                    {stats?.approvedTuitions ?? '—'}
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-card shadow-lg sm:h-16 sm:w-16">
              <Users className="h-7 w-7 text-primary sm:h-9 sm:w-9" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
