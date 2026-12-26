import { ApiError } from '../utils/ApiError.js';

/** 404 for any /api/* route that doesn't match a controller. */
export function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Central error handler — translates common Mongoose/JWT errors into
 * clean JSON responses instead of leaking stack traces to the client.
 */
export function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong on our side';

  if (err instanceof ApiError) {
    // pass through as-is
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('. ');
  } else if (err.name === 'CastError') {
    status = 404;
    message = 'Resource not found';
  } else if (err.code === 11000) {
    status = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `That ${field} is already in use`;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Session expired or invalid — please log in again';
  }

  if (process.env.NODE_ENV !== 'production' && status === 500) {
    console.error('[error]', err);
  }

  res.status(status).json({ success: false, message });
}
