import { NextFunction, Request, Response } from 'express';
import { UserRole } from '../modules/users/user.model';
import { ApiError } from '../utils/ApiError';

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required.'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(
        new ApiError(
          403,
          'FORBIDDEN',
          `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
        ),
      );
      return;
    }
    next();
  };
}
