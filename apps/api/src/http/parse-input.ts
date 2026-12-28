import type { ZodType } from 'zod';

import { AppError } from '../lib/app-error';

/** Checks data sent by the user. Bad data becomes a 400 error. */
export function parseInput<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const issue = result.error.issues[0];
  const field = issue?.path.join('.') ?? '';
  throw new AppError('BAD_REQUEST', `${field || 'Input'}: ${issue?.message ?? 'is not valid'}`);
}
