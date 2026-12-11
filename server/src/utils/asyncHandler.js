/**
 * Wraps async route controllers so rejected promises are forwarded to
 * Express's centralized error middleware automatically.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
