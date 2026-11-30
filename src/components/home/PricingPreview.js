import Link from 'next/link';
import { Check } from 'lucide-react';
import SectionHeading from '@/components/common/SectionHeading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const plans = [
  {
    audience: 'For Students',
    name: 'Pro Student',
    price: '$10',
    period: '/month',
    features: ['Unlimited bookmarks (Free: 5)', 'Priority booking', 'Apply to every approved batch'],
  },
  {
    audience: 'For Tutors',
    name: 'Pro Tutor',
    price: '$15',
    period: '/month',
    badge: 'Recommended',
    features: ['Unlimited tuition posts (Free: 2)', 'Verified tutor badge', 'Manage applicants from one dashboard'],
  },
];

export default function PricingPreview() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Pro Plans"
        title="Upgrade for"
        highlight="More Access"
        description="Start free. Upgrade with Stripe when you need unlimited bookmarks or posts."
      />

      <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className="relative flex flex-col rounded-2xl border border-border bg-card p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            {plan.badge && (
              <Badge className="absolute right-6 top-6 bg-accent text-accent-foreground hover:bg-accent">
                {plan.badge}
              </Badge>
            )}

            <p className="text-sm font-semibold uppercase tracking-wider text-primary">{plan.audience}</p>
            <h3 className="mt-2 text-2xl font-extrabold text-foreground">{plan.name}</h3>
            <p className="mt-4 flex items-end gap-1">
              <span className="text-5xl font-extrabold text-foreground">{plan.price}</span>
              <span className="pb-2 text-muted-foreground">{plan.period}</span>
            </p>

            <ul className="mt-6 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent">
                    <Check className="h-3.5 w-3.5 text-accent-foreground" />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>

            <Button className="mt-8 w-full" nativeButton={false} render={<Link href="/pricing" />}>
              Subscribe with Stripe
            </Button>
          </div>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Free accounts can post 2 tuitions as a tutor or bookmark 5 batches as a student.
      </p>
    </section>
  );
}
