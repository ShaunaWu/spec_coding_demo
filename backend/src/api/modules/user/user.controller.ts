import { Request, Response, NextFunction } from 'express';
import userService from '../../../service/user/user.service';
import { AuthenticatedRequest } from '../../../shared/types';

class UserController {
  /**
   * 用户注册
   * POST /api/users/register
   */
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.register(req.body);
      res.status(201).json({
        success: true,
        data: user,
        message: '注册成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 用户登录
   * POST /api/users/login
   */
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await userService.login(req.body);
      res.json({
        success: true,
        data: result,
        message: '登录成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 刷新 Token
   * POST /api/users/refresh-token
   */
  async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await userService.refreshToken(req.body.refreshToken);
      res.json({
        success: true,
        data: result,
        message: 'Token 刷新成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 用户登出
   * POST /api/users/logout
   */
  async logout(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      const accessToken = authHeader?.substring(7);
      await userService.logout(req.user!.userId, accessToken);
      res.json({
        success: true,
        message: '登出成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取当前用户信息
   * GET /api/users/me
   */
  async getCurrentUser(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.getCurrentUser(req.user!.userId);
      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new UserController();
