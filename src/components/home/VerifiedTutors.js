'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BadgeCheck, Star } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';

// The verified list shows between one and three cards: every verified tutor is
// shown when there are fewer than three, and the list is capped at three when
// there are more. Avatars use the tutor's real logo, then their profile
// picture, then the first two letters of their name.
const MAX_VISIBLE_TUTORS = 3;

// Star ratings are sample values (like the home-page testimonials), not real
// reviews. Names, subjects, photos and destinations come from the API.
const DEMO_RATINGS = [4.9, 4.8, 4.6, 4.3];

const firstText = (...values) =>
  values.find((value) => typeof value === 'string' && value.trim())?.trim() || '';

// e.g. "Rahim Uddin" -> "RA", "Nusrat" -> "NU"
function initialsFromName(name) {
  return firstText(name).slice(0, 2).toUpperCase() || 'T';
}

const TUTOR_TITLES = {
  Math: 'Senior Math Tutor',
  Physics: 'Physics Specialist',
  Chemistry: 'Chemistry Mentor',
  Biology: 'Biology Mentor',
  Programming: 'Full-stack Mentor',
  IELTS: 'IELTS Band 7+ Mentor',
  English: 'English Speaking Mentor',
};

function Stars({ rating }) {
  const filled = Math.round(rating);
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={`h-2 w-2 ${index < filled ? 'fill-accent text-accent' : 'text-muted-foreground/40'}`}
        />
      ))}
    </span>
  );
}

function TutorSkeleton() {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/30 bg-card/70 p-1 backdrop-blur-md">
      <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-2.5 w-1/2" />
      </div>
    </div>
  );
}

// Verified listing card: up to three unique tutors, each linking to the detail
// page of one of their approved tuitions (which also shows the tutor profile).
export default function VerifiedTutors() {
  const [tutors, setTutors] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;

    // The full approved list is used (not just the six featured batches) so the
    // card always finds up to four distinct tutors, even on a freshly seeded DB.
    apiFetch('/api/tuitions?limit=50')
      .then((result) => {
        if (!active) return;

        const seen = new Set();
        const picked = [];

        for (const tuition of result.tuitions || []) {
          const key = tuition.tutorEmail || tuition.tutorName;
          if (!key || seen.has(key)) continue;
          seen.add(key);

          const index = picked.length;
          const profile = tuition.tutorProfile || tuition.tutor || {};
          const name = firstText(profile.name, tuition.tutorName) || 'MentorLagbe Tutor';

          picked.push({
            key,
            name,
            title: TUTOR_TITLES[tuition.subject] || `${tuition.subject || 'General'} Tutor`,
            subject: tuition.subject || 'Tuition',
            // Logo first, then profile picture; undefined lets the avatar show
            // the two-letter name fallback when neither is available.
            photo:
              firstText(
                profile.logo,
                tuition.tutorLogo,
                profile.profilePicture,
                profile.image,
                tuition.tutorImage
              ) || undefined,
            initials: initialsFromName(name),
            rating: DEMO_RATINGS[index % DEMO_RATINGS.length],
            tuitionId: tuition._id,
          });

          if (picked.length === MAX_VISIBLE_TUTORS) break;
        }

        setTutors(picked);
        setStatus('ready');
      })
      .catch(() => {
        if (active) setStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  // Keep every available tutor (at least one) but never render more than three.
  const visibleTutors = tutors.slice(0, MAX_VISIBLE_TUTORS);

  if (status === 'error' || (status === 'ready' && visibleTutors.length === 0)) return null;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/80">
        <BadgeCheck className="h-4 w-4 text-accent" />
        Top verified tutors
      </p>

      <div className="flex flex-1 flex-col justify-evenly gap-1.5">
        {status === 'loading' &&
          Array.from({ length: MAX_VISIBLE_TUTORS }, (_, index) => <TutorSkeleton key={index} />)}

        {status === 'ready' &&
          visibleTutors.map((tutor) => (
            <Link
              key={tutor.key}
              href={`/tuitions/${tutor.tuitionId}`}
              className="premium-hover group flex items-center gap-2 rounded-lg border border-white/30 bg-card/75 p-1 shadow-lg backdrop-blur-md transition hover:bg-card hover:shadow-xl"
            >
              <Avatar className="h-7 w-7 shrink-0 ring-2 ring-accent">
                <AvatarImage src={tutor.photo} alt={tutor.name} />
                <AvatarFallback className="bg-accent font-semibold text-accent-foreground">
                  {tutor.initials}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 truncate text-[12px] font-bold text-foreground">
                  {tutor.name}
                  <BadgeCheck aria-hidden="true" className="h-3 w-3 shrink-0 text-amber-700 dark:text-amber-300" />
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[10px] text-muted-foreground">{tutor.title}</span>
                  <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-px text-[9px] font-semibold text-amber-800 dark:bg-amber-400/15 dark:text-amber-200">
                    {tutor.subject}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Stars rating={tutor.rating} />
                  <span className="text-[9px] font-bold text-foreground">
                    {tutor.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              <ArrowUpRight
                aria-hidden="true"
                className="h-3 w-3 shrink-0 text-amber-700 opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-amber-300"
              />
            </Link>
          ))}
      </div>
    </div>
  );
}
