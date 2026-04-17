import { Router } from 'express';
import reservationController from './reservation.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { validateMiddleware } from '../../middlewares/validate.middleware';
import {
  availableSlotsSchema,
  checkConflictSchema,
  createReservationSchema,
  joinWaitlistSchema,
} from '../../validators/reservation.validator';

const router = Router();

// 所有预约路由需要登录认证
router.use(authMiddleware);

// 查询可用时间段
router.get('/available-slots', validateMiddleware(availableSlotsSchema, 'query'), reservationController.getAvailableSlots.bind(reservationController));

// 冲突检测
router.post('/check-conflict', validateMiddleware(checkConflictSchema), reservationController.checkConflict.bind(reservationController));

// 加入候补（通用，通过 body 区分）
router.post('/waitlist', validateMiddleware(joinWaitlistSchema), reservationController.joinWaitlist.bind(reservationController));

// 创建预约
router.post('/', validateMiddleware(createReservationSchema), reservationController.createReservation.bind(reservationController));

// 预约详情
router.get('/:id', reservationController.getReservationById.bind(reservationController));

export default router;
