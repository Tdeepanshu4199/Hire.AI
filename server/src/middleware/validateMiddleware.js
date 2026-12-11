import { AppError } from '../utils/AppError.js';

/**
 * Validates req.body, req.params, and/or req.query against Zod schemas.
 * Replaces validated request segments with parsed/sanitized values.
 */
export function validate(schemas = {}) {
  return (req, _res, next) => {
    const details = [];

    for (const part of ['params', 'query', 'body']) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          details.push({
            location: part,
            field: issue.path.join('.') || part,
            message: issue.message,
          });
        }
      } else {
        req[part] = result.data;
      }
    }

    if (details.length > 0) {
      return next(
        new AppError('Request validation failed.', 400, 'VALIDATION_ERROR', details)
      );
    }

    return next();
  };
}
