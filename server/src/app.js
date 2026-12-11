import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { AppError } from './utils/AppError.js';
import { apiLimiter } from './middleware/rateLimitMiddleware.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import apiV1Routes from './routes/index.js';

export function createApp() {
  const app = express();

  // Disable X-Powered-By header & apply secure HTTP headers
  app.use(helmet());

  // Strict origin allowlist from environment configuration
  app.use(
    cors({
      origin(requestOrigin, callback) {
        if (!requestOrigin || requestOrigin === env.CLIENT_URL) {
          return callback(null, true);
        }
        return callback(
          new AppError('Origin not allowed by CORS policy.', 403, 'CORS_FORBIDDEN')
        );
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  // Body parsing with strict size limits to prevent payload abuse
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));

  // Global rate limiting for API routes
  app.use('/api', apiLimiter);

  // Versioned REST API
  app.use('/api/v1', apiV1Routes);

  // 404 & centralized error handling
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
