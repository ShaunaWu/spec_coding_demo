import { Response, NextFunction } from 'express';
import roomService from '../../../service/room/room.service';
import { AuthenticatedRequest } from '../../../shared/types';

class RoomController {
  /**
   * 获取会议室列表
   * GET /api/rooms
   */
  async getRooms(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await roomService.getRooms(req.query as any);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取会议室详情
   * GET /api/rooms/:id
   */
  async getRoomById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const room = await roomService.getRoomById(req.params.id);
      res.json({
        success: true,
        data: room,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 创建会议室
   * POST /api/rooms
   */
  async createRoom(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const room = await roomService.createRoom(req.body);
      res.status(201).json({
        success: true,
        data: room,
        message: '会议室创建成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新会议室
   * PUT /api/rooms/:id
   */
  async updateRoom(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const room = await roomService.updateRoom(req.params.id, req.body);
      res.json({
        success: true,
        data: room,
        message: '会议室更新成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 删除会议室
   * DELETE /api/rooms/:id
   */
  async deleteRoom(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await roomService.deleteRoom(req.params.id);
      res.json({
        success: true,
        message: '会议室删除成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 添加设施
   * POST /api/rooms/:id/facilities
   */
  async addFacility(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facility = await roomService.addFacility(req.params.id, req.body);
      res.status(201).json({
        success: true,
        data: facility,
        message: '设施添加成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新设施
   * PUT /api/rooms/:id/facilities/:facilityId
   */
  async updateFacility(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const facility = await roomService.updateFacility(req.params.id, req.params.facilityId, req.body);
      res.json({
        success: true,
        data: facility,
        message: '设施更新成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 删除设施
   * DELETE /api/rooms/:id/facilities/:facilityId
   */
  async deleteFacility(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await roomService.deleteFacility(req.params.id, req.params.facilityId);
      res.json({
        success: true,
        message: '设施删除成功',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取楼层列表
   * GET /api/rooms/floors
   */
  async getFloors(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const floors = await roomService.getFloors();
      res.json({
        success: true,
        data: floors,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 浏览会议室列表（含实时状态）
   * GET /api/rooms/browse
   */
  async browseRooms(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await roomService.browseRooms(req.query as any);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 浏览会议室详情（含实时状态）
   * GET /api/rooms/browse/:id
   */
  async browseRoomById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const room = await roomService.browseRoomById(req.params.id);
      res.json({
        success: true,
        data: room,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取可用的设施类型列表
   * GET /api/rooms/browse/facility-types
   */
  async getAvailableFacilityTypes(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const types = await roomService.getAvailableFacilityTypes();
      res.json({
        success: true,
        data: types,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new RoomController();