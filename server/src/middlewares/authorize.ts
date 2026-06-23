import { Request, Response, NextFunction } from 'express';
import { Permission, hasPermission } from '@crawfordnotify/shared';
import { ApiError } from '../common/errors/ApiError';

/**
 * Guards a route by permission, not by role string. A role gains or loses
 * access purely by editing ROLE_PERMISSIONS in the shared package.
 */
export const authorize =
  (...required: Permission[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) throw ApiError.unauthorized();
    const allowed = required.every((p) => hasPermission(req.user!.role, p));
    if (!allowed) throw ApiError.forbidden();
    next();
  };

/** Convenience guard: the principal must be a verified account. */
export const requireVerified = (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.user) throw ApiError.unauthorized();
  if (!req.user.isVerified) throw ApiError.forbidden('Your account is not yet verified');
  next();
};
