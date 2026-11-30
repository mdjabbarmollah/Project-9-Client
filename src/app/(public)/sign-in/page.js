import { Suspense } from 'react';
import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';
import SignInForm from '@/components/auth/SignInForm';

export const metadata = { title: 'Sign In | MentorLagbe' };

export default async function SignInPage({ searchParams }) {
  const raw = await searchParams;
  const value = Array.isArray(raw?.redirect) ? raw.redirect[0] : raw?.redirect;
  const suffix =
    typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
      ? `?redirect=${encodeURIComponent(value)}`
      : '';

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue to your dashboard."
      footer={
        <>
          New to MentorLagbe?{' '}
          <Link href={`/sign-up${suffix}`} className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-muted" />}>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
