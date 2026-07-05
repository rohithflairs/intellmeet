import { io, type Socket } from 'socket.io-client';
import { config } from '@/config';
import { useAuth } from '@/store/auth';

/**
 * Create an authenticated Socket.io connection. Caller owns the lifecycle
 * (disconnect on unmount). The access token is read from the auth store.
 */
export function createSocket(): Socket {
  const token = useAuth.getState().accessToken;
  // Empty socketUrl → connect to the page's own origin (single-service deploy).
  return io(config.socketUrl || undefined, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnectionAttempts: 5,
  });
}
