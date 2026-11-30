import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = { title: 'Payment Cancelled | MentorLagbe' };

export default function PaymentCancelPage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <XCircle className="h-8 w-8 text-muted-foreground" />
      </span>
      <h1 className="text-3xl font-extrabold text-foreground">Payment cancelled</h1>
      <p className="text-muted-foreground">No money was taken. You can try again whenever you are ready.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button nativeButton={false} render={<Link href="/pricing" />}>
          Back to Pricing
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
          Go Home
        </Button>
      </div>
    </section>
  );
}
