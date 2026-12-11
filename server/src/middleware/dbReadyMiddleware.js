import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

/**
 * Fails fast on database-backed endpoints if MongoDB Atlas is not connected yet,
 * avoiding Mongoose command buffering timeouts.
 */
export function requireDb(_req, _res, next) {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new AppError(
        'Database is not connected yet. Configure MONGO_URI in server/.env and restart the backend.',
        503,
        'DATABASE_UNAVAILABLE'
      )
    );
  }
  return next();
}
