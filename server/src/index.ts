import { createServer } from 'http';
import { createApp } from './app';
import { connectDb, disconnectDb } from './config/db';
import { initSockets } from './sockets';
import { env } from './config/env';
import { logger } from './config/logger';

async function main() {
  await connectDb();

  const app = createApp();
  const httpServer = createServer(app);
  await initSockets(httpServer);

  httpServer.listen(env.PORT, () => {
    logger.info(`🚀 IntellMeet API listening on http://localhost:${env.PORT}`);
    logger.info(`   Health:  http://localhost:${env.PORT}/health`);
    logger.info(`   AI mode: ${env.hasOpenAI ? 'OpenAI' : 'local fallback'}`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received — shutting down.`);
    httpServer.close();
    await disconnectDb();
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

main().catch((err) => {
  logger.error({ err }, 'Fatal startup error');
  process.exit(1);
});
