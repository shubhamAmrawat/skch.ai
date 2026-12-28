import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError } from '../lib/app-error';
import { REQUEST_ID_HEADER } from './request-logger';

export const notFound: RequestHandler = () => {
  throw new AppError('NOT_FOUND', 'This address does not exist.');
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const appError = toAppError(error);
  if (appError.status >= 500) {
    // The request logger reads res.err, so the real cause goes to the log only.
    res.err = error instanceof Error ? error : new Error(String(error));
  }

  res.status(appError.status).json({
    error: {
      code: appError.code,
      message: appError.message,
      requestId: res.get(REQUEST_ID_HEADER),
    },
  });
};

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  const status = readStatus(error);
  if (status === 413) return new AppError('PAYLOAD_TOO_LARGE', 'The request is too large.');
  if (status >= 400 && status < 500) {
    return new AppError('BAD_REQUEST', 'The request could not be read.');
  }
  return new AppError('INTERNAL', 'Something went wrong on our side.');
}

function readStatus(error: unknown): number {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    return Number(error.status);
  }
  return 500;
}
