'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Atom, BookOpen, Calculator, Code2, FlaskConical, Globe } from 'lucide-react';
import SectionHeading from '@/components/common/SectionHeading';
import { getPlatformStats, POPULAR_SUBJECTS } from '@/lib/stats';

const subjectIcons = {
  Math: Calculator,
  Physics: Atom,
  Chemistry: FlaskConical,
  Programming: Code2,
  IELTS: Globe,
  English: BookOpen,
};

// বিষয়ের তালিকা। Hover করলে card সবুজ হয়ে উঠবে
export default function PopularSubjects() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getPlatformStats().then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <section className="bg-card/60 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Top Categories"
          title="Popular"
          highlight="Subjects"
          description="Explore the subjects students search for most. Click a subject to see its batches."
        />

        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {POPULAR_SUBJECTS.map((name) => {
            const Icon = subjectIcons[name] || BookOpen;
            const count = stats?.subjects.find((subject) => subject.name === name)?.count;

            return (
              <Link
                key={name}
                href={`/tuitions?subject=${encodeURIComponent(name)}`}
                className="group flex flex-col items-center gap-3 rounded-2xl border border-border bg-background p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:shadow-lg"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary transition-colors duration-300 group-hover:bg-accent">
                  <Icon className="h-6 w-6 text-primary group-hover:text-accent-foreground" />
                </span>
                <span className="font-bold text-foreground transition-colors group-hover:text-primary-foreground">
                  {name}
                </span>
                <span className="text-sm text-muted-foreground transition-colors group-hover:text-primary-foreground/80">
                  {count === undefined ? 'Loading...' : `${count} batches`}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
