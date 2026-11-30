import { Suspense } from 'react';
import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';
import SignUpForm from '@/components/auth/SignUpForm';

export const metadata = { title: 'Sign Up | MentorLagbe' };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Choose whether you are a student or a tutor to get started."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/sign-in" className="font-semibold text-primary hover:underline">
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
