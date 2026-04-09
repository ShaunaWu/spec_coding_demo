import { Router } from 'express';
import userController from './user.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { validateMiddleware } from '../../middlewares/validate.middleware';
import { registerSchema, loginSchema, refreshTokenSchema } from '../../validators/user.validator';

const router = Router();

// 公开路由
router.post('/register', validateMiddleware(registerSchema), userController.register.bind(userController));
router.post('/login', validateMiddleware(loginSchema), userController.login.bind(userController));
router.post('/refresh-token', validateMiddleware(refreshTokenSchema), userController.refreshToken.bind(userController));

// 需要认证的路由
router.post('/logout', authMiddleware, userController.logout.bind(userController));
router.get('/me', authMiddleware, userController.getCurrentUser.bind(userController));

export default router;
