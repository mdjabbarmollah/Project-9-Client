'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { BookOpen, Search, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getPlatformStats } from '@/lib/stats';
import VerifiedTutors from '@/components/home/VerifiedTutors';

// Owner-supplied hero background. Used only in the left text column, never in
// the right-hand card column.
const HERO_BACKGROUND_URL =
  'https://i.ibb.co.com/xK6BVYLN/Gemini-Generated-Image-stx2sustx2sustx2.jpg';

// Premium mixed palette for the verified panel: deep charcoal-plum base with
// champagne-gold and soft rose glows instead of a flat indigo/blue background.
const VERIFIED_PANEL_BACKGROUND = [
  'radial-gradient(circle at 84% 12%, rgba(245, 184, 46, 0.22), transparent 42%)',
  'radial-gradient(circle at 8% 90%, rgba(176, 105, 132, 0.22), transparent 48%)',
  'linear-gradient(150deg, #100C18 0%, #251728 46%, #3B2630 74%, #5D3B2C 100%)',
].join(', ');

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
    <section className="relative overflow-hidden bg-[image:var(--craft-gradient-hero)]">
      <div className="mx-auto grid max-w-7xl items-stretch gap-10 px-4 pt-16 sm:px-6 lg:grid-cols-3 lg:items-start lg:px-8 lg:pt-24">
        <div className="relative lg:col-span-2">
          {/* Clear, unblurred background image. It stays inside this left
              column only and is absolutely positioned, so it never changes
              the grid or the cards. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 top-8 z-0 bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${HERO_BACKGROUND_URL}")` }}
          />
          <div className="relative z-10 space-y-9 bg-gradient-to-br from-card/90 via-background/80 to-secondary/90 p-6 sm:p-8">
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
          </div>
        </div>

        <div
          className="relative hidden min-h-[360px] flex-col justify-between gap-3 overflow-hidden rounded-[2rem] border border-white/10 bg-[#140E1C] p-5 shadow-[0_20px_45px_-24px_rgba(10,6,14,0.85)] lg:flex"
          style={{ backgroundImage: VERIFIED_PANEL_BACKGROUND }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-accent shadow-lg">
              <BookOpen className="h-8 w-8 text-accent-foreground" />
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-xs font-semibold text-foreground shadow-md sm:text-sm">
              <ShieldCheck className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
              Verified listings
            </div>
          </div>

          <VerifiedTutors />

          <div className="flex items-end justify-between gap-3">
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="flex h-[57px] w-[210px] max-w-[62%] min-w-0 items-center rounded-lg border border-white/30 bg-card/70 p-1 shadow-lg backdrop-blur-md"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent">
                  <Sparkles className="h-3.5 w-3.5 text-accent-foreground" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[10px] text-muted-foreground">Live tuition batches</p>
                  <p className="text-lg font-extrabold leading-tight text-foreground">
                    {stats?.approvedTuitions ?? '—'}
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card shadow-lg">
              <Users className="h-4 w-4 text-amber-700 dark:text-amber-300" />
            </div>
          </div>
        </div>
      </div>

      {/* Full-width search and stats: same outer padding as the hero grid, with
          extra breathing room below the heading and the verified list. */}
      <div className="mx-auto max-w-7xl space-y-9 px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-12">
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

        {/* Same full width as the search bar; each stat is centred inside its
            own third so the left and right margins stay equal. */}
        <dl className="grid grid-cols-3 gap-4 text-center">
          {statItems.map((item) => (
            <div key={item.label} className="space-y-1">
              <dt className="text-sm text-muted-foreground">{item.label}</dt>
              <dd className="text-2xl font-extrabold text-foreground">{item.value ?? '—'}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
