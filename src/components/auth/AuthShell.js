import { Check, GraduationCap } from 'lucide-react';
import Logo from '@/components/common/Logo';

const highlights = [
  'Verified tutors and admin-approved batches',
  'Apply and track your application status',
  'Save your favourite batches for later',
];

// Sign in ও sign up পাতার একই layout
export default function AuthShell({ title, subtitle, footer, children }) {
  return (
    <section className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
      <div className="relative hidden overflow-hidden rounded-[2rem] bg-primary p-10 text-primary-foreground lg:block">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent/30" />
        <div className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-white/10" />

        <div className="relative space-y-8">
          <Logo inverse />

          <div className="space-y-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent">
              <GraduationCap className="h-8 w-8 text-accent-foreground" />
            </span>
            <h2 className="text-4xl font-extrabold leading-tight">Learn with the right mentor.</h2>
            <p className="text-primary-foreground/80">
              Join MentorLagbe to find tutors for every subject, or share your own knowledge with students.
            </p>
          </div>

          <ul className="space-y-3">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent">
                  <Check className="h-3.5 w-3.5 text-accent-foreground" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">{title}</h1>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        {children}

        {footer && (
          <div className="mt-6 border-t border-border pt-6 text-center text-sm text-muted-foreground">
            {footer}
          </div>
        )}
      </div>
    </section>
  );
}
