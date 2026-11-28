import type { ErrorRequestHandler, Response } from 'express';

/** Expected business failures retain the paper's 400 status; missing resources use 404. */
export class ApiError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export function fail(res: Response, error: unknown) {
  if (error instanceof ApiError) return res.status(error.status).json({ error: error.message });
  console.error('[REST API] Unexpected request failure:', error);
  return res.status(500).json({ error: 'An unexpected server or database error occurred. Please try again.' });
}

export const apiErrorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body must contain valid JSON.' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large.' });
  return fail(res, error);
};
