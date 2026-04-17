import { Response, NextFunction } from 'express';
import reservationService from '../../../service/reservation/reservation.service';
import { AuthenticatedRequest } from '../../../shared/types';

class ReservationController {
  /**
   * 查询可用时间段
   * GET /api/reservations/available-slots?roomId=xxx&date=2026-04-15
   */
  async getAvailableSlots(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { roomId, date } = req.query as Record<string, string>;
      const result = await reservationService.getAvailableSlots(roomId!, date!);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 冲突检测
   * POST /api/reservations/check-conflict
   */
  async checkConflict(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { roomId, startTime, endTime } = req.body;
      const result = await reservationService.checkConflict(roomId, startTime, endTime);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 创建预约
   * POST /api/reservations
   */
  async createReservation(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const reservation = await reservationService.createReservation(
        req.user!.userId,
        req.body
      );
      res.status(201).json({
        success: true,
        data: reservation,
        message: '预约成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取预约详情
   * GET /api/reservations/:id
   */
  async getReservationById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const reservation = await reservationService.getReservationById(
        req.params.id,
        req.user!.userId
      );
      res.json({ success: true, data: reservation });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 加入候补
   * POST /api/reservations/:id/waitlist 或 POST /api/reservations/waitlist
   */
  async joinWaitlist(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const waitlistEntry = await reservationService.joinWaitlist(req.user!.userId, req.body);
      res.status(201).json({
        success: true,
        data: waitlistEntry,
        message: '已加入候补队列',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ReservationController();
