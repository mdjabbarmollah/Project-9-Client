'use client';

import { useEffect, useState } from 'react';
import { Quote, Star } from 'lucide-react';
import SectionHeading from '@/components/common/SectionHeading';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { getPlatformStats } from '@/lib/stats';

// নমুনা feedback। পরে আসল user feedback দিয়ে বদলে দাও
const testimonials = [
  {
    name: 'Mehedi H.',
    role: 'Class 10 student',
    rating: 5,
    text: 'I found an SSC Math batch near my home in one evening. The schedule fit my school routine perfectly.',
  },
  {
    name: 'Farzana A.',
    role: 'HSC student',
    rating: 5,
    text: 'Applying was simple. I could compare batches by mode and fee, then track my application from the dashboard.',
  },
  {
    name: 'Arif R.',
    role: 'Programming mentor',
    rating: 4,
    text: 'Posting my batch took minutes. After admin approval, students started applying within a week.',
  },
];

export default function StatsTestimonials() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getPlatformStats().then(setStats).catch(() => setStats(null));
  }, []);

  const statItems = [
    { label: 'Approved tuitions', value: stats?.approvedTuitions },
    { label: 'Online batches', value: stats?.onlineBatches },
    { label: 'Offline batches', value: stats?.offlineBatches },
    { label: 'Popular subjects', value: stats?.subjectsCovered },
  ];

  return (
    <>
      <section className="premium-surface text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {statItems.map((item) => (
            <div key={item.label} className="text-center">
              <p className="text-4xl font-extrabold">{item.value ?? '—'}</p>
              <p className="mt-1 text-sm text-amber-100/80">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Testimonials"
          title="What"
          highlight="Our Users Say"
          description="Sample feedback showing how students and tutors use MentorLagbe."
        />

        <div className="relative mx-auto mt-12 max-w-6xl px-10">
          {/* No loop: with 3 slides and 2 visible on wide screens the controls
              would report nothing to scroll and both buttons would be disabled. */}
          <Carousel opts={{ align: 'start' }} className="w-full">
            <CarouselContent className="-ml-4">
              {testimonials.map((item) => (
                <CarouselItem key={item.name} className="pl-4 md:basis-1/2">
                  <div className="flex h-full flex-col gap-5 rounded-2xl border border-border bg-card p-7 shadow-sm">
                    <Quote className="h-8 w-8 text-amber-700 dark:text-amber-300" />
                    <p className="flex-1 leading-relaxed text-muted-foreground">{item.text}</p>
                    <div className="flex items-center justify-between border-t border-border pt-5">
                      <div>
                        <p className="font-bold text-foreground">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{item.role}</p>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            className={`h-4 w-4 ${
                              index < item.rating ? 'fill-accent text-accent' : 'text-border'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </section>
    </>
  );
}
