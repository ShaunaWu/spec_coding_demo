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

export interface RefreshTokenResult {
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface SuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

/**
 * 用户注册
 * 返回格式: { success: true, data: UserInfo, message: string }
 */
export function registerApi(data: RegisterParams): Promise<SuccessResponse<UserInfo>> {
  return request.post('/users/register', data);
}

/**
 * 用户登录
 * 返回格式: { success: true, data: LoginResult, message: string }
 */
export function loginApi(data: LoginParams): Promise<SuccessResponse<LoginResult>> {
  return request.post('/users/login', data);
}

/**
 * 刷新 Token
 * 返回格式: { success: true, data: RefreshTokenResult, message: string }
 */
export function refreshTokenApi(refreshToken: string): Promise<SuccessResponse<RefreshTokenResult>> {
  return request.post('/users/refresh-token', { refreshToken });
}

/**
 * 用户登出
 * 返回格式: { success: true, message: string }
 */
export function logoutApi(): Promise<ApiResponse> {
  return request.post('/users/logout');
}

/**
 * 获取当前用户信息
 * 返回格式: { success: true, data: UserInfo }
 */
export function getUserInfoApi(): Promise<SuccessResponse<UserInfo>> {
  return request.get('/users/me');
}
