/**
 * Small helper for raising HTTP errors with a status code from anywhere
 * in controllers/middleware. Caught by the central error handler.
 */
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // marks errors that are safe to show to clients
  }
}

/** Throws an ApiError when the condition is falsy — keeps controllers readable. */
export function assert(condition, statusCode, message) {
  if (!condition) throw new ApiError(statusCode, message);
}
