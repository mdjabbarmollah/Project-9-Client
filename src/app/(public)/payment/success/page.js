import { Suspense } from 'react';
import PaymentSuccess from '@/components/payment/PaymentSuccess';

export const metadata = { title: 'Payment | MentorLagbe' };

export default function PaymentSuccessPage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-16">
      <Suspense fallback={<p className="w-full text-center text-muted-foreground">Confirming your payment...</p>}>
        <PaymentSuccess />
      </Suspense>
    </section>
  );
}
