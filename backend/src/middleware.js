import jwt from 'jsonwebtoken';
import { JWT_SECRET } from './config.js';
import { HttpError } from './errors.js';

export function requireAuth(req, _res, next) {
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return next(new HttpError(401, 'Missing bearer token'));
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch {
    next(new HttpError(401, 'Invalid or expired token'));
  }
}

export function requireRole(role) {
  return (req, _res, next) => {
    if (req.user?.role !== role) return next(new HttpError(403, `Must be a ${role}`));
    next();
  };
}

export function notFound(_req, _res, next) {
  next(new HttpError(404, 'Route not found'));
}

// Express only treats a middleware as an error handler if it takes four parameters, so _next stays.
export function errorHandler(err, _req, res, _next) {
  if (err.code === 'LIMIT_FILE_SIZE') err = new HttpError(400, 'File too large (max 5 MB)');
  const status = err.status ?? 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
}
