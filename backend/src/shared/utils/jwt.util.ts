import jwt, { SignOptions } from 'jsonwebtoken';
import { JWT_CONFIG, REDIS_KEYS } from '../constants';
import { cache } from '../../infrastructure/cache/redis.client';
import { AuthenticationError } from '../errors';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  type: 'access' | 'refresh';
}

export interface AccessTokenPayload extends TokenPayload {
  userId: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  userId: string;
  type: 'refresh';
}

/**
 * 生成 Access Token
 */
export function generateAccessToken(payload: {
  userId: string;
  email: string;
  role: string;
}): string {
  const tokenPayload: AccessTokenPayload = {
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
    type: 'access',
  };

  const options: SignOptions = {
    expiresIn: '15m',
  };

  return jwt.sign(tokenPayload, process.env.JWT_SECRET!, options);
}

/**
 * 生成 Refresh Token 并存入 Redis
 */
export async function generateRefreshToken(userId: string): Promise<string> {
  const tokenPayload: RefreshTokenPayload = {
    userId,
    type: 'refresh',
  };

  const options: SignOptions = {
    expiresIn: '7d',
  };

  const token = jwt.sign(tokenPayload, process.env.JWT_SECRET!, options);

  // 存储 Refresh Token 到缓存
  await cache.setEx(
    `${REDIS_KEYS.REFRESH_TOKEN}${userId}`,
    JWT_CONFIG.REFRESH_TOKEN_REDIS_TTL,
    token
  );

  return token;
}

/**
 * 验证 Token
 */
export function verifyToken<T = TokenPayload>(token: string): T {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!) as T;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AuthenticationError('Token 已过期');
    }
    throw new AuthenticationError('Token 无效');
  }
}

/**
 * 删除 Redis 中的 Refresh Token（登出时调用）
 */
export async function revokeRefreshToken(userId: string): Promise<void> {
  await cache.del(`${REDIS_KEYS.REFRESH_TOKEN}${userId}`);
}

/**
 * 验证 Refresh Token 是否与 Redis 中存储的一致
 */
export async function validateRefreshToken(userId: string, token: string): Promise<boolean> {
  const storedToken = await cache.get(`${REDIS_KEYS.REFRESH_TOKEN}${userId}`);
  return storedToken === token;
}

/**
 * 将 Token 加入黑名单（用于强制登出）
 */
export async function blacklistToken(token: string, expiresIn: number): Promise<void> {
  await cache.setEx(`${REDIS_KEYS.TOKEN_BLACKLIST}${token}`, expiresIn, '1');
}

/**
 * 检查 Token 是否在黑名单中
 */
export async function isTokenBlacklisted(token: string): Promise<boolean> {
  const result = await cache.get(`${REDIS_KEYS.TOKEN_BLACKLIST}${token}`);
  return !!result;
}
