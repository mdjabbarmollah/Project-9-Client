'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, ShieldCheck, Target, Users } from 'lucide-react';
import FadeIn from '@/components/common/FadeIn';
import SectionHeading from '@/components/common/SectionHeading';
import HowItWorks from '@/components/home/HowItWorks';
import CtaBanner from '@/components/home/CtaBanner';
import AboutFaq from '@/components/about/AboutFaq';
import GuidingPrinciples from '@/components/about/GuidingPrinciples';
import { Button } from '@/components/ui/button';
import { getPlatformStats } from '@/lib/stats';

const values = [
  {
    icon: ShieldCheck,
    title: 'Verified listings',
    text: 'Every batch is reviewed by our admin team before students can see it.',
  },
  {
    icon: Users,
    title: 'Students first',
    text: 'Clear schedules, fair fees and honest application tracking from start to finish.',
  },
  {
    icon: Target,
    title: 'Built for tutors',
    text: 'Post a batch in minutes, manage applicants and grow your teaching practice.',
  },
  {
    icon: Heart,
    title: 'Accessible learning',
    text: 'Online and offline options so students across Bangladesh can find a mentor.',
  },
];

// About পাতার সব section
export default function AboutContent() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getPlatformStats().then(setStats).catch(() => setStats(null));
  }, []);

  const statItems = [
    { label: 'Approved tuitions', value: stats?.approvedTuitions },
    { label: 'Online batches', value: stats?.onlineBatches },
    { label: 'Offline batches', value: stats?.offlineBatches },
    { label: 'Subjects covered', value: stats?.subjectsCovered },
  ];

  return (
    <>
      <section className="bg-gradient-to-br from-secondary via-background to-background">
        <FadeIn className="mx-auto max-w-3xl space-y-6 px-4 py-20 text-center sm:px-6">
          <span className="inline-flex rounded-full bg-card px-4 py-1.5 text-sm font-semibold text-primary shadow-sm">
            About MentorLagbe
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl">
            Connecting students with the right{' '}
            <span className="rounded-lg bg-accent px-3 text-accent-foreground">mentor</span>
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            MentorLagbe is a tuition and mentorship marketplace. Tutors post their batches, students find the
            right fit, and the admin team keeps every listing trustworthy.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button nativeButton={false} render={<Link href="/tuitions" />}>
              Browse Tuitions
            </Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/sign-up" />}>
              Join Free
            </Button>
          </div>
        </FadeIn>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <FadeIn>
            <SectionHeading
              align="left"
              badge="Our Mission"
              title="Make quality tuition"
              highlight="easy to find"
              description="We believe every student deserves a good teacher, and every good teacher deserves students. MentorLagbe brings both together in one place."
            />
          </FadeIn>

          <div className="grid gap-5 sm:grid-cols-2">
            {values.map((item, index) => {
              const Icon = item.icon;
              return (
                <FadeIn
                  key={item.title}
                  delay={index * 0.08}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent">
                    <Icon className="h-5 w-5 text-accent-foreground" />
                  </span>
                  <h3 className="mt-4 font-bold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 py-16 sm:px-6 lg:px-8">
          {statItems.map((item, index) => (
            <FadeIn
              key={item.label}
              delay={index * 0.08}
              className="rounded-2xl bg-white/10 p-8 text-center"
            >
              <p className="text-4xl font-extrabold sm:text-5xl">{item.value ?? '—'}</p>
              <p className="mt-2 text-sm text-primary-foreground/80">{item.label}</p>
            </FadeIn>
          ))}
        </div>
      </section>

      <GuidingPrinciples />
      <HowItWorks />
      <CtaBanner />
      <AboutFaq />
    </>
  );
}
