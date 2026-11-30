import { createAuthClient } from 'better-auth/react';

// Login, sign up ও session-এর জন্য BetterAuth client
export const authClient = createAuthClient({
  baseURL: (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, ''),
  fetchOptions: { credentials: 'include' },
});