'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';

// Stripe থেকে ফিরে এসে session যাচাই করে plan আপডেট নিশ্চিত করে
export default function PaymentSuccess() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { refresh } = useCurrentUser();
  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState('checking');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!sessionId) {
      // ESLint: the initial failed state is derived from the missing query param.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus('failed');
      setMessage('No payment session was found.');
      return;
    }

    let active = true;

    apiFetch('/api/payments/verify', { method: 'POST', auth: true, body: { sessionId } })
      .then((data) => {
        if (!active) return;
        if (data.paid) {
          setStatus('paid');
        } else {
          setStatus('failed');
          setMessage('Your payment is not completed yet.');
        }
      })
      .catch((error) => {
        if (active) {
          setStatus('failed');
          setMessage(error.message);
        }
      });

    return () => {
      active = false;
    };
  }, [sessionId]);

  if (status === 'checking') {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Confirming your payment...</p>
      </div>
    );
  }

  if (status === 'paid') {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
          <CheckCircle2 className="h-9 w-9 text-primary" />
        </span>
        <h1 className="text-3xl font-extrabold text-foreground">Your Pro plan is active</h1>
        <p className="max-w-md text-muted-foreground">
          Thank you for upgrading. Your new limits apply right away.
        </p>
        {/* Shared provider refresh দিয়ে navbar ও dashboard নতুন plan দেখায় */}
        <Button onClick={() => { refresh(); router.push('/dashboard'); }}>Go to dashboard</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <XCircle className="h-9 w-9 text-destructive" />
      </span>
      <h1 className="text-3xl font-extrabold text-foreground">Something went wrong</h1>
      <p className="max-w-md text-muted-foreground">{message}</p>
      <Button variant="outline" nativeButton={false} render={<Link href="/pricing" />}>
        Back to Pricing
      </Button>
    </div>
  );
}
