import { Rocket, Search, Send, UserPlus } from 'lucide-react';
import SectionHeading from '@/components/common/SectionHeading';

const steps = [
  {
    icon: UserPlus,
    title: 'Create Account',
    text: 'Sign up as a student or a tutor in under a minute.',
  },
  {
    icon: Search,
    title: 'Browse & Discover',
    text: 'Search approved batches by subject, class level and mode.',
  },
  {
    icon: Send,
    title: 'Apply & Connect',
    text: 'Send your schedule and a short note. Tutors accept or reject your application.',
  },
  {
    icon: Rocket,
    title: 'Start Learning',
    text: 'Begin your classes and follow every application from your dashboard.',
  },
];

export default function HowItWorks() {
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
            return (
              <div
                key={step.title}
                className="group flex h-full flex-col gap-5 rounded-2xl border border-border bg-background p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-7 w-7" />
                  </span>
                  <span className="text-4xl font-black text-primary/20">0{index + 1}</span>
                </div>
                <h3 className="text-xl font-bold text-foreground">{step.title}</h3>
                <p className="leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
