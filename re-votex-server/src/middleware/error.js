export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: 'not_found', message: `No route for ${req.method} ${req.path}` });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }
  if (err?.name === 'ZodError') {
    return res.status(400).json({ error: 'invalid_request', details: err.issues });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ error: 'duplicate_key', details: err.keyValue });
  }
  console.error('[error]', err);
  res.status(500).json({ error: 'internal_error' });
}
