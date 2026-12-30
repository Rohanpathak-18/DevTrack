export function notFound(req, res) {
  res
    .status(404)
    .json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}
export function errorHandler(error, req, res, next) {
  const status =
    error.statusCode ||
    (error.name === 'ValidationError' || error.name === 'ZodError'
      ? 400
      : error.code === 11000
        ? 409
        : 500);
  const message =
    error.code === 11000
      ? 'That value is already in use.'
      : error.message || 'Something went wrong.';
  if (status >= 500) console.error(error);
  res.status(status).json({ success: false, message });
}
