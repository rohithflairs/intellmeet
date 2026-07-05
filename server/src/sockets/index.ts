import type { Server as HttpServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { socketAuth } from './auth';
import { registerMeetingHandlers } from './meeting.handlers';
import { registerKanbanHandlers } from './kanban.handlers';

let io: SocketServer | null = null;

/**
 * Initialize Socket.io. Namespaced real-time handlers (signaling, chat,
 * presence, kanban) are registered here as features come online.
 */
export async function initSockets(httpServer: HttpServer): Promise<SocketServer> {
  io = new SocketServer(httpServer, {
    cors: { origin: env.corsOrigins.length ? env.corsOrigins : true, credentials: true },
  });

  // Optional Redis adapter for horizontal scaling.
  if (env.REDIS_URL) {
    try {
      const { createAdapter } = await import('@socket.io/redis-adapter');
      const { Redis } = await import('ioredis');
      const pub = new Redis(env.REDIS_URL);
      const sub = pub.duplicate();
      io.adapter(createAdapter(pub, sub));
      logger.info('🔌 Socket.io Redis adapter enabled.');
    } catch (err) {
      logger.warn({ err }, 'Redis adapter unavailable — using in-memory Socket.io.');
    }
  }

  io.use(socketAuth);

  io.on('connection', (socket) => {
    logger.debug({ id: socket.id, user: socket.user?.email }, 'socket connected');
    registerMeetingHandlers(io!, socket);
    registerKanbanHandlers(io!, socket);
    socket.on('disconnect', () => logger.debug({ id: socket.id }, 'socket disconnected'));
  });

  return io;
}

export function getIo(): SocketServer {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}
