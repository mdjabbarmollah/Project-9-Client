'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { BookOpen, Check, Eye, EyeOff, Loader2, Presentation } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { authClient } from '@/lib/auth-client';
import { apiFetch, clearToken } from '@/lib/api';
import { safeRedirect } from '@/lib/redirect';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useGoogleLogin } from '@/hooks/useGoogleLogin';
import FormField from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const signUpSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['student', 'tutor']),
});

const roles = [
  {
    value: 'student',
    title: 'Student',
    description: 'Find tutors and apply for batches',
    icon: BookOpen,
  },
  {
    value: 'tutor',
    title: 'Tutor',
    description: 'Post batches and manage applicants',
    icon: Presentation,
  },
];

// Sign up: নাম, email, password ও role বাছাই। Admin role এখানে দেওয়া যায় না
export default function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeRedirect(searchParams.get('redirect'));
  const { user, loading, refresh } = useCurrentUser();
  const { enabled: googleEnabled, checked: googleChecked } = useGoogleLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleGoogle() {
    if (!googleChecked || googleLoading) return;

    if (!googleEnabled) {
      toast.info('Google sign-up will be available soon. Add Google Cloud credentials to activate it.');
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
    if (error) toast.error(error.message || 'Google sign-up failed');
  }

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '', role: 'student' },
  });

  const selectedRole = watch('role');

  // আগে থেকে login থাকলে sign up পাতা দেখানোর দরকার নেই
  useEffect(() => {
    if (!loading && user) {
      router.replace(next);
    }
  }, [loading, user, next, router]);

  async function onSubmit(values) {
    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      role: values.role,
    });

    if (error) {
      toast.error(error.message || 'Could not create your account');
      return;
    }

    try {
      clearToken();
      await apiFetch('/api/users/me', { auth: true });
      refresh();
      toast.success('Account created. Welcome to MentorLagbe!');
      router.replace(next);
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <FormField id="name" label="Full name" error={errors.name}>
        <Input id="name" autoComplete="name" placeholder="Your full name" className="h-11" {...register('name')} />
      </FormField>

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

      <FormField id="password" label="Password" error={errors.password} hint="At least 6 characters">
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a password"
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

      <FormField id="role" label="I am a" error={errors.role}>
        <div className="grid grid-cols-2 gap-3">
          {roles.map(({ value, title, description, icon: Icon }) => {
            const active = selectedRole === value;

            return (
              <label
                key={value}
                className="block cursor-pointer rounded-2xl focus-within:ring-2 focus-within:ring-ring"
              >
                <input type="radio" value={value} className="sr-only" {...register('role')} />
                <span
                  className={`flex h-full flex-col gap-3 rounded-2xl border-2 p-4 transition-all duration-200 ${
                    active
                      ? 'border-primary bg-secondary shadow-md'
                      : 'border-border bg-background hover:border-primary/50'
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent">
                      <Icon className="h-5 w-5 text-accent-foreground" />
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                        active ? 'border-primary bg-primary' : 'border-border'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-primary-foreground" />}
                    </span>
                  </span>
                  <span className="font-bold text-foreground">{title}</span>
                  <span className="text-xs leading-relaxed text-muted-foreground">{description}</span>
                </span>
              </label>
            );
          })}
        </div>
      </FormField>

      <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {isSubmitting ? 'Creating account...' : 'Create Account'}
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
        Sign up with Google
      </Button>
    </form>
  );
}
