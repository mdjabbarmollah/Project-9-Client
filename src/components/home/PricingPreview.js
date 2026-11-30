import Link from 'next/link';
import { Check } from 'lucide-react';
import SectionHeading from '@/components/common/SectionHeading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

// Free vs Pro — both audiences, as required on the home page.
// Prices for Pro are the same fixed server-side prices used by Stripe.
const plans = [
  {
    audience: 'For Students',
    name: 'Free Student',
    price: '$0',
    features: ['Save up to 5 bookmarks', 'Apply to approved batches', 'Track application status'],
    cta: 'Start for free',
    href: '/sign-up?redirect=/pricing',
  },
  {
    audience: 'For Students',
    name: 'Pro Student',
    price: '$10',
    period: '/month',
    badge: 'Upgrade',
    features: ['Unlimited bookmarks', 'Priority booking', 'Apply to every approved batch'],
    cta: 'Subscribe with Stripe',
    href: '/pricing',
  },
  {
    audience: 'For Tutors',
    name: 'Free Tutor',
    price: '$0',
    features: ['Post up to 2 tuitions', 'Manage applicants', 'Admin approval required'],
    cta: 'Start for free',
    href: '/sign-up?redirect=/pricing',
  },
  {
    audience: 'For Tutors',
    name: 'Pro Tutor',
    price: '$15',
    period: '/month',
    badge: 'Recommended',
    features: ['Unlimited tuition posts', 'Verified tutor badge', 'Manage applicants from one dashboard'],
    cta: 'Subscribe with Stripe',
    href: '/pricing',
  },
];

export default function PricingPreview() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Free vs Pro"
        title="Start Free,"
        highlight="Upgrade When You Need To"
        description="Compare Free and Pro plans for students and tutors. Upgrade securely with Stripe."
      />

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className="premium-hover relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            {plan.badge && (
              <Badge className="absolute right-5 top-5 bg-accent text-accent-foreground hover:bg-accent">
                {plan.badge}
              </Badge>
            )}

            <p className="text-xs font-semibold uppercase tracking-wider text-primary">{plan.audience}</p>
            <h3 className="mt-2 text-xl font-extrabold text-foreground">{plan.name}</h3>
            <p className="mt-4 flex items-end gap-1">
              <span className="text-4xl font-extrabold text-foreground">{plan.price}</span>
              {plan.period && <span className="pb-1 text-sm text-muted-foreground">{plan.period}</span>}
            </p>

            <ul className="mt-5 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent">
                    <Check className="h-3.5 w-3.5 text-accent-foreground" />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>

            <Button
              className="mt-7 w-full"
              variant={plan.price === '$0' ? 'outline' : 'default'}
              nativeButton={false}
              render={<Link href={plan.href} />}
            >
              {plan.cta}
            </Button>
          </div>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Free tutors can post 2 batches and free students can save 5 bookmarks. Pro plans are billed monthly via Stripe.
      </p>
    </section>
  );
}
