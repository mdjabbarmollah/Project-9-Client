'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

// Google login is opt-in: the server must have both keys AND the client must
// explicitly enable it. No secret value is ever read by the browser.
export function useGoogleLogin() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_GOOGLE_LOGIN !== 'true') return;
    let active = true;
    apiFetch('/api/auth/google-status')
      .then((data) => active && setEnabled(Boolean(data.enabled)))
      .catch(() => active && setEnabled(false));
    return () => {
      active = false;
    };
  }, []);

  return enabled;
}
