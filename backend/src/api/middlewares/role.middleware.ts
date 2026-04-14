import { Response, NextFunction } from 'express';
import { ForbiddenError } from '../../shared/errors';
import { AuthenticatedRequest } from '../../shared/types';
import { UserRole } from '../../shared/constants';

/**
 * 角色权限中间件
 * @param roles 允许的角色列表
 */
export function roleMiddleware(roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new ForbiddenError('未登录');
      }

      if (!roles.includes(req.user.role as UserRole)) {
        throw new ForbiddenError('无权限访问');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * 管理员权限中间件
 */
export function adminMiddleware() {
  return roleMiddleware([UserRole.ADMIN]);
}