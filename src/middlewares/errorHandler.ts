import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { logger } from '../helpers/logger';
import { AppError } from '../errors/appError';

// Express error handler middleware signature requires exactly 4 arguments
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let details: any = null;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    logger.warn(
      `Operational error: [${req.method}] ${req.originalUrl} - ${statusCode} - ${message}`,
    );
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation Error';
    details = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    logger.warn(`Validation error: [${req.method}] ${req.originalUrl} - Zod validation failed`);
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    logger.warn(`Mongoose CastError: [${req.method}] ${req.originalUrl} - Invalid ObjectId format`);
  } else if (err.code === 11000) {
    statusCode = 409;
    const key = err.keyValue ? Object.keys(err.keyValue)[0] : 'field';
    const val = err.keyValue ? err.keyValue[key] : '';
    message = `Duplicate value for field '${key}': '${val}'. Please use another value.`;
    logger.warn(`Mongoose DuplicateKeyError: [${req.method}] ${req.originalUrl} - Duplicate value`);
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    details = Object.values(err.errors).map((el: any) => ({
      field: el.path,
      message: el.message,
    }));
    logger.warn(`Mongoose ValidationError: [${req.method}] ${req.originalUrl}`);
  } else {
    logger.error(
      `Unhandled programming error: [${req.method}] ${req.originalUrl} - Stack: ${err.stack || err}`,
    );
    if (env.NODE_ENV === 'development') {
      message = err.message || message;
      details = { stack: err.stack };
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    data: details || {},
    meta: {},
  });
};
