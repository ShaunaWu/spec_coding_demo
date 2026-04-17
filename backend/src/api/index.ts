import { Router } from 'express';
import userRoutes from './modules/user/user.routes';
import roomRoutes from './modules/room/room.routes';
import reservationRoutes from './modules/reservation/reservation.routes';

const router = Router();

// 用户相关路由
router.use('/users', userRoutes);

// 会议室管理路由（需要管理员权限）
router.use('/rooms', roomRoutes);

// 预约相关路由（需要登录认证）
router.use('/reservations', reservationRoutes);

// 健康检查
router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

export default router;
