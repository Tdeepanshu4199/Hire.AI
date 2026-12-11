import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATE_MAP = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log('[DB] Connected to MongoDB Atlas.');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`[DB] MongoDB connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    if (env.NODE_ENV !== 'test') {
      console.warn('[DB] MongoDB disconnected.');
    }
  });
}

function hasPlaceholderUri(uri) {
  return uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster>');
}

export async function connectDB() {
  if (!env.MONGO_URI || hasPlaceholderUri(env.MONGO_URI)) {
    console.warn(
      '[DB] MONGO_URI is not configured with a live cluster string yet. ' +
        'Add your MongoDB Atlas URI to server/.env when ready.'
    );
    return { connected: false, configured: false };
  }

  registerConnectionListeners();

  try {
    await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    return { connected: true, configured: true };
  } catch (err) {
    console.error(`[DB] Failed to connect to MongoDB Atlas: ${err.message}`);
    if (env.NODE_ENV === 'production') {
      throw err;
    }
    return { connected: false, configured: true, error: 'Database connection failed' };
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDbStatus() {
  const stateCode = mongoose.connection.readyState;
  const configured = Boolean(env.MONGO_URI && !hasPlaceholderUri(env.MONGO_URI));

  return {
    status: READY_STATE_MAP[stateCode] || 'unknown',
    configured,
  };
}
