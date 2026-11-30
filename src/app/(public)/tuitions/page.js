import { Suspense } from 'react';
import BrowseTuitions from '@/components/tuition/BrowseTuitions';
import { TuitionCardSkeleton } from '@/components/tuition/TuitionCard';

export const metadata = { title: 'Browse Tuitions | MentorLagbe' };

// useSearchParams ব্যবহার করা component-কে Suspense-এর ভেতরে রাখতে হয়
export default function TuitionsPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense fallback={<BrowseFallback />}>
        <BrowseTuitions />
      </Suspense>
    </section>
  );
}

function BrowseFallback() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <TuitionCardSkeleton key={index} />
      ))}
    </div>
  );
}
