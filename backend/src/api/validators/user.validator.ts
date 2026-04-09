import { z } from 'zod';

/**
 * 注册请求校验
 */
export const registerSchema = z
  .object({
    name: z.string().min(2, '姓名至少2个字符').max(100, '姓名最多100个字符'),
    email: z.string().email('邮箱格式不正确'),
    password: z
      .string()
      .min(6, '密码至少6个字符')
      .max(50, '密码最多50个字符')
      .regex(/^(?=.*[a-zA-Z])(?=.*\d)/, '密码必须包含字母和数字'),
    phone: z.string().optional(),
    department: z.string().optional(),
  })
  .required({ name: true, email: true, password: true });

/**
 * 登录请求校验
 */
export const loginSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(1, '密码不能为空'),
});

/**
 * 刷新 Token 请求校验
 */
export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh Token 不能为空'),
});
