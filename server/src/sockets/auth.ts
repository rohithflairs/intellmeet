import type { Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/token';

export interface SocketUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
}

declare module 'socket.io' {
  interface Socket {
    user: SocketUser;
  }
}

/** Socket.io middleware: authenticate the handshake with a JWT access token. */
export function socketAuth(socket: Socket, next: (err?: Error) => void) {
  const token =
    (socket.handshake.auth?.token as string | undefined) ??
    socket.handshake.headers.authorization?.replace('Bearer ', '');

  if (!token) return next(new Error('Authentication required'));
  try {
    const payload = verifyAccessToken(token);
    socket.user = {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch {
    next(new Error('Invalid or expired token'));
  }
}
