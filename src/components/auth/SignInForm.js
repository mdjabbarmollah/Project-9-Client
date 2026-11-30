'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { authClient } from '@/lib/auth-client';
import { apiFetch, clearToken } from '@/lib/api';
import { safeRedirect } from '@/lib/redirect';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useGoogleLogin } from '@/hooks/useGoogleLogin';
import FormField from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

// Login: validation, BetterAuth দিয়ে sign in, তারপর JWT দিয়ে profile যাচাই
export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // login-এর পরে যে পাতায় যেতে হবে। URL-এ ?redirect=/path থাকলে সেখানে যাবে
  const next = safeRedirect(searchParams.get('redirect'));
  const { user, loading, refresh } = useCurrentUser();
  const { enabled: googleEnabled, checked: googleChecked } = useGoogleLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleGoogle() {
    if (!googleChecked || googleLoading) return;

    if (!googleEnabled) {
      toast.info('Google sign-in will be available soon. Add Google Cloud credentials to activate it.');
      return;
    }

    setGoogleLoading(true);
    // BetterAuth resolves a relative callbackURL against its own API origin,
    // so send the absolute frontend origin to land back on the website.
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: `${window.location.origin}${next}`,
    });
    setGoogleLoading(false);
    if (error) toast.error(error.message || 'Google sign-in failed');
  }

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  // আগে থেকে login থাকলে এই পাতা দেখানোর দরকার নেই
  useEffect(() => {
    if (!loading && user) {
      router.replace(next);
    }
  }, [loading, user, next, router]);

  async function onSubmit(values) {
    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      toast.error(error.message || 'Invalid email or password');
      return;
    }

    try {
      // পুরোনো token থাকলে মুছে নতুন করে নেওয়া হবে
      clearToken();
      await apiFetch('/api/users/me', { auth: true });
      refresh();
      toast.success('Welcome back!');
      router.replace(next);
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <FormField id="email" label="Email" error={errors.email}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="h-11"
          {...register('email')}
        />
      </FormField>

      <FormField id="password" label="Password" error={errors.password}>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            className="h-11 pr-11"
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-primary"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </FormField>

      <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {isSubmitting ? 'Signing in...' : 'Sign In'}
      </Button>

      <div className="relative flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Or continue with
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-11 w-full"
        onClick={handleGoogle}
        disabled={!googleChecked || googleLoading}
      >
        {googleLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <FcGoogle className="h-5 w-5" />}
        Sign in with Google
      </Button>
    </form>
  );
}
