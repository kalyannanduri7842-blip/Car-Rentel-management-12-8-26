import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { env } from './env';

let memoryServer: MongoMemoryServer | null = null;
let connectedUri = '';

export async function connectDatabase(): Promise<string> {
  if (mongoose.connection.readyState === 1) return connectedUri;
  if (env.mongoUri) {
    try {
      await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 4000 });
      connectedUri = env.mongoUri;
      return connectedUri;
    } catch (err) {
      if (!env.mongoLocalFallback) throw err;
    }
  }
  memoryServer = await MongoMemoryServer.create({ instance: { dbName: 'drivehub' } });
  connectedUri = memoryServer.getUri();
  await mongoose.connect(connectedUri);
  return connectedUri;
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export function getDatabaseMode(): 'EXTERNAL_MONGODB' | 'EMBEDDED_MONGODB_DEV' {
  return env.mongoUri && !memoryServer ? 'EXTERNAL_MONGODB' : 'EMBEDDED_MONGODB_DEV';
}
