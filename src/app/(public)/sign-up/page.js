import { Suspense } from 'react';
import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';
import SignUpForm from '@/components/auth/SignUpForm';

export const metadata = { title: 'Sign Up | MentorLagbe' };

export default async function SignUpPage({ searchParams }) {
  const raw = await searchParams;
  const value = Array.isArray(raw?.redirect) ? raw.redirect[0] : raw?.redirect;
  const suffix =
    typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
      ? `?redirect=${encodeURIComponent(value)}`
      : '';

  return (
    <AuthShell
      title="Create your account"
      subtitle="Choose whether you are a student or a tutor to get started."
      footer={
        <>
          Already have an account?{' '}
          <Link href={`/sign-in${suffix}`} className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
        <SignUpForm />
      </Suspense>
    </AuthShell>
  );
}
