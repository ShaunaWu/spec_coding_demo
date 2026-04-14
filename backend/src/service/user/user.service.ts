import userRepository from '../../repository/user/user.repository';
import { hashPassword, comparePassword } from '../../shared/utils/password.util';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  revokeRefreshToken,
  validateRefreshToken,
  isTokenBlacklisted,
  blacklistToken,
} from '../../shared/utils/jwt.util';
import { ConflictError, AuthenticationError, NotFoundError } from '../../shared/errors';
import { UserRole } from '../../shared/constants';
import { RegisterBody, LoginBody, LoginResponse } from '../../shared/types';
import logger from '../../infrastructure/logger/winston.logger';

class UserService {
  /**
   * 用户注册
   */
  async register(body: RegisterBody) {
    // 检查邮箱是否已注册
    const exists = await userRepository.existsByEmail(body.email);
    if (exists) {
      throw new ConflictError('该邮箱已注册');
    }

    // 加密密码
    const hashedPassword = await hashPassword(body.password);

    // 创建用户
    const user = await userRepository.create({
      email: body.email,
      password: hashedPassword,
      name: body.name,
      phone: body.phone,
      department: body.department,
      role: UserRole.EMPLOYEE,
    });

    logger.info('User registered', { userId: user.id, email: user.email });

    return user;
  }

  /**
   * 用户登录
   */
  async login(body: LoginBody): Promise<LoginResponse> {
    // 查找用户
    const user = await userRepository.findByEmail(body.email);
    if (!user) {
      throw new AuthenticationError('邮箱或密码错误');
    }

    // 验证密码
    const isPasswordValid = await comparePassword(body.password, user.password);
    if (!isPasswordValid) {
      throw new AuthenticationError('邮箱或密码错误');
    }

    // 检查用户状态
    if (user.status !== 'ACTIVE') {
      throw new AuthenticationError('账号已被禁用，请联系管理员');
    }

    // 生成 Token
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    const refreshToken = await generateRefreshToken(user.id);

    // 更新最后登录时间
    await userRepository.updateLastLoginAt(user.id);

    logger.info('User logged in', { userId: user.id, email: user.email });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role as UserRole,
      },
    };
  }

  /**
   * 刷新 Token
   */
  async refreshToken(token: string): Promise<{ accessToken: string; refreshToken: string }> {
    // 验证 Refresh Token
    const payload = verifyToken<{ userId: string; type: 'refresh' }>(token);

    if (payload.type !== 'refresh') {
      throw new AuthenticationError('无效的 Refresh Token');
    }

    // 检查 Token 是否在 Redis 中
    const isValid = await validateRefreshToken(payload.userId, token);
    if (!isValid) {
      throw new AuthenticationError('Refresh Token 已失效');
    }

    // 查找用户
    const user = await userRepository.findById(payload.userId);
    if (!user) {
      throw new NotFoundError('用户');
    }

    // 生成新的 Token
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    const refreshToken = await generateRefreshToken(user.id);

    logger.info('Token refreshed', { userId: user.id });

    return { accessToken, refreshToken };
  }

  /**
   * 用户登出
   */
  async logout(userId: string, accessToken?: string): Promise<void> {
    // 删除 Redis 中的 Refresh Token
    await revokeRefreshToken(userId);

    // 将 Access Token 加入黑名单
    if (accessToken) {
      try {
        const decoded = verifyToken<{ exp: number }>(accessToken);
        const ttl = decoded.exp - Math.floor(Date.now() / 1000);
        if (ttl > 0) {
          await blacklistToken(accessToken, ttl);
        }
      } catch {
        // Token 可能已过期，无需加入黑名单
      }
    }

    logger.info('User logged out', { userId });
  }

  /**
   * 获取当前用户信息
   */
  async getCurrentUser(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('用户');
    }
    return user;
  }
}

export default new UserService();
