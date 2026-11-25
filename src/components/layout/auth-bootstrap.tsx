'use client';

import * as React from 'react';
import { useAuthStore } from '@/store/auth-store';

/**
 * Silently validates persisted Sanctum token against GET /api/v1/auth/me
 * once Zustand store has hydrated on the client.
 */
export const AuthBootstrap: React.FC = () => {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const token = useAuthStore((state) => state.token);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const didSyncRef = React.useRef(false);

  React.useEffect(() => {
    if (!hasHydrated || didSyncRef.current) return;
    didSyncRef.current = true;

    if (token) {
      refreshProfile();
    }
  }, [hasHydrated, token, refreshProfile]);

  return null;
};
