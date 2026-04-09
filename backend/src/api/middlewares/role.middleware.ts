import { Response, NextFunction } from 'express';
import { ForbiddenError } from '../../shared/errors';
import { UserRole } from '../../shared/constants';
import { AuthenticatedRequest } from '../../shared/types';

/**
 * 角色权限中间件
 * @param roles 允许访问的角色列表
 */
export function roleMiddleware(roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ForbiddenError('未获取到用户信息'));
      return;
    }

    if (!roles.includes(req.user.role as UserRole)) {
      next(new ForbiddenError('权限不足，无法访问该资源'));
      return;
    }

    next();
  };
}
