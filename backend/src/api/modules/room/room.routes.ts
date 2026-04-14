import { Router } from 'express';
import roomController from './room.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { adminMiddleware } from '../../middlewares/role.middleware';
import { validateMiddleware } from '../../middlewares/validate.middleware';
import {
  createRoomSchema,
  updateRoomSchema,
  roomQuerySchema,
  browseQuerySchema,
  addFacilitySchema,
  updateFacilitySchema,
} from '../../validators/room.validator';

const router = Router();

// ========== 浏览路由组（仅需登录认证）==========
// 注意：/browse 路由必须定义在 /:id 路由之前，避免被参数路由匹配
router.get('/browse/facility-types', authMiddleware, roomController.getAvailableFacilityTypes.bind(roomController));
router.get('/browse', authMiddleware, validateMiddleware(browseQuerySchema, 'query'), roomController.browseRooms.bind(roomController));
router.get('/browse/:id', authMiddleware, roomController.browseRoomById.bind(roomController));

// ========== 管理路由组（需要管理员权限）==========
// 所有会议室管理路由需要管理员权限
router.use(authMiddleware);
router.use(adminMiddleware());

// 会议室 CRUD
router.get('/floors', roomController.getFloors.bind(roomController));
router.get('/', validateMiddleware(roomQuerySchema, 'query'), roomController.getRooms.bind(roomController));
router.get('/:id', roomController.getRoomById.bind(roomController));
router.post('/', validateMiddleware(createRoomSchema), roomController.createRoom.bind(roomController));
router.put('/:id', validateMiddleware(updateRoomSchema), roomController.updateRoom.bind(roomController));
router.delete('/:id', roomController.deleteRoom.bind(roomController));

// 设施管理
router.post('/:id/facilities', validateMiddleware(addFacilitySchema), roomController.addFacility.bind(roomController));
router.put('/:id/facilities/:facilityId', validateMiddleware(updateFacilitySchema), roomController.updateFacility.bind(roomController));
router.delete('/:id/facilities/:facilityId', roomController.deleteFacility.bind(roomController));

export default router;