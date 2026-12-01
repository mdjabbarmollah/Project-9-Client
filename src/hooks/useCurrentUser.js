'use client';

import { useUser } from '@/components/providers/UserProvider';

export function useCurrentUser() {
  return useUser();
}
