'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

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
