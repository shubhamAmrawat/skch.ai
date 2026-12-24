import type { ErrorRequestHandler, RequestHandler } from 'express';
import type { ErrorResponse } from '@sktch/shared';
import { AppError } from '../lib/app-error';

export const REQUEST_ID_HEADER = 'X-Request-Id';

export const notFound: RequestHandler = () => {
  throw new AppError('NOT_FOUND', 'This address does not exist.');
};

/** Express must see four parameters to treat this as an error handler. */
export const errorHandler: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const appError = toAppError(error);
  if (appError.status >= 500) req.log.error({ err: error }, 'Request failed');

  const requestId = res.get(REQUEST_ID_HEADER) ?? 'unknown';
  const body: ErrorResponse = {
    error: { code: appError.code, message: appError.message, requestId },
  };
  res.status(appError.status).json(body);
};

/** Unknown errors become a plain message, so internal details never reach the client. */
function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  const status = readStatus(error);
  if (status === 413) return new AppError('PAYLOAD_TOO_LARGE', 'The request is too large.');
  if (status !== undefined && status >= 400 && status < 500) {
    return new AppError('BAD_REQUEST', 'The request could not be read.');
  }
  return new AppError('INTERNAL', 'Something went wrong on our side.', { cause: error });
}

function readStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('status' in error)) return undefined;
  return typeof error.status === 'number' ? error.status : undefined;
}
