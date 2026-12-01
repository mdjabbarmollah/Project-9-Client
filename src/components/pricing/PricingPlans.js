'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Check, Loader2, Minus } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import SectionHeading from '@/components/common/SectionHeading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const AUDIENCES = {
  tutor: {
    label: 'For Tutors',
    plans: {
      free: {
        name: 'Free Tutor',
        price: 0,
        features: ['Post up to 2 tuitions', 'Manage applicants', 'Admin approval required'],
      },
      pro: {
        name: 'Pro Tutor',
        price: 15,
        features: ['Unlimited tuition posts', 'Verified tutor badge', 'Manage applicants', 'Priority review'],
      },
    },
  },
  student: {
    label: 'For Students',
    plans: {
      free: {
        name: 'Free Student',
        price: 0,
        features: ['Save up to 5 bookmarks', 'Apply to approved batches', 'Track application status'],
      },
      pro: {
        name: 'Pro Student',
        price: 10,
        features: ['Unlimited bookmarks', 'Priority booking', 'Apply to approved batches', 'Track application status'],
      },
    },
  },
};

const COMPARISON = {
  tutor: [
    { feature: 'Tuition posts', free: '2', pro: 'Unlimited' },
    { feature: 'Verified tutor badge', free: false, pro: true },
    { feature: 'Applicant management', free: true, pro: true },
  ],
  student: [
    { feature: 'Bookmarks', free: '5', pro: 'Unlimited' },
    { feature: 'Priority booking', free: false, pro: true },
    { feature: 'Application tracking', free: true, pro: true },
  ],
};

function CellValue({ value }) {
  if (value === true) return <Check className="mx-auto h-5 w-5 text-primary" />;
  if (value === false) return <Minus className="mx-auto h-5 w-5 text-muted-foreground" />;
  return <span className="font-semibold text-foreground">{value}</span>;
}

export default function PricingPlans() {
  const { user, loading } = useCurrentUser();
  const [audience, setAudience] = useState('student');
  const [billing, setBilling] = useState('monthly');
  const [checkingOut, setCheckingOut] = useState(false);

  const current = AUDIENCES[audience];
  const canBuy = user && (user.role === 'student' || user.role === 'tutor');
  const matchesAudience = canBuy && user.role === audience;

  async function startCheckout() {
    setCheckingOut(true);
    try {
      const data = await apiFetch('/api/payments/checkout', { method: 'POST', auth: true });
      window.location.href = data.url;
    } catch (error) {
      toast.error(error.message);
      setCheckingOut(false);
    }
  }

  function renderProButton() {
    if (loading) return <Button className="w-full" disabled>Loading...</Button>;

    if (!user) {
      return (
        <Button
          className="w-full"
          nativeButton={false}
          render={<Link href="/sign-up?redirect=/pricing" />}
        >
          Sign up to upgrade
        </Button>
      );
    }

    if (user.plan === 'pro') {
      return <Button className="w-full" variant="outline" disabled>Current plan</Button>;
    }

    if (!canBuy) {
      return <Button className="w-full" variant="outline" disabled>Not available for admins</Button>;
    }

    if (!matchesAudience) {
      const other = user.role === 'tutor' ? 'For Tutors' : 'For Students';
      return (
        <Button className="w-full" variant="outline" disabled>
          Select &quot;{other}&quot; to upgrade
        </Button>
      );
    }

    return (
      <Button
        className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
        onClick={startCheckout}
        disabled={checkingOut}
      >
        {checkingOut && <Loader2 className="h-4 w-4 animate-spin" />}
        {checkingOut ? 'Redirecting to Stripe...' : 'Subscribe with Stripe'}
      </Button>
    );
  }

  return (
    <>
      <SectionHeading
        badge="Pro Plans"
        title="Simple"
        highlight="Pricing"
        description="Start free. Upgrade with Stripe when you need more posts or bookmarks."
      />

      <div className="mt-10 flex justify-center">
        <div
          role="tablist"
          aria-label="Choose audience"
          className="inline-flex rounded-full border border-border bg-card p-1 shadow-sm"
        >
          {Object.entries(AUDIENCES).map(([key, value]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={audience === key}
              onClick={() => setAudience(key)}
              className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all duration-300 ${
                audience === key
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'text-muted-foreground hover:text-primary'
              }`}
            >
              {value.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <div
          role="tablist"
          aria-label="Billing period"
          className="inline-flex rounded-full border border-border bg-card p-1 shadow-sm"
        >
          {[
            ['monthly', 'Monthly'],
            ['yearly', 'Yearly'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={billing === key}
              onClick={() => setBilling(key)}
              className={`rounded-full px-6 py-2 text-sm font-semibold transition-all duration-300 ${
                billing === key
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'text-muted-foreground hover:text-primary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
        {Object.entries(current.plans).map(([key, plan]) => {
          const isPro = key === 'pro';

          return (
            <div
              key={`${audience}-${key}`}
              className={`relative flex flex-col rounded-2xl bg-card p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                isPro ? 'border-2 border-accent' : 'border border-border'
              }`}
            >
              {isPro && (
                <Badge className="absolute right-6 top-6 bg-accent text-accent-foreground hover:bg-accent">
                  Recommended
                </Badge>
              )}

              <h3 className="text-2xl font-extrabold text-foreground">{plan.name}</h3>
              <p className="mt-4 flex items-end gap-1">
                <span className="text-5xl font-extrabold text-foreground">
                  ${billing === 'yearly' ? plan.price * 12 : plan.price}
                </span>
                <span className="pb-2 text-muted-foreground">
                  {plan.price
                    ? billing === 'yearly'
                      ? '/year (12 monthly payments)'
                      : '/month'
                    : 'forever'}
                </span>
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

              <div className="mt-8">
                {isPro ? (
                  renderProButton()
                ) : (
                  <Button
                    variant="outline"
                    className="w-full"
                    nativeButton={false}
                    render={<Link href={user ? '/tuitions' : '/sign-up?redirect=/pricing'} />}
                  >
                    {user ? 'Browse tuitions' : 'Get started free'}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mx-auto mt-16 max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-1/2">Feature</TableHead>
              <TableHead className="text-center">Free</TableHead>
              <TableHead className="text-center text-primary">Pro</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {COMPARISON[audience].map((row) => (
              <TableRow key={row.feature}>
                <TableCell className="font-medium">{row.feature}</TableCell>
                <TableCell className="text-center">
                  <CellValue value={row.free} />
                </TableCell>
                <TableCell className="text-center">
                  <CellValue value={row.pro} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
