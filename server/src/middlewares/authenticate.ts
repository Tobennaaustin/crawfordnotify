import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../common/errors/ApiError';
import { verifyAccessToken } from '../common/utils/jwt';

/** Verifies the Bearer access token and attaches req.user. */
export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Missing or malformed Authorization header');
  }
  const token = header.slice(7);
  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role, isVerified: payload.verified };
    next();
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }
};
