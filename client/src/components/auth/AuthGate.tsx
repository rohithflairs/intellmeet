import { useEffect } from 'react';
import { useAuth } from '@/store/auth';
import { FullPageLoader } from '@/components/full-page-loader';

/**
 * Attempts a silent refresh on first load so returning users stay signed in.
 * Shows a splash until the session status is resolved.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const status = useAuth((s) => s.status);
  const bootstrap = useAuth((s) => s.bootstrap);

  useEffect(() => {
    if (status === 'idle') void bootstrap();
  }, [status, bootstrap]);

  if (status === 'idle' || status === 'loading') return <FullPageLoader />;
  return <>{children}</>;
}
