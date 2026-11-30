'use client';

import Link from 'next/link';
import { Rocket, Search, Send, UserPlus } from 'lucide-react';
import SectionHeading from '@/components/common/SectionHeading';
import { useCurrentUser } from '@/hooks/useCurrentUser';

const steps = [
  {
    icon: UserPlus,
    title: 'Create Account',
    text: 'Sign up as a student or a tutor in under a minute.',
    href: '/sign-up',
  },
  {
    icon: Search,
    title: 'Browse & Discover',
    text: 'Search approved batches by subject, class level and mode.',
    href: '/tuitions',
  },
  {
    icon: Send,
    title: 'Apply & Connect',
    text: 'Send your schedule and a short note. Tutors accept or reject your application.',
    // Student logged in → নিজের application section, নাহলে Browse Tuitions (সেখান থেকে apply করা যাবে)
    href: (user) => (user?.role === 'student' ? '/dashboard/student/my-applications' : '/tuitions'),
  },
  {
    icon: Rocket,
    title: 'Start Learning',
    text: 'Begin your classes and follow every application from your dashboard.',
  },
];

export default function HowItWorks() {
  const { user } = useCurrentUser();

  return (
    <section className="bg-card/60 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Simple Process"
          title="How"
          highlight="MentorLagbe Works"
          description="Four simple steps from signing up to your first class."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const href = typeof step.href === 'function' ? step.href(user) : step.href;
            const isLinked = Boolean(href);
            // শেষ কার্ডের কোনো link নেই, তাই সেটি আগের মতোই div থাকবে
            const Card = isLinked ? Link : 'div';

            return (
              <Card
                key={step.title}
                {...(isLinked ? { href } : {})}
                className={`premium-hover group flex h-full flex-col gap-5 rounded-2xl border border-border bg-background p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl ${
                  isLinked ? 'cursor-pointer' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-7 w-7" />
                  </span>
                  <span className="text-4xl font-black text-primary/20">0{index + 1}</span>
                </div>
                <h3 className="text-xl font-bold text-foreground">{step.title}</h3>
                <p className="leading-relaxed text-muted-foreground">{step.text}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
