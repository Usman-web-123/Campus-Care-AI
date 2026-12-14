import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;
let connectionMode = 'disconnected';

function maskMongoUri(uri) {
  return String(uri || '').replace(/(mongodb(?:\+srv)?:\/\/)([^:@\s]+):([^@\s]+)@/gi, '$1***:***@');
}

export function getDbStatus() {
  return {
    connected: mongoose.connection.readyState === 1,
    mode: connectionMode,
    readyState: mongoose.connection.readyState
  };
}

export async function connectDatabase() {
  if (env.mongodbUri) {
    try {
      await mongoose.connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 4000
      });
      connectionMode = 'mongodb-uri';
      console.log(`Connected to MongoDB (${maskMongoUri(env.mongodbUri)})`);
      return;
    } catch (err) {
      const safeErrMsg = maskMongoUri(err.message);
      console.warn(`Could not connect to MONGODB_URI (${safeErrMsg}). Falling back to mongodb-memory-server...`);
    }
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'campuscare-ai' }
  });
  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  connectionMode = 'mongodb-memory-server';
  console.log(`Connected to in-memory MongoDB (${uri})`);
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
