'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authClient } from '@/lib/auth-client';
import { apiFetch } from '@/lib/api';

// One shared source of truth for the signed-in user. Mounted once in the root
// layout so the navbar, dashboards and forms all see the same value, and a
// single refresh() updates every consumer immediately.
const UserContext = createContext(null);

export function UserProvider({ children }) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id;

  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (isPending) return;

    if (!userId) {
      // Signed out (or session not yet established): clear the shared user.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUser(null);
      setChecked(true);
      return;
    }

    let active = true;
    setChecked(false);

    apiFetch('/api/users/me', { auth: true })
      .then((data) => active && setUser(data))
      .catch(() => active && setUser(null))
      .finally(() => active && setChecked(true));

    return () => {
      active = false;
    };
  }, [isPending, userId, refreshKey]);

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  return (
    <UserContext.Provider value={{ user, loading: isPending || !checked, refresh }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used inside UserProvider');
  return context;
}
