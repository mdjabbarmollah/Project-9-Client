'use client';

import { useUser } from '@/components/providers/UserProvider';

// Kept as a hook so existing components do not change. The state itself lives
// in the single UserProvider mounted by the root layout.
export function useCurrentUser() {
  return useUser();
}
