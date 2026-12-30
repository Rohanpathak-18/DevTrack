export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
export const send = (res, data, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, message, data });
