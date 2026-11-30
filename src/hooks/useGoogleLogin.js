'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

// The Google button is always visible on the auth pages. This hook only checks
// whether the server has the Google Cloud credentials needed to run the real
// flow, so the click can show a clear message until those keys are added.
export function useGoogleLogin() {
  const [state, setState] = useState({ enabled: false, checked: false });

  useEffect(() => {
    let active = true;
    apiFetch('/api/auth/google-status')
      .then((data) => active && setState({ enabled: Boolean(data.enabled), checked: true }))
      .catch(() => active && setState({ enabled: false, checked: true }));

    return () => {
      active = false;
    };
  }, []);

  return state;
}
