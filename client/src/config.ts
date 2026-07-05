/**
 * Centralized client configuration.
 * - If VITE_API_URL / VITE_SOCKET_URL are set (two-service deploy), use them.
 * - Otherwise: same-origin in production (single-service deploy → relative `/api`),
 *   and localhost in development.
 */
const devFallback = import.meta.env.DEV ? 'http://localhost:5000' : '';

export const config = {
  apiUrl: import.meta.env.VITE_API_URL ?? devFallback,
  socketUrl: import.meta.env.VITE_SOCKET_URL ?? devFallback,
  appName: 'IntellMeet',
} as const;
