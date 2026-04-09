import { Router } from 'express';
import userRoutes from './modules/user/user.routes';

const router = Router();

// 用户相关路由
router.use('/users', userRoutes);

// 健康检查
router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

export default router;
