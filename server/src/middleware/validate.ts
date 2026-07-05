import type { NextFunction, Request, Response } from 'express';
import { z, ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';

/**
 * Validate `req.body` against a Zod schema. On success, replaces req.body with
 * the parsed value; on failure, forwards a 400 with per-field errors.
 */
export function validate<S extends z.ZodTypeAny>(schema: S) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body) as z.infer<S>;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(
          ApiError.badRequest(
            'Validation failed',
            err.flatten().fieldErrors as Record<string, string[]>,
          ),
        );
      } else {
        next(err);
      }
    }
  };
}
