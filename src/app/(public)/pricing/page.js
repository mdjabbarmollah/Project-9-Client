import PricingPlans from '@/components/pricing/PricingPlans';

export const metadata = { title: 'Pricing | MentorLagbe' };

export default function PricingPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <PricingPlans />
    </section>
  );
}
