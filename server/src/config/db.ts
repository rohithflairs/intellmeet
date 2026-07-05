import mongoose from 'mongoose';
import { env } from './env';
import { logger } from './logger';

let memoryServer: import('mongodb-memory-server').MongoMemoryServer | null = null;

/**
 * Connect to MongoDB. Uses MONGO_URI when provided; otherwise spins up an
 * in-memory MongoDB so the app runs with zero external setup.
 */
export async function connectDb(): Promise<void> {
  let uri = env.MONGO_URI;
  let usingMemory = false;

  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    usingMemory = true;
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });

  if (usingMemory) {
    logger.warn('🧪 Connected to in-memory MongoDB (no MONGO_URI set — data is ephemeral).');
  } else {
    logger.info('🍃 Connected to MongoDB.');
  }
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
