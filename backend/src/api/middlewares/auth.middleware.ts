import { Request, Response, NextFunction } from 'express';
import { verifyToken, isTokenBlacklisted } from '../../shared/utils/jwt.util';
import { AuthenticationError } from '../../shared/errors';
import { AuthenticatedRequest, JwtUserPayload } from '../../shared/types';

/**
 * JWT 认证中间件
 */
export async function authMiddleware(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('缺少认证 Token');
    }

    const token = authHeader.substring(7);

    // 检查 Token 是否在黑名单中
    const blacklisted = await isTokenBlacklisted(token);
    if (blacklisted) {
      throw new AuthenticationError('Token 已失效，请重新登录');
    }

    // 验证 Token
    const payload = verifyToken<JwtUserPayload & { type: string }>(token);

    if (payload.type !== 'access') {
      throw new AuthenticationError('无效的 Token 类型');
    }

    // 注入用户信息到请求对象
    req.user = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    };

    next();
  } catch (error) {
    next(error);
  }
}
