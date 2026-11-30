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
const HERO_FADE =
  'linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)';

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
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div className="relative">
          {/* Decorative background stays inside this left column only. It is
              absolutely positioned, so it never changes the grid or the cards. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-16 top-32 z-0 rounded-[2rem] bg-cover bg-center opacity-20 sm:bottom-20 sm:top-56"
            style={{
              backgroundImage: `url("${HERO_BACKGROUND_URL}")`,
              maskImage: HERO_FADE,
              WebkitMaskImage: HERO_FADE,
            }}
          />
          <div className="relative z-10 space-y-7">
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

        <div className="relative hidden h-[460px] lg:block">
          <div className="absolute inset-0 rounded-[2rem] bg-primary" />

          <div className="absolute left-10 top-12 flex h-24 w-24 items-center justify-center rounded-3xl bg-accent shadow-lg">
            <BookOpen className="h-11 w-11 text-accent-foreground" />
          </div>

          <div className="absolute right-10 top-16 flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-semibold text-foreground shadow-md">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Verified listings
          </div>

          <div className="absolute bottom-12 right-12 flex h-20 w-20 items-center justify-center rounded-full bg-card shadow-lg">
            <Users className="h-9 w-9 text-primary" />
          </div>

          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-28 left-8 w-72 rounded-2xl border border-white/30 bg-card/70 p-5 shadow-xl backdrop-blur-md"
          >
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                <Sparkles className="h-5 w-5 text-accent-foreground" />
              </span>
              <div>
                <p className="text-sm text-muted-foreground">Live tuition batches</p>
                <p className="text-2xl font-extrabold text-foreground">
                  {stats?.approvedTuitions ?? '—'}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
