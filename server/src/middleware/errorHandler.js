export function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  const message = err.message || 'An unexpected server error occurred.';
  if (status >= 500) {
    console.error('[Server Error]', err);
  }
  res.status(status).json({
    success: false,
    message,
    data: null
  });
}
