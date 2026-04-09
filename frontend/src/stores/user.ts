import { defineStore } from 'pinia';
import { ref } from 'vue';
import { loginApi, logoutApi, getUserInfoApi, registerApi } from '@/api/user';
import { setTokens, removeTokens, isAuthenticated } from '@/utils/auth';
import type { UserInfo, LoginParams, RegisterParams } from '@/api/user';
import router from '@/router';

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<UserInfo | null>(null);
  const isLoggedIn = ref(isAuthenticated());

  /**
   * 用户登录
   */
  async function login(params: LoginParams) {
    const res = await loginApi(params);
    // 拦截器已返回 response.data，所以这里是 { success, data: { accessToken, ... }, message }
    const { accessToken, refreshToken, user } = res.data;
    setTokens(accessToken, refreshToken);
    userInfo.value = user;
    isLoggedIn.value = true;
  }

  /**
   * 用户注册
   */
  async function register(params: RegisterParams) {
    await registerApi(params);
  }

  /**
   * 用户登出
   */
  async function logout() {
    try {
      await logoutApi();
    } catch {
      // 忽略登出 API 错误
    } finally {
      removeTokens();
      userInfo.value = null;
      isLoggedIn.value = false;
      router.push('/login');
    }
  }

  /**
   * 获取用户信息
   */
  async function fetchUserInfo() {
    const res = await getUserInfoApi();
    userInfo.value = res.data;
    isLoggedIn.value = true;
  }

  return {
    userInfo,
    isLoggedIn,
    login,
    register,
    logout,
    fetchUserInfo,
  };
});
