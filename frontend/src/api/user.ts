import request from './request';

export interface RegisterParams {
  name: string;
  email: string;
  password: string;
  phone?: string;
  department?: string;
}

export interface LoginParams {
  email: string;
  password: string;
}

export interface UserInfo {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: UserInfo;
}

/**
 * 用户注册
 */
export function registerApi(data: RegisterParams) {
  return request.post('/users/register', data);
}

/**
 * 用户登录
 * 返回格式: { success: true, data: LoginResult, message: string }
 */
export function loginApi(data: LoginParams): Promise<{ success: boolean; data: LoginResult; message: string }> {
  return request.post('/users/login', data);
}

/**
 * 刷新 Token
 */
export function refreshTokenApi(refreshToken: string) {
  return request.post('/users/refresh-token', { refreshToken });
}

/**
 * 用户登出
 */
export function logoutApi() {
  return request.post('/users/logout');
}

/**
 * 获取当前用户信息
 */
export function getUserInfoApi() {
  return request.get('/users/me');
}
