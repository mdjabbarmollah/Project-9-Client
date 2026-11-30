'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import SectionHeading from '@/components/common/SectionHeading';
import EmptyState from '@/components/common/EmptyState';
import TuitionCard, { TuitionCardSkeleton } from '@/components/tuition/TuitionCard';
import { apiFetch } from '@/lib/api';

// Backend থেকে সর্বশেষ ৬টি approved টিউশন আনবে
export default function FeaturedTuitions() {
  const [tuitions, setTuitions] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    apiFetch('/api/tuitions/featured')
      .then((data) => {
        setTuitions(data);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Latest Listings"
        title="Featured"
        highlight="Tuitions"
        description="Fresh batches from our tutors, reviewed and approved by the admin team."
      />

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {status === 'loading' &&
          Array.from({ length: 6 }).map((_, index) => <TuitionCardSkeleton key={index} />)}

        {status === 'ready' &&
          tuitions.map((tuition) => <TuitionCard key={tuition._id} tuition={tuition} />)}
      </div>

      {status === 'ready' && tuitions.length === 0 && (
        <EmptyState
          title="No tuitions yet"
          description="New batches will appear here once tutors post them and the admin approves."
          action={
            <Button nativeButton={false} render={<Link href="/tuitions" />}>
              Browse all tuitions
            </Button>
          }
        />
      )}

      {status === 'error' && (
        <EmptyState
          title="Could not load tuitions"
          description="Make sure the backend server is running on port 5000, then try again."
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {status === 'ready' && tuitions.length > 0 && (
        <div className="mt-10 flex justify-center">
          <Button variant="outline" nativeButton={false} render={<Link href="/tuitions" />}>
            View all tuitions
          </Button>
        </div>
      )}
    </section>
  );
}
